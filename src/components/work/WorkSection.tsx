import { projects } from "@/content/work";
import { ProjectViewer } from "./ProjectViewer";

/*
  Our work (decisions D-37, rebuilt in D-67). Each project is a short text column beside its real
  screens in a browser frame (ProjectViewer). Separated by space, no cards, no ribbons. Add a
  project in src/content/work.ts and it appears here. When there are four or more, or real
  outcomes to report, give each its own page (/work/[slug]) and keep a short list here.
*/
export function WorkSection() {
  return (
    <section id="work" aria-labelledby="work-title" className="mt-8 scroll-mt-24 pt-8 md:mt-12 md:pt-12">
      <div className="grid-page gap-y-16">
        <div className="col-span-full lg:col-span-8">
          <p className="text-small font-medium text-cobalt">Our work</p>
          <h2
            id="work-title"
            className="mt-4 font-display font-wide text-headline font-semibold lg:text-display"
          >
            Systems we have built.
          </h2>
        </div>

        {projects.map((project) => (
          <article
            key={project.slug}
            aria-labelledby={`work-${project.slug}`}
            className="col-span-full grid gap-y-8 lg:grid-cols-12 lg:gap-x-8"
          >
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-[calc(var(--header-h)+var(--safe-top)+2rem)]">
                <p className="text-small font-medium text-cobalt">{project.kind}</p>
                <h3
                  id={`work-${project.slug}`}
                  className="mt-2 font-display text-title font-semibold"
                >
                  {project.name}
                </h3>
                <p className="mt-4 max-w-[var(--measure)] text-body text-ink-muted">
                  {project.summary}
                </p>
              </div>
            </div>
            <div className="lg:col-span-8">
              <ProjectViewer name={project.name} liveUrl={project.liveUrl} images={project.images} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
