import { PING_HISTORY_LENGTH } from "../config";
import { PING_BANDS, ratePing, type PingRating } from "../lib/pingRating";
import type { PingSample } from "../types";

const RATING_CLASSES: Record<PingRating, string> = {
  good: "bg-green-500",
  fair: "bg-amber-400",
  poor: "bg-orange-600",
  bad: "bg-red-600",
};

const MINIMUM_SCALE_MS = 100;

export function PingChart({ samples }: { samples: PingSample[] }) {
  const scaleMs = Math.max(
    MINIMUM_SCALE_MS,
    ...samples.map((sample) => sample.milliseconds ?? 0),
  );
  const emptySlots = PING_HISTORY_LENGTH - samples.length;

  return (
    <figure>
      <figcaption className="text-right text-xs text-slate-400">
        0 to {Math.ceil(scaleMs)} ms
      </figcaption>
      <ol className="mt-2 flex h-40 items-end gap-px border-b border-slate-700">
        {Array.from({ length: emptySlots }, (_, index) => (
          <li key={`empty-${index}`} className="flex-1" aria-hidden="true" />
        ))}
        {samples.map(({ id, milliseconds, underLoad }) => {
          const reading =
            milliseconds === null
              ? "No reply"
              : `${milliseconds.toFixed(0)} ms`;
          const description = underLoad
            ? `${reading} during speed test`
            : reading;
          const color =
            milliseconds === null
              ? "border border-red-500"
              : RATING_CLASSES[ratePing(milliseconds)];
          return (
            <li
              key={id}
              className={`min-h-1 flex-1 ${color} ${underLoad ? "opacity-40" : ""}`}
              style={{
                height: `${((milliseconds ?? scaleMs) / scaleMs) * 100}%`,
              }}
              title={description}
              aria-label={description}
            />
          );
        })}
      </ol>
      <ul className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400">
        {PING_BANDS.map((band, index) => (
          <li key={band.rating} className="flex items-center gap-1.5">
            <span className={`size-3 ${RATING_CLASSES[band.rating]}`} />
            {band.label}{" "}
            {Number.isFinite(band.maxMs)
              ? `(up to ${band.maxMs} ms)`
              : `(over ${PING_BANDS[index - 1].maxMs} ms)`}
          </li>
        ))}
        <li>Faded: during speed test</li>
      </ul>
    </figure>
  );
}
