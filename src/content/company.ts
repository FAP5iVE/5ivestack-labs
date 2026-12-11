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

/** Who we help. `example` should be a real project, so only SMS Malawi is named for now. */
export const audiences: readonly Audience[] = [
  {
    who: "Schools",
    problem:
      "Admissions, fees, results and messages to parents are scattered across paper and spreadsheets. We put them in one system that teachers, finance staff and students each use from their own screen.",
    example: "SMS Malawi",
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
  { question: "How much does it cost?" },
  { question: "How long does it take?" },
  { question: "What support do we get after launch?" },
  { question: "Do you work outside Malawi?" },
  { question: "Who owns the code and the system when it is finished?" },
];

export type Person = { name: string; role: string; about?: string };

/** About and team. Story as short paragraphs. Empty = section hidden. */
export const about: { story: readonly string[]; people: readonly Person[] } = {
  story: [],
  people: [],
};

export type Product = { name: string; summary: string; href?: string };

/** Products sold as products rather than built to order. Empty = section hidden. */
export const products: readonly Product[] = [];

/** Optional link for booking a call (a calendar page). Leave empty to show WhatsApp, phone and email only. */
export const meetingUrl = "";

// What is ready to show. Components and the nav read these, so a section appears only when it has content.
export const ready = {
  proof: proof.stats.length > 0 || proof.quotes.length > 0,
  faq: faq.some((f) => f.answer),
  about: about.story.length > 0 || about.people.length > 0,
  products: products.length > 0,
} as const;
