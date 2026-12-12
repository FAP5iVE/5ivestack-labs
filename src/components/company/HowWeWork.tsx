import { process } from "@/content/company";

/* How we work (D-66): four plain steps. An ordered list, no scripting, reads the same everywhere. */
export function HowWeWork() {
  return (
    <section id="how-we-work" aria-labelledby="how-title" className="mt-8 scroll-mt-24 pt-8 md:mt-12 md:pt-12">
      <div className="grid-page gap-y-12">
        <div className="col-span-full lg:col-span-5">
          <p className="text-small font-medium text-cobalt">How we work</p>
          <h2
            id="how-title"
            className="mt-4 font-display font-wide text-headline font-semibold lg:text-display"
          >
            Four steps, no surprises.
          </h2>
          <p className="mt-6 max-w-[var(--measure)] text-lead text-ink-muted">
            From the first conversation to support after delivery, you always know what happens
            next.
          </p>
        </div>
        <ol className="col-span-full grid gap-y-12 lg:col-span-7">
          {process.map((step, i) => (
            <li key={step.title} className="grid grid-cols-[4rem_1fr] gap-x-6 sm:grid-cols-[6rem_1fr]">
              <span
                aria-hidden="true"
                className="font-display font-wide text-headline font-bold text-cobalt lg:text-display"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="font-display text-title font-semibold">
                  <span className="sr-only">Step {i + 1}: </span>
                  {step.title}
                </h3>
                <p className="mt-2 max-w-[var(--measure)] text-body text-ink-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
