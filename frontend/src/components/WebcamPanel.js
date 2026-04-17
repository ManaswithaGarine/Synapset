import React, { useEffect, useRef } from "react";

function WebcamPanel({ stream, isRunning }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream || null;
    }
  }, [stream]);

  return (
    <div className="card camera-card">
      <p className="card-title">Live Camera</p>
      <div className="camera-frame">
        <video ref={videoRef} autoPlay muted playsInline className="camera-video" />
        {!isRunning && <div className="camera-overlay">Session stopped</div>}
      </div>
    </div>
  );
}

export default WebcamPanel;
