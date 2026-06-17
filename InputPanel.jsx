import { useRef } from "react";
import { parseManualFileList } from "../lib/formatters";

export default function InputPanel({
  fileText,
  setFileText,
  fileCount,
  onAnalyze,
  onLoadSample,
  isLoading,
  error,
}) {
  const uploadRef = useRef(null);

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    const parsed = parseManualFileList(text);
    setFileText(parsed.join("\n"));
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-zinc-950/75 p-5 shadow-glass backdrop-blur">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">File Input</h2>
          <p className="text-sm text-zinc-400">Upload a text/CSV list or enter one filename per line.</p>
        </div>
        <span className="w-fit rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs font-medium text-zinc-300">
          {fileCount.toLocaleString()} files queued
        </span>
      </div>

      <div
        className="mb-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-600 bg-white/[0.035] px-5 py-7 text-center transition hover:border-cyan-300/60 hover:bg-cyan-300/[0.04]"
        onClick={() => uploadRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") uploadRef.current?.click();
        }}
      >
        <input ref={uploadRef} className="hidden" type="file" accept=".txt,.csv,.log" onChange={handleUpload} />
        <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-cyan-300/10 text-cyan-200">
          <span className="text-xl">+</span>
        </div>
        <p className="font-medium text-white">Upload filename dataset</p>
        <p className="mt-1 max-w-md text-sm text-zinc-500">Text and CSV files are parsed by line or comma.</p>
      </div>

      <textarea
        className="h-72 w-full resize-none rounded-2xl border border-white/10 bg-black/35 p-4 font-mono text-sm leading-6 text-zinc-200 outline-none transition placeholder:text-zinc-600 focus:border-cyan-300/60 focus:ring-4 focus:ring-cyan-300/10"
        placeholder={"project-report.pdf\nlecture-notes.docx\nproject-report.pdf\narchive.zip"}
        value={fileText}
        onChange={(event) => setFileText(event.target.value)}
      />

      {error ? (
        <div className="mt-4 rounded-xl border border-rose-300/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</div>
      ) : null}

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <button
          className="rounded-xl bg-cyan-300 px-4 py-3 text-sm font-bold text-zinc-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={onAnalyze}
          disabled={isLoading || fileCount === 0}
        >
          {isLoading ? "Analyzing..." : "Run Analysis"}
        </button>
        <button
          className="rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-50"
          onClick={onLoadSample}
          disabled={isLoading}
        >
          Load 5000+ Sample
        </button>
        <button
          className="rounded-xl border border-white/10 bg-transparent px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-white/[0.06]"
          onClick={() => setFileText("")}
        >
          Clear
        </button>
      </div>
    </section>
  );
}
