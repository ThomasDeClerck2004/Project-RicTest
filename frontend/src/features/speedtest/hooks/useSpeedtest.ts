import { useCallback, useState } from "react";
import { measureDownload } from "../api/download";
import { measurePing } from "../api/ping";
import type { ThroughputTestConfig } from "../api/throughput";
import { measureUpload } from "../api/upload";
import { PING_SAMPLE_COUNT, THROUGHPUT_SETTINGS } from "../config";
import { summarizePings } from "../lib/stats";
import type { Phase, SpeedtestResult } from "../types";

// hooks/useSpeedtest.ts is the conductor. It runs ping, then download, then upload, and stores the results as they arrive.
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
      for (let i = 0; i < PING_SAMPLE_COUNT; i++) {
        samples.push(await measurePing());
        setResult((previous) => ({
          ...previous,
          ping: summarizePings(samples),
          pingSamples: [...samples],
        }));
      }

      setPhase("download");
      const download = await measureDownload(
        throughputConfig((update) => {
          setResult((previous) => ({
            ...previous,
            downloadMbps: update.mbps,
            downloadSamples: update.samples,
          }));
        }),
      );
      setResult((previous) => ({
        ...previous,
        downloadMbps: download.mbps,
        downloadSamples: download.samples,
      }));

      setPhase("upload");
      const upload = await measureUpload(
        throughputConfig((update) => {
          setResult((previous) => ({
            ...previous,
            uploadMbps: update.mbps,
            uploadSamples: update.samples,
          }));
        }),
      );
      setResult((previous) => ({
        ...previous,
        uploadMbps: upload.mbps,
        uploadSamples: upload.samples,
      }));

      setPhase("done");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Speedtest failed");
      setPhase("idle");
    }
  }, []);

  return { phase, result, error, run };
}

function throughputConfig(
  onProgress: ThroughputTestConfig["onProgress"],
): ThroughputTestConfig {
  return { ...THROUGHPUT_SETTINGS, onProgress };
}
