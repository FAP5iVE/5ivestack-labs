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
};

const all: (NavItem & { show: boolean })[] = [
  { label: "Services", href: "/#services", show: true },
  { label: "Work", href: "/#work", show: true },
  { label: "About", href: "/about", show: true },
  { label: "Team", href: "/team", show: true },
  { label: "Questions", href: "/#faq", show: ready.faq },
  { label: "Consultation", href: "/#consult", show: true },
];

export const navItems: readonly NavItem[] = all
  .filter((item) => item.show)
  .map(({ label, href }) => ({ label, href }));
