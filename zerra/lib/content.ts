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
  { title: "Do today’s tasks", body: "A few small things to do each day, like posting a Reel or replying to comments." },
  { title: "Earn XP", body: "Every task you finish adds XP. Collect enough and you unlock the next badge." },
  { title: "Climb and get paid", body: "Compete on campaign leaderboards. The strongest results earn rewards in USDC." },
];

export const BUSINESS_STEPS = [
  { title: "Request a campaign", body: "Share your campaign goals and budget with the Zerra team." },
  { title: "Managed deployment", body: "Zerra matches pre-vetted creators and executes the campaign brief." },
  { title: "Track live analytics", body: "Log into your dedicated business dashboard to view verified impressions and performance metrics." },
];

export const FEATURES = {
  streak: { title: "Keep your streak", body: "Finish your tasks every day and watch it grow." },
  leaderboard: { title: "Climb the leaderboard", body: "See where you stand and who to pass next." },
  trending: { title: "Spot what’s taking off", body: "See which TikTok and YouTube posts are trending before you make your next one." },
};

export const FAQS = [
  ["What is Zerra?", "Zerra is where creators grow, rank and earn. You finish daily tasks, earn XP, climb the leaderboard, and join campaigns that pay for real performance. Businesses use it to run those campaigns."],
  ["How does Zerra rank creators?", "Zerra uses AI and social performance data to evaluate creators based on factors such as content performance, audience quality, engagement, and campaign impact."],
  ["Do creators earn on Zerra?", "Damn right they do! Creators participate in campaigns, create content, and compete on performance-based leaderboards. Rewards go to creators who deliver the strongest results."],
  ["How does Zerra help businesses?", "Businesses can launch campaigns, reach relevant creators, track campaign performance, and reward creators based on the impact they generate."],
  ["Do I need a large following to use Zerra?", "No. Zerra focuses on impact, not just follower count. Smaller creators can compete when their content and audience generate strong results."],
  ["What makes Zerra different from influencer marketing platforms?", "Zerra isn’t simply a marketplace for finding influencers. It is built around creator growth, performance, and measurable impact, helping businesses spend less on creators who don’t deliver and rewarding those who do."],
] as const;
