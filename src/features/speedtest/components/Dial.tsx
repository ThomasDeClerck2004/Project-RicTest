const SCALES_MBPS = [100, 200, 400, 1_000, 2_000, 4_000, 10_000];
const TICK_FRACTIONS = [0, 0.25, 0.5, 0.75, 1];
const CENTER = { x: 90, y: 88 };
const ARC_RADIUS = 58;
const LABEL_RADIUS = 72;

const pointAt = (fraction: number, radius: number) => {
  const angle = Math.PI * (1 - fraction);
  return {
    x: CENTER.x + radius * Math.cos(angle),
    y: CENTER.y - radius * Math.sin(angle),
  };
};

const arcStart = pointAt(0, ARC_RADIUS);
const arcEnd = pointAt(1, ARC_RADIUS);
const ARC = `M ${arcStart.x} ${arcStart.y} A ${ARC_RADIUS} ${ARC_RADIUS} 0 0 1 ${arcEnd.x} ${arcEnd.y}`;

const labelAnchor = (fraction: number) =>
  fraction === 0.5 ? "middle" : fraction < 0.5 ? "end" : "start";

export function Dial({ label, mbps }: { label: string; mbps?: number }) {
  const speed = mbps ?? 0;
  const scale =
    SCALES_MBPS.find((limit) => speed <= limit) ?? SCALES_MBPS.at(-1)!;
  const percent = Math.min(speed / scale, 1) * 100;
  const reading = mbps === undefined ? "-" : mbps.toFixed(mbps < 100 ? 1 : 0);

  return (
    <figure className="mx-auto w-full max-w-72 text-center">
      <svg
        viewBox="0 0 180 100"
        role="img"
        aria-label={`${label}: ${mbps === undefined ? "not measured" : `${reading} Mbps`}`}
      >
        <g fill="none" strokeWidth="9" strokeLinecap="round">
          <path d={ARC} className="stroke-slate-800" />
          {percent > 0 && (
            <path
              d={ARC}
              pathLength="100"
              strokeDasharray={`${percent} 200`}
              className="stroke-orange-500 transition-all motion-reduce:transition-none"
            />
          )}
        </g>
        {TICK_FRACTIONS.map((fraction) => {
          const inner = pointAt(fraction, ARC_RADIUS + 7);
          const outer = pointAt(fraction, ARC_RADIUS + 10);
          const text = pointAt(fraction, LABEL_RADIUS);
          return (
            <g key={fraction}>
              <line
                x1={inner.x}
                y1={inner.y}
                x2={outer.x}
                y2={outer.y}
                className="stroke-slate-500"
              />
              <text
                x={text.x}
                y={text.y}
                dy="0.35em"
                textAnchor={labelAnchor(fraction)}
                className="fill-slate-400 text-[7px] tabular-nums"
              >
                {(scale * fraction).toLocaleString("en", {
                  notation: scale >= 10_000 ? "compact" : "standard",
                })}
              </text>
            </g>
          );
        })}
        <text
          x={CENTER.x}
          y={CENTER.y - 12}
          textAnchor="middle"
          className="fill-slate-100 text-[26px] font-semibold"
        >
          {reading}
        </text>
        <text
          x={CENTER.x}
          y={CENTER.y + 1}
          textAnchor="middle"
          className="fill-slate-400 text-[8px]"
        >
          Mbps
        </text>
      </svg>
      <figcaption className="text-slate-300">{label}</figcaption>
    </figure>
  );
}
