import Image from "next/image";
import Link from "next/link";
import { navItems } from "@/content/nav";
import { site } from "@/content/site";
import { MalawiClock } from "./MalawiClock";
import { SimpleModeToggle } from "./SimpleModeToggle";

/*
  Footer (decision D-63, replacing D-52). Dark ink, like the dark viewports. It is built like a
  conversation rather than a directory: one question, the email address set as the answer in
  display type, then a short list of places to go and a quiet legal line. There are no columns
  of links, no table-like rows and no dividing lines: groups are separated by space and by size.
  The five parts follow a size order (statement, address, destinations, small print).
  Orange is the signal (the action and the hover marker); colours on ink follow D-05.
  Links to sections use "/#id" so they also work from /privacy.
*/

const destinations: Record<string, string> = {
  "#services": "What we build and install",
  "#work": "Projects we have built",
  "#consult": "Ask for advice or a quote",
};

const smallLink =
  "inline-flex min-h-11 items-center text-small text-sky underline-offset-4 transition-colors duration-300 hover:text-paper hover:underline";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer data-viewport className="mt-24 bg-ink text-paper">
      <div className="grid-page gap-y-16 pb-12 pt-16 md:pt-24">
        {/* 1. The question and the answer */}
        <div className="col-span-full lg:col-span-11">
          <p className="text-small font-medium text-sky">Start a project</p>
          <p className="mt-4 font-display font-wide text-headline font-bold md:text-display">
            Have a system in mind?
          </p>
          <a
            href={site.emailEnquiryHref}
            className="mt-4 inline-block min-h-11 border-b-4 border-orange font-display text-title font-semibold [overflow-wrap:anywhere] transition-colors duration-300 hover:text-sky md:text-headline lg:text-display"
          >
            {site.email}
          </a>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2">
            <Link
              href="/#consult"
              className="inline-flex min-h-11 items-center rounded-control bg-orange px-6 text-body font-medium text-ink"
            >
              Start a consultation
            </Link>
            <a href={site.phoneHref} className="inline-flex min-h-11 items-center text-body text-paper underline underline-offset-4">
              Call {site.phoneDisplay}
            </a>
            <a
              href={site.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-body text-paper underline underline-offset-4"
            >
              WhatsApp
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>

        {/* 2. Who we are, and where to go */}
        <div className="col-span-full md:col-span-6 lg:col-span-5 lg:col-start-1">
          <Link href="/" aria-label="5iveStack Labs, home" className="inline-block">
            <Image
              src="/brand/5iveStack-Labs_horizontal_reverse.svg"
              alt=""
              width={680}
              height={205}
              className="-ml-4 h-auto w-48 md:w-56"
            />
          </Link>
          <p className="mt-6 max-w-[26rem] text-body text-sky">
            We build software, websites and systems, and install the equipment they run on.
            Registered in Malawi.
          </p>
          <div className="mt-6">
            <MalawiClock />
          </div>
        </div>

        <nav aria-label="Footer" className="col-span-full md:col-span-6 lg:col-span-5 lg:col-start-8">
          <h2 className="sr-only">Go to</h2>
          <ul className="flex flex-col gap-2">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={`/${item.href}`} className="group block py-2">
                  <span className="inline-block font-display text-title font-semibold">
                    {item.label}
                    <span
                      aria-hidden
                      className="block h-0.5 w-0 bg-orange transition-[width] duration-300 ease-[var(--ease-out-expo)] group-hover:w-full group-focus-visible:w-full"
                    />
                  </span>
                  <span className="block text-small text-sky">{destinations[item.href]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* 3. Small print */}
        <div className="col-span-full flex flex-wrap items-center gap-x-8 gap-y-3 pb-[calc(1rem+var(--safe-bottom))] pt-8">
          <p className="text-small text-sky">
            &copy; {year} {site.name}. Registered in Malawi.
          </p>
          <Link href="/privacy" className={smallLink}>
            Privacy Notice
          </Link>
          <a href="#main" className={`${smallLink} md:ml-auto`}>
            Back to top
            <svg aria-hidden viewBox="0 0 16 16" className="ml-2 h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 13V3M3 7l5-5 5 5" />
            </svg>
          </a>
          <div className="w-full md:w-auto">
            <SimpleModeToggle onDark />
          </div>
        </div>
      </div>
    </footer>
  );
}
