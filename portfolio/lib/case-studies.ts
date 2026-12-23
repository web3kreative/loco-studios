// Case study content. Add a project here and it gets its own page at /work/<slug>.

export type CaseStudy = {
  slug: string;
  title: string;
  headline: string;
  metaTitle: string;
  metaDescription: string;
  discipline: string;
  year: string;
  projectType: string;
  challenge: string[];
  process: { title: string; text: string }[];
  result: string[];
  deliverables: string[];
  gallery: { src: string; alt: string }[];
  previous: { name: string; href: string };
  next: { name: string; href: string };
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "shade",
    title: "Shade",
    headline: "Send crypto like you'd send a link.",
    metaTitle: "Shade: private payments wallet concept",
    metaDescription: "A hackathon concept for sending crypto to a phone number, email or link.",
    discipline: "Product design, mobile",
    year: "2026",
    projectType: "Hackathon concept · STRK20 Private Sprint",
    challenge: [
      "Shade is a concept for a private payments wallet. You send money to a phone number, email, link or QR code instead of a long wallet address.",
      "Private payments come with unfamiliar rules. Money can be reserved, claimed, refunded, public or private. If people can't tell which, they won't trust it.",
    ],
    process: [
      { title: "Four plain actions.", text: "Add funds, send, claim and track. No technical terms needed to get started." },
      { title: "Design both sides.", text: "The sender creates a payment. The recipient opens a link, connects a wallet and claims it." },
      { title: "Nothing gets lost.", text: "If a payment expires unclaimed, the sender can ask for it back." },
      { title: "Say what's private.", text: "Public funds and the private Shade balance are kept apart, with clear labels on each." },
    ],
    // Suggested wording: replace with your own if you prefer.
    result: [
      "A full concept covering both sides of a private payment, from onboarding to claim, refund and activity.",
    ],
    deliverables: ["Onboarding", "Login and security", "Dashboard and send", "Send money", "Money sent", "Activity and settings"],
    gallery: [
      { src: "/images/work/shade/onboarding.webp", alt: "Onboarding: send to a phone, email or link" },
      { src: "/images/work/shade/login.webp", alt: "Login and Face ID setup" },
      { src: "/images/work/shade/dashboard-send.webp", alt: "Balance, assets and activity on the home screen" },
      { src: "/images/work/shade/send-money.webp", alt: "Sending money to a phone number" },
      { src: "/images/work/shade/money-sent.webp", alt: "Payment sent and claim states" },
      { src: "/images/work/shade/activity-settings.webp", alt: "Activity history and settings" },
    ],
    // Other case studies aren't built yet, so these lead back to the work list for now.
    previous: { name: "PlayRush", href: "/#work" },
    next: { name: "Zerra", href: "/#work" },
  },
];

export const getCaseStudy = (slug: string) => CASE_STUDIES.find((c) => c.slug === slug);
