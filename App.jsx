import { useMemo, useState } from "react";
import AlgorithmTable from "./components/AlgorithmTable";
import ChartsPanel from "./components/ChartsPanel";
import DuplicateTable from "./components/DuplicateTable";
import InputPanel from "./components/InputPanel";
import MetricCard from "./components/MetricCard";
import { formatBytes, parseManualFileList } from "./lib/formatters";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5001";

const starterFiles = [
  "capstone-demo.mp4",
  "final-report.pdf",
  "dataset-export.csv",
  "final-report.pdf",
  "lab-screenshot.png",
  "capstone-demo.mp4",
  "presentation-v1.pptx",
  "references.docx",
].join("\n");

export default function App() {
  const [fileText, setFileText] = useState(starterFiles);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const files = useMemo(() => parseManualFileList(fileText), [fileText]);

  async function analyzeFiles(nextFiles = files) {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files: nextFiles }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed.");
      }

      setResult(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function loadSampleDataset() {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/sample`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load the sample dataset.");
      }

      const sampleNames = data.files.map((file) => file.name);
      setFileText(sampleNames.join("\n"));
      await analyzeFiles(data.files);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }

  const summary = result?.summary;

  return (
    <main className="min-h-screen bg-[#050507] text-zinc-100">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_36%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.10),transparent_32%),linear-gradient(180deg,#101014_0%,#050507_52%)]" />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-6 rounded-3xl border border-white/10 bg-white/[0.055] p-5 shadow-glass backdrop-blur">
          <div className="mb-5 flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-rose-400" />
            <span className="h-3 w-3 rounded-full bg-amber-300" />
            <span className="h-3 w-3 rounded-full bg-emerald-400" />
            <span className="ml-3 text-xs font-medium uppercase tracking-[0.22em] text-zinc-500">macOS utility console</span>
          </div>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.26em] text-cyan-200">University Project Expo</p>
              <h1 className="mt-3 max-w-4xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Smart Duplicate File Detector & Performance Analyzer
              </h1>
              <p className="mt-4 max-w-3xl text-base leading-7 text-zinc-400">
                Compare brute force, merge sort scanning, and hash set duplicate detection with live timing metrics.
              </p>
            </div>
            {result ? (
              <div className="rounded-2xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100">
                Fastest: <span className="font-bold">{result.fastest_algorithm.label}</span>
              </div>
            ) : null}
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
          <InputPanel
            fileText={fileText}
            setFileText={setFileText}
            fileCount={files.length}
            onAnalyze={() => analyzeFiles()}
            onLoadSample={loadSampleDataset}
            isLoading={isLoading}
            error={error}
          />

          <section className="space-y-6">
            {summary ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <MetricCard label="Total Files" value={summary.total_files.toLocaleString()} accent="bg-cyan-300" />
                  <MetricCard label="Duplicate Count" value={summary.duplicate_count.toLocaleString()} accent="bg-amber-300" helper="Redundant copies" />
                  <MetricCard label="Duplicate Percentage" value={`${summary.duplicate_percentage}%`} accent="bg-rose-300" />
                  <MetricCard label="Storage Saved" value={formatBytes(summary.storage_saved_bytes)} accent="bg-emerald-300" />
                </div>

                <ChartsPanel algorithms={result.algorithms} summary={summary} />
                <AlgorithmTable algorithms={result.algorithms} />
                <DuplicateTable duplicateGroups={result.duplicate_groups} />
              </>
            ) : (
              <section className="grid min-h-[560px] place-items-center rounded-2xl border border-white/10 bg-zinc-950/60 p-8 text-center shadow-glass">
                <div>
                  <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-3xl bg-cyan-300/10 text-3xl text-cyan-200">⌘</div>
                  <h2 className="text-2xl font-semibold text-white">Ready to analyze duplicates</h2>
                  <p className="mx-auto mt-3 max-w-xl text-zinc-400">
                    Run the starter data or load the 5000+ file sample dataset to see algorithm timing, duplicates, and storage impact.
                  </p>
                </div>
              </section>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
