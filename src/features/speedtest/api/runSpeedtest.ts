import { fetchTestServer } from "./fetchTestServer";
import { measureThroughput } from "./measureThroughput";
import { download, upload } from "./transfer";

export interface SpeedtestProgress {
  server?: string;
  downloadMbps?: number;
  uploadMbps?: number;
  /** Some transfers were refused, so the speed is probably too low. */
  wasDisrupted?: boolean;
}

export async function runSpeedtest(
  onProgress: (progress: SpeedtestProgress) => void,
): Promise<void> {
  // The location is only informative, so a failed lookup must not stop the test.
  const server = await fetchTestServer().catch(() => "Unknown location");
  onProgress({ server: `Cloudflare, ${server}` });

  const downloadDisrupted = await measureThroughput(download, (downloadMbps) =>
    onProgress({ downloadMbps }),
  );
  const uploadDisrupted = await measureThroughput(upload, (uploadMbps) =>
    onProgress({ uploadMbps }),
  );
  onProgress({ wasDisrupted: downloadDisrupted || uploadDisrupted });
}
