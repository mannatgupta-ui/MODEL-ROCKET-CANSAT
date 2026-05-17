import struct
import binascii
import math

# ===== CRC16 CCITT =====
def crc16_ccitt(data: bytes, crc: int = 0xFFFF) -> int:
    return binascii.crc_hqx(data, crc) & 0xFFFF


# ===== PACKET FORMAT (31 BYTES TOTAL) =====
FMT_PACKET = '<H B B I f f h h h h h h B'
SIZE_PACKET = 31


# State for Exponential Moving Average (EMA) filtering
# Lower alpha = more smoothing, but more lag. 0.3 is a good balance for 20Hz.
EMA_ALPHA = 0.3
last_orientation = {"pitch": 0.0, "yaw": 0.0, "roll": 0.0}

def decode_packet(packet: bytes) -> dict:
    global last_orientation
    
    if len(packet) != SIZE_PACKET:
        raise ValueError("Invalid packet size")

    payload = packet[:-2]
    crc_recv = int.from_bytes(packet[-2:], 'little')

    if crc16_ccitt(payload) != crc_recv:
        raise ValueError("CRC mismatch")

    f = struct.unpack(FMT_PACKET, payload)

    # Rotation matrix elements from packet
    # Mapping: r00, r10, r20, r21, r22
    r00, r10, r20, r21, r22 = f[6], f[7], f[8], f[10], f[11]

    # Calculate Euler angles (radians)
    try:
        # Refined formulas for better accuracy
        pitch_rad = math.atan2(-r20, math.sqrt(r21**2 + r22**2))
        yaw_rad = math.atan2(r10, r00)
        roll_rad = math.atan2(r21, r22)
    except ZeroDivisionError:
        pitch_rad, yaw_rad, roll_rad = 0, 0, 0

    # Convert to degrees
    pitch_deg = math.degrees(pitch_rad)
    yaw_deg = math.degrees(yaw_rad)
    roll_deg = math.degrees(roll_rad)

    # Apply EMA Smoothing to reduce sensitivity
    last_orientation["pitch"] = (EMA_ALPHA * pitch_deg) + ((1 - EMA_ALPHA) * last_orientation["pitch"])
    last_orientation["yaw"] = (EMA_ALPHA * yaw_deg) + ((1 - EMA_ALPHA) * last_orientation["yaw"])
    last_orientation["roll"] = (EMA_ALPHA * roll_deg) + ((1 - EMA_ALPHA) * last_orientation["roll"])

    # Scale by 100 for frontend (maintaining existing contract)
    pitch_val = int(last_orientation["pitch"] * 100)
    yaw_val = int(last_orientation["yaw"] * 100)
    roll_val = int(last_orientation["roll"] * 100)

    return {
        "header": f[0],
        "packet_id": f[1],
        "packet_type": f[2],
        "timestamp_ms": f[3],
        "alt_baro": f[4],
        "velocity": f[5],
        "accel_x": f[6],
        "accel_y": f[7],
        "accel_z": f[8],
        "gyro_x": f[9],
        "gyro_y": f[10],
        "gyro_z": f[11],
        "pitch": pitch_val,
        "yaw": yaw_val,
        "roll": roll_val,
        "state": f[12],
        "crc16": crc_recv
    }
