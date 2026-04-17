from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

try:
    from backend.services.attention import AttentionEngine
    from backend.services.brain import BrainEngine
except ImportError:
    from services.attention import AttentionEngine
    from services.brain import BrainEngine


app = FastAPI(title="AI Learning Brain Simulator API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

attention_engine = AttentionEngine()
brain_engine = BrainEngine()


class SessionTickPayload(BaseModel):
    image: str


@app.post("/api/session/start")
def start_session() -> dict:
    return brain_engine.reset()


@app.post("/api/session/stop")
def stop_session() -> dict:
    return {"status": "stopped"}


@app.post("/api/session/tick")
def session_tick(payload: SessionTickPayload) -> dict:
    try:
        attention = attention_engine.analyze(payload.image)
        brain = brain_engine.update(
            focus_score=attention["focus_score"],
            state=attention["state"],
        )
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Processing failed: {exc}") from exc

    return {
        "attention": attention,
        "brain": brain,
    }


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}
