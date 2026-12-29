/** Returns how many pings ago the axis labels sit: a quarter, half and three quarters of the chart. */
export function axisLabels(windowLength: number): number[] {
  const labels = [0.75, 0.5, 0.25].map((part) =>
    Math.round(windowLength * part),
  );
  return [...new Set(labels)].filter(
    (pingsAgo) => pingsAgo > 0 && pingsAgo < windowLength,
  );
}
