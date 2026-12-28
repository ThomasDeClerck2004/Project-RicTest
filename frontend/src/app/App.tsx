import { useState } from "react";
import { ConnectionInfo } from "../features/connection/components/ConnectionInfo";
import { PingPanel } from "../features/ping/components/PingPanel";
import { SpeedtestPanel } from "../features/speedtest/components/SpeedtestPanel";

export default function App() {
  const [isTestingSpeed, setIsTestingSpeed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 scheme-dark">
      <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
        <header>
          <h1 className="text-3xl font-bold">UraDuras</h1>
          <ConnectionInfo />
        </header>
        <PingPanel underLoad={isTestingSpeed} />
        <SpeedtestPanel onRunningChange={setIsTestingSpeed} />
      </main>
    </div>
  );
}
