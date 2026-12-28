const SCALES_MBPS = [100, 250, 500, 1_000, 2_500, 10_000];
const ARC = "M 10 60 A 50 50 0 0 1 110 60";

export function Dial({ label, mbps }: { label: string; mbps?: number }) {
  const scale =
    SCALES_MBPS.find((limit) => (mbps ?? 0) <= limit) ?? SCALES_MBPS.at(-1)!;
  const percent = Math.min((mbps ?? 0) / scale, 1) * 100;

  return (
    <figure className="text-center">
      <svg viewBox="0 0 120 68" className="w-full" aria-hidden="true">
        <path d={ARC} fill="none" strokeWidth="10" className="stroke-slate-800" />
        <path
          d={ARC}
          fill="none"
          strokeWidth="10"
          pathLength="100"
          strokeDasharray={`${percent} 100`}
          className="stroke-orange-500 transition-all motion-reduce:transition-none"
        />
      </svg>
      <figcaption>
        <p className="text-3xl font-semibold tabular-nums">
          {mbps === undefined ? "-" : mbps.toFixed(1)}
        </p>
        <p className="text-sm text-slate-400">
          {label} Mbps (dial up to {scale})
        </p>
      </figcaption>
    </figure>
  );
}
