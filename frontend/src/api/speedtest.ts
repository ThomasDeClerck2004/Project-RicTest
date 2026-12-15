import { API_URL } from "./config";

const BASE_URL = `${API_URL}/api/speedtest`;

const toMbps = (bytes: number, milliseconds: number): number =>
  (bytes * 8) / (milliseconds / 1000) / 1_000_000;

export async function measurePing(): Promise<number> {
  const start = performance.now();
  const response = await fetch(`${BASE_URL}/ping`, { cache: "no-store" });
  const elapsed = performance.now() - start;

  if (!response.ok) {
    throw new Error(`Ping failed with status ${response.status}`);
  }

  return elapsed;
}

export async function measureDownload(bytes: number): Promise<number> {
  const start = performance.now();
  const response = await fetch(`${BASE_URL}/download?bytes=${bytes}`, {
    cache: "no-store",
  });

  if (!response.ok || !response.body) {
    throw new Error(`Download failed with status ${response.status}`);
  }

  const reader = response.body.getReader();
  let received = 0;
  let result = await reader.read();
  while (!result.done) {
    received += result.value.length;
    result = await reader.read();
  }

  return toMbps(received, performance.now() - start);
}

export async function measureUpload(bytes: number): Promise<number> {
  const payload = new Blob([new Uint8Array(bytes)]);

  const start = performance.now();
  const response = await fetch(`${BASE_URL}/upload`, {
    method: "POST",
    headers: { "Content-Type": "application/octet-stream" },
    body: payload,
  });
  const elapsed = performance.now() - start;

  if (!response.ok) {
    throw new Error(`Upload failed with status ${response.status}`);
  }

  return toMbps(bytes, elapsed);
}