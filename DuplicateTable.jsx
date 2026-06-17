import { formatBytes } from "../lib/formatters";

export default function DuplicateTable({ duplicateGroups }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-zinc-950/70 p-5 shadow-glass">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Duplicate Files Found</h2>
          <p className="text-sm text-zinc-400">Grouped by exact filename match.</p>
        </div>
        <span className="text-sm text-zinc-500">{duplicateGroups.length.toLocaleString()} duplicate filename groups</span>
      </div>

      <div className="max-h-[420px] overflow-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="sticky top-0 bg-zinc-900 text-xs uppercase tracking-[0.18em] text-zinc-400">
            <tr>
              <th className="px-4 py-3">Filename</th>
              <th className="px-4 py-3">Copies</th>
              <th className="px-4 py-3">Redundant Copies</th>
              <th className="px-4 py-3">Storage Saved</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 bg-black/20 text-zinc-200">
            {duplicateGroups.length ? (
              duplicateGroups.map((group) => (
                <tr key={group.name}>
                  <td className="max-w-[360px] truncate px-4 py-3 font-mono text-xs text-white" title={group.name}>
                    {group.name}
                  </td>
                  <td className="px-4 py-3">{group.copies}</td>
                  <td className="px-4 py-3">{group.duplicate_copies}</td>
                  <td className="px-4 py-3 text-emerald-200">{formatBytes(group.storage_saved_bytes)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-4 py-8 text-center text-zinc-500" colSpan="4">
                  No duplicate filenames were detected.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
