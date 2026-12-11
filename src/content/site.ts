/*
  Company facts and copy used across the site.
  Contact details were supplied by the owner on 15 Nov 2026.
  Description copy: approved by the owner on 18 Nov 2026 and polished the same day (D-51).
*/
export const site = {
  name: "5iveStack Labs",
  url: "https://5ivestack-labs.vercel.app", // live since 15 Nov 2026; replace when a custom domain exists (HANDOFF Q-09)

  // Approved by the owner on 18 Nov 2026; reordered the same day to lead with software, web and system development (D-56). "Registered" is the owner's own statement that the company is registered with the Malawi government.
  description:
    "We are a registered Malawian technology company. We specialise in software, web and system development, and we also design, build and install the hardware, networks and CCTV that those systems run on, with IT consultation across all of it.",

  email: "fivestacklabs@gmail.com",
  emailHref: "mailto:fivestacklabs@gmail.com",
  // Used by the hero button: opens a new email with a subject already filled in.
  emailEnquiryHref:
    "mailto:fivestacklabs@gmail.com?subject=Enquiry%20from%20the%205iveStack%20Labs%20website",
  // The words over the closed laptop before the visitor scrolls (D-61). The line sets up a
  // question the opened screen answers; the second line says what the company does for anyone
  // who never scrolls. Change freely; keep the line short enough for two lines on a phone.
  heroTeaser: {
    line: "There's a business running in here.",
    sub: "Software, web and systems, and the hardware they run on. Built in Malawi.",
  },

  phoneDisplay: "+265 991 974 388",
  phoneHref: "tel:+265991974388",
  whatsappHref: "https://wa.me/265991974388",
} as const;
