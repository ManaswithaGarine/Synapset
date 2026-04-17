import React, { useEffect, useRef, useState } from "react";
import AirDrawingCanvas from "../components/AirDrawingCanvas";

function StressBuster() {
  const [stream, setStream] = useState(null);
  const [running, setRunning] = useState(false);
  const canvasRef = useRef(null);

  const start = async () => {
    if (running) return;
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { width: 960, height: 540 },
        audio: false,
      });
      setStream(media);
      setRunning(true);
    } catch (error) {
      // no-op
    }
  };

  const stop = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
    setStream(null);
    setRunning(false);
  };

  const clear = () => {
    if (canvasRef.current) {
      canvasRef.current.clearCanvas();
    }
  };

  useEffect(() => () => stop(), []);

  return (
    <section className="page-fade-in">
      <div className="hero">
        <h1>Stress Buster</h1>
        <p>Draw in air using your index finger and reset your focus.</p>
      </div>

      <div className="controls-row">
        <button className="btn btn-primary" onClick={start} disabled={running}>
          Start Air Drawing
        </button>
        <button className="btn btn-danger" onClick={stop} disabled={!running}>
          Stop
        </button>
        <button className="btn btn-secondary" onClick={clear}>
          Clear Canvas
        </button>
      </div>

      <AirDrawingCanvas ref={canvasRef} stream={stream} isRunning={running} />
    </section>
  );
}

export default StressBuster;
