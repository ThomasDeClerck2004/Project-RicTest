import { describeSample, formatTime } from "../../lib/formatSample";
import type { PingSample } from "../../types";

interface ChartTooltipProps {
  sample: PingSample;
  pingsAgo: number;
  /** Distance from the left edge of the chart, in percent. */
  x: number;
}

export function ChartTooltip({ sample, pingsAgo, x }: ChartTooltipProps) {
  return (
    <div
      className="pointer-events-none absolute bottom-full rounded-md border border-stone-700 bg-stone-950 px-2 py-1 whitespace-nowrap"
      // Shifting by its own position keeps the tooltip inside the chart at both ends.
      style={{ left: `${x}%`, transform: `translateX(-${x}%)` }}
    >
      <p className="text-sm font-semibold text-cream">
        {describeSample(sample)}
      </p>
      <p>
        {formatTime(sample)},{" "}
        {pingsAgo === 0 ? "latest ping" : `${pingsAgo} pings ago`}
      </p>
    </div>
  );
}
