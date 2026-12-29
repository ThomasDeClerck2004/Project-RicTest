import { useEffect, useState } from "react";
import { fetchConnection, type Connection } from "../api/fetchConnection";

export function ConnectionInfo() {
  const [connection, setConnection] = useState<Connection>();
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchConnection(controller.signal)
      .then(setConnection)
      .catch(() => {
        if (!controller.signal.aborted) {
          setHasFailed(true);
        }
      });
    return () => controller.abort();
  }, []);

  const description = connection
    ? `Your provider: ${connection.provider} (${connection.country})`
    : hasFailed
      ? "Your provider could not be determined"
      : "Looking up your provider";

  return <p className="text-sm text-stone-400">{description}</p>;
}
