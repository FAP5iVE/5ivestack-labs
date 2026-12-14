import Link from "next/link";

/* Branded "page not found" (D-72): says what happened and offers the two useful next steps. */
export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="focus:outline-none">
      <section aria-labelledby="nf-h1" className="pt-16 md:pt-24">
        <div className="grid-page gap-y-8">
          <div className="col-span-full lg:col-span-9">
            <p className="text-small font-medium text-cobalt">Page not found</p>
            <h1 id="nf-h1" className="mt-4 font-display font-wide text-display font-bold">
              We could not find that page.
            </h1>
            <p className="mt-8 max-w-[var(--measure)] text-lead text-ink-muted">
              The link may be old or mistyped. You can start again from the home page, or tell us
              what you were looking for.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2">
              <Link
                href="/"
                className="inline-flex min-h-11 items-center rounded-control bg-orange px-6 text-body font-medium text-ink"
              >
                Go to the home page
              </Link>
              <Link
                href="/#consult"
                className="inline-flex min-h-11 items-center text-body underline underline-offset-4"
              >
                Start a consultation
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
