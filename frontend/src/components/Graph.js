import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

function Graph({ labels, focusSeries, memorySeries }) {
  const data = {
    labels,
    datasets: [
      {
        label: "Focus",
        data: focusSeries,
        borderColor: "#22d3ee",
        backgroundColor: "#22d3ee33",
        tension: 0.25,
      },
      {
        label: "Memory",
        data: memorySeries,
        borderColor: "#a78bfa",
        backgroundColor: "#a78bfa33",
        tension: 0.25,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { min: 0, max: 100, ticks: { color: "#cbd5e1" } },
      x: { ticks: { color: "#94a3b8" } },
    },
    plugins: {
      legend: { labels: { color: "#e2e8f0" } },
    },
  };

  return (
    <div className="card graph-card">
      <p className="label">Live Focus / Memory Graph</p>
      <div className="graph-wrap">
        <Line data={data} options={options} />
      </div>
    </div>
  );
}

export default Graph;
