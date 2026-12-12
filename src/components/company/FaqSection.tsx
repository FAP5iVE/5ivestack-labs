import { faq, ready } from "@/content/company";

/*
  Questions people ask (D-66). Uses the browser's own open and close (details), so it works with
  no script and with a keyboard. Only questions that have an answer are shown.
*/
export function FaqSection() {
  if (!ready.faq) return null;
  const items = faq.filter((f) => f.answer);
  return (
    <section id="faq" aria-labelledby="faq-title" className="mt-8 scroll-mt-24 pt-8 md:mt-12 md:pt-12">
      <div className="grid-page gap-y-12">
        <div className="col-span-full lg:col-span-5">
          <p className="text-small font-medium text-cobalt">Questions</p>
          <h2
            id="faq-title"
            className="mt-4 font-display font-wide text-headline font-semibold lg:text-display"
          >
            Questions people ask us.
          </h2>
        </div>
        <div className="col-span-full grid gap-y-4 lg:col-span-7">
          {items.map((f) => (
            <details key={f.question} className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-x-6 py-2 font-display text-title font-semibold [&::-webkit-details-marker]:hidden">
                {f.question}
                <span aria-hidden="true" className="shrink-0 text-cobalt group-open:hidden">
                  +
                </span>
                <span aria-hidden="true" className="hidden shrink-0 text-cobalt group-open:inline">
                  &minus;
                </span>
              </summary>
              <p className="max-w-[var(--measure)] pb-4 pt-2 text-body text-ink-muted">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
