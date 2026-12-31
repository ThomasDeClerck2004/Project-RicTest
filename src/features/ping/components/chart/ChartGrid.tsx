import { pingToPercent, visibleLimits } from "../../lib/chartGeometry";
import { RATING_COLORS } from "../../lib/ratingColors";

/** The horizontal lines with their ping on the left. */
export function PingLevels({ ticks, topMs }: { ticks: number[]; topMs: number }) {
  return ticks.map((tick) => (
    <div
      key={tick}
      className={`absolute inset-x-0 border-t ${tick === 0 ? "border-stone-600" : "border-stone-800"}`}
      style={{ top: `${pingToPercent(tick, topMs)}%` }}
    >
      <span className="absolute right-full mr-2 -translate-y-1/2 whitespace-nowrap tabular-nums">
        {tick.toLocaleString("en")} ms
      </span>
    </div>
  ));
}

/** The dashed lines with their rating on the right. */
export function RatingLimits({ topMs }: { topMs: number }) {
  return visibleLimits(topMs).map(({ rating, label, maxMs }) => (
    <div
      key={label}
      className="absolute inset-x-0 border-t border-dashed border-stone-500"
      style={{ top: `${pingToPercent(maxMs, topMs)}%` }}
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
  ));
}
