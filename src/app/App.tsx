import { useState } from "react";
import { PingPanel } from "../features/ping/components/PingPanel";
import { SpeedtestPanel } from "../features/speedtest/components/SpeedtestPanel";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import ParticleRays from "./components/ParticleRays/ParticleRays";

export default function App() {
  const [isTestingSpeed, setIsTestingSpeed] = useState(false);

  return (
    <div className="isolate flex min-h-screen flex-col bg-slate-950 text-slate-100 scheme-dark">
      <div className="fixed inset-0 -z-10">
        <ParticleRays
          color="#f97316"
          particleColor="#ff3e00"
          spread={1.7}
          rippleStrength={0}
        />
      </div>
      <Header />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
        <PingPanel underLoad={isTestingSpeed} />
        <SpeedtestPanel onRunningChange={setIsTestingSpeed} />
      </main>
      <Footer />
    </div>
  );
}
