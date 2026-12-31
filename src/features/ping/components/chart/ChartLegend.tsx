interface ChartLegendProps {
  hasSpeedTest: boolean;
  hasFailures: boolean;
}

/** Explains the grey areas and red crosses, but only when the chart shows them. */
export function ChartLegend({ hasSpeedTest, hasFailures }: ChartLegendProps) {
  if (!hasSpeedTest && !hasFailures) {
    return null;
  }

  return (
    <ul className="mt-3 ml-13 flex flex-wrap gap-4 text-xs text-stone-400">
      {hasSpeedTest && (
        <li className="flex items-center gap-1.5">
          <span className="size-3 bg-stone-100/20" />
          During speed test
        </li>
      )}
      {hasFailures && (
        <li className="flex items-center gap-1.5">
          <span className="text-sm leading-none font-bold text-red-500">×</span>
          No reply
        </li>
      )}
    </ul>
  );
}
