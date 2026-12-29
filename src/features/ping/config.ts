export interface PingServer {
  label: string;
  url: string;
}

const awsServer = (city: string, region: string): PingServer => ({
  label: `${city} (Amazon)`,
  url: `https://dynamodb.${region}.amazonaws.com/ping`,
});

// These endpoints reply almost instantly, so their response time is close to the network round trip.
// Cloudflare's __down adds 30 to 700 ms of server time, and ad blockers block its /cdn-cgi/trace.
export const PING_SERVERS: readonly PingServer[] = [
  // Google routes each visitor to a nearby server and does not report which one.
  {
    label: "Automatic, nearby (Google)",
    url: "https://www.gstatic.com/generate_204",
  },
  awsServer("Frankfurt", "eu-central-1"),
  awsServer("Paris", "eu-west-3"),
  awsServer("London", "eu-west-2"),
  awsServer("Dublin", "eu-west-1"),
  awsServer("Stockholm", "eu-north-1"),
  awsServer("Milan", "eu-south-1"),
  awsServer("US East, Virginia", "us-east-1"),
  awsServer("US West, Oregon", "us-west-2"),
  awsServer("São Paulo", "sa-east-1"),
  awsServer("Cape Town", "af-south-1"),
  awsServer("Mumbai", "ap-south-1"),
  awsServer("Singapore", "ap-southeast-1"),
  awsServer("Tokyo", "ap-northeast-1"),
  awsServer("Sydney", "ap-southeast-2"),
];

export const PING_INTERVAL_MS = 1_000;
export const PING_TIMEOUT_MS = 5_000;
/** How many pings the chart shows at once, and how many count towards the statistics. */
export const PING_WINDOW_LENGTH = 30;
