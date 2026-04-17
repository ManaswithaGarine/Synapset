import React from "react";

function Metrics({ focusScore, memoryScore, sessionLabel, distractionEvents, state }) {
  return (
    <section className="metrics-column">
      <div className="card metric-card">
        <p className="label">Focus Score</p>
        <p className="metric-value cyan">{Math.round(focusScore)}</p>
      </div>
      <div className="card metric-card">
        <p className="label">Memory Score</p>
        <p className="metric-value violet">{Math.round(memoryScore)}</p>
      </div>
      <div className="card metric-card">
        <p className="label">Session Time</p>
        <p className="metric-value green">{sessionLabel}</p>
      </div>
      <div className="card metric-card">
        <p className="label">State / Distractions</p>
        <p className="metric-subtext">{state}</p>
        <p className="metric-subtext">Events: {distractionEvents}</p>
      </div>
    </section>
  );
}

export default Metrics;
