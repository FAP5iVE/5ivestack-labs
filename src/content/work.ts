/*
  Selected work shown in the Work section. Facts come from the owner's own
  description (Resources.zip, 15 Nov 2026). Nothing here is invented: there are
  no outcome numbers because none were supplied (HANDOFF Q-04). The owner stated
  they have permission to show these projects.
*/
export type WorkImage = {
  /** Short name for the tab under the screen. */
  label: string;
  src: string;
  width: number;
  height: number;
  alt: string;
};

export type WorkProject = {
  slug: string;
  name: string;
  /** What kind of showing this is, in the visitor's words (for example a live demonstration). */
  kind: string;
  summary: string;
  liveUrl: string;
  images: readonly WorkImage[];
};

export const projects: readonly WorkProject[] = [
  {
    slug: "sms-malawi",
    name: "Chikangawa Hills Academy",
    kind: "Live demonstration",
    summary:
      "5iveStack School ERP, set up as the school's own: its name, colours and website, built around its needs and size. It runs admissions, students and parents, classes and exams, fees and finance, staff, the library and the school's public website, with a separate sign-in for each kind of user.",
    liveUrl: "https://sms-malawi.vercel.app",
    images: [
      {
        label: "School website",
        src: "/work/sms-malawi/school-website-home.webp",
        width: 1400,
        height: 712,
        alt: "Public website of Chikangawa Hills Academy, a boarding and day secondary school, showing the school building behind the school name and two buttons.",
      },
      {
        label: "Sign in, dark",
        src: "/work/sms-malawi/portal-sign-in-dark.webp",
        width: 1400,
        height: 712,
        alt: "School portal sign-in page in dark mode, with a hill-contour illustration and a sign-in form for authorised students and staff.",
      },
      {
        label: "Sign in, light",
        src: "/work/sms-malawi/portal-sign-in-light.webp",
        width: 1400,
        height: 712,
        alt: "The same sign-in page in light mode.",
      },
      {
        label: "Admissions form",
        src: "/work/sms-malawi/student-application-form.webp",
        width: 1400,
        height: 714,
        alt: "Online admission application form, personal details step, with a list of steps down the left side.",
      },
    ],
  },
  {
    slug: "saviour-digital-solutions",
    name: "Saviour Digital Solutions",
    kind: "Live website",
    summary:
      "A phone-first website for a Blantyre agency that helps small businesses get found online. It presents website design, online shops, Google and WhatsApp Business setup, digital marketing and data collection, with care packages and a free quote request, and lets customers message the agency on WhatsApp.",
    liveUrl: "https://saviourdigitalsolutions.netlify.app/",
    images: [
      {
        label: "Home",
        src: "/work/saviour/home-hero.webp",
        width: 1400,
        height: 695,
        alt: "Saviour Digital Solutions home page with the headline 'Your business, online and easy to find.' and buttons to get a free quote or see their work.",
      },
      {
        label: "Services",
        src: "/work/saviour/services.webp",
        width: 1400,
        height: 677,
        alt: "Services page listing website design and development, starter sites for small businesses, online shops and Google Business Profile setup.",
      },
      {
        label: "Packages",
        src: "/work/saviour/packages.webp",
        width: 1400,
        height: 679,
        alt: "Packages page with three pricing tiers named Starter, Business and Growth.",
      },
      {
        label: "Contact",
        src: "/work/saviour/footer-contact.webp",
        width: 1400,
        height: 688,
        alt: "Page footer with contact details for Blantyre, Malawi above a large blue Saviour Digital Solutions wordmark.",
      },
    ],
  },
] as const;
