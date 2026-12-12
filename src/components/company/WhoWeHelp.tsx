import { audiences } from "@/content/company";

/* Who we help (D-66): three groups, each with one everyday problem. */
export function WhoWeHelp() {
  return (
    <section id="who-we-help" aria-labelledby="who-title" className="mt-8 scroll-mt-24 pt-8 md:mt-12 md:pt-12">
      <div className="grid-page gap-y-12">
        <div className="col-span-full lg:col-span-5">
          <p className="text-small font-medium text-cobalt">Who we help</p>
          <h2
            id="who-title"
            className="mt-4 font-display font-wide text-headline font-semibold lg:text-display"
          >
            Made for the way Malawian organisations work.
          </h2>
        </div>
        <ul className="col-span-full grid gap-y-12 lg:col-span-7">
          {audiences.map((a) => (
            <li key={a.who}>
              <h3 className="font-display text-title font-semibold">{a.who}</h3>
              <p className="mt-2 max-w-[var(--measure)] text-body text-ink-muted">{a.problem}</p>
              {a.example ? (
                <a
                  href="#work"
                  className="mt-3 inline-flex min-h-11 items-center border-b-2 border-orange text-body font-medium"
                >
                  See an example: {a.example}
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
