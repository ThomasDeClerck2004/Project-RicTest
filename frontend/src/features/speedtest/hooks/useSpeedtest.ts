import { useState } from "react";
import { runSpeedtest, type SpeedtestProgress } from "../api/runSpeedtest";

export function useSpeedtest(onRunningChange: (isRunning: boolean) => void) {
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<SpeedtestProgress>({});
  const [error, setError] = useState<string | null>(null);

  const run = async (region: string) => {
    setIsRunning(true);
    onRunningChange(true);
    setResult({});
    setError(null);

    try {
      await runSpeedtest(region, (progress) =>
        setResult((previous) => ({ ...previous, ...progress })),
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught));
    } finally {
      setIsRunning(false);
      onRunningChange(false);
    }
  };

  return { isRunning, result, error, run };
}
