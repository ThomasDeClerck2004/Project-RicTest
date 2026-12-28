import { fetchTestServer } from "./fetchTestServer";
import { measureThroughput } from "./measureThroughput";
import { download, upload } from "./transfer";

export interface SpeedtestProgress {
  server?: string;
  downloadMbps?: number;
  uploadMbps?: number;
}

export async function runSpeedtest(
  onProgress: (progress: SpeedtestProgress) => void,
): Promise<void> {
  // The location is only informative, so a failed lookup must not stop the test.
  const server = await fetchTestServer().catch(() => "Unknown location");
  onProgress({ server: `Cloudflare, ${server}` });

  await measureThroughput(download, (downloadMbps) =>
    onProgress({ downloadMbps }),
  );
  await measureThroughput(upload, (uploadMbps) => onProgress({ uploadMbps }));
}
