import React, { useEffect, useRef } from "react";
import MetricCard from "../components/MetricCard";
import { useSession } from "../context/SessionContext";

function Dashboard() {
  const {
    stream,
    sessionRunning,
    focusScore,
    memoryScore,
    state,
    suggestion,
    sessionLabel,
    distractionEvents,
    attachVideoElement,
    startSession,
    stopSession,
  } = useSession();

  const videoRef = useRef(null);

  useEffect(() => {
    attachVideoElement(videoRef.current);
  }, [attachVideoElement]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream || null;
    }
  }, [stream]);

  return (
    <section className="page-fade-in">
      <div className="hero">
        <h1>Dashboard</h1>
        <p>Session controls, live camera, and real-time cognitive metrics.</p>
      </div>

      <div className="controls-row">
        <button className="btn btn-primary" onClick={startSession} disabled={sessionRunning}>
          Start Session
        </button>
        <button className="btn btn-danger" onClick={stopSession} disabled={!sessionRunning}>
          Stop Session
        </button>
      </div>

      <div className="dashboard-grid">
        <div className="card glass camera-card">
          <p className="label">Live Camera Feed</p>
          <div className="camera-frame">
            <video ref={videoRef} autoPlay muted playsInline className="camera-video" />
            {!sessionRunning ? <div className="camera-overlay">Session inactive</div> : null}
          </div>
        </div>

        <div className="metrics-column">
          <MetricCard label="Focus Score" value={Math.round(focusScore)} tone="gold" />
          <MetricCard label="Memory Score" value={Math.round(memoryScore)} tone="amber" />
          <MetricCard label="Session Time" value={sessionLabel} tone="light" />
        </div>

        <div className="card glass suggestion-card">
          <p className="label">AI Suggestions</p>
          <p className="suggestion">{suggestion}</p>
          <div className="status-group">
            <span className="status-pill">{state}</span>
            <span className="status-pill">Distractions: {distractionEvents}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Dashboard;
