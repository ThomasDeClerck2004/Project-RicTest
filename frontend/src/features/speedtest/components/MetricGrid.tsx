import type { Phase, SpeedtestResult } from "../types";
import { MetricCard } from "./MetricCard";

interface MetricGridProps {
  phase: Phase;
  result: SpeedtestResult;
}

export function MetricGrid({ phase, result }: MetricGridProps) {
  return (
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
  );
}
