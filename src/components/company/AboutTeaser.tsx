import Link from "next/link";
import { about } from "@/content/company";

/*
  About, short version for the home page (D-67). The full story, vision, mission and team live on
  /about, so the home page stays quick to scan. The names are shown here because buyers of custom
  systems want to see who they will be working with.
*/
export function AboutTeaser() {
  return (
    <section id="about" aria-labelledby="about-title" className="mt-24 scroll-mt-24 pt-16">
      <div className="grid-page gap-y-12">
        <div className="col-span-full lg:col-span-5">
          <p className="text-small font-medium text-cobalt">About us</p>
          <h2
            id="about-title"
            className="mt-4 font-display font-wide text-headline font-semibold lg:text-display"
          >
            Engineers you can talk to.
          </h2>
          <p className="mt-6 max-w-[var(--measure)] text-lead text-ink-muted">
            We are based in Blantyre, and we take each project from first idea through design,
            development and deployment to ongoing support.
          </p>
          <Link
            href="/about"
            className="mt-6 inline-flex min-h-11 items-center border-b-2 border-orange text-body font-medium"
          >
            Our story and the team
          </Link>
        </div>
        <ul className="col-span-full grid gap-y-8 lg:col-span-7">
          {about.people.map((p) => (
            <li key={p.name}>
              <p className="font-display text-title font-semibold">{p.name}</p>
              <p className="mt-1 text-body text-cobalt">{p.role}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
