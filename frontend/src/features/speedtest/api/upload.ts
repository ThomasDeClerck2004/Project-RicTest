import { isAbortError } from "../lib/isAbortError";
import { SPEEDTEST_URL } from "./endpoints";
import {
  runTimedStreams,
  type StreamContext,
  type ThroughputTestConfig,
} from "./throughput";
import type { ThroughputMeasurement } from "../types";

export function measureUpload(
  config: ThroughputTestConfig,
): Promise<ThroughputMeasurement> {
  return runTimedStreams(config, (context) =>
    uploadStream(context, config.chunkBytes),
  );
}

async function uploadStream(
  context: StreamContext,
  chunkBytes: number,
): Promise<void> {
  const payload = new Blob([new Uint8Array(chunkBytes)]);

  while (performance.now() < context.deadline && !context.signal.aborted) {
    try {
      await sendUpload(payload, context.signal, context.addBytes);
    } catch (error) {
      if (isAbortError(error)) {
        return;
      }

      throw error;
    }
  }
}

function sendUpload(
  payload: Blob,
  signal: AbortSignal,
  addBytes: (byteCount: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("The operation was aborted.", "AbortError"));
      return;
    }

    const request = new XMLHttpRequest();
    request.open("POST", `${SPEEDTEST_URL}/upload`);
    request.setRequestHeader("Content-Type", "application/octet-stream");

    let reported = 0;
    const report = (loaded: number) => {
      const delta = loaded - reported;
      if (delta > 0) {
        reported = loaded;
        addBytes(delta);
      }
    };

    const onAbort = () => request.abort();
    signal.addEventListener("abort", onAbort, { once: true });

    const detach = () => signal.removeEventListener("abort", onAbort);

    request.upload.onprogress = (event) => {
      report(event.loaded);
    };
    request.onload = () => {
      detach();
      if (request.status >= 200 && request.status < 300) {
        report(payload.size);
        resolve();
        return;
      }

      reject(new Error(`Upload failed with status ${request.status}`));
    };
    request.onerror = () => {
      detach();
      reject(new Error("Upload failed"));
    };
    request.onabort = () => {
      detach();
      reject(new DOMException("The operation was aborted.", "AbortError"));
    };
    request.send(payload);
  });
}
