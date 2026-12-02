"""All frames stay in memory. No photos, landmarks, or scores are logged."""
import io
import threading
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps, UnidentifiedImageError
from .scoring import expression_score

MODEL_PATH = Path(__file__).parent / 'models' / 'face_landmarker.task'
Image.MAX_IMAGE_PIXELS = 4_000_000


class FaceAnalyzer:
    def __init__(self):
        import mediapipe as mp
        self.mp = mp
        if not MODEL_PATH.exists():
            raise RuntimeError('Model missing. Run python3 scripts/download_model.py first.')
        options = mp.tasks.vision.FaceLandmarkerOptions(
            base_options=mp.tasks.BaseOptions(model_asset_path=str(MODEL_PATH),
                                             delegate=mp.tasks.BaseOptions.Delegate.CPU),
            running_mode=mp.tasks.vision.RunningMode.IMAGE,
            num_faces=2, output_face_blendshapes=True,
            min_face_detection_confidence=.5, min_face_presence_confidence=.5)
        self.detector = mp.tasks.vision.FaceLandmarker.create_from_options(options)
        self.lock = threading.Lock()
        # Initialize lazy inference work before announcing readiness to the phone.
        # Synthetic pixels only; no player image is stored or used.
        self.detector.detect(self.mp.Image(
            image_format=self.mp.ImageFormat.SRGB,
            data=np.zeros((320, 320, 3), dtype=np.uint8)))

    def close(self):
        self.detector.close()

    def analyze(self, raw, target):
        try:
            with Image.open(io.BytesIO(raw)) as image:
                if image.width * image.height > 4_000_000:
                    raise ValueError('Image dimensions too large')
                rgb = ImageOps.exif_transpose(image).convert('RGB')
                rgb.thumbnail((640, 640))
                pixels = np.asarray(rgb).copy()
        except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as exc:
            raise ValueError('Invalid image') from exc
        with self.lock:
            result = self.detector.detect(self.mp.Image(image_format=self.mp.ImageFormat.SRGB, data=pixels))
        count = len(result.face_landmarks)
        if count != 1:
            return {'faceCount': count, 'score': 0., 'hint': 'Center your face in the frame.' if count == 0 else 'Only one player in the frame, please.'}
        points = result.face_landmarks[0]
        width = max(p.x for p in points) - min(p.x for p in points)
        height = max(p.y for p in points) - min(p.y for p in points)
        if width < .15 or height < .18:
            return {'faceCount': 1, 'score': 0., 'hint': 'Move a little closer to the camera.'}
        shapes = {entry.category_name: float(entry.score) for entry in result.face_blendshapes[0]}
        return {'faceCount': 1, 'score': expression_score(target, shapes), 'hint': ''}
