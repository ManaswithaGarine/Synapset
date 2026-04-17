from __future__ import annotations

import base64
import pathlib
import urllib.request
from typing import Dict, List, Tuple

import cv2
import mediapipe as mp
import numpy as np
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel


router = APIRouter()
MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task"
MODEL_PATH = pathlib.Path(__file__).resolve().parent.parent / "models" / "face_landmarker.task"


def _ensure_model() -> pathlib.Path:
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    if not MODEL_PATH.exists():
        urllib.request.urlretrieve(MODEL_URL, MODEL_PATH)
    return MODEL_PATH


def _create_face_detector():
    # Prefer legacy API if present; fallback to modern MediaPipe Tasks API.
    if hasattr(mp, "solutions"):
        mp_face_mesh = mp.solutions.face_mesh
        return mp_face_mesh.FaceMesh(
            static_image_mode=False,
            max_num_faces=1,
            refine_landmarks=True,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5,
        )

    from mediapipe.tasks import python as mp_python
    from mediapipe.tasks.python import vision

    base_options = mp_python.BaseOptions(model_asset_path=str(_ensure_model()))
    options = vision.FaceLandmarkerOptions(
        base_options=base_options,
        running_mode=vision.RunningMode.IMAGE,
        num_faces=1,
        min_face_detection_confidence=0.5,
        min_face_presence_confidence=0.5,
        min_tracking_confidence=0.5,
    )
    return vision.FaceLandmarker.create_from_options(options)


face_detector = _create_face_detector()


class AttentionRequest(BaseModel):
    image: str


def _decode_data_url(image_data: str) -> np.ndarray:
    if "," in image_data:
        image_data = image_data.split(",", 1)[1]
    decoded = base64.b64decode(image_data)
    np_arr = np.frombuffer(decoded, np.uint8)
    frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    if frame is None:
        raise ValueError("Invalid image payload.")
    return frame


def _compute_head_direction(landmarks: List[Tuple[float, float]], width: int) -> Tuple[str, float]:
    left_eye = landmarks[33]
    right_eye = landmarks[263]
    nose_tip = landmarks[1]

    eye_center_x = (left_eye[0] + right_eye[0]) / 2.0
    nose_x = nose_tip[0]
    horizontal_delta = (nose_x - eye_center_x) * width

    if horizontal_delta < -16:
        return "Left", horizontal_delta
    if horizontal_delta > 16:
        return "Right", horizontal_delta
    return "Center", horizontal_delta


def _classify_attention(direction: str) -> Tuple[str, int]:
    if direction == "Center":
        return "Focused", 90
    if direction in {"Left", "Right"}:
        return "Distracted", 45
    return "Not Present", 0


@router.post("/attention")
def detect_attention(payload: AttentionRequest) -> Dict:
    try:
        frame = _decode_data_url(payload.image)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

    landmarks: List[Tuple[float, float]] = []
    if hasattr(mp, "solutions"):
        result = face_detector.process(rgb)
        if result.multi_face_landmarks:
            lm = result.multi_face_landmarks[0].landmark
            landmarks = [(point.x, point.y) for point in lm]
    else:
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        detection = face_detector.detect(mp_image)
        if detection.face_landmarks:
            lm = detection.face_landmarks[0]
            landmarks = [(point.x, point.y) for point in lm]

    if not landmarks:
        return {
            "state": "Not Present",
            "focus_score": 0,
            "face_present": False,
            "head_direction": "Unknown",
        }

    h, w, _ = frame.shape
    head_direction, _ = _compute_head_direction(landmarks, w)
    state, focus_score = _classify_attention(head_direction)

    return {
        "state": state,
        "focus_score": int(np.clip(focus_score, 0, 100)),
        "face_present": True,
        "head_direction": head_direction,
    }
