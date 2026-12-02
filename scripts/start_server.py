"""Launch from the project root: python3 scripts/start_server.py"""
import os
from pathlib import Path
import socket
import sys

root = Path(__file__).resolve().parents[1]
os.chdir(root)
sys.path.insert(0, str(root))
try:
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sock.connect(('8.8.8.8', 80))  # Select local interface; no camera data is sent.
    address = sock.getsockname()[0]
    sock.close()
except OSError:
    address = 'YOUR_MAC_WIFI_IP'
print(f'\nPhone app server URL: http://{address}:8000', flush=True)
print('Use your own trusted Wi-Fi; keep this Terminal open. No photos are saved by the server.', flush=True)
import uvicorn
uvicorn.run('server.main:app', host='0.0.0.0', port=8000, access_log=False)
