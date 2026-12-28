import { useSpeedtest } from "../hooks/useSpeedtest";
import { Dial } from "./Dial";

interface SpeedtestPanelProps {
  onRunningChange: (isRunning: boolean) => void;
}

export function SpeedtestPanel({ onRunningChange }: SpeedtestPanelProps) {
  const { isRunning, result, error, run } = useSpeedtest(onRunningChange);

  return (
    <section className="w-full rounded-xl border border-slate-800 bg-slate-900 p-5">
      <h2 className="text-lg font-semibold">Speed</h2>

      <div className="my-5 grid gap-6 sm:grid-cols-2">
        <Dial label="Download" mbps={result.downloadMbps} />
        <Dial label="Upload" mbps={result.uploadMbps} />
      </div>
      {result.server && (
        <p className="text-sm text-slate-400">Test server: {result.server}</p>
      )}
      {error && (
        <p className="text-sm text-red-400" role="alert">
          {error}
        </p>
      )}

      <p className="my-3 text-sm text-slate-400">
        Tests against the nearest Cloudflare server. A fast connection can use
        more than 1 GB of data per test.
      </p>
      <button
        type="button"
        onClick={run}
        disabled={isRunning}
        className="rounded-lg bg-orange-500 px-5 py-2 font-semibold text-white hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isRunning ? "Testing speed" : "Start speed test"}
      </button>
    </section>
  );
}
