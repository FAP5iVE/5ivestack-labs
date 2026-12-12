/*
  Content for the business sections (decision D-66). Added 12 Dec 2026.

  How it works: each section reads only from this file. Sections that depend on facts only the
  owner can supply (proof, about and team, FAQ, products) render NOTHING until they have real
  entries, so the live page never shows empty boxes, "coming soon" or invented claims. To publish
  one, fill in its entries below; the section, its nav link and its sitemap anchor appear on their own.

  What is written already (and the owner should confirm): the four working steps and the three
  "who we help" descriptions. They describe how we work and what we build, not past results.
  Nothing here states a number, a client or a result that was not supplied by the owner.
*/

export type ProcessStep = { title: string; text: string };

/** How we work. Plain steps from first talk to support. Owner: confirm they match reality. */
export const process: readonly ProcessStep[] = [
  {
    title: "We talk",
    text: "Tell us what you need, or what is not working. We listen first and ask simple questions.",
  },
  {
    title: "You get a plan and a quote",
    text: "We write down what we will build, how long it should take and what it costs, in plain words. You decide before any work starts.",
  },
  {
    title: "We build it",
    text: "We build and install the system, and show you progress along the way so there are no surprises.",
  },
  {
    title: "We stay to support it",
    text: "We train your people, fix problems and make changes after delivery, so the system keeps working for you.",
  },
];

export type Audience = { who: string; problem: string; example?: string };

/** Who we help. `example` should be a real project, so only Chikangawa Hills Academy is named for now. */
export const audiences: readonly Audience[] = [
  {
    who: "Schools",
    problem:
      "Admissions, fees, results and messages to parents are scattered across paper and spreadsheets. We put them in one system that teachers, finance staff and students each use from their own screen. It carries your school's name, colours and website, and is set up to fit your needs and size.",
    example: "Chikangawa Hills Academy",
  },
  {
    who: "Small businesses",
    problem:
      "Sales, stock and customer records live in notebooks or separate files, so it is hard to see how the business is doing. We build a simple system around how you already work.",
  },
  {
    who: "Larger organisations",
    problem:
      "Several sites, devices and teams need to work together safely. We connect the network, cameras, equipment and software, and we advise on what to buy.",
  },
];

export type Stat = { value: string; label: string };
export type Quote = { text: string; name: string; organisation: string };

/** Proof. Add ONLY true figures and quotes the speaker has agreed to. Empty = section hidden. */
export const proof: { stats: readonly Stat[]; quotes: readonly Quote[] } = {
  stats: [],
  quotes: [],
};

export type FaqItem = { question: string; answer?: string };

/**
 * Questions people ask. Answers are the owner's to give. An item with no answer is not shown;
 * the section is hidden until at least one is answered.
 */
export const faq: readonly FaqItem[] = [
  {
    question: "How much does it cost?",
    answer:
      "Every project is priced to its scope. After a first conversation we send a written plan and quote, shaped around your goals and budget, so you know the cost before any work begins.",
  },
  {
    question: "How long does it take?",
    answer:
      "It depends on what we are building. The plan sets out the stages and the timeline, and we agree both with you before work starts.",
  },
  {
    question: "Do you support what you build?",
    answer:
      "Yes. We stay with the work after delivery: training your team, fixing problems and making changes as your needs grow.",
  },
  {
    question: "Do we pay a monthly fee for the School ERP?",
    answer:
      "No. You buy the School ERP once and can pay in instalments that fit when your school collects fees. Support and new versions are optional and charged at a rate we agree with you.",
  },
  // Waiting for the owner's answers. Not shown until an answer is added.
  { question: "Do you work outside Malawi?" },
  { question: "Who owns the code and the system when it is finished?" },
];

export type Photo = { src: string; width: number; height: number; alt: string };

/**
 * `photo` is optional: add a portrait (WebP, about 4 by 5) under public/team/ and give its size and
 * a description for screen readers. Without one, the person is shown as text only.
 */
export type Person = { name: string; role: string; about: string; photo?: Photo };

/** About and team (D-67). Shown on /about, with the names also on the home page. */
export const about = {
  lead: "5iveStack Labs is an engineering and technology company based in Blantyre, Malawi. We design and build software, web platforms, electronic systems and networks, and the hardware that connects them, for businesses, institutions and individuals.",
  story: [
    "We believe technology should do more than work. It should improve how people do their jobs and open up new possibilities. So every solution is shaped around the client's goals and budget, and we stay with it from first concept through design, development and deployment to ongoing support.",
  ],
  vision:
    "To become a leading hub for engineering and technological innovation, building solutions that advance communities and help create a more connected, technology-driven world.",
  mission:
    "To engineer reliable, accessible technology that solves real problems, and to help businesses and institutions turn ideas into lasting impact through excellence in software, electronics and systems engineering.",
  teamLead:
    "Our managing team combines software, web and application engineering to turn ideas into products that work and matter.",
  people: [
    {
      name: "Fyaupi Guthrie Mwenelupembe",
      role: "Founder and Lead Developer",
      about:
        "Leads our technical direction and product development, turning ideas into software and technology solutions through engineering and design.",
    },
    {
      name: "Joseph Limbani Simwaka",
      role: "Co-founder and Web Developer",
      about:
        "Builds modern, responsive web experiences that give businesses and institutions a strong digital presence.",
    },
    {
      name: "Leah Lusinje",
      role: "Application and Desktop Developer",
      about:
        "Builds reliable mobile and desktop applications that simplify processes, raise productivity and meet real needs.",
    },
  ] as readonly Person[],
  careers: {
    title: "Build technology that matters with us.",
    text: "We are a team of developers and technologists in Blantyre. If you build software, web or mobile products, or work with electronics and networks, we would like to hear from you.",
    howTo: "Send your CV and a few lines about something you have built.",
    noRoles: "No roles are listed at the moment, but we welcome applications.",
    action: "Send your CV",
    /** Open roles. Add { title, summary } entries and they appear on the About page. */
    roles: [] as readonly { title: string; summary: string }[],
  },
} as const;

export type Product = { name: string; summary: string; href?: string; linkLabel?: string };

/** Products sold as products rather than built to order. Empty = section hidden. */
export const products: readonly Product[] = [
  {
    name: "5iveStack School ERP",
    summary:
      "One system for the whole school: admissions, classes and exams, fees and finance, staff, the library and your school website. It is set up as your school's own, with your name, colours and website. You buy it once and pay in instalments, with no monthly subscription.",
    href: "/school-erp",
    linkLabel: "See what it includes",
  },
];

// What is ready to show. Components and the nav read these, so a section appears only when it has content.
export const ready = {
  proof: proof.stats.length > 0 || proof.quotes.length > 0,
  faq: faq.some((f) => f.answer),
  products: products.length > 0,
} as const;
