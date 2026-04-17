import React from "react";

function SuggestionPanel({ recommendation, state, headDirection }) {
  return (
    <div className="card suggestion-card">
      <p className="card-title">AI Suggestions</p>
      <p className="suggestion-text">{recommendation}</p>
      <div className="tag-row">
        <span className="tag">{state}</span>
        <span className="tag">Head: {headDirection}</span>
      </div>
    </div>
  );
}

export default SuggestionPanel;
