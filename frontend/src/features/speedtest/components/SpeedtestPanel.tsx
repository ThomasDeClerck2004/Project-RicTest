import { useState } from "react";
import { DATA_POLICY_URL, REGIONS } from "../config";
import { useSpeedtest } from "../hooks/useSpeedtest";
import { Dial } from "./Dial";

interface SpeedtestPanelProps {
  onRunningChange: (isRunning: boolean) => void;
}

export function SpeedtestPanel({ onRunningChange }: SpeedtestPanelProps) {
  const [region, setRegion] = useState("");
  const [hasConsent, setHasConsent] = useState(false);
  const { isRunning, result, error, run } = useSpeedtest(onRunningChange);

  return (
    <section className="w-full rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Speed</h2>
        <label className="text-sm text-slate-400">
          Test region{" "}
          <select
            value={region}
            onChange={(event) => setRegion(event.target.value)}
            disabled={isRunning}
            className="rounded-lg bg-slate-800 p-2 text-slate-100"
          >
            {REGIONS.map(({ code, label }) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="my-5 grid grid-cols-2 gap-6">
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

      <label className="my-3 flex gap-2 text-sm text-slate-400">
        <input
          type="checkbox"
          checked={hasConsent}
          onChange={(event) => setHasConsent(event.target.checked)}
        />
        <span>
          I accept the{" "}
          <a href={DATA_POLICY_URL} target="_blank" rel="noreferrer" className="underline">
            M-Lab data policy
          </a>
          , which publishes test results including my IP address.
        </span>
      </label>
      <button
        type="button"
        onClick={() => run(region)}
        disabled={!hasConsent || isRunning}
        className="rounded-lg bg-orange-500 px-5 py-2 font-semibold text-white hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isRunning ? "Testing speed" : "Start speed test"}
      </button>
    </section>
  );
}
