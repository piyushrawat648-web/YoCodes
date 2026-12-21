export default function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-stroke bg-[#0b111c] p-4 md:p-4.25">
      <small className="mb-2 block text-[11px] font-semibold text-slate-400">
        {label}
      </small>
      <b className="font-display text-2xl">{value}</b>
    </div>
  );
}
