import React, { useMemo } from "react";
import ChartComponent from "../components/ChartComponent";
import MetricCard from "../components/MetricCard";
import { useSession } from "../context/SessionContext";

function formatDuration(totalSec) {
  const mm = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const ss = String(totalSec % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function longestFocusedStreak(states) {
  let maxStreak = 0;
  let current = 0;
  states.forEach((item) => {
    if (item === "Focused") {
      current += 1;
      maxStreak = Math.max(maxStreak, current);
    } else {
      current = 0;
    }
  });
  return maxStreak;
}

function Insights() {
  const {
    focusSeries,
    memorySeries,
    graphLabels,
    stateSeries,
    sessionSeconds,
    distractionEvents,
    sessionHistory,
  } = useSession();

  const metrics = useMemo(() => {
    const avgFocus = focusSeries.length
      ? Math.round(focusSeries.reduce((sum, score) => sum + score, 0) / focusSeries.length)
      : 0;
    return {
      avgFocus,
      totalTime: formatDuration(sessionSeconds),
      distractions: distractionEvents,
      streak: longestFocusedStreak(stateSeries),
    };
  }, [focusSeries, sessionSeconds, distractionEvents, stateSeries]);

  const analysis = useMemo(() => {
    if (!focusSeries.length) {
      return [
        "Start a session to generate personalized performance insights.",
        "Insights will update using real-time focus and memory data.",
      ];
    }

    const firstHalf = focusSeries.slice(0, Math.max(1, Math.floor(focusSeries.length / 2)));
    const secondHalf = focusSeries.slice(Math.max(1, Math.floor(focusSeries.length / 2)));
    const avgFirst = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const avgSecond = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

    const insights = [];
    if (avgFirst > avgSecond + 5) {
      insights.push("Your focus was strongest in the first half of the session.");
    } else if (avgSecond > avgFirst + 5) {
      insights.push("Your focus improved as the session progressed.");
    } else {
      insights.push("Your focus remained fairly stable throughout this session.");
    }

    if (distractionEvents > Math.max(5, focusSeries.length * 0.3)) {
      insights.push("Distraction spikes increased in the later part of this session.");
    } else {
      insights.push("Distraction rate stayed controlled for most of the session.");
    }

    const memoryTrend = memorySeries.length > 1 ? memorySeries[memorySeries.length - 1] - memorySeries[0] : 0;
    if (memoryTrend > 1.5) {
      insights.push("Memory retention trend is positive; your current strategy is working.");
    } else if (memoryTrend < -1.5) {
      insights.push("Memory trend declined; include short revision checkpoints.");
    } else {
      insights.push("Memory trend is neutral; maintain pace and add recap moments.");
    }

    return insights;
  }, [focusSeries, memorySeries, distractionEvents]);

  const recommendations = useMemo(() => {
    const list = [];
    if (metrics.avgFocus < 60) {
      list.push("Use a 25/5 study cycle and remove notifications during focus blocks.");
    } else {
      list.push("Maintain your current rhythm and schedule a short review every 30 minutes.");
    }
    if (metrics.distractions > 8) {
      list.push("Reduce distractions after 15 minutes with a quick breathing reset.");
    }
    if (sessionSeconds > 1500) {
      list.push("Take a 5-minute break every 25-30 minutes to sustain concentration.");
    }
    list.push("Revise key topics at the end of each session to lock in memory gains.");
    return list;
  }, [metrics.avgFocus, metrics.distractions, sessionSeconds]);

  return (
    <section className="page-fade-in">
      <div className="hero">
        <h1>Performance Insights</h1>
        <p>Data-driven analysis of your session behavior and actionable recommendations.</p>
      </div>

      <div className="insights-top-grid">
        <MetricCard label="Average Focus Score" value={metrics.avgFocus} suffix="%" tone="gold" />
        <MetricCard label="Total Session Time" value={metrics.totalTime} tone="light" />
        <MetricCard label="Number of Distractions" value={metrics.distractions} tone="amber" />
        <MetricCard label="Longest Focus Streak" value={`${metrics.streak}s`} tone="gold" />
      </div>

      <div className="insights-content-grid">
        <div className="card glass insights-section">
          <p className="label">Performance Analysis</p>
          <ul className="insight-list">
            {analysis.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="card glass insights-section">
          <p className="label">Recommended Actions</p>
          <ul className="insight-list">
            {recommendations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card glass insights-section">
        <p className="label">Focus Timeline (Green = Focused, Red = Distracted)</p>
        <ChartComponent
          mode="timeline"
          labels={graphLabels}
          stateSeries={stateSeries}
          focusSeries={focusSeries}
          memorySeries={memorySeries}
        />
      </div>

      <div className="card glass insights-section">
        <p className="label">Session History</p>
        {sessionHistory.length ? (
          <div className="history-table">
            <div className="history-row history-head">
              <span>Date</span>
              <span>Avg Focus</span>
              <span>Duration</span>
              <span>Distractions</span>
            </div>
            {sessionHistory.map((item) => (
              <div className="history-row" key={item.id}>
                <span>{item.date}</span>
                <span>{item.avgFocus}%</span>
                <span>{formatDuration(item.durationSec)}</span>
                <span>{item.distractions}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-note">No completed sessions yet. Stop at least one session to log history.</p>
        )}
      </div>
    </section>
  );
}

export default Insights;
