from typing import Dict

from fastapi import APIRouter


router = APIRouter()


@router.get("/drawing/config")
def drawing_config() -> Dict:
    return {
        "mode": "air_drawing",
        "landmark_index": 8,
        "smoothing_hint": "frontend_moving_average",
        "status": "ready",
    }
