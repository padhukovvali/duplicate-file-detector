export default function MetricCard({ label, value, accent, helper }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-glass backdrop-blur">
      <div className={`mb-4 h-1 w-12 rounded-full ${accent}`} />
      <p className="text-sm font-medium text-zinc-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-white">{value}</p>
      {helper ? <p className="mt-2 text-xs text-zinc-500">{helper}</p> : null}
    </section>
  );
}
