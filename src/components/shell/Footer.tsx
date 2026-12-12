import Image from "next/image";
import Link from "next/link";
import { navItems } from "@/content/nav";
import { site } from "@/content/site";
import { MalawiClock } from "./MalawiClock";

/*
  Footer (decision D-76, replacing D-63). Dark ink, like the dark viewports. Three parts, top to
  bottom: the invitation with the ways to reach us, the brand with its links grouped under plain
  titles, and one line of small print. Groups are separated by space and by size, not by rules.
  Links to sections use "/#id" so they also work from /privacy. The page links come from
  navItems, so the footer never lists something the header and Menu do not.
  Orange is the signal (the underline under the address); colours on ink follow D-05.
*/

const linkClass =
  "inline-flex min-h-11 items-center text-small text-sky underline-offset-4 transition-colors duration-300 hover:text-paper hover:underline";

const byLabel = (labels: readonly string[]) =>
  labels.flatMap((label) => navItems.filter((item) => item.label === label));

const groups = [
  { title: "What we do", links: byLabel(["Services", "Work"]) },
  { title: "Company", links: byLabel(["About", "Team", "Questions"]) },
];

export function Footer() {
  const year = new Date().getFullYear();
  const consult = byLabel(["Consult"])[0];
  return (
    <footer data-viewport className="mt-12 bg-ink text-paper md:mt-16">
      <div className="grid-page gap-y-16 pb-12 pt-16 md:pt-24">
        {/* 1. The invitation and the ways to reach us */}
        <div className="col-span-full flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="lg:flex-1">
            <p className="text-small font-medium text-sky">Start a project</p>
            <p className="mt-4 font-display font-wide text-headline font-bold md:text-display">
              Have a system in mind?
            </p>
          </div>
          <div>
            <a
              href={site.emailEnquiryHref}
              className="inline-block min-h-11 border-b-2 border-orange font-display text-title font-semibold [overflow-wrap:anywhere] transition-colors duration-300 hover:text-sky"
            >
              {site.email}
            </a>
            <div className="mt-4 flex flex-wrap items-center gap-x-6">
              <a href={site.phoneHref} className={linkClass}>
                Call {site.phoneDisplay}
              </a>
              <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className={linkClass}>
                WhatsApp
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>

        {/* 2. Who we are, and where to go */}
        <div className="col-span-full grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="col-span-full lg:col-span-1">
            <Link href="/" aria-label="5iveStack Labs, home" className="inline-block">
              <Image
                src="/brand/5iveStack-Labs_horizontal_reverse.svg"
                alt=""
                width={680}
                height={205}
                className="-ml-4 h-auto w-48"
              />
            </Link>
            <p className="mt-4 max-w-[22rem] text-small text-sky">
              We build software, websites and systems, and install the equipment they run on.
              Registered in Malawi.
            </p>
            <div className="mt-4">
              <MalawiClock />
            </div>
          </div>

          {groups.map((group) => (
            <nav key={group.title} aria-labelledby={`footer-${group.title}`}>
              <h2 id={`footer-${group.title}`} className="text-small font-medium text-paper">
                {group.title}
              </h2>
              <ul className="mt-2">
                {group.links.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <nav aria-labelledby="footer-contact">
            <h2 id="footer-contact" className="text-small font-medium text-paper">
              Get in touch
            </h2>
            <ul className="mt-2">
              {consult && (
                <li>
                  <Link href={consult.href} className={linkClass}>
                    {consult.label}
                  </Link>
                </li>
              )}
              <li>
                <a href={site.emailHref} className={linkClass}>
                  Email us
                </a>
              </li>
              <li>
                <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  WhatsApp
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a href={site.phoneHref} className={linkClass}>
                  Call us
                </a>
              </li>
            </ul>
          </nav>
        </div>

        {/* 3. Small print */}
        <div className="col-span-full flex flex-wrap items-center gap-x-8 gap-y-2 pb-[calc(1rem+var(--safe-bottom))]">
          <p className="text-small text-sky">
            &copy; {year} {site.name}. Registered in Malawi.
          </p>
          <Link href="/privacy" className={linkClass}>
            Privacy Notice
          </Link>
          <a href="#main" className={`${linkClass} md:ml-auto`}>
            Back to top
            <svg aria-hidden viewBox="0 0 16 16" className="ml-2 h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 13V3M3 7l5-5 5 5" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
