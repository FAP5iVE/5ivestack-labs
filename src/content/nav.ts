import { ready } from "@/content/company";

/*
  One list feeds the header, the Menu and the footer. Hrefs are absolute ("/#services" or "/about")
  so every link works from any page, including /about and /privacy. Only things that exist belong
  here; Questions appears once it has answers (src/content/company.ts).
*/
export type NavItem = {
  label: string;
  href: string;
  /** One line shown in the Menu and the footer. */
  description: string;
};

const all: (NavItem & { show: boolean })[] = [
  { label: "Services", href: "/#services", description: "What we build and install", show: true },
  { label: "Work", href: "/#work", description: "Systems we have built", show: true },
  { label: "About", href: "/about", description: "Our story, vision and mission", show: true },
  { label: "Team", href: "/team", description: "The people behind the work", show: true },
  { label: "Questions", href: "/#faq", description: "Cost, time and support", show: ready.faq },
  { label: "Consult", href: "/#consult", description: "Ask for advice or a quote", show: true },
];

export const navItems: readonly NavItem[] = all
  .filter((item) => item.show)
  .map(({ label, href, description }) => ({ label, href, description }));
