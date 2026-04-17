from __future__ import annotations

import time
from typing import Dict

from fastapi import APIRouter
from pydantic import BaseModel


router = APIRouter()


class BrainState:
    def __init__(self) -> None:
        self.memory_level = 60.0
        self.session_seconds = 0.0
        self.last_tick = time.time()
        self.focus_score = 0.0

    def update(self, focus_score: float, revision_boost: bool = False) -> Dict:
        now = time.time()
        dt = max(now - self.last_tick, 0.1)
        self.last_tick = now
        self.session_seconds += dt
        self.focus_score = max(0.0, min(100.0, focus_score))

        if self.focus_score >= 70:
            self.memory_level += 0.09 * dt * (self.focus_score / 100.0)
        elif self.focus_score >= 35:
            self.memory_level -= 0.07 * dt
        else:
            self.memory_level -= 0.15 * dt

        # Longer sessions naturally increase forgetting pressure.
        session_decay = min(self.session_seconds / 3600.0, 1.0) * 0.03 * dt
        self.memory_level -= session_decay

        if revision_boost:
            self.memory_level += 12.0

        self.memory_level = max(0.0, min(100.0, self.memory_level))

        recommendation = self._recommendation()
        return {
            "memory_level": round(self.memory_level, 2),
            "session_time_sec": int(self.session_seconds),
            "focus_score": round(self.focus_score, 2),
            "recommendation": recommendation,
        }

    def reset(self) -> Dict:
        self.memory_level = 60.0
        self.session_seconds = 0.0
        self.last_tick = time.time()
        self.focus_score = 0.0
        return self.update(0.0, revision_boost=False)

    def _recommendation(self) -> str:
        if self.focus_score < 35:
            return "Focus dropping, take a short break and reset."
        if self.memory_level < 40:
            return "Memory level is low, revise now for better retention."
        if self.focus_score > 75 and self.memory_level > 65:
            return "Great focus and retention. Keep going!"
        if self.session_seconds > 3000:
            return "Long session detected. Do a quick recap."
        return "Good progress. Stay consistent and keep learning."


brain_state = BrainState()


class BrainUpdateRequest(BaseModel):
    focus_score: float
    revision_boost: bool = False


@router.post("/brain/update")
def update_brain(payload: BrainUpdateRequest) -> Dict:
    return brain_state.update(
        focus_score=payload.focus_score,
        revision_boost=payload.revision_boost,
    )


@router.post("/brain/reset")
def reset_brain() -> Dict:
    return brain_state.reset()
