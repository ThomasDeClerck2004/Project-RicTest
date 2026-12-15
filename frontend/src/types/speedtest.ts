export type Phase = "idle" | "ping" | "download" | "upload" | "done";

export interface PingSummary {
  averageMs: number;
  minimumMs: number;
  jitterMs: number;
}

export interface SpeedtestResult {
  ping?: PingSummary;
  downloadMbps?: number;
  uploadMbps?: number;
}