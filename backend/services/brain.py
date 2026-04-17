from __future__ import annotations

import time
from typing import Dict


class BrainEngine:
    def __init__(self) -> None:
        self.memory = 60.0
        self.session_seconds = 0.0
        self.last_tick = time.time()
        self.distraction_events = 0

    def reset(self) -> Dict:
        self.memory = 60.0
        self.session_seconds = 0.0
        self.distraction_events = 0
        self.last_tick = time.time()
        return self.status(0.0, "Not Present")

    def update(self, focus_score: float, state: str) -> Dict:
        now = time.time()
        dt = max(now - self.last_tick, 0.2)
        self.last_tick = now
        self.session_seconds += dt

        if state == "Focused":
            self.memory += 0.12 * dt * (focus_score / 100.0)
        elif state == "Distracted":
            self.memory -= 0.20 * dt
            self.distraction_events += 1
        else:
            self.memory -= 0.28 * dt

        # Base forgetting pressure over time.
        self.memory -= 0.03 * dt
        self.memory = max(0.0, min(100.0, self.memory))
        return self.status(focus_score, state)

    def status(self, focus_score: float, state: str) -> Dict:
        return {
            "memory_score": round(self.memory, 2),
            "focus_score": round(max(0.0, min(100.0, focus_score)), 2),
            "state": state,
            "session_time_sec": int(self.session_seconds),
            "distraction_events": int(self.distraction_events),
            "suggestion": self._suggestion(focus_score),
        }

    def _suggestion(self, focus_score: float) -> str:
        if focus_score < 35:
            return "Attention is low. Take a 2-minute break and restart."
        if self.memory < 40:
            return "Memory score is dropping. Revise key points now."
        if self.session_seconds > 1800:
            return "Long session detected. Do a quick recap cycle."
        if focus_score > 75 and self.memory > 60:
            return "Great concentration. Continue this learning block."
        return "Steady progress. Keep your posture and eyes on screen."
