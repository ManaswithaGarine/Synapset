import React, { useEffect, useImperativeHandle, useRef } from "react";
import { Hands } from "@mediapipe/hands";
import { Camera } from "@mediapipe/camera_utils";

const AirDrawingCanvas = React.forwardRef(({ stream, isRunning }, ref) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const handsRef = useRef(null);
  const cameraRef = useRef(null);
  const lastPointRef = useRef(null);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !ctxRef.current) return;
    ctxRef.current.clearRect(0, 0, canvas.width, canvas.height);
    lastPointRef.current = null;
  };

  useImperativeHandle(ref, () => ({ clearCanvas }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#22d3ee";
    ctx.shadowColor = "#22d3ee";
    ctx.shadowBlur = 8;
    ctxRef.current = ctx;
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    video.srcObject = stream || null;

    if (!stream || !isRunning) {
      if (cameraRef.current) {
        cameraRef.current.stop();
        cameraRef.current = null;
      }
      return undefined;
    }

    const hands = new Hands({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });
    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 0,
      minDetectionConfidence: 0.6,
      minTrackingConfidence: 0.6,
    });

    hands.onResults((results) => {
      const canvas = canvasRef.current;
      const ctx = ctxRef.current;
      if (!canvas || !ctx) return;

      if (!results.multiHandLandmarks || !results.multiHandLandmarks.length) {
        lastPointRef.current = null;
        return;
      }

      const point = results.multiHandLandmarks[0][8];
      const x = (1 - point.x) * canvas.width;
      const y = point.y * canvas.height;
      const prev = lastPointRef.current;

      if (!prev) {
        lastPointRef.current = { x, y };
        return;
      }

      const smoothX = prev.x * 0.6 + x * 0.4;
      const smoothY = prev.y * 0.6 + y * 0.4;

      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(smoothX, smoothY);
      ctx.stroke();

      lastPointRef.current = { x: smoothX, y: smoothY };
    });

    const camera = new Camera(video, {
      onFrame: async () => {
        await hands.send({ image: video });
      },
      width: 960,
      height: 540,
    });

    handsRef.current = hands;
    cameraRef.current = camera;
    camera.start();

    return () => {
      if (cameraRef.current) {
        cameraRef.current.stop();
        cameraRef.current = null;
      }
      if (handsRef.current) {
        handsRef.current.close();
        handsRef.current = null;
      }
      lastPointRef.current = null;
    };
  }, [stream, isRunning]);

  return (
    <div className="card drawing-card">
      <p className="label">Air Drawing Canvas</p>
      <video ref={videoRef} autoPlay muted playsInline className="hidden-video" />
      <canvas ref={canvasRef} width={960} height={540} className="drawing-canvas" />
    </div>
  );
});

export default AirDrawingCanvas;
