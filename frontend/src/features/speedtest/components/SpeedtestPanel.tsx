import { PING_SAMPLE_COUNT } from "../config";
import { useSpeedtest } from "../hooks/useSpeedtest";
import type { Phase } from "../types";
import { MetricGrid } from "./MetricGrid";
import { PingChart } from "./PingChart";

const STATUS_LABELS: Record<Phase, string> = {
  idle: "Ready",
  ping: "Measuring latency",
  download: "Measuring download",
  upload: "Measuring upload",
  done: "Finished",
};

export function SpeedtestPanel() {
  const { phase, result, error, run } = useSpeedtest();
  const isRunning = phase !== "idle" && phase !== "done";

  return (
    <>
      <MetricGrid phase={phase} result={result} />
      <PingChart
        samples={result.pingSamples ?? []}
        sampleCount={PING_SAMPLE_COUNT}
      />

      <p className="text-sm text-slate-400" role="status">
        {STATUS_LABELS[phase]}
      </p>
      {error && (
        <p className="text-sm text-red-400" role="alert">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={run}
        disabled={isRunning}
        className="rounded-lg bg-orange-500 px-8 py-3 font-semibold text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isRunning ? "Running" : "Start test"}
      </button>
    </>
  );
}
