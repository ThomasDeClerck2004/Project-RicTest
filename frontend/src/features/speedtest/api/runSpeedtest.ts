import ndt7 from "@m-lab/ndt7";
import downloadworkerfile from "@m-lab/ndt7/src/ndt7-download-worker.js?url&no-inline";
import uploadworkerfile from "@m-lab/ndt7/src/ndt7-upload-worker.js?url&no-inline";
import { CLIENT_NAME } from "../config";

export interface SpeedtestProgress {
  server?: string;
  downloadMbps?: number;
  uploadMbps?: number;
}

export async function runSpeedtest(
  region: string,
  onProgress: (progress: SpeedtestProgress) => void,
): Promise<void> {
  let failure: unknown;
  let hasDownload = false;
  let hasUpload = false;
  // ndt7 replaces the locate URL's query with this metadata, so the region filter must travel here.
  const metadata: Record<string, string> = { client_name: CLIENT_NAME };
  if (region) {
    metadata.country = region;
    metadata.strict = "true";
  }

  const exitCode = await ndt7.test(
    {
      userAcceptedDataPolicy: true,
      downloadworkerfile,
      uploadworkerfile,
      metadata,
    },
    {
      error: (error) => {
        failure ??= error;
      },
      serverChosen: ({ location }) => {
        if (location) {
          onProgress({ server: `${location.city}, ${location.country}` });
        }
      },
      downloadMeasurement: ({ Source, Data }) => {
        if (Source === "client" && Data.MeanClientMbps !== undefined) {
          hasDownload = true;
          onProgress({ downloadMbps: Data.MeanClientMbps });
        }
      },
      // Client-side upload figures include locally buffered bytes, so only the server's count is accurate.
      uploadMeasurement: ({ Source, Data }) => {
        if (Source === "server" && Data.TCPInfo) {
          hasUpload = true;
          const { BytesReceived, ElapsedTime } = Data.TCPInfo;
          onProgress({ uploadMbps: (BytesReceived * 8) / ElapsedTime });
        }
      },
    },
  );

  if (exitCode !== 0 || !hasDownload || !hasUpload) {
    throw new Error(
      "The speed test could not finish. Try again or pick another region.",
      { cause: failure },
    );
  }
}
