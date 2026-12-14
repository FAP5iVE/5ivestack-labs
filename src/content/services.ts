/*
  What 5iveStack Labs does, in plain words (D-62). One source of truth for the Services section.
  The five parts follow how a working system is put together, from the device to the app, so the
  page tells one story: "we build every part, so you deal with one team".
  Writing rules used here: say what the thing is and what the customer gets; short sentences;
  everyday words first, the technical term second in brackets so specialists and search engines
  still find it; no claims beyond what the owner confirmed (no numbers, no outcomes).
  The service names and the five qualities (accuracy, reliability, security, growth, ease of use)
  come from the owner's company scope, confirmed 15 and 18 Nov 2026.
*/
export type Service = {
  id: string;
  /** Short story label: where this part sits in a working system. */
  part: string;
  title: string;
  /** What it is and what we do, in two short sentences. */
  what: string;
  /** What the customer gets. Finishes the sentence "You get ...". */
  benefit: string;
  /** The services in this part, plain words first, technical term in brackets. */
  includes: readonly string[];
};

export const services: readonly Service[] = [
  {
    id: "devices",
    part: "The devices",
    title: "Electronic devices and sensors",
    what: "We design the small electronic devices that collect information from the real world, such as a sensor that tracks temperature, power use or movement.",
    benefit: "readings and data you can trust.",
    includes: ["Custom electronic devices and sensors (embedded systems and IoT hardware design)"],
  },
  {
    id: "setup",
    part: "The setup",
    title: "Equipment setup",
    what: "We install your equipment, set it up properly and connect it, so it keeps working day after day.",
    benefit: "equipment that keeps running without constant fixing.",
    includes: ["Business equipment installation and setup (enterprise hardware)", "Device software and connections (firmware and connectivity)"],
  },
  {
    id: "network",
    part: "The network",
    title: "Networks and security cameras",
    what: "We plan, install and set up the network that connects your office or site. We also fit CCTV cameras to protect your people, property and data.",
    benefit: "a connected site that is safe.",
    includes: ["Computer network design, installation and setup", "CCTV and security camera installation"],
  },
  {
    id: "software",
    part: "The software",
    title: "Custom software and web platforms",
    what: "We build software around the way your business works, and online platforms that keep running well as more people use them.",
    benefit: "software that grows with your customers and your business.",
    includes: ["Custom software", "Online platforms and websites (full-stack web development)"],
  },
  {
    id: "app",
    part: "The app",
    title: "Android apps and screens",
    what: "We build the apps and web screens your customers and staff actually use, made simple enough to pick up without training.",
    benefit: "apps people can use from the first day.",
    includes: ["Android apps, for Android only or for several phone types at once (native and cross-platform)"],
  },
] as const;

export const advice = {
  title: "Not sure what you need?",
  name: "IT and technical consultation",
  text: "Talk to us before you build. We give practical advice on equipment, networks and software, so you choose the right system before you spend money.",
  action: "Start a consultation",
} as const;
