import { consultEnabled } from "@/lib/consult-config";
import { ConsultForm } from "./ConsultForm";

/*
  "Start a consultation" (decision D-40). The form appears only when consultEnabled()
  is true; until then visitors see plain contact options, so nothing half-finished is
  ever shown. The page is built statically: redeploy after changing environment variables.
*/
export function ConsultSection() {
  const enabled = consultEnabled();
  return (
    <section
      id="consult"
      aria-labelledby="consult-title"
      className="mt-8 border-t border-rule pt-8 md:mt-12 md:pt-12"
    >
      <div className="grid-page gap-y-8">
        <div className="col-span-full lg:col-span-4">
          <h2 id="consult-title" className="font-display text-headline font-semibold">
            Start a consultation
          </h2>
          <p className="mt-4 max-w-[var(--measure)] text-body text-ink-muted">
            Tell us your name, your number and what you need. We will call or message you on WhatsApp.
          </p>
        </div>
        <div className="relative col-span-full lg:col-span-8">
          {enabled ? (
            <ConsultForm />
          ) : (
            <div className="border-t border-rule pt-8">
              <p className="max-w-[var(--measure)] text-body">
                Online requests open soon. Until then, you can reach us on WhatsApp, by phone or by
                email: the details are{" "}
                <a href="#contact" className="text-cobalt underline underline-offset-4">
                  at the foot of this page
                </a>
                .
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
