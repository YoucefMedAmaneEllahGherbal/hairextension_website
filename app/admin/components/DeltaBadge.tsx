export function DeltaBadge({
  delta,
  suffix,
}: {
  delta: number | null;
  suffix?: string;
}) {
  if (delta === null) {
    return (
      <span className="rounded-full bg-beige px-2 py-0.5 text-[0.7rem] font-semibold text-muted">
        Nouveau
      </span>
    );
  }

  const positive = delta >= 0;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.7rem] font-semibold ${
        positive ? "bg-emerald-50 text-emerald-700" : "bg-rose/20 text-rose-dark"
      }`}
    >
      <span aria-hidden>{positive ? "↑" : "↓"}</span>
      {positive ? "+" : ""}
      {delta.toFixed(1).replace(".", ",")} %
      {suffix && <span className="font-normal opacity-70">{suffix}</span>}
    </span>
  );
}
