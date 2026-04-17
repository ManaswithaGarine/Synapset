import React from "react";
import ChartComponent from "../components/ChartComponent";
import { useSession } from "../context/SessionContext";

function GraphPage() {
  const { graphLabels, focusSeries, memorySeries, sessionRunning, sessionLabel } = useSession();

  return (
    <section className="page-fade-in">
      <div className="hero">
        <h1>Graph</h1>
        <p>Real-time focus and memory trend visualization.</p>
      </div>

      <div className="card glass graph-page-card">
        <div className="graph-header-row">
          <span className="status-pill">{sessionRunning ? "Session Live" : "Session Stopped"}</span>
          <span className="status-pill">Elapsed: {sessionLabel}</span>
        </div>
        <ChartComponent labels={graphLabels} focusSeries={focusSeries} memorySeries={memorySeries} />
      </div>
    </section>
  );
}

export default GraphPage;
