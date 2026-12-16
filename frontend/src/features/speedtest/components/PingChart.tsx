import { PING_BANDS, ratePing, type PingRating } from "../lib/pingRating";

const RATING_CLASSES: Record<PingRating, string> = {
  good: "bg-green-500",
  fair: "bg-amber-400",
  poor: "bg-red-500",
  bad: "bg-black ring-1 ring-inset ring-red-500",
};

const MINIMUM_SCALE_MS = 100;

interface PingChartProps {
  samples: number[];
  sampleCount: number;
}

export function PingChart({ samples, sampleCount }: PingChartProps) {
  const scaleMs = Math.max(MINIMUM_SCALE_MS, ...samples);

  return (
    <figure className="w-full rounded-xl border border-slate-800 bg-slate-900 p-5">
      <figcaption className="flex justify-between text-sm text-slate-400">
        <span>Ping per request</span>
        <span>Scale: 0 to {Math.ceil(scaleMs)} ms</span>
      </figcaption>

      <ol className="mt-4 flex h-40 items-end gap-1 border-b border-slate-700">
        {Array.from({ length: sampleCount }, (_, index) => {
          const value = samples[index];
          if (value === undefined) {
            return <li key={index} className="flex-1" aria-hidden="true" />;
          }

          const description = `Request ${index + 1}: ${value.toFixed(1)} ms`;
          return (
            <li
              key={index}
              className={`min-h-1 flex-1 rounded-t ${RATING_CLASSES[ratePing(value)]}`}
              style={{ height: `${(value / scaleMs) * 100}%` }}
              title={description}
              aria-label={description}
            />
          );
        })}
      </ol>

      <ul className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400">
        {PING_BANDS.map((band, index) => (
          <li key={band.rating} className="flex items-center gap-1.5">
            <span className={`size-3 rounded-sm ${RATING_CLASSES[band.rating]}`} />
            {band.label}{" "}
            {Number.isFinite(band.maxMs)
              ? `(up to ${band.maxMs} ms)`
              : `(over ${PING_BANDS[index - 1].maxMs} ms)`}
          </li>
        ))}
      </ul>
    </figure>
  );
}
