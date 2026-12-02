"""Run in your Mac Terminal; sends no photos and uses only a black synthetic image."""
from pathlib import Path
import io
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from PIL import Image
from server.detector import FaceAnalyzer
image = Image.new('RGB', (320, 320), 'black')
buffer = io.BytesIO()
image.save(buffer, format='JPEG')
analyzer = FaceAnalyzer()
try:
    result = analyzer.analyze(buffer.getvalue(), 'smile')
    assert result['faceCount'] == 0 and result['score'] == 0
    print('Model startup and empty-frame inference passed. Real-player testing is still needed.')
finally:
    analyzer.close()
