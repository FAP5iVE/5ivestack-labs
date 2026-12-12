import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { about } from "@/content/company";

export const metadata: Metadata = {
  title: "Meet the team",
  description:
    "The people behind 5iveStack Labs in Blantyre, Malawi: software, web and application developers building technology that works.",
  alternates: { canonical: "/team" },
};

/*
  Team page (D-71). Its own page so each person has room for a portrait and a short biography
  without crowding the home page. Photos are optional per person (src/content/company.ts).
*/
export default function TeamPage() {
  return (
    <main id="main" tabIndex={-1} className="focus:outline-none">
      <section aria-labelledby="team-h1" className="pt-16 md:pt-24">
        <div className="grid-page gap-y-8">
          <div className="col-span-full lg:col-span-9">
            <p className="text-small font-medium text-cobalt">Meet the team</p>
            <h1 id="team-h1" className="mt-4 font-display font-wide text-display font-bold">
              The minds behind the solutions.
            </h1>
            <p className="mt-8 max-w-[var(--measure)] text-lead">{about.teamLead}</p>
          </div>
        </div>
      </section>

      <section aria-label="The managing team" className="mt-12 md:mt-16">
        <ul className="grid-page gap-y-16">
          {about.people.map((p) => (
            <li
              key={p.name}
              className="col-span-full grid gap-y-6 md:grid-cols-12 md:gap-x-8"
            >
              {p.photo ? (
                <div className="md:col-span-4 lg:col-span-3">
                  <Image
                    src={p.photo.src}
                    alt={p.photo.alt}
                    width={p.photo.width}
                    height={p.photo.height}
                    sizes="(min-width: 64rem) 25vw, (min-width: 48rem) 33vw, 100vw"
                    className="h-auto w-full"
                  />
                </div>
              ) : null}
              <div className={p.photo ? "md:col-span-8 lg:col-span-7" : "md:col-span-10 lg:col-span-8"}>
                <h2 className="font-display text-headline font-semibold">{p.name}</h2>
                <p className="mt-1 text-body font-medium text-cobalt">{p.role}</p>
                <p className="mt-4 max-w-[var(--measure)] text-lead text-ink-muted">{p.about}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="More about us" className="mt-12 pb-8 md:mt-16">
        <div className="grid-page gap-y-2">
          <div className="col-span-full flex flex-wrap gap-x-8 gap-y-2">
            <Link
              href="/about"
              className="inline-flex min-h-11 items-center border-b-2 border-orange text-body font-medium"
            >
              Our story, vision and mission
            </Link>
            <Link
              href="/about#careers"
              className="inline-flex min-h-11 items-center text-body underline underline-offset-4"
            >
              Join the team
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
