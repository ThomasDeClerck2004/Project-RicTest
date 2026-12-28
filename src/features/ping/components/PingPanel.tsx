import { usePingMonitor } from "../hooks/usePingMonitor";
import { PING_BANDS, ratePing } from "../lib/pingRating";
import { summarizePings } from "../lib/summarizePings";
import { PingChart } from "./PingChart";

const formatMs = (value?: number) =>
  value === undefined ? "-" : `${value.toFixed(0)} ms`;

export function PingPanel({ underLoad }: { underLoad: boolean }) {
  const { isRunning, samples, start, stop } = usePingMonitor(underLoad);
  const { currentMs, averageMs, jitterMs, failedCount } =
    summarizePings(samples);
  const verdict =
    averageMs === undefined
      ? "-"
      : PING_BANDS.find((band) => band.rating === ratePing(averageMs))?.label;
  const stats = [
    ["Now", formatMs(currentMs)],
    ["Average", formatMs(averageMs)],
    ["Jitter", formatMs(jitterMs)],
    ["Failed", String(failedCount)],
    ["Verdict", verdict],
  ];

  return (
    <section className="w-full rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Ping</h2>
        <button
          type="button"
          onClick={isRunning ? stop : start}
          className="rounded-lg bg-orange-500 px-5 py-2 font-semibold text-white hover:bg-orange-400"
        >
          {isRunning ? "Stop ping" : "Start ping"}
        </button>
      </div>
      <dl className="my-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-slate-400">{label}</dt>
            <dd className="text-xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <PingChart samples={samples} />
    </section>
  );
}
