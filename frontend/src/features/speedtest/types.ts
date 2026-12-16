export type Phase = "idle" | "ping" | "download" | "upload" | "done";

export interface PingSummary {
  averageMs: number;
  minimumMs: number;
  jitterMs: number;
}

export interface ThroughputSample {
  timeMs: number;
  mbps: number;
}

export interface ThroughputMeasurement {
  mbps: number;
  samples: ThroughputSample[];
}

export interface SpeedtestResult {
  ping?: PingSummary;
  pingSamples?: number[];
  downloadMbps?: number;
  uploadMbps?: number;
  downloadSamples?: ThroughputSample[];
  uploadSamples?: ThroughputSample[];
}