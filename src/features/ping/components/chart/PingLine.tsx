import { useId } from "react";
import { buildLines } from "../../lib/chartGeometry";
import { PING_BANDS } from "../../lib/pingRating";
import { RATING_COLORS } from "../../lib/ratingColors";
import type { PingSample } from "../../types";

interface PingLineProps {
  samples: PingSample[];
  topMs: number;
}

/** The line and the area under it, colored by rating. */
export function PingLine({ samples, topMs }: PingLineProps) {
  const gradientId = useId();

  return (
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
          [PING_BANDS[index - 1]?.maxMs ?? 0, maxMs].map((limitMs, edge) => (
            <stop
              key={`${rating}-${edge}`}
              offset={Math.min(limitMs / topMs, 1)}
              stopColor={RATING_COLORS[rating]}
            />
          )),
        )}
      </linearGradient>
      {buildLines(samples, topMs).map(({ id, line, area }) => (
        <g key={id}>
          <path d={area} fill={`url(#${gradientId})`} fillOpacity="0.15" />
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
  );
}
