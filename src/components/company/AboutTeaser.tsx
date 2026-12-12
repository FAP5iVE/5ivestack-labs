import Link from "next/link";

/*
  About, short version for the home page (D-67, changed in D-71). The story and the team have
  their own pages, so the home page only says who we are in two sentences and points to them.
*/
export function AboutTeaser() {
  return (
    <section id="about" aria-labelledby="about-title" className="mt-8 scroll-mt-24 pt-8 md:mt-12 md:pt-12">
      <div className="grid-page gap-y-12">
        <div className="col-span-full lg:col-span-7">
          <p className="text-small font-medium text-cobalt">About us</p>
          <h2
            id="about-title"
            className="mt-4 font-display font-wide text-headline font-semibold lg:text-display"
          >
            A team you can talk to.
          </h2>
          <p className="mt-6 max-w-[var(--measure)] text-lead text-ink-muted">
            We are based in Blantyre, and we take each project from first idea through design,
            development and deployment to ongoing support.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
            <Link
              href="/team"
              className="inline-flex min-h-11 items-center border-b-2 border-orange text-body font-medium"
            >
              Meet the team
            </Link>
            <Link
              href="/about"
              className="inline-flex min-h-11 items-center text-body underline underline-offset-4"
            >
              Our story
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
