import { PING_SERVERS, PING_WINDOW_LENGTH } from "../config";
import { usePingMonitor } from "../hooks/usePingMonitor";
import { PING_BANDS, ratePing } from "../lib/pingRating";
import { RATING_COLORS } from "../lib/ratingColors";
import { summarizePings } from "../lib/summarizePings";
import { Chevron } from "./Chevron";
import { PingChart } from "./PingChart";

const formatMs = (value?: number) =>
  value === undefined ? "-" : `${value.toFixed(0)} ms`;

export function PingPanel({ underLoad }: { underLoad: boolean }) {
  const { isRunning, samples, serverUrl, start, stop, selectServer } =
    usePingMonitor(underLoad);
  // Only recent pings count, so the verdict describes the connection as it is now.
  const { currentMs, averageMs, jitterMs, failedCount } = summarizePings(
    samples.slice(-PING_WINDOW_LENGTH),
  );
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
    <section className="w-full animate-slide-in rounded-xl border border-stone-800 bg-stone-900 p-5 motion-reduce:animate-none">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Ping</h2>
          <p className="text-sm text-stone-400">Server: {server?.label}</p>
        </div>
        <button
          type="button"
          onClick={isRunning ? stop : start}
          className="shrink-0 rounded-lg bg-orange-700 px-5 py-2 font-semibold text-cream hover:bg-orange-600 hover:cursor-pointer"
        >
          {isRunning ? "Stop ping" : "Start ping"}
        </button>
      </div>
      <dl className="my-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-stone-400">{label}</dt>
            <dd className="text-xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
        <div>
          <dt className="text-sm text-stone-400">Verdict</dt>
          <dd className="flex items-center gap-2 text-xl font-semibold">
            {verdict && (
              <span
                className="size-3 rounded-full"
                style={{ backgroundColor: RATING_COLORS[verdict.rating] }}
              />
            )}
            {verdict?.label ?? "-"}
          </dd>
        </div>
      </dl>
      {isRunning && underLoad && (
        <p className="mb-4 text-sm text-stone-400">
          The speed test raises your ping, some values are paused.
        </p>
      )}
      {/* A new run gets a new chart, so it never starts scrolled back. */}
      <PingChart key={samples[0]?.id} samples={samples} />
      <details className="group mt-4 border-t border-stone-800 pt-3 text-sm text-stone-400">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 hover:text-cream [&::-webkit-details-marker]:hidden">
          <Chevron className="-rotate-90 group-open:rotate-0" />
          Advanced
        </summary>
        <label className="mt-3 flex flex-wrap items-center gap-2">
          Ping server
          <span className="relative">
            <select
              value={serverUrl}
              onChange={(event) => selectServer(event.target.value)}
              className="peer appearance-none rounded-lg bg-stone-800 py-2 pr-9 pl-3 text-cream"
            >
              {PING_SERVERS.map(({ label, url }) => (
                <option key={url} value={url}>
                  {label}
                </option>
              ))}
            </select>
            <Chevron className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 peer-open:rotate-180" />
          </span>
        </label>
        <p className="mt-2">
          Servers far away always have a higher ping. Use Automatic to check
          your own connection.
        </p>
      </details>
    </section>
  );
}
