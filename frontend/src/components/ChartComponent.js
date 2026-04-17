import React from "react";
import {
  BarElement,
  Chart as ChartJS,
  CategoryScale,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler);

function ChartComponent({ labels, focusSeries, memorySeries, mode = "trend", stateSeries = [] }) {
  if (mode === "timeline") {
    const timelineData = {
      labels,
      datasets: [
        {
          label: "Focus Timeline",
          data: stateSeries.map((stateValue) => (stateValue === "Focused" ? 1 : 0)),
          borderRadius: 4,
          backgroundColor: stateSeries.map((stateValue) =>
            stateValue === "Focused" ? "rgba(34,197,94,0.8)" : "rgba(239,68,68,0.8)"
          ),
        },
      ],
    };

    const timelineOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: "#f7e7c3" } },
        tooltip: {
          callbacks: {
            label: (ctx) => (ctx.raw === 1 ? "Focused" : "Distracted / Not Present"),
          },
        },
      },
      scales: {
        y: {
          min: 0,
          max: 1,
          ticks: {
            color: "#d7c79d",
            callback: (value) => (value === 1 ? "Focused" : "Distracted"),
          },
          grid: { color: "rgba(245,185,66,0.07)" },
        },
        x: { ticks: { color: "#b8a784", maxTicksLimit: 10 }, grid: { display: false } },
      },
    };

    return (
      <div className="chart-frame timeline-frame">
        <Bar data={timelineData} options={timelineOptions} />
      </div>
    );
  }

  const data = {
    labels,
    datasets: [
      {
        label: "Focus Score",
        data: focusSeries,
        borderColor: "#f5b942",
        backgroundColor: "rgba(245,185,66,0.18)",
        pointRadius: 2,
        pointHoverRadius: 3,
        borderWidth: 2.4,
        fill: true,
        tension: 0.36,
      },
      {
        label: "Memory Score",
        data: memorySeries,
        borderColor: "#ffe6a3",
        backgroundColor: "rgba(255,230,163,0.08)",
        pointRadius: 1.5,
        pointHoverRadius: 3,
        borderWidth: 2,
        fill: false,
        tension: 0.34,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { labels: { color: "#f7e7c3" } },
      tooltip: {
        backgroundColor: "#18140a",
        borderColor: "#f5b942",
        borderWidth: 1,
        titleColor: "#fff5d6",
        bodyColor: "#f8e9be",
      },
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        ticks: { color: "#d7c79d" },
        grid: { color: "rgba(245,185,66,0.09)" },
      },
      x: {
        ticks: { color: "#b8a784", maxTicksLimit: 8 },
        grid: { color: "rgba(245,185,66,0.05)" },
      },
    },
  };

  return (
    <div className="chart-frame">
      <Line data={data} options={options} />
    </div>
  );
}

export default ChartComponent;
