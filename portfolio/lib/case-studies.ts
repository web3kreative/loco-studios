// Case study content. Add a project here and it gets its own page at /work/<slug>.
// The order here is also the order of the PREVIOUS / NEXT buttons.

/** One board of the desktop gallery: file name, description, width, height (Figma pixels). */
export type Board = readonly [file: string, alt: string, w: number, h: number];
/** One slide of the phone gallery, 4:5 unless the project says otherwise (files live in the project's /m folder). */
export type Slide = readonly [file: string, alt: string];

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
  process: string[];
  result: string[];
  deliverables: string[];
  /** desktop: one entry per row, with one or two boards side by side */
  rows: Board[][];
  /** phones: height of a 1080px wide slide (1350, so 4:5, when left out) */
  slideHeight?: number;
  /** phones: swipe gallery */
  slides: Slide[];
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "shade",
    title: "Shade",
    headline: "Send crypto like you'd send a link.",
    metaTitle: "Shade: private payments wallet concept",
    metaDescription: "A hackathon concept by product designer Alimi Akin: a private wallet for sending crypto to a phone number, email or link.",
    discipline: "Product design, mobile",
    year: "2026",
    projectType: "Hackathon concept · STRK20 Private Sprint",
    challenge: [
      "Shade is a concept for a private payments wallet. You send money to a phone number, email, link or QR code instead of a long wallet address.",
      "Private payments come with unfamiliar rules. Money can be reserved, claimed, refunded, public or private. If people can't tell which, they won't trust it.",
    ],
    process: [
      "I built it around something people already know: sending money to a person, not an address. The screens stay dark and quiet, so the name and the amount are the first things you see. Every payment says where it stands in plain words, like pending, link sent or completed. Orange light and a 3D wallet keep it warm, so private money never feels cold or technical.",
    ],
    // Suggested wording: replace with your own if you prefer.
    result: [
      "A full concept covering both sides of a private payment, from onboarding to claim, refund and activity.",
    ],
    deliverables: ["Onboarding", "Login and security", "Dashboard and send", "Send money", "Money sent", "Activity and settings"],
    rows: [
      [["hero", "Shade home, send and activity screens", 1920, 1240]],
      [["pay-1", "Recent payments and favourite contacts", 1180, 1100], ["pay-2", "Choosing who to pay by phone, email or wallet address", 720, 1100]],
      [["welcome", "Three onboarding screens", 1920, 1260]],
      [["amount-1", "Entering an amount to send", 1180, 1140], ["amount-2", "Adding money to the wallet", 720, 1140]],
      [["activity", "Activity history with pending and completed payments", 1920, 1260]],
      [["success-1", "Payment sent on the phone", 720, 1100], ["success-2", "Success message with the payment details", 1180, 1100]],
      [["claim", "A sent payment next to an illustrated wallet", 1920, 1260]],
      [["screens", "All the Shade screens at an angle", 1920, 1400]],
      [["closer", "Shade logo", 1920, 1100]],
    ],
    slides: [
      ["hero", "Shade home screen"],
      ["pay", "Recent payments and favourite contacts"],
      ["send", "Choosing who to pay by phone, email or wallet address"],
      ["welcome", "Onboarding: create your wallet"],
      ["amount", "Entering an amount to send"],
      ["add-money", "Adding money to the wallet"],
      ["activity", "Pending and completed payments"],
      ["success", "Payment sent on the phone"],
      ["receipt", "Success message with the payment details"],
      ["claim", "Illustrated wallet"],
      ["closer", "All the Shade screens and the Shade logo"],
    ],
  },
  // Suggested wording for Zerra and PlayRush, written from the designs: replace with your own if you prefer.
  {
    slug: "zerra",
    title: "Zerra",
    headline: "Where creators grow, rank and earn.",
    metaTitle: "Zerra: Web3 creator platform design",
    metaDescription: "How I designed Zerra, a Web3 creator dashboard that brings tasks, trending content, stats and rankings together on web and mobile.",
    discipline: "Product design, web and mobile",
    year: "2026",
    projectType: "Web3 creator platform",
    challenge: [
      "Zerra connects social creators with Web3 campaigns. Creators post content, compete on a leaderboard and get rewarded for how it performs.",
      "That's a lot to follow: tasks, points, rankings, stats and trends. A creator should open the dashboard and know what to do next.",
    ],
    process: [
      "I designed the dashboard around one question: what should I do next? Your level, points and today's tasks come before everything else. Black screens with an electric blue glow give it energy, and clear type keeps the numbers easy to scan. Streaks, badges and a podium borrow from games, so posting feels like progress and not another chore.",
    ],
    result: ["A creator dashboard for desktop and mobile, covering tasks, trending content, stats and the leaderboard."],
    deliverables: ["Dashboard", "Daily tasks", "Streaks and points", "Trending", "Leaderboard", "Mobile screens"],
    rows: [
      [["hero", "Zerra trending, dashboard and leaderboard screens", 1920, 1240]],
      [["level-1", "Creator level card with progress to the next badge", 1180, 1000], ["level-2", "Dashboard on a phone", 720, 1000]],
      [["desktop", "Zerra dashboard on desktop", 1920, 1260]],
      [["tasks-1", "Tasks screen", 720, 1080], ["tasks-2", "Three-day streak and daily tasks", 1180, 1080]],
      [["trending", "Trending content and posts", 1920, 1240]],
      [["metrics-1", "XP points card", 950, 680], ["metrics-2", "Total followers card", 950, 680]],
      [["interests-1", "Influence points card", 950, 680], ["interests-2", "Top audience interests", 950, 680]],
      [["leaderboard", "Leaderboard with the top three on a podium", 1920, 1260]],
      [["screens", "All the Zerra screens at an angle", 1920, 1400]],
      [["closer", "Zerra logo", 1920, 1100]],
    ],
    slides: [
      ["hero", "Zerra dashboard on a phone"],
      ["level", "Creator level card with progress to the next badge"],
      ["dashboard", "Dashboard with level, points and tasks"],
      ["desktop", "Desktop dashboard and trending content"],
      ["tasks", "Tasks screen"],
      ["streak", "Three-day streak and daily tasks"],
      ["metrics", "XP points and total followers cards"],
      ["interests", "Influence points and top audience interests"],
      ["leaderboard", "Leaderboard with the top three on a podium"],
      ["closer", "All the Zerra screens and the Zerra logo"],
    ],
  },
  {
    slug: "playrush",
    title: "PlayRush",
    headline: "Games, rewards and a wallet in one place.",
    metaTitle: "PlayRush: Web3 gaming marketplace design",
    metaDescription: "How I designed PlayRush, a Web3 gaming marketplace that keeps games, daily rewards and a crypto wallet easy to read.",
    discipline: "Product design, web and mobile",
    year: "2026",
    projectType: "Web3 gaming marketplace",
    challenge: [
      "PlayRush is a Web3 gaming marketplace. Players buy games and collectibles, claim daily rewards, manage a wallet and burn units for PR tokens.",
      "Each of those comes with its own numbers and rules. Players are there for the games, so the token side has to stay easy to read.",
    ],
    process: [
      "I kept the games loud and the money quiet. Big artwork leads the overview and the collection, while balances, rewards and swaps sit in calm, dark cards. Purple marks the main action, and burns get their own red so they never look like a normal swap. Before you convert or burn anything, you see exactly what you give and what you get.",
    ],
    result: ["A marketplace design for desktop and mobile, from the overview and wallet to rewards, burns, ownership and history."],
    deliverables: ["Overview", "Wallet", "Daily rewards", "Burns", "Ownership", "History"],
    rows: [
      [["hero", "PlayRush wallet, rewards and ownership screens", 1920, 1240]],
      [["rewards-1", "Daily reward card with a seven-day streak", 1180, 1100], ["rewards-2", "Ownership screen", 720, 1100]],
      [["desktop", "PlayRush overview on desktop", 1920, 1260]],
      [["wallet-1", "Wallet screen", 720, 1140], ["wallet-2", "Balance and token conversion", 1180, 1140]],
      [["burns", "Burn reserve and burn units", 1920, 1260]],
      [["spend-1", "Spending in 2026 as a chart", 950, 740], ["spend-2", "Recent purchases", 950, 740]],
      [["activity-1", "Wallet activity", 950, 740], ["activity-2", "Unit packs to top up the reserve", 950, 740]],
      [["games", "Owned games and collectibles", 1920, 1260]],
      [["screens", "All the PlayRush screens at an angle", 1920, 1400]],
      [["closer", "PlayRush logo", 1920, 1100]],
    ],
    slides: [
      ["hero", "PlayRush rewards screen"],
      ["rewards", "Daily reward card with a seven-day streak"],
      ["ownership", "Ownership screen"],
      ["desktop", "Desktop overview and burn reserve"],
      ["wallet", "Wallet screen"],
      ["convert", "Balance and token conversion"],
      ["spend", "Spending in 2026 and recent purchases"],
      ["activity", "Wallet activity and unit packs"],
      ["games", "Owned games and collectibles"],
      ["closer", "All the PlayRush screens and the PlayRush logo"],
    ],
  },
  {
    slug: "raise-network",
    title: "Raise Network",
    headline: "Making on-chain gift cards easy to get.",
    metaTitle: "Raise Network: social design",
    metaDescription: "Social media design for Raise Network: graphics that explain programmable gift cards on Solana at a glance.",
    discipline: "Social design",
    year: "2025",
    projectType: "Programmable gift cards on Solana",
    challenge: [
      "Raise Network is building programmable gift cards on Solana. I designed graphics for its social feed, from product updates and explainers to partner announcements.",
      "Programmable gift cards take a while to explain. A social post gets about a second.",
    ],
    process: [
      "I gave every post one idea and a few large words. Near-black backgrounds, mint light and the Raise name running behind the headline tie the feed together. The gold 3D coin leads the token posts, and the network became four stacked layers you can read at a glance. Type came before effects, so the message is clear on a phone first.",
    ],
    result: ["A set of social graphics with one shared look, from the network overview to the presale, early access and partnership posts."],
    deliverables: ["Presale", "Network overview", "Token explainer", "Early access", "Partnership announcement"],
    rows: [
      [["hero", "Raise Network cover with three of the social posts", 2000, 1535]],
      [["presale", "Raise Presale post with a gold coin", 1080, 1080]],
      [["overview", "Raise Network overview: payment, settlement, application and infrastructure layers", 1080, 1080]],
      [["why-raise", "Why $RAISE matters post with a large gold coin", 1080, 1080]],
      [["early-access", "Early access post with a tap to join button", 1080, 1080]],
      [["partnership", "Partnership announcement: Raise Network and Raise Marketplace", 1080, 1080]],
    ],
    slideHeight: 1080,
    slides: [
      ["hero", "Raise Network cover with three of the social posts"],
      ["presale", "Raise Presale post with a gold coin"],
      ["overview", "Raise Network overview: payment, settlement, application and infrastructure layers"],
      ["why-raise", "Why $RAISE matters post with a large gold coin"],
      ["early-access", "Early access post with a tap to join button"],
      ["partnership", "Partnership announcement: Raise Network and Raise Marketplace"],
    ],
  },
];

export const getCaseStudy = (slug: string) => CASE_STUDIES.find((c) => c.slug === slug);

/** The projects before and after this one, going round in a loop. */
export function getNeighbours(slug: string) {
  const i = CASE_STUDIES.findIndex((c) => c.slug === slug);
  const n = CASE_STUDIES.length;
  return { previous: CASE_STUDIES[(i + n - 1) % n], next: CASE_STUDIES[(i + 1) % n] };
}
