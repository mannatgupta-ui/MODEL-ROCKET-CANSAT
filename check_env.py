import serial
import socket

def check_port(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex(('127.0.0.1', port)) != 0

def check_serial(port_name):
    try:
        ser = serial.Serial(port_name)
        ser.close()
        return True
    except Exception as e:
        print(f"Serial Error on {port_name}: {e}")
        return False

print(f"Port 8000 available: {check_port(8000)}")
print(f"COM11 available: {check_serial('COM11')}")
