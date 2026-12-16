import { SpeedtestPanel } from "../features/speedtest/components/SpeedtestPanel";

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-8 p-6">
        <h1 className="text-3xl font-bold">Speedtest</h1>
        <SpeedtestPanel />
      </main>
    </div>
  );
}
