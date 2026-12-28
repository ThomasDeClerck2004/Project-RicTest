import { CLOUDFLARE_URL, DOWNLOAD_BYTES, UPLOAD_BYTES } from "../config";

export type Transfer = (
  onBytes: (count: number) => void,
  signal: AbortSignal,
) => Promise<void>;

export const download: Transfer = async (onBytes, signal) => {
  const response = await fetch(
    `${CLOUDFLARE_URL}/__down?bytes=${DOWNLOAD_BYTES}`,
    { cache: "no-store", signal },
  );

  if (!response.ok || !response.body) {
    throw new Error(`Download failed with status ${response.status}`);
  }

  const reader = response.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      return;
    }
    onBytes(value.length);
  }
};

const uploadBody = new Blob([new Uint8Array(UPLOAD_BYTES)]);

// fetch cannot report upload progress, so this needs XMLHttpRequest.
export const upload: Transfer = (onBytes, signal) =>
  new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    const abort = () => request.abort();
    let sentBytes = 0;

    request.upload.onprogress = ({ loaded }) => {
      onBytes(loaded - sentBytes);
      sentBytes = loaded;
    };
    request.onloadend = () => {
      signal.removeEventListener("abort", abort);
      if (request.status === 200) {
        resolve();
      } else {
        reject(new Error(`Upload failed with status ${request.status}`));
      }
    };
    signal.addEventListener("abort", abort);
    request.open("POST", `${CLOUDFLARE_URL}/__up`);
    request.send(uploadBody);
  });
