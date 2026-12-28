import { PING_SERVERS } from "../config";
import { usePingMonitor } from "../hooks/usePingMonitor";
import { PING_BANDS, ratePing, type PingRating } from "../lib/pingRating";
import { summarizePings } from "../lib/summarizePings";
import { PingChart } from "./PingChart";

const RATING_CLASSES: Record<PingRating, string> = {
  good: "bg-green-500",
  fair: "bg-amber-400",
  poor: "bg-orange-600",
  bad: "bg-red-600",
};

const formatMs = (value?: number) =>
  value === undefined ? "-" : `${value.toFixed(0)} ms`;

export function PingPanel({ underLoad }: { underLoad: boolean }) {
  const { isRunning, samples, serverUrl, start, stop, selectServer } =
    usePingMonitor(underLoad);
  const { currentMs, averageMs, jitterMs, failedCount } =
    summarizePings(samples);
  const rating = averageMs === undefined ? undefined : ratePing(averageMs);
  const verdict = PING_BANDS.find((band) => band.rating === rating);
  const server = PING_SERVERS.find(({ url }) => url === serverUrl);
  const stats = [
    ["Now", formatMs(currentMs)],
    ["Average", formatMs(averageMs)],
    ["Jitter", formatMs(jitterMs)],
    ["Failed", String(failedCount)],
  ];

  return (
    <section className="w-full rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Ping</h2>
          <p className="text-sm text-slate-400">Server: {server?.label}</p>
        </div>
        <button
          type="button"
          onClick={isRunning ? stop : start}
          className="shrink-0 rounded-lg bg-orange-500 px-5 py-2 font-semibold text-white hover:bg-orange-400"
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
        <div>
          <dt className="text-sm text-slate-400">Verdict</dt>
          <dd className="flex items-center gap-2 text-xl font-semibold">
            {verdict && (
              <span
                className={`size-3 rounded-full ${RATING_CLASSES[verdict.rating]}`}
              />
            )}
            {verdict?.label ?? "-"}
          </dd>
        </div>
      </dl>
      <PingChart samples={samples} />
      <details className="mt-4 border-t border-slate-800 pt-3 text-sm text-slate-400">
        <summary className="cursor-pointer hover:text-slate-200">
          Advanced
        </summary>
        <label className="mt-3 block">
          Ping server{" "}
          <select
            value={serverUrl}
            onChange={(event) => selectServer(event.target.value)}
            className="rounded-lg bg-slate-800 p-2 text-slate-100"
          >
            {PING_SERVERS.map(({ label, url }) => (
              <option key={url} value={url}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <p className="mt-2">
          Servers far away always have a higher ping. Use Automatic to check
          your own connection.
        </p>
      </details>
    </section>
  );
}
