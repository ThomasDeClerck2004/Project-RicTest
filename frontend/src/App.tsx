import { MetricCard } from "./components/MetricCard";
import { useSpeedtest } from "./hooks/useSpeedtest";
import type { Phase } from "./types/speedtest";

const STATUS_LABELS: Record<Phase, string> = {
  idle: "Ready",
  ping: "Measuring latency",
  download: "Measuring download",
  upload: "Measuring upload",
  done: "Finished",
};

export default function App() {
  const { phase, result, error, run } = useSpeedtest();
  const isRunning = phase !== "idle" && phase !== "done";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-8 p-6">
        <h1 className="text-3xl font-bold">Speedtest</h1>

        <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-3">
          <MetricCard
            label="Ping (average)"
            unit="ms"
            value={result.ping?.averageMs}
            isActive={phase === "ping"}
          />
          <MetricCard
            label="Ping (minimum)"
            unit="ms"
            value={result.ping?.minimumMs}
            isActive={phase === "ping"}
          />
          <MetricCard
            label="Jitter"
            unit="ms"
            value={result.ping?.jitterMs}
            isActive={phase === "ping"}
          />
          <MetricCard
            label="Download"
            unit="Mbps"
            value={result.downloadMbps}
            isActive={phase === "download"}
          />
          <MetricCard
            label="Upload"
            unit="Mbps"
            value={result.uploadMbps}
            isActive={phase === "upload"}
          />
        </div>

        <p className="text-sm text-slate-400">{STATUS_LABELS[phase]}</p>
        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="button"
          onClick={run}
          disabled={isRunning}
          className="rounded-lg bg-orange-500 px-8 py-3 font-semibold text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isRunning ? "Running" : "Start test"}
        </button>
      </main>
    </div>
  );
}