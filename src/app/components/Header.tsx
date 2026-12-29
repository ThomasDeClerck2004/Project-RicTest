import { ConnectionInfo } from "../../features/connection/components/ConnectionInfo";
// Inline, so the logo is part of the page and never appears later than the header.
import logo from "./logo.webp?inline";

export function Header() {
  return (
    <header className="border-b border-stone-800 bg-stone-950/70">
      <div className="mx-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-4">
        <div className="flex items-center gap-3">
          <img
            src={logo}
            alt=""
            width={144}
            height={144}
            decoding="sync"
            className="hidden size-12 sm:block"
          />
          <h1 className="text-2xl font-bold">RicTest</h1>
        </div>
        <ConnectionInfo />
      </div>
    </header>
  );
}