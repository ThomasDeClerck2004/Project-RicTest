declare module "@m-lab/ndt7" {
  export interface Ndt7Config {
    userAcceptedDataPolicy: boolean;
    downloadworkerfile: string;
    uploadworkerfile: string;
    metadata: Record<string, string>;
  }

  export interface Ndt7Measurement {
    Source: "client" | "server";
    Data: {
      MeanClientMbps?: number;
      TCPInfo?: { BytesReceived: number; ElapsedTime: number };
    };
  }

  export interface Ndt7Callbacks {
    error: (error: unknown) => void;
    serverChosen: (server: {
      location?: { city: string; country: string };
    }) => void;
    downloadMeasurement: (measurement: Ndt7Measurement) => void;
    uploadMeasurement: (measurement: Ndt7Measurement) => void;
  }

  const ndt7: {
    test: (config: Ndt7Config, callbacks: Ndt7Callbacks) => Promise<number>;
  };
  export default ndt7;
}
