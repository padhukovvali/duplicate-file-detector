import { formatTime } from "../lib/formatters";

export default function AlgorithmTable({ algorithms }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-zinc-950/70 p-5 shadow-glass">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Algorithm Performance</h2>
          <p className="text-sm text-zinc-400">Measured by the Flask API using time.perf_counter().</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/10">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-white/[0.06] text-xs uppercase tracking-[0.18em] text-zinc-400">
            <tr>
              <th className="px-4 py-3">Algorithm</th>
              <th className="px-4 py-3">Technique</th>
              <th className="px-4 py-3">Complexity</th>
              <th className="px-4 py-3">Duplicate Names</th>
              <th className="px-4 py-3">Execution Time</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 bg-black/20 text-zinc-200">
            {algorithms.map((algorithm) => (
              <tr key={algorithm.label} className={algorithm.is_fastest ? "bg-emerald-400/10" : ""}>
                <td className="px-4 py-4 font-semibold text-white">{algorithm.label}</td>
                <td className="px-4 py-4 text-zinc-400">{techniqueFor(algorithm.label)}</td>
                <td className="px-4 py-4 font-mono text-cyan-200">{algorithm.complexity}</td>
                <td className="px-4 py-4">{algorithm.duplicate_file_count}</td>
                <td className="px-4 py-4">{formatTime(algorithm.execution_time_ms)}</td>
                <td className="px-4 py-4">
                  {algorithm.is_fastest ? (
                    <span className="rounded-full border border-emerald-300/30 bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-200">
                      Fastest
                    </span>
                  ) : (
                    <span className="text-zinc-500">Compared</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function techniqueFor(label) {
  if (label.includes("Brute")) return "Nested loops";
  if (label.includes("Merge")) return "Custom merge sort, then scan";
  return "Python set lookup";
}
