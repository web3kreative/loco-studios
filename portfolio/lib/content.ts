// All site copy and links in one place. Edit here, not in the components.

// TODO: replace these placeholders before launch.
export const LINKS = {
  booking: "https://calendly.com/alimiakin641/30min",
  telegram: "https://t.me/Web3_kreative",
  email: "", // public email
  x: "https://x.com/web3kreative",
  behance: "https://www.behance.net/web3kreative",
  contra: "#",
};

export const NAV = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Pricing", href: "/#services" },
  { label: "Playground", href: "/playground" },
];

export const HERO = {
  sub: "I design apps, websites and social posts. I fix confusing flows in Figma and build sites that make the next step clear.",
};

export const ABOUT = {
  parts: [
    "I'm Akin, a designer of apps, websites and everything around them.",
    "I take products that are hard to explain and make them easy to use.",
    "I design in Figma and ship in code, so the details survive the trip.",
  ],
};

export type Project = {
  name: string;
  href?: string; // case study page, once it exists
  label: string;
  line: string;
  image: string; // cover
};

export const PROJECTS: Project[] = [
  { name: "Shade", href: "/work/shade", label: "Payments wallet, hackathon concept", line: "Sending crypto to a phone number, email or link.", image: "/images/work/shade.webp" },
  { name: "Zerra", href: "/work/zerra", label: "Web3 creator platform", line: "Turning a creator's audience into paid campaigns, on one dashboard.", image: "/images/work/zerra.webp" },
  { name: "Zerra landing page", href: "/work/zerra-landing", label: "Landing page, design and build", line: "Letting creators play a day on Zerra before they sign up.", image: "/images/work/zerra-landing.webp" },
  { name: "Raise Network", href: "/work/raise-network", label: "Social design", line: "Explaining an on-chain product at a glance.", image: "/images/work/raise-network.webp" },
];

export const SERVICES = [
  {
    name: "Product design",
    price: "From $2k",
    line: "For any kind of app, on mobile or web, from the first flow to the last empty state.",
    items: [
      "User flows for the main journeys",
      "Every key screen, designed in Figma",
      "Empty, loading, error and success states",
      "A clickable prototype to test and share",
      "A component library with colours, type and spacing",
      "Handoff notes for your developers",
    ],
    button: "Talk about your product",
  },
  {
    name: "Website design and build",
    price: "From $1k",
    line: "For anyone who needs a site that explains what they do and gets people to act.",
    items: [
      "Page structure and copy direction",
      "Custom design in Figma for desktop, tablet and mobile",
      "A live, coded site on your own domain",
      "A working contact or waitlist form",
      "Page titles, descriptions and share images",
      "The code, plus a short video on how to update it",
    ],
    button: "Talk about your website",
  },
];

export const ADD_ON = {
  name: "Social design",
  line: "Launch graphics, explainers and post templates that match your product. Added to a project, or quoted on its own.",
};

export const SERVICES_NOTE =
  "We start with a call. Then you get a clear quote for your scope, so you know the price before any work begins.";

export const STEPS = [
  { n: "0-1", name: "Audit", line: "I go through your product or page and mark where people get lost.", image: "/images/process/audit.webp" },
  { n: "0-2", name: "Map", line: "We agree on one goal, then plan the flow around it.", image: "/images/process/map.webp" },
  { n: "0-3", name: "Design", line: "I design the screens in Figma. You comment as they take shape.", image: "/images/process/design.webp" },
  { n: "0-4", name: "Build", line: "I turn the approved design into working code with Claude, then check every screen by hand.", image: "/images/process/build.webp" },
  { n: "0-5", name: "Ship", line: "We test on real devices, fix what's off and go live.", image: "/images/process/ship.webp" },
];

// Real words from the people named. Only change a quote with their OK.
export const TESTIMONIALS = [
  { client: "Zerra", quote: "You’re very very reliable and that’s one thing I always like about the way you work, and your designs are amazing.", name: "Bitking", role: "Founder, Zerra" },
  { client: "PlayRush", quote: "Akin understood what we were building and turned it into a clean design that players can follow. I’d work with him again.", name: "Charles Akintaro", role: "Founder, PlayRush" },
  { client: "Raise Network", quote: "Akin gave our social posts one clear look. He’s easy to work with and he gets what we’re trying to say.", name: "Coop", role: "Raise Network" },
  { client: "Shade", quote: "Working with Akin is really pleasant, he’s very easy to communicate with, very attentive to detail in his deliverables and he delivers great work.", name: "Isla", role: "Developer, Shade" },
];

export const FAQS = [
  ["Who do you work with?", "Anyone with something to design. Some come with a live product that isn't landing. Others have an idea and a deadline."],
  ["How much does it cost?", "Websites start from $1k. Product design for mobile apps starts from $2k. The final price depends on the scope, and you'll have it in writing after our first call."],
  ["How long will it take?", "That depends on how much we're making. Your quote comes with a timeline, so you can plan your launch around it."],
  ["Do you use AI?", "Yes, for building. I design in Figma, then use Claude to turn the design into code. The layout, the flow and the final check are mine."],
  ["Can you work with my developers?", "Yes. They get organised Figma files, every state designed and notes on how things should behave. I'm available while they build."],
  ["Can you build the whole app too?", "I design apps and build websites. If you need the app itself built, bring it to the call and I'll tell you honestly whether I'm the right person."],
  ["What if I don't like the first version?", "That's why you see it early. Your quote says how many rounds of changes are included, and we use them until it's right."],
  ["What time zone are you in?", "West Africa Time (UTC+1). That overlaps most of the European workday and the US East Coast morning."],
  ["Who owns the work?", "You do. Once the project is paid for, the design files and the code are yours."],
] as const;

export const PROMISES = ["Reply within 24 hours", "Quote before any work begins", "Files and code are yours"];
