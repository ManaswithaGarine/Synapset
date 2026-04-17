import React from "react";

function ChatBubble({ role, text, typing = false }) {
  return (
    <div className={`chat-bubble ${role}`}>
      {typing ? <span className="typing-dot">typing...</span> : text}
    </div>
  );
}

export default ChatBubble;
