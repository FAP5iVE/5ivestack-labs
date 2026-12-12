"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { navItems } from "@/content/nav";
import { site } from "@/content/site";
import { lockScroll } from "@/lib/scroll";

/*
  Site menu (D-67, replacing the command palette, D-20). A full-screen ink sheet built on the
  browser's own <dialog>: focus stays inside, Escape closes it, and the page behind cannot be
  read by screen readers. It shows every page and section as large type with a one-line
  description, then the ways to reach us. Nothing to type, no shortcuts to learn.
  While it is open, smooth scrolling is paused so the page behind stays still.
*/
export function SiteMenu() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const releaseRef = useRef<(() => void) | null>(null);

  const close = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  // Keep React state, the scroll lock and the dialog in step, however the dialog closes.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      setOpen(false);
      releaseRef.current?.();
      releaseRef.current = null;
    };
    dialog.addEventListener("close", onClose);
    return () => {
      dialog.removeEventListener("close", onClose);
      releaseRef.current?.();
      releaseRef.current = null;
    };
  }, []);

  const show = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    releaseRef.current ??= lockScroll();
    dialog.showModal();
    setOpen(true);
  };

  const row =
    "group block py-2 outline-offset-4";
  const small =
    "inline-flex min-h-11 items-center text-body text-paper underline underline-offset-4";

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={show}
        className="inline-flex min-h-11 items-center rounded-control border border-ink px-4 text-body font-medium"
      >
        Menu
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Site menu"
        data-viewport
        data-lenis-prevent
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto overscroll-contain bg-ink p-0 text-paper backdrop:bg-ink"
      >
        <div className="grid-page min-h-dvh content-start pb-[calc(2rem+var(--safe-bottom))] pt-[calc(var(--safe-top)+1rem)]">
          <div className="col-span-full flex items-center justify-between">
            <p className="font-display text-body font-semibold">5iveStack Labs</p>
            <button
              type="button"
              onClick={close}
              className="inline-flex min-h-11 items-center rounded-control border border-paper px-4 text-body font-medium"
            >
              Close
            </button>
          </div>

          <nav aria-label="Menu" className="col-span-full mt-12 lg:col-span-7">
            <ul className="flex flex-col gap-4">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a href={item.href} onClick={close} className={row}>
                    <span className="inline-block font-display font-wide text-headline font-bold md:text-display">
                      {item.label}
                      <span
                        aria-hidden
                        className="block h-0.5 w-0 bg-orange transition-[width] duration-300 ease-[var(--ease-out-expo)] group-hover:w-full group-focus-visible:w-full"
                      />
                    </span>
                    <span className="mt-1 block text-body text-sky">{item.description}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-full mt-16 lg:col-span-4 lg:col-start-9 lg:mt-12">
            <p className="text-small font-medium text-sky">Talk to us</p>
            <ul className="mt-4 flex flex-col gap-1">
              <li>
                <a
                  href={site.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={small}
                >
                  WhatsApp {site.phoneDisplay}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a href={site.phoneHref} className={small}>
                  Call {site.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={site.emailHref} className={`${small} [overflow-wrap:anywhere]`}>
                  {site.email}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </dialog>
    </>
  );
}
