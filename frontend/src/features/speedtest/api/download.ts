import { isAbortError } from "../lib/isAbortError";
import { SPEEDTEST_URL } from "./endpoints";
import {
  runTimedStreams,
  type StreamContext,
  type ThroughputTestConfig,
} from "./throughput";
import type { ThroughputMeasurement } from "../types";

export function measureDownload(
  config: ThroughputTestConfig,
): Promise<ThroughputMeasurement> {
  return runTimedStreams(config, (context) =>
    downloadStream(context, config.chunkBytes),
  );
}

async function downloadStream(
  context: StreamContext,
  chunkBytes: number,
): Promise<void> {
  while (performance.now() < context.deadline && !context.signal.aborted) {
    let response: Response;
    try {
      response = await fetch(`${SPEEDTEST_URL}/download?bytes=${chunkBytes}`, {
        cache: "no-store",
        signal: context.signal,
      });
    } catch (error) {
      if (isAbortError(error)) {
        return;
      }

      throw error;
    }

    if (!response.ok || !response.body) {
      throw new Error(`Download failed with status ${response.status}`);
    }

    const reader = response.body.getReader();
    try {
      while (performance.now() < context.deadline && !context.signal.aborted) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        if (value) {
          context.addBytes(value.byteLength);
        }
      }
    } catch (error) {
      if (isAbortError(error)) {
        return;
      }

      throw error;
    } finally {
      await reader.cancel().catch(() => undefined);
    }
  }
}
