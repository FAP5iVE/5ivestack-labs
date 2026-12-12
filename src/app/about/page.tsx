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
  The story, vision and mission, a pointer to the team page (D-71), and careers.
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
              Engineering and technology, built in Blantyre.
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

      <section aria-label="Vision and mission" className="mt-12 md:mt-16">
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

      <section aria-labelledby="team-title" className="mt-12 md:mt-16">
        <div className="grid-page gap-y-6">
          <div className="col-span-full lg:col-span-5">
            <h2 id="team-title" className="font-display text-title font-semibold">
              The people behind the work
            </h2>
            <p className="mt-3 max-w-[var(--measure)] text-body text-ink-muted">{about.teamLead}</p>
            <Link
              href="/team"
              className="mt-4 inline-flex min-h-11 items-center border-b-2 border-orange text-body font-medium"
            >
              Meet the team
            </Link>
          </div>
        </div>
      </section>

      <section id="careers" aria-labelledby="careers-title" className="mt-12 scroll-mt-24 pb-8 md:mt-16">
        <div className="grid-page gap-y-8">
          <div className="col-span-full lg:col-span-5">
            <p className="text-small font-medium text-cobalt">Careers</p>
            <h2
              id="careers-title"
              className="mt-4 font-display font-wide text-headline font-semibold lg:text-display"
            >
              {about.careers.title}
            </h2>
          </div>
          <div className="col-span-full lg:col-span-7">
            <p className="max-w-[var(--measure)] text-lead">{about.careers.text}</p>
            {about.careers.roles.length > 0 ? (
              <ul className="mt-8 grid gap-y-6">
                {about.careers.roles.map((r) => (
                  <li key={r.title}>
                    <h3 className="font-display text-title font-semibold">{r.title}</h3>
                    <p className="mt-1 max-w-[var(--measure)] text-body text-ink-muted">{r.summary}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-6 max-w-[var(--measure)] text-body text-ink-muted">
                {about.careers.noRoles}
              </p>
            )}
            <p className="mt-6 max-w-[var(--measure)] text-body">{about.careers.howTo}</p>
            <a
              href={`mailto:${site.email}?subject=${encodeURIComponent("Application to 5iveStack Labs")}`}
              className="mt-6 inline-flex min-h-11 items-center border-b-2 border-orange text-body font-medium"
            >
              {about.careers.action}
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
