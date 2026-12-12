import type { Metadata } from "next";
import Link from "next/link";
import { about } from "@/content/company";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "About us",
  description:
    "5iveStack Labs is an engineering and technology company in Blantyre, Malawi, building software, web platforms, electronics and networks. Meet the team.",
  alternates: { canonical: "/about" },
};

/*
  About page (D-67): the story, vision and mission, the managing team, and one invitation.
  Plain text on paper, separated by space and size only. Names and roles are the owner's own words.
*/
export default function AboutPage() {
  return (
    <main id="main" tabIndex={-1} className="focus:outline-none">
      <section aria-labelledby="about-h1" className="pt-16 md:pt-24">
        <div className="grid-page gap-y-8">
          <div className="col-span-full lg:col-span-9">
            <p className="text-small font-medium text-cobalt">About 5iveStack Labs</p>
            <h1
              id="about-h1"
              className="mt-4 font-display font-wide text-display font-bold"
            >
              We build what moves business forward.
            </h1>
            <p className="mt-8 max-w-[var(--measure)] text-lead">{about.lead}</p>
            {about.story.map((p) => (
              <p key={p} className="mt-6 max-w-[var(--measure)] text-body text-ink-muted">
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Vision and mission" className="mt-24">
        <div className="grid-page gap-y-12">
          <div className="col-span-full md:col-span-6 lg:col-span-5">
            <h2 className="font-display text-title font-semibold">Our vision</h2>
            <p className="mt-3 max-w-[var(--measure)] text-body text-ink-muted">{about.vision}</p>
          </div>
          <div className="col-span-full md:col-span-6 lg:col-span-5 lg:col-start-7">
            <h2 className="font-display text-title font-semibold">Our mission</h2>
            <p className="mt-3 max-w-[var(--measure)] text-body text-ink-muted">{about.mission}</p>
          </div>
        </div>
      </section>

      <section id="team" aria-labelledby="team-title" className="mt-24 scroll-mt-24">
        <div className="grid-page gap-y-12">
          <div className="col-span-full lg:col-span-5">
            <p className="text-small font-medium text-cobalt">Meet the team</p>
            <h2
              id="team-title"
              className="mt-4 font-display font-wide text-headline font-semibold lg:text-display"
            >
              The minds behind the solutions.
            </h2>
            <p className="mt-6 max-w-[var(--measure)] text-lead text-ink-muted">{about.teamLead}</p>
          </div>
          <ul className="col-span-full grid gap-y-12 lg:col-span-7">
            {about.people.map((p) => (
              <li key={p.name}>
                <h3 className="font-display text-title font-semibold">{p.name}</h3>
                <p className="mt-1 text-body font-medium text-cobalt">{p.role}</p>
                <p className="mt-3 max-w-[var(--measure)] text-body text-ink-muted">{p.about}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="closing-title" className="mt-24 pb-8 pt-16">
        <div className="grid-page gap-y-8">
          <div className="col-span-full lg:col-span-9">
            <h2
              id="closing-title"
              className="font-display font-wide text-headline font-semibold lg:text-display"
            >
              {about.closing.title}
            </h2>
            <p className="mt-6 max-w-[var(--measure)] text-lead text-ink-muted">
              {about.closing.text}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2">
              <Link
                href="/#consult"
                className="inline-flex min-h-11 items-center rounded-control bg-orange px-6 py-3 text-body font-medium text-ink"
              >
                {about.closing.action}
              </Link>
              <a
                href={site.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-body underline underline-offset-4"
              >
                Message us on WhatsApp
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
