import { useRef, type ReactNode } from "react";

function PolicyLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="text-cream underline hover:text-orange-400"
    >
      {children}
    </a>
  );
}

/** A link that opens the privacy details, so they are easy to find without getting in the way. */
export function PrivacyNotice() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="cursor-pointer underline hover:text-cream"
      >
        Privacy
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="privacy-title"
        // The content fills the dialog, so a click on the dialog itself is a click on the backdrop.
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-auto w-full max-w-md rounded-xl border border-stone-700 bg-stone-900 text-left text-sm text-stone-300 backdrop:bg-black/60 max-sm:max-w-[calc(100%-2rem)]"
      >
        <div className="space-y-3 p-5">
          <h2
            id="privacy-title"
            className="text-lg font-semibold text-cream"
          >
            Privacy
          </h2>
          <p>RicTest uses no cookies and does not save your results.</p>
          <p>
            To run the tests, your browser connects directly to these companies.
            They can then see your IP address:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <PolicyLink href="https://www.cloudflare.com/privacypolicy/">
                Cloudflare
              </PolicyLink>
              : when you open this page, to look up your provider, and during a
              speed test
            </li>
            <li>
              <PolicyLink href="https://policies.google.com/privacy">
                Google
              </PolicyLink>
              : during a ping test
            </li>
            <li>
              <PolicyLink href="https://aws.amazon.com/privacy/">
                Amazon
              </PolicyLink>
              : during a ping test, if you choose one of its servers
            </li>
          </ul>
          <p>The server that hosts this site sees your IP address too.</p>
          <p>A speed test can use more than 1 GB of data.</p>
          <button
            type="button"
            onClick={close}
            className="rounded-lg bg-orange-500 px-5 py-2 font-semibold text-stone-950 hover:bg-orange-400"
          >
            Close
          </button>
        </div>
      </dialog>
    </>
  );
}
