import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  ArcElement,
} from "chart.js";
import { Bar, Pie } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const gridColor = "rgba(255,255,255,0.08)";
const textColor = "rgba(244,244,245,0.75)";

export default function ChartsPanel({ algorithms, summary }) {
  const barData = {
    labels: algorithms.map((algorithm) => algorithm.label),
    datasets: [
      {
        label: "Execution time (ms)",
        data: algorithms.map((algorithm) => algorithm.execution_time_ms),
        backgroundColor: ["rgba(251, 113, 133, 0.85)", "rgba(34, 211, 238, 0.85)", "rgba(52, 211, 153, 0.85)"],
        borderRadius: 8,
      },
    ],
  };

  const pieData = {
    labels: ["Unique files", "Duplicate copies"],
    datasets: [
      {
        data: [summary.unique_files, summary.duplicate_count],
        backgroundColor: ["rgba(34, 211, 238, 0.88)", "rgba(251, 191, 36, 0.9)"],
        borderColor: "rgba(9,9,11,0.95)",
        borderWidth: 3,
      },
    ],
  };

  return (
    <section className="grid gap-5 xl:grid-cols-[1.4fr_0.9fr]">
      <div className="rounded-2xl border border-white/10 bg-zinc-950/70 p-5 shadow-glass">
        <h2 className="text-lg font-semibold text-white">Execution Time Comparison</h2>
        <div className="mt-5 h-80">
          <Bar
            data={barData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { labels: { color: textColor } },
                tooltip: { backgroundColor: "rgba(24,24,27,0.96)" },
              },
              scales: {
                x: { ticks: { color: textColor }, grid: { color: "transparent" } },
                y: { ticks: { color: textColor }, grid: { color: gridColor }, beginAtZero: true },
              },
            }}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-zinc-950/70 p-5 shadow-glass">
        <h2 className="text-lg font-semibold text-white">Duplicate vs Unique</h2>
        <div className="mt-5 h-80">
          <Pie
            data={pieData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { position: "bottom", labels: { color: textColor, padding: 18 } },
                tooltip: { backgroundColor: "rgba(24,24,27,0.96)" },
              },
            }}
          />
        </div>
      </div>
    </section>
  );
}
