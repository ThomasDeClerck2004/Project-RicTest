import { Button } from "../../../components/Button";
import { useSpeedtest } from "../hooks/useSpeedtest";
import { Dial } from "./Dial";

interface SpeedtestPanelProps {
  onRunningChange: (isRunning: boolean) => void;
}

export function SpeedtestPanel({ onRunningChange }: SpeedtestPanelProps) {
  const { isRunning, result, error, run } = useSpeedtest(onRunningChange);
  const idleText = isRunning
    ? "Finding the nearest Cloudflare server"
    : "Tests against the nearest Cloudflare server.";
  const serverText = result.server
    ? `Test server: ${result.server}`
    : idleText;

  return (
    <section className="w-full animate-slide-in rounded-xl border border-stone-800 bg-stone-900 p-5 [animation-delay:120ms] motion-reduce:animate-none">
      <h2 className="text-lg font-semibold">Speed</h2>

      <div className="my-5 grid gap-6 sm:grid-cols-2">
        <Dial label="Download" mbps={result.downloadMbps} />
        <Dial label="Upload" mbps={result.uploadMbps} />
      </div>
      {error && (
        <p className="text-sm text-red-400" role="alert">
          {error}
        </p>
      )}
      {result.wasDisrupted && !error && (
        <p className="text-sm text-amber-400" role="alert">
          Part of the test was blocked, so your real speed may be higher. Try
          again in a few minutes.
        </p>
      )}

      <p className="my-3 text-sm text-stone-400">
        {serverText}
      </p>
      <Button onClick={run} disabled={isRunning}>
        {isRunning ? "Testing speed" : "Start speed test"}
      </Button>
    </section>
  );
}
