import { ConnectionInfo } from "../../features/connection/components/ConnectionInfo";

export function Header() {
  return (
    <header className="border-b border-slate-800 bg-slate-950/70">
      <div className="mx-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-4">
        <h1 className="text-2xl font-bold">UraDuras</h1>
        <ConnectionInfo />
      </div>
    </header>
  );
}
