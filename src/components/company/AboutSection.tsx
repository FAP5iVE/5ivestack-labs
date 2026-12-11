import { about, ready } from "@/content/company";

/* About and team (D-66): the story and the people. Renders nothing until supplied. */
export function AboutSection() {
  if (!ready.about) return null;
  return (
    <section id="about" aria-labelledby="about-title" className="mt-24 scroll-mt-24 pt-16">
      <div className="grid-page gap-y-12">
        <div className="col-span-full lg:col-span-5">
          <p className="text-small font-medium text-cobalt">About us</p>
          <h2
            id="about-title"
            className="mt-4 font-display font-wide text-headline font-semibold lg:text-display"
          >
            Who you will be working with.
          </h2>
        </div>
        <div className="col-span-full grid gap-y-12 lg:col-span-7">
          {about.story.length > 0 ? (
            <div className="grid max-w-[var(--measure)] gap-y-4 text-lead">
              {about.story.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          ) : null}
          {about.people.length > 0 ? (
            <ul className="grid gap-y-8">
              {about.people.map((p) => (
                <li key={p.name}>
                  <p className="font-display text-title font-semibold">{p.name}</p>
                  <p className="text-body text-cobalt">{p.role}</p>
                  {p.about ? (
                    <p className="mt-2 max-w-[var(--measure)] text-body text-ink-muted">{p.about}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}
