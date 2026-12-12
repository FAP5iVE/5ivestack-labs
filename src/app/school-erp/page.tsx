import type { Metadata } from "next";
import Link from "next/link";
import { ProjectViewer } from "@/components/work/ProjectViewer";
import { products } from "@/content/company";
import { projects } from "@/content/work";

const product = products[0];
const example = projects[0];

export const metadata: Metadata = {
  title: "5iveStack School ERP: school management system for Malawi",
  description:
    "5iveStack School ERP runs a whole school from one system: admissions, academics, fees, communication and student services. Set up as your school's own, with your name, colours and website.",
  alternates: { canonical: "/school-erp" },
};

const covers = [
  { name: "Administration", text: "Run the school's records and day-to-day management in one place." },
  { name: "Academics", text: "Manage classes, teaching and results." },
  { name: "Fees and finance", text: "Keep fees, payments and school finances in order." },
  { name: "Communication", text: "Keep staff, students and families informed." },
  { name: "Student services", text: "Look after the student's experience from enrolment onward." },
  { name: "Online admissions", text: "Let families apply to the school online." },
] as const;

const roles = ["Administrators", "Teachers", "Finance officers", "Students"] as const;

/*
  Product page (D-72). Only facts the owner has stated: what the system covers, who uses it, that
  each school gets it set up as its own, and the live example. Pricing, hosting and security are
  not stated anywhere yet, so they are left out rather than guessed (see HANDOFF).
*/
export default function SchoolErpPage() {
  if (!product || !example) return null;
  return (
    <main id="main" tabIndex={-1} className="focus:outline-none">
      <section aria-labelledby="erp-h1" className="pt-16 md:pt-24">
        <div className="grid-page gap-y-8">
          <div className="col-span-full lg:col-span-9">
            <p className="text-small font-medium text-cobalt">A product by 5iveStack Labs</p>
            <h1 id="erp-h1" className="mt-4 font-display font-wide text-display font-bold">
              5iveStack School ERP
            </h1>
            <p className="mt-8 max-w-[var(--measure)] text-lead">
              One system for the whole school, set up as your own.
            </p>
            <p className="mt-4 max-w-[var(--measure)] text-body text-ink-muted">
              Your school does not sign up to a shared system. We set up the School ERP with your
              name, colours and website, and build it around your needs and your size.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2">
              <Link
                href="/#consult"
                className="inline-flex min-h-11 items-center rounded-control bg-orange px-6 text-body font-medium text-ink"
              >
                Ask for a demonstration
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="erp-covers" className="mt-24">
        <div className="grid-page gap-y-12">
          <div className="col-span-full lg:col-span-5">
            <h2
              id="erp-covers"
              className="font-display font-wide text-headline font-semibold lg:text-display"
            >
              What it covers.
            </h2>
          </div>
          <ul className="col-span-full grid gap-y-8 sm:grid-cols-2 sm:gap-x-8 lg:col-span-7">
            {covers.map((c) => (
              <li key={c.name}>
                <h3 className="font-display text-title font-semibold">{c.name}</h3>
                <p className="mt-2 text-body text-ink-muted">{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="erp-roles" className="mt-24">
        <div className="grid-page gap-y-8">
          <div className="col-span-full lg:col-span-5">
            <h2
              id="erp-roles"
              className="font-display font-wide text-headline font-semibold lg:text-display"
            >
              Each person gets their own screen.
            </h2>
          </div>
          <div className="col-span-full lg:col-span-7">
            <p className="max-w-[var(--measure)] text-lead text-ink-muted">
              People sign in and see what their job needs, nothing more.
            </p>
            <ul className="mt-6 grid gap-y-2 text-title font-semibold sm:grid-cols-2">
              {roles.map((r) => (
                <li key={r} className="font-display">
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="erp-see" className="mt-24">
        <div className="grid-page gap-y-8">
          <div className="col-span-full lg:col-span-8">
            <h2
              id="erp-see"
              className="font-display font-wide text-headline font-semibold lg:text-display"
            >
              See it set up for a school.
            </h2>
            <p className="mt-4 max-w-[var(--measure)] text-body text-ink-muted">
              Here is the School ERP as set up for {example.name}: its website, sign-in and admissions form.
            </p>
          </div>
          <div className="col-span-full">
            <ProjectViewer name={example.name} liveUrl={example.liveUrl} images={example.images} />
          </div>
        </div>
      </section>

      <section aria-label="Next step" className="mt-24 pb-8">
        <div className="grid-page">
          <div className="col-span-full flex flex-wrap gap-x-8 gap-y-2">
            <Link
              href="/#consult"
              className="inline-flex min-h-11 items-center border-b-2 border-orange text-body font-medium"
            >
              Ask about the School ERP for your school
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center text-body underline underline-offset-4"
            >
              Back to the home page
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
