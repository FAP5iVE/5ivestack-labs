import { proof, ready } from "@/content/company";

/* Proof (D-66): true figures and agreed quotes only. Renders nothing until the owner supplies some. */
export function ProofSection() {
  if (!ready.proof) return null;
  return (
    <section id="proof" aria-labelledby="proof-title" className="mt-8 scroll-mt-24 pt-8 md:mt-12 md:pt-12">
      <div className="grid-page gap-y-12">
        <div className="col-span-full lg:col-span-5">
          <p className="text-small font-medium text-cobalt">Proof</p>
          <h2
            id="proof-title"
            className="mt-4 font-display font-wide text-headline font-semibold lg:text-display"
          >
            What clients say and what we have done.
          </h2>
        </div>
        <div className="col-span-full grid gap-y-16 lg:col-span-7">
          {proof.stats.length > 0 ? (
            <dl className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3">
              {proof.stats.map((s) => (
                <div key={s.label}>
                  <dt className="order-2 mt-2 text-body text-ink-muted">{s.label}</dt>
                  <dd className="font-display font-wide text-headline font-bold">{s.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {proof.quotes.map((q) => (
            <figure key={q.name + q.organisation}>
              <blockquote className="max-w-[var(--measure)] font-display text-title font-medium">
                {q.text}
              </blockquote>
              <figcaption className="mt-3 text-body text-ink-muted">
                {q.name}, {q.organisation}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
