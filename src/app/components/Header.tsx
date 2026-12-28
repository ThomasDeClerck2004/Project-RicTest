import { ConnectionInfo } from "../../features/connection/components/ConnectionInfo";

export function Header() {
  return (
    <header className="border-b border-slate-800 bg-slate-950/70">
      <div className="mx-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-4">
        <div className="flex items-center gap-3">
          <img
            src="/icon-512.png"
            alt=""
            width={146}
            height={146}
            className="hidden size-12 sm:block"
          />
          <h1 className="text-2xl font-bold">RicTest</h1>
        </div>
        <ConnectionInfo />
      </div>
    </header>
  );
}