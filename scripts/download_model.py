"""Download Google's public Face Landmarker model, not user photos."""
from pathlib import Path
import hashlib
import urllib.request

URL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'
EXPECTED_SHA256 = '64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff'
DEST = Path(__file__).resolve().parents[1] / 'server/models/face_landmarker.task'

def main():
    DEST.parent.mkdir(parents=True, exist_ok=True)
    if not DEST.exists():
        temporary = DEST.with_suffix('.tmp')
        with urllib.request.urlopen(URL, timeout=90) as response:
            content = response.read(20_000_001)
        if not 1_000_000 < len(content) < 20_000_000:
            raise RuntimeError('Unexpected model download size. Please retry.')
        if hashlib.sha256(content).hexdigest() != EXPECTED_SHA256:
            raise RuntimeError('Model checksum mismatch. Do not use the download.')
        temporary.write_bytes(content)
        temporary.replace(DEST)
    if hashlib.sha256(DEST.read_bytes()).hexdigest() != EXPECTED_SHA256:
        raise RuntimeError('Existing model checksum mismatch. Remove it and download again.')
    print('Model ready:', DEST.name)
    print('SHA-256:', hashlib.sha256(DEST.read_bytes()).hexdigest())

if __name__ == '__main__':
    main()
