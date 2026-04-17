import React, { createContext, useContext, useMemo, useRef, useState } from "react";
import axios from "axios";

const API_BASE = "http://127.0.0.1:8000/api";
const MAX_POINTS = 60;
const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [stream, setStream] = useState(null);
  const [sessionRunning, setSessionRunning] = useState(false);
  const [focusScore, setFocusScore] = useState(0);
  const [memoryScore, setMemoryScore] = useState(60);
  const [state, setState] = useState("Not Present");
  const [suggestion, setSuggestion] = useState("Start a session to begin tracking.");
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [distractionEvents, setDistractionEvents] = useState(0);
  const [graphLabels, setGraphLabels] = useState([]);
  const [focusSeries, setFocusSeries] = useState([]);
  const [memorySeries, setMemorySeries] = useState([]);
  const [stateSeries, setStateSeries] = useState([]);
  const [sessionHistory, setSessionHistory] = useState([]);

  const pollingRef = useRef(null);
  const videoRef = useRef(null);
  const requestInFlightRef = useRef(false);

  const attachVideoElement = (element) => {
    videoRef.current = element;
    if (element) {
      element.srcObject = stream || null;
    }
  };

  const appendSeries = (timeLabel, focus, memory, attentionState) => {
    setGraphLabels((prev) => [...prev, timeLabel].slice(-MAX_POINTS));
    setFocusSeries((prev) => [...prev, focus].slice(-MAX_POINTS));
    setMemorySeries((prev) => [...prev, memory].slice(-MAX_POINTS));
    setStateSeries((prev) => [...prev, attentionState].slice(-MAX_POINTS));
  };

  const tick = async () => {
    if (requestInFlightRef.current || !videoRef.current || videoRef.current.readyState < 2) return;
    requestInFlightRef.current = true;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const image = canvas.toDataURL("image/jpeg", 0.72);

      const { data } = await axios.post(`${API_BASE}/session/tick`, { image });
      const attention = data.attention;
      const brain = data.brain;
      setState(attention.state);
      setFocusScore(attention.focus_score);
      setMemoryScore(brain.memory_score);
      setSessionSeconds(brain.session_time_sec);
      setDistractionEvents(brain.distraction_events);
      setSuggestion(brain.suggestion);
      appendSeries(
        new Date().toLocaleTimeString([], { minute: "2-digit", second: "2-digit" }),
        attention.focus_score,
        brain.memory_score,
        attention.state
      );
    } catch (error) {
      setSuggestion("Tracking interrupted. Check camera and backend connection.");
    } finally {
      requestInFlightRef.current = false;
    }
  };

  const startSession = async () => {
    if (sessionRunning) return;
    const media = await navigator.mediaDevices.getUserMedia({
      video: { width: 960, height: 540 },
      audio: false,
    });

    setGraphLabels([]);
    setFocusSeries([]);
    setMemorySeries([]);
    setStateSeries([]);
    setStream(media);
    setSessionRunning(true);
    if (videoRef.current) {
      videoRef.current.srcObject = media;
    }

    await axios.post(`${API_BASE}/session/start`);
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
    }
    pollingRef.current = setInterval(tick, 1000);
  };

  const stopSession = async () => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
    if (sessionSeconds > 0 && focusSeries.length > 0) {
      const averageFocus =
        focusSeries.reduce((sum, current) => sum + current, 0) / focusSeries.length;
      setSessionHistory((prev) => [
        {
          id: Date.now(),
          date: new Date().toLocaleString(),
          avgFocus: Math.round(averageFocus),
          durationSec: sessionSeconds,
          distractions: distractionEvents,
        },
        ...prev,
      ].slice(0, 8));
    }
    setStream(null);
    setSessionRunning(false);
    requestInFlightRef.current = false;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    try {
      await axios.post(`${API_BASE}/session/stop`);
    } catch (error) {
      // no-op
    }
  };

  const sessionLabel = useMemo(() => {
    const mm = String(Math.floor(sessionSeconds / 60)).padStart(2, "0");
    const ss = String(sessionSeconds % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }, [sessionSeconds]);

  const value = {
    stream,
    sessionRunning,
    focusScore,
    memoryScore,
    state,
    suggestion,
    sessionSeconds,
    sessionLabel,
    distractionEvents,
    graphLabels,
    focusSeries,
    memorySeries,
    stateSeries,
    sessionHistory,
    attachVideoElement,
    startSession,
    stopSession,
  };

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within SessionProvider");
  }
  return context;
}
