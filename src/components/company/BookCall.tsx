import { meetingUrl } from "@/content/company";
import { site } from "@/content/site";

/* Book a call (D-66): a plain invitation to talk now, by WhatsApp, phone or a meeting link. */
export function BookCall() {
  return (
    <section id="book-a-call" aria-labelledby="call-title" className="mt-24 scroll-mt-24 pt-16">
      <div className="grid-page gap-y-8">
        <div className="col-span-full lg:col-span-9">
          <p className="text-small font-medium text-cobalt">Talk to us</p>
          <h2
            id="call-title"
            className="mt-4 font-display font-wide text-headline font-semibold lg:text-display"
          >
            Prefer to talk? Let&rsquo;s talk.
          </h2>
          <p className="mt-6 max-w-[var(--measure)] text-lead text-ink-muted">
            Message us on WhatsApp or call, and tell us what you are trying to do. We will reply and
            suggest a time to speak.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2">
            <a
              href={site.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-control bg-orange px-6 text-body font-medium text-ink"
            >
              Message us on WhatsApp
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            {meetingUrl ? (
              <a
                href={meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center border-b-2 border-orange text-body font-medium"
              >
                Book a meeting
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}
            <a href={site.phoneHref} className="inline-flex min-h-11 items-center text-body underline underline-offset-4">
              Call {site.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
