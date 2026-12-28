export interface Run {
  start: number;
  end: number;
}

/** Finds the first and last index of every unbroken series of matching items. */
export function groupRuns<T>(
  items: readonly T[],
  matches: (item: T) => boolean,
): Run[] {
  const runs: Run[] = [];

  items.forEach((item, index) => {
    if (!matches(item)) {
      return;
    }
    const last = runs.at(-1);
    if (last?.end === index - 1) {
      last.end = index;
    } else {
      runs.push({ start: index, end: index });
    }
  });

  return runs;
}
