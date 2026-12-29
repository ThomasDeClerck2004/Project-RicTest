import { PrivacyNotice } from "./PrivacyNotice";

export function Footer() {
  return (
    <footer className="border-t border-stone-800 bg-stone-950/70">
      <div className="mx-auto flex max-w-3xl flex-wrap justify-center gap-x-4 gap-y-1 px-6 py-4 text-sm text-stone-400">
        <p>RicTest, made by Thomas De Clerck</p>
        <span className="hidden sm:inline">|</span>
        <PrivacyNotice />
      </div>
    </footer>
  );
}
