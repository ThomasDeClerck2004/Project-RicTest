interface MetricCardProps {
  label: string;
  unit: string;
  value?: number;
  isActive: boolean;
}

export function MetricCard({ label, unit, value, isActive }: MetricCardProps) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p
        className={`mt-2 text-3xl font-semibold tabular-nums ${
          isActive ? "animate-pulse" : ""
        }`}
      >
        {value === undefined ? "-" : value.toFixed(1)}
        <span className="ml-1 text-base font-normal text-slate-400">
          {unit}
        </span>
      </p>
    </div>
  );
}