import { useEffect, useRef, useState } from "react";
import { measurePing } from "../api/measurePing";
import { PING_HISTORY_LENGTH, PING_INTERVAL_MS } from "../config";
import type { PingSample } from "../types";

export function usePingMonitor(underLoad: boolean) {
  const [isRunning, setIsRunning] = useState(false);
  const [samples, setSamples] = useState<PingSample[]>([]);
  const underLoadRef = useRef(underLoad);
  const nextId = useRef(0);

  useEffect(() => {
    underLoadRef.current = underLoad;
  }, [underLoad]);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const controller = new AbortController();
    let timer: number | undefined;

    const sample = async () => {
      let milliseconds: number | null;
      try {
        milliseconds = await measurePing(controller.signal);
      } catch {
        milliseconds = null;
      }

      if (controller.signal.aborted) {
        return;
      }

      const next = {
        id: nextId.current++,
        milliseconds,
        underLoad: underLoadRef.current,
      };
      setSamples((previous) =>
        [...previous, next].slice(-PING_HISTORY_LENGTH),
      );
      timer = window.setTimeout(sample, PING_INTERVAL_MS);
    };

    // The first request pays for DNS, TCP and TLS setup, so it is discarded.
    measurePing(controller.signal)
      .catch(() => undefined)
      .then(() => {
        if (!controller.signal.aborted) {
          void sample();
        }
      });

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [isRunning]);

  const start = () => {
    setSamples([]);
    setIsRunning(true);
  };
  const stop = () => setIsRunning(false);

  return { isRunning, samples, start, stop };
}
