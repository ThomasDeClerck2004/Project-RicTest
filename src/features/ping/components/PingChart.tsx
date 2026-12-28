import { useId, useState, type PointerEvent } from "react";
import { PING_HISTORY_LENGTH } from "../config";
import { groupRuns } from "../lib/groupRuns";
import { PING_BANDS, ratePing } from "../lib/pingRating";
import { pingTicks } from "../lib/pingScale";
import { RATING_COLORS } from "../lib/ratingColors";
import type { PingSample } from "../types";

const LAST_SLOT = PING_HISTORY_LENGTH - 1;
const PINGS_AGO_LABELS = [45, 30, 15];
const MINIMUM_LABEL_GAP_PERCENT = 9;

const slotToPercent = (slot: number) => (slot / LAST_SLOT) * 100;

const describeSample = ({ milliseconds, underLoad }: PingSample) => {
  const reading =
    milliseconds === null ? "No reply" : `${milliseconds.toFixed(0)} ms`;
  return underLoad ? `${reading} during speed test` : reading;
};

/** Picks the rating limits that fit on the scale without overlapping labels. */
function visibleLimits(topMs: number) {
  const limits: (typeof PING_BANDS)[number][] = [];
  for (const band of PING_BANDS.toReversed()) {
    const previousMs = limits.at(-1)?.maxMs ?? Infinity;
    const gapPercent = ((previousMs - band.maxMs) / topMs) * 100;
    if (band.maxMs <= topMs && gapPercent >= MINIMUM_LABEL_GAP_PERCENT) {
      limits.push(band);
    }
  }
  return limits;
}

export function PingChart({ samples }: { samples: PingSample[] }) {
  const gradientId = useId();
  const [hoveredSlot, setHoveredSlot] = useState<number>();

  const ticks = pingTicks(
    Math.max(0, ...samples.map(({ milliseconds }) => milliseconds ?? 0)),
  );
  const topMs = ticks.at(-1)!;
  const emptySlots = PING_HISTORY_LENGTH - samples.length;
  const xOf = (index: number) => slotToPercent(emptySlots + index);
  const yOf = (milliseconds: number) => 100 - (milliseconds / topMs) * 100;

  const lines = groupRuns(samples, (sample) => sample.milliseconds !== null).map(
    ({ start, end }) => {
      const points = samples
        .slice(start, end + 1)
        .map(
          ({ milliseconds }, offset) =>
            `${xOf(start + offset)} ${yOf(milliseconds ?? 0)}`,
        );
      // A line needs two points, so a lone reply is drawn onto itself as a dot.
      const line = `M ${points[0]} L ${points.join(" L ")}`;
      return {
        id: samples[start].id,
        line,
        area: `${line} L ${xOf(end)} 100 L ${xOf(start)} 100 Z`,
      };
    },
  );
  const speedTests = groupRuns(samples, ({ underLoad }) => underLoad);
  const hasFailures = samples.some(({ milliseconds }) => milliseconds === null);

  const hoveredIndex =
    hoveredSlot === undefined ? -1 : hoveredSlot - emptySlots;
  const hovered = samples[hoveredIndex];
  const latest = samples.at(-1);
  const marked = hovered ?? latest;
  const markedX = hovered ? xOf(hoveredIndex) : 100;

  const handlePointer = (event: PointerEvent<HTMLDivElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const slot = Math.round(((event.clientX - left) / width) * LAST_SLOT);
    setHoveredSlot(Math.min(Math.max(slot, 0), LAST_SLOT));
  };

  return (
    <figure>
      <figcaption className="text-sm text-slate-400">
        Ping in ms, last {PING_HISTORY_LENGTH} pings
      </figcaption>

      <div className="mt-4 mr-10 ml-10 sm:mr-24 text-xs text-slate-400">
        <div
          className="relative h-48 touch-pan-y"
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={() => setHoveredSlot(undefined)}
          aria-hidden="true"
        >
          {ticks.map((tick) => (
            <div
              key={tick}
              className={`absolute inset-x-0 border-t ${tick === 0 ? "border-slate-600" : "border-slate-800"}`}
              style={{ top: `${yOf(tick)}%` }}
            >
              <span className="absolute right-full mr-2 -translate-y-1/2 tabular-nums">
                {tick.toLocaleString("en")}
              </span>
            </div>
          ))}
          {speedTests.map(({ start, end }) => (
            <div
              key={samples[start].id}
              className="absolute inset-y-0 bg-slate-400/10"
              style={{ left: `${xOf(start)}%`, right: `${100 - xOf(end)}%` }}
            />
          ))}
          {visibleLimits(topMs).map(({ rating, label, maxMs }) => (
            <div
              key={label}
              className="absolute inset-x-0 border-t border-dashed border-slate-500"
              style={{ top: `${yOf(maxMs)}%` }}
            >
              <span className="absolute left-full ml-1.5 flex -translate-y-1/2 items-center gap-1 whitespace-nowrap">
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: RATING_COLORS[rating] }}
                />
                {label}
                <span className="max-sm:hidden">up to {maxMs}</span>
              </span>
            </div>
          ))}

          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
          >
            {/* Two stops per rating give hard edges, so the line changes color exactly at each limit. */}
            <linearGradient
              id={gradientId}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="100"
              x2="0"
              y2="0"
            >
              {PING_BANDS.flatMap(({ rating, maxMs }, index) =>
                [PING_BANDS[index - 1]?.maxMs ?? 0, maxMs].map(
                  (limitMs, edge) => (
                    <stop
                      key={`${rating}-${edge}`}
                      offset={Math.min(limitMs / topMs, 1)}
                      stopColor={RATING_COLORS[rating]}
                    />
                  ),
                ),
              )}
            </linearGradient>
            {lines.map(({ id, line, area }) => (
              <g key={id}>
                <path
                  d={area}
                  fill={`url(#${gradientId})`}
                  fillOpacity="0.15"
                />
                <path
                  d={line}
                  fill="none"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  stroke={`url(#${gradientId})`}
                />
              </g>
            ))}
          </svg>

          {samples.map(
            ({ id, milliseconds }, index) =>
              milliseconds === null && (
                <span
                  key={id}
                  className="absolute bottom-0 -translate-x-1/2 text-sm leading-none font-bold text-red-500"
                  style={{ left: `${xOf(index)}%` }}
                >
                  ×
                </span>
              ),
          )}

          {hovered && (
            <div
              className="absolute inset-y-0 border-l border-slate-500"
              style={{ left: `${markedX}%` }}
            />
          )}
          {marked && marked.milliseconds !== null && (
            <span
              className="absolute size-3 -translate-1/2 rounded-full border-2 border-slate-900"
              style={{
                left: `${markedX}%`,
                top: `${yOf(marked.milliseconds)}%`,
                backgroundColor: RATING_COLORS[ratePing(marked.milliseconds)],
              }}
            />
          )}
          {hovered && (
            <div
              className="pointer-events-none absolute bottom-full rounded-md border border-slate-700 bg-slate-950 px-2 py-1 whitespace-nowrap"
              // Shifting by its own position keeps the tooltip inside the chart at both ends.
              style={{
                left: `${markedX}%`,
                transform: `translateX(-${markedX}%)`,
              }}
            >
              <p className="text-sm font-semibold text-slate-100">
                {describeSample(hovered)}
              </p>
              <p>
                {hovered === latest
                  ? "Latest ping"
                  : `${samples.length - 1 - hoveredIndex} pings ago`}
              </p>
            </div>
          )}
        </div>

        <div className="relative mt-2 h-4" aria-hidden="true">
          {PINGS_AGO_LABELS.map((pingsAgo) => (
            <span
              key={pingsAgo}
              className="absolute -translate-x-1/2 whitespace-nowrap tabular-nums"
              style={{ left: `${slotToPercent(LAST_SLOT - pingsAgo)}%` }}
            >
              {pingsAgo} ago
            </span>
          ))}
          <span className="absolute left-full -translate-x-1/2">Now</span>
        </div>
      </div>

      {(speedTests.length > 0 || hasFailures) && (
        <ul className="mt-3 ml-10 flex flex-wrap gap-4 text-xs text-slate-400">
          {speedTests.length > 0 && (
            <li className="flex items-center gap-1.5">
              <span className="size-3 bg-slate-400/20" />
              During speed test
            </li>
          )}
          {hasFailures && (
            <li className="flex items-center gap-1.5">
              <span className="text-sm leading-none font-bold text-red-500">
                ×
              </span>
              No reply
            </li>
          )}
        </ul>
      )}

      <ol className="sr-only">
        {samples.map((sample) => (
          <li key={sample.id}>{describeSample(sample)}</li>
        ))}
      </ol>
    </figure>
  );
}
