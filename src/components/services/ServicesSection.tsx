import { advice, services } from "@/content/services";
import { ServiceRail } from "./ServiceRail";

/*
  Services (decision D-62). Replaces the 3D "five layers" walk. It scrolls like any page: the
  heading and the offer of advice stay in view on wide screens while the five parts of a system
  pass by on the right, joined by one orange line that fills as you reach each part. No pinned
  scenes, no scroll hijacking, no hidden text: everything is plain HTML and reads without the line.
*/
export function ServicesSection() {
  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="mt-24 scroll-mt-24 pt-16"
    >
      <div className="grid-page gap-y-12">
        <div className="col-span-full lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+var(--safe-top)+2rem)]">
            <p className="text-small font-medium text-cobalt">What we do</p>
            <h2
              id="services-title"
              className="mt-4 font-display font-wide text-headline font-semibold lg:text-display"
            >
              Every part of your system, from one team.
            </h2>
            <p className="mt-6 max-w-[var(--measure)] text-lead text-ink-muted">
              A working system has several parts: the devices, the setup, the network, the software
              and the app people use. We build and install all of them, so you deal with one team
              instead of five.
            </p>

            <div className="mt-12 max-w-[var(--measure)]">
              <h3 className="font-display text-title font-semibold">{advice.title}</h3>
              <p className="mt-3 text-body text-ink-muted">
                <span className="font-medium text-ink">{advice.name}.</span> {advice.text}
              </p>
              <a
                href="#consult"
                className="mt-4 inline-flex min-h-11 items-center border-b-2 border-orange text-body font-medium"
              >
                {advice.action}
              </a>
            </div>
          </div>
        </div>

        <div className="col-span-full lg:col-span-7">
          <ServiceRail services={services} />
        </div>
      </div>
    </section>
  );
}
