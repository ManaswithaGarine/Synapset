import React, { useEffect, useState } from "react";

function MetricCard({ label, value, suffix = "", tone = "gold" }) {
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    setPulse(true);
    const timer = setTimeout(() => setPulse(false), 280);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className={`metric-card glass tone-${tone} ${pulse ? "pulse" : ""}`}>
      <p className="metric-label">{label}</p>
      <p className="metric-number">
        {value}
        {suffix}
      </p>
    </div>
  );
}

export default MetricCard;
