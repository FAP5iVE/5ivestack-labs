import { ready } from "@/content/company";

export type NavItem = {
  label: string;
  href: `#${string}`;
  keywords?: string[];
};

/*
  Only sections that exist on the page belong here (header links and the command
  palette both read this list). Planned items, to add as their milestone lands:
    (none outstanding)
*/
const all: (NavItem & { show: boolean })[] = [
  { label: "Services", href: "#services", keywords: ["systems", "layers", "what we do", "hardware", "software"], show: true },
  { label: "Work", href: "#work", keywords: ["projects", "portfolio", "case studies", "sms malawi", "saviour"], show: true },
  { label: "About", href: "#about", keywords: ["team", "story", "who we are"], show: ready.about },
  { label: "Questions", href: "#faq", keywords: ["faq", "cost", "price", "support"], show: ready.faq },
  { label: "Consult", href: "#consult", keywords: ["contact", "quote", "enquiry", "request", "talk", "whatsapp", "call"], show: true },
];

export const navItems: readonly NavItem[] = all
  .filter((item) => item.show)
  .map(({ label, href, keywords }) => ({ label, href, keywords }));
