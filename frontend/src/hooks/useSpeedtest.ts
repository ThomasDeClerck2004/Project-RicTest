import { useCallback, useState } from "react";
import {
  measureDownload,
  measurePing,
  measureUpload,
} from "../api/speedtest";
import { summarizePings } from "../lib/stats";
import type { Phase, SpeedtestResult } from "../types/speedtest";

const PING_SAMPLES = 10;
const DOWNLOAD_BYTES = 25 * 1024 * 1024;
const UPLOAD_BYTES = 10 * 1024 * 1024;

export function useSpeedtest() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<SpeedtestResult>({});
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async () => {
    setResult({});
    setError(null);

    try {
      setPhase("ping");
      // The first request pays for DNS, TCP and TLS setup, so it is discarded.
      await measurePing();

      // Sequential on purpose: parallel requests would distort latency.
      const samples: number[] = [];
      for (let i = 0; i < PING_SAMPLES; i++) {
        samples.push(await measurePing());
      }
      setResult((previous) => ({ ...previous, ping: summarizePings(samples) }));

      setPhase("download");
      const downloadMbps = await measureDownload(DOWNLOAD_BYTES);
      setResult((previous) => ({ ...previous, downloadMbps }));

      setPhase("upload");
      const uploadMbps = await measureUpload(UPLOAD_BYTES);
      setResult((previous) => ({ ...previous, uploadMbps }));

      setPhase("done");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Speedtest failed");
      setPhase("idle");
    }
  }, []);

  return { phase, result, error, run };
}