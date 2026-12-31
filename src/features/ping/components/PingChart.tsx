import { useState, type PointerEvent } from "react";
import { PING_WINDOW_LENGTH } from "../config";
import { useChartScroll } from "../hooks/useChartScroll";
import { axisLabels } from "../lib/axisLabels";
import {
  LAST_SLOT,
  pingToPercent,
  slotToPercent,
} from "../lib/chartGeometry";
import { describeSample, formatTime } from "../lib/formatSample";
import { groupRuns } from "../lib/groupRuns";
import { ratePing } from "../lib/pingRating";
import { pingTicks } from "../lib/pingScale";
import { RATING_COLORS } from "../lib/ratingColors";
import type { PingSample } from "../types";
import { PingLevels, RatingLimits } from "./chart/ChartGrid";
import { ChartLegend } from "./chart/ChartLegend";
import { ChartTooltip } from "./chart/ChartTooltip";
import { PingLine } from "./chart/PingLine";

const PINGS_AGO_LABELS = axisLabels(PING_WINDOW_LENGTH);

export function PingChart({ samples: history }: { samples: PingSample[] }) {
  const [hoveredSlot, setHoveredSlot] = useState<number>();
  const { scrollerRef, windowStart, newestStart, isFollowing, handleScroll } =
    useChartScroll(history.length);
  const samples = history.slice(windowStart, windowStart + PING_WINDOW_LENGTH);

  const ticks = pingTicks(
    Math.max(0, ...samples.map(({ milliseconds }) => milliseconds ?? 0)),
  );
  const topMs = ticks.at(-1)!;
  const emptySlots = PING_WINDOW_LENGTH - samples.length;
  const xOf = (index: number) => slotToPercent(emptySlots + index);
  const yOf = (milliseconds: number) => pingToPercent(milliseconds, topMs);

  const speedTests = groupRuns(samples, ({ underLoad }) => underLoad);

  const hoveredIndex =
    hoveredSlot === undefined ? -1 : hoveredSlot - emptySlots;
  const hovered = samples[hoveredIndex];
  const marked = hovered ?? (isFollowing ? history.at(-1) : undefined);
  const markedX = hovered ? xOf(hoveredIndex) : 100;

  const handlePointer = (event: PointerEvent<HTMLDivElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const slot = Math.round(((event.clientX - left) / width) * LAST_SLOT);
    setHoveredSlot(Math.min(Math.max(slot, 0), LAST_SLOT));
  };

  return (
    <figure>
      <figcaption className="text-sm text-stone-400">
        {isFollowing ? `Last ${PING_WINDOW_LENGTH} pings` : "Earlier pings"}
      </figcaption>

      {/* The bottom padding leaves room for the scrollbar. */}
      <div className="relative mt-4 mr-10 ml-13 pb-5 text-xs text-stone-400 sm:mr-24">
        <div className="relative h-48" aria-hidden="true">
          <PingLevels ticks={ticks} topMs={topMs} />
          {speedTests.map(({ start, end }) => (
            <div
              key={samples[start].id}
              className="absolute inset-y-0 bg-stone-400/10"
              style={{ left: `${xOf(start)}%`, right: `${100 - xOf(end)}%` }}
            />
          ))}
          <RatingLimits topMs={topMs} />
          <PingLine samples={samples} topMs={topMs} />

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
              className="absolute inset-y-0 border-l border-stone-500"
              style={{ left: `${markedX}%` }}
            />
          )}
          {marked && marked.milliseconds !== null && (
            <span
              className="absolute size-3 -translate-1/2 rounded-full border-2 border-stone-900"
              style={{
                left: `${markedX}%`,
                top: `${yOf(marked.milliseconds)}%`,
                backgroundColor: RATING_COLORS[ratePing(marked.milliseconds)],
              }}
            />
          )}
          {hovered && (
            <ChartTooltip
              sample={hovered}
              pingsAgo={history.length - 1 - windowStart - hoveredIndex}
              x={markedX}
            />
          )}
        </div>

        <div className="relative mt-2 h-4" aria-hidden="true">
          {PINGS_AGO_LABELS.map((pingsAgo, index) => (
            <span
              key={pingsAgo}
              // A phone only has room for every other time.
              className={`absolute -translate-x-1/2 whitespace-nowrap tabular-nums ${index % 2 === 0 ? "" : "max-sm:hidden"}`}
              style={{ left: `${slotToPercent(LAST_SLOT - pingsAgo)}%` }}
            >
              {formatTime(samples[LAST_SLOT - pingsAgo - emptySlots])}
            </span>
          ))}
          <span className="absolute left-full -translate-x-1/2 tabular-nums">
            {isFollowing ? "Now" : formatTime(samples.at(-1))}
          </span>
        </div>

        {/* An invisible layer does the scrolling, so only the visible pings are drawn however long the run is. */}
        <div
          ref={scrollerRef}
          role="region"
          aria-label="Ping history"
          tabIndex={newestStart > 0 ? 0 : undefined}
          className="slim-scrollbar absolute inset-0 overflow-x-auto overflow-y-hidden"
          onScroll={handleScroll}
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={() => setHoveredSlot(undefined)}
        >
          <div
            className="h-px"
            style={{ width: `${100 + slotToPercent(newestStart)}%` }}
          />
        </div>
      </div>

      <ChartLegend
        hasSpeedTest={speedTests.length > 0}
        hasFailures={samples.some(({ milliseconds }) => milliseconds === null)}
      />

      <ol className="sr-only">
        {samples.map((sample) => (
          <li key={sample.id}>{describeSample(sample)}</li>
        ))}
      </ol>
    </figure>
  );
}
