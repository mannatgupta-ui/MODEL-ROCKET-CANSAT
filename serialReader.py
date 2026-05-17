import serial
import time
import asyncio
from decoder import decode_packet

PORT = "COM10"
BAUD = 115200

HEADER = b'\xAA\xAA'
SIZE_PACKET = 31

telemetry_queue = asyncio.Queue()


def run_serial(loop, telemetry_queue):
    print("Connecting to serial...")

    try:
        ser = serial.Serial(PORT, BAUD, timeout=0.1)
        time.sleep(0.3)
        ser.reset_input_buffer()
        print(f"Connected to {PORT}")
    except Exception as e:
        print(f"Serial connection error on {PORT}: {e}")
        return

    buffer = bytearray()

    while True:
        try:
            data = ser.read(1024)
            if data:
                buffer.extend(data)

            while True:
                idx = buffer.find(HEADER)
                if idx == -1:
                    # Keep last byte if it might be part of HEADER
                    if len(buffer) > 0:
                        buffer = buffer[-1:]
                    break

                if len(buffer) < idx + SIZE_PACKET:
                    break

                packet = bytes(buffer[idx:idx + SIZE_PACKET])
                del buffer[:idx + SIZE_PACKET]

                try:
                    decoded = decode_packet(packet)
                    print("DECODED:", decoded)

                    loop.call_soon_threadsafe(telemetry_queue.put_nowait, decoded)

                except Exception as e:
                    print("Decode error:", e)
        except Exception as e:
            print(f"Serial read error: {e}")
            time.sleep(1)
