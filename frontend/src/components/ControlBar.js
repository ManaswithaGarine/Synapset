import React from "react";

function ControlBar({
  isSessionRunning,
  onStart,
  onStop,
  onClearDrawing,
  onRevisionBoost,
}) {
  return (
    <div className="control-bar">
      <button className="btn btn-primary" onClick={onStart} disabled={isSessionRunning}>
        Start Session
      </button>
      <button className="btn btn-danger" onClick={onStop} disabled={!isSessionRunning}>
        Stop Session
      </button>
      <button className="btn btn-secondary" onClick={onClearDrawing}>
        Clear Drawing
      </button>
      <button className="btn btn-secondary" onClick={onRevisionBoost} disabled={!isSessionRunning}>
        Revision Boost
      </button>
    </div>
  );
}

export default ControlBar;
