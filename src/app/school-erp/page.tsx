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
  { name: "Admissions", text: "Families apply online, and the school reviews applications and places students." },
  { name: "Students and parents", text: "Student records, with a separate sign-in for parents and guardians." },
  { name: "Classes and timetable", text: "Classes, subjects, the timetable and daily attendance." },
  { name: "Exams and results", text: "Marks, term results, teacher comments and MANEB records." },
  { name: "Fees and finance", text: "Fee structures, invoices, payments, instalment plans for families, scholarships, budgets and payroll." },
  { name: "Staff", text: "Staff records, leave and performance reviews." },
  { name: "Library, assets and stores", text: "Books and borrowing, school property, purchasing and stock." },
  { name: "School website and news", text: "The school's own public website, with news, notices, events and a photo gallery." },
] as const;

const roles = [
  "Administrators",
  "Teachers",
  "Finance officers",
  "Exam officers",
  "Librarians",
  "Parents and guardians",
  "Students",
] as const;

const payment = [
  { name: "Buy it once", text: "No monthly subscription to keep paying." },
  { name: "Pay in instalments", text: "We agree a payment plan that fits when your school collects fees." },
  { name: "Support at an agreed rate", text: "Help, fixes and changes after delivery, at a rate we agree with you." },
  { name: "Upgrade when you choose", text: "New versions are optional, at a charge we agree before you decide." },
] as const;

/*
  Product page (D-72). What it covers and who signs in come from the system's own code and screens; payment terms are
  the owner's (buy once, instalments, agreed support and upgrade rates). No price figures, hosting
  or security claims appear because none have been supplied (see HANDOFF).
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

      <section aria-labelledby="erp-covers" className="mt-12 md:mt-16">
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

      <section aria-labelledby="erp-roles" className="mt-12 md:mt-16">
        <div className="grid-page gap-y-8">
          <div className="col-span-full lg:col-span-5">
            <h2
              id="erp-roles"
              className="font-display font-wide text-headline font-semibold lg:text-display"
            >
              Everyone signs in to their own screen.
            </h2>
          </div>
          <div className="col-span-full lg:col-span-7">
            <p className="max-w-[var(--measure)] text-lead text-ink-muted">
              People see what their job needs, and nothing more.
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

      <section aria-labelledby="erp-pay" className="mt-12 md:mt-16">
        <div className="grid-page gap-y-12">
          <div className="col-span-full lg:col-span-5">
            <h2
              id="erp-pay"
              className="font-display font-wide text-headline font-semibold lg:text-display"
            >
              Pay once, in instalments that fit your school.
            </h2>
            <p className="mt-6 max-w-[var(--measure)] text-lead text-ink-muted">
              Many schools cannot carry a monthly bill, so we sell the School ERP as a purchase, not
              a subscription.
            </p>
          </div>
          <ul className="col-span-full grid gap-y-8 sm:grid-cols-2 sm:gap-x-8 lg:col-span-7">
            {payment.map((c) => (
              <li key={c.name}>
                <h3 className="font-display text-title font-semibold">{c.name}</h3>
                <p className="mt-2 text-body text-ink-muted">{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="erp-see" className="mt-12 md:mt-16">
        <div className="grid-page gap-y-8">
          <div className="col-span-full lg:col-span-8">
            <h2
              id="erp-see"
              className="font-display font-wide text-headline font-semibold lg:text-display"
            >
              See it set up for a school.
            </h2>
            <p className="mt-4 max-w-[var(--measure)] text-body text-ink-muted">
              Here is a live demonstration of the School ERP, set up for {example.name}: its website, sign-in and admissions form.
            </p>
          </div>
          <div className="col-span-full">
            <ProjectViewer name={example.name} liveUrl={example.liveUrl} images={example.images} />
          </div>
        </div>
      </section>

      <section aria-label="Next step" className="mt-12 pb-8 md:mt-16">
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
