from __future__ import annotations

import base64
import pathlib
import urllib.request
from typing import Dict, List, Tuple

import cv2
import mediapipe as mp
import numpy as np

MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task"
MODEL_PATH = pathlib.Path(__file__).resolve().parent.parent / "models" / "face_landmarker.task"


def _ensure_model() -> pathlib.Path:
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    if not MODEL_PATH.exists():
        urllib.request.urlretrieve(MODEL_URL, MODEL_PATH)
    return MODEL_PATH


def _create_face_detector():
    # Legacy support for older mediapipe builds.
    if hasattr(mp, "solutions"):
        mp_face_mesh = mp.solutions.face_mesh
        return mp_face_mesh.FaceMesh(
            static_image_mode=False,
            max_num_faces=1,
            refine_landmarks=True,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5,
        )

    # New mediapipe Tasks API path.
    from mediapipe.tasks import python as mp_python
    from mediapipe.tasks.python import vision

    options = vision.FaceLandmarkerOptions(
        base_options=mp_python.BaseOptions(model_asset_path=str(_ensure_model())),
        running_mode=vision.RunningMode.IMAGE,
        num_faces=1,
        min_face_detection_confidence=0.5,
        min_face_presence_confidence=0.5,
        min_tracking_confidence=0.5,
    )
    return vision.FaceLandmarker.create_from_options(options)


class AttentionEngine:
    def __init__(self) -> None:
        self.detector = _create_face_detector()
        self.prev_direction = "Center"
        self.unstable_count = 0

    @staticmethod
    def _decode_data_url(image_data: str) -> np.ndarray:
        if "," in image_data:
            image_data = image_data.split(",", 1)[1]
        decoded = base64.b64decode(image_data)
        np_arr = np.frombuffer(decoded, np.uint8)
        frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        if frame is None:
            raise ValueError("Invalid image payload")
        return frame

    @staticmethod
    def _head_direction(landmarks: List[Tuple[float, float]], width: int) -> Tuple[str, float]:
        left_eye = landmarks[33]
        right_eye = landmarks[263]
        nose_tip = landmarks[1]
        eye_center_x = (left_eye[0] + right_eye[0]) / 2.0
        delta = (nose_tip[0] - eye_center_x) * width

        if delta < -18:
            return "Left", delta
        if delta > 18:
            return "Right", delta
        return "Center", delta

    def _extract_landmarks(self, rgb: np.ndarray) -> List[Tuple[float, float]]:
        points: List[Tuple[float, float]] = []
        if hasattr(mp, "solutions"):
            result = self.detector.process(rgb)
            if result.multi_face_landmarks:
                points = [(p.x, p.y) for p in result.multi_face_landmarks[0].landmark]
        else:
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
            result = self.detector.detect(mp_image)
            if result.face_landmarks:
                points = [(p.x, p.y) for p in result.face_landmarks[0]]
        return points

    def analyze(self, image_data: str) -> Dict:
        frame = self._decode_data_url(image_data)
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        landmarks = self._extract_landmarks(rgb)

        if not landmarks:
            self.unstable_count = min(self.unstable_count + 1, 20)
            return {
                "state": "Not Present",
                "focus_score": 0,
                "face_present": False,
                "head_direction": "Unknown",
                "distraction_events": self.unstable_count,
            }

        width = frame.shape[1]
        direction, _ = self._head_direction(landmarks, width)
        if direction != self.prev_direction:
            self.unstable_count += 1
        self.prev_direction = direction

        if direction == "Center":
            state = "Focused"
            focus = max(72, 95 - min(self.unstable_count, 20))
        else:
            state = "Distracted"
            focus = max(25, 50 - min(self.unstable_count * 2, 20))

        return {
            "state": state,
            "focus_score": int(np.clip(focus, 0, 100)),
            "face_present": True,
            "head_direction": direction,
            "distraction_events": self.unstable_count,
        }
