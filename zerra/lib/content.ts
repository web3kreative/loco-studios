export const LOGIN = "https://www.zerra.pro/login";
export const X = "https://x.com/zerrapro";
export const PITCH_DECK = "https://valuable-guest-578488.framer.app/pitch-deck";

export const NAV = [
  { label: "How it works", href: "#how" },
  { label: "Features", href: "#features" },
  { label: "Businesses", href: "#business" },
  { label: "FAQs", href: "#faqs" },
];

/** In climbing order: the base of the medal first, the badge last. */
export const CREATOR_STEPS = [
  { title: "Connect", body: "Connect your social accounts and let Zerra understand your audience, content, and performance." },
  { title: "Grow", body: "Get personalized insights, content recommendations, and campaigns that match your profile." },
  { title: "Earn", body: "Create content, compete on campaign leaderboards, and get rewarded for your real performance and impact." },
];

export const BUSINESS_STEPS = [
  { title: "Request a campaign", body: "Share your campaign goals and budget with the Zerra team." },
  { title: "Managed deployment", body: "Zerra matches pre-vetted creators and executes the campaign brief." },
  { title: "Track live analytics", body: "Log into your dedicated business dashboard to view verified impressions and performance metrics." },
];

export const FEATURES = {
  Creators: [
    { art: "verify", title: "Seamless social verification", body: "Link TikTok or YouTube in two clicks." },
    { art: "coin", title: "Creator campaigns", body: "Earn rewards by participating in listed campaigns." },
    { art: "deals", title: "Brand deals", body: "Browse active campaigns managed by Zerra, post content, and cash out." },
  ],
  Businesses: [
    { art: "chart", title: "Dedicated business dashboard", body: "Monitor real-time impressions, view engagement rates, and track verified campaign ROI." },
    { art: "managed", title: "End-to-end campaign management", body: "Zerra handles creator sourcing, brief guidelines, and payout logistics." },
    { art: "medal", title: "Quality reach", body: "Access pre-vetted creators across TikTok, X, and YouTube with zero bot traffic." },
  ],
} as const;

export type Audience = keyof typeof FEATURES;
export type Art = (typeof FEATURES)[Audience][number]["art"];

export const FAQS = [
  ["What is Zerra?", "Zerra is a creator operating system that helps creators grow, discover opportunities, and earn from their influence, while helping businesses run creator campaigns based on real performance."],
  ["How does Zerra rank creators?", "Zerra uses AI and social performance data to evaluate creators based on factors such as content performance, audience quality, engagement, and campaign impact."],
  ["Do creators earn on Zerra?", "Damn right they do! Creators participate in campaigns, create content, and compete on performance-based leaderboards. Rewards go to creators who deliver the strongest results."],
  ["How does Zerra help businesses?", "Businesses can launch campaigns, reach relevant creators, track campaign performance, and reward creators based on the impact they generate."],
  ["Do I need a large following to use Zerra?", "No. Zerra focuses on impact, not just follower count. Smaller creators can compete when their content and audience generate strong results."],
  ["What makes Zerra different from influencer marketing platforms?", "Zerra isn’t simply a marketplace for finding influencers. It is built around creator growth, performance, and measurable impact, helping businesses spend less on creators who don’t deliver and rewarding those who do."],
] as const;
