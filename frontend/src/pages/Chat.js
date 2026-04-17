import React, { useEffect, useRef, useState } from "react";
import ChatBubble from "../components/ChatBubble";

const presets = [
  {
    key: "focus",
    match: /focus|concentrate|attention/i,
    response: "Try a 25-minute deep-work block, phone on silent, and a 3-minute break after.",
  },
  {
    key: "study",
    match: /study|revision|memory/i,
    response: "Use active recall + spaced repetition. Review key points at 10 min, 1 day, and 3 days.",
  },
  {
    key: "stress",
    match: /stress|anxious|tired/i,
    response: "Take 5 deep breaths, stretch your neck, and use the Stress Buster page for 2 minutes.",
  },
];

function getReply(text) {
  const found = presets.find((item) => item.match.test(text));
  if (found) return found.response;
  return "Keep your study goals specific: define one chapter, one timer, and one recap checklist.";
}

function Chat() {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Ask me anything about focus, memory, or study planning." },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const logRef = useRef(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages, typing]);

  const send = async () => {
    const value = input.trim();
    if (!value) return;
    const userMessage = { role: "user", text: value };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setTyping(true);
    await new Promise((resolve) => setTimeout(resolve, 650));
    const botMessage = { role: "assistant", text: getReply(value) };
    setTyping(false);
    setMessages((prev) => [...prev, botMessage]);
  };

  return (
    <section>
      <div className="hero">
        <h1>AI Chat</h1>
        <p>Get instant study suggestions from the built-in assistant.</p>
      </div>

      <div className="card glass chat-card">
        <div ref={logRef} className="chat-log">
          {messages.map((msg, idx) => (
            <ChatBubble key={idx} role={msg.role} text={msg.text} />
          ))}
          {typing ? <ChatBubble role="assistant" typing /> : null}
        </div>
        <div className="chat-input-row">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => (e.key === "Enter" ? send() : null)}
            placeholder="Type: How to focus?"
            className="chat-input"
          />
          <button onClick={send} className="btn btn-primary">
            Send
          </button>
        </div>
      </div>
    </section>
  );
}

export default Chat;
