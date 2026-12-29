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
  /** the finished site: shows a "View live site" link where the project type goes */
  live?: string;
  challenge: string[];
  process: string[];
  result: string[];
  deliverables: string[];
  /** the first board is a silent film: video.mp4 and m/video.mp4 (smaller), with the board's image as its opening picture */
  film?: boolean;
  /** desktop: colour of the thin gaps between boards, white when left out */
  gaps?: "dark";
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
  // Suggested wording for Zerra, written from the designs: replace with your own if you prefer.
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
    slug: "zerra-landing",
    title: "Zerra landing page",
    headline: "A landing page you can play.",
    metaTitle: "Zerra landing page: design and build",
    metaDescription: "How I designed and built Zerra's landing page: visitors finish three tasks, earn XP and climb the leaderboard before they sign up.",
    discipline: "Landing page, design and build",
    year: "2026",
    projectType: "Landing page",
    live: "https://zerra-blond.vercel.app",
    challenge: [
      "Zerra turns posting into a game: daily tasks, XP, streaks and a leaderboard. That is hard to explain in a paragraph.",
      "The page had to let creators feel how it works before they sign up, and still give businesses a clear way in.",
    ],
    process: [
      "I put the product at the centre of the page. Visitors tick off three tasks, watch their XP fill up and unlock a badge. Further down, those same points move them from 4th to 1st on the leaderboard. A 3D medal comes apart as you scroll, one piece for each step: do the tasks, earn XP, get paid. Everything stays in Zerra’s black and electric blue.",
    ],
    result: ["A live landing page where creators can try a day on Zerra before they sign up. It runs smoothly on desktop and phone."],
    deliverables: ["Landing page design", "Copywriting", "Interactive dashboard", "Scroll animation", "Phone version", "Next.js build"],
    film: true,
    gaps: "dark",
    rows: [
      [["video", "Screen recording of the Zerra landing page in Safari", 1920, 1440]],
      [["logo", "Zerra logo on blue", 950, 1120], ["colours", "Zerra colours: ink, navy, azure, sky and ice", 950, 1120]],
      [["type", "DM Sans, shown on the number 3,000 next to a glass medal", 1920, 1420]],
      [["phone-home", "Landing page opening on a phone", 950, 1120], ["phone-tasks", "Finished daily tasks on a phone", 950, 1120]],
      [["steps", "The medal in three pieces: do today’s tasks, earn XP, climb and get paid", 1920, 1420]],
      [["streak", "Four-day streak card", 950, 1120], ["leaderboard", "Leaderboard with the visitor in first place", 950, 1120]],
      [["dashboard", "Dashboard with all tasks done and the badge unlocked", 1920, 1420]],
      [["phone-trending", "Trending posts on a phone", 950, 1120], ["phone-steps", "How Zerra works on a phone", 950, 1120]],
      [["closing", "Closing section with moving blue light and a large Zerra logo", 1920, 1500]],
    ],
    slides: [
      ["video", "Screen recording of the Zerra landing page in Safari"],
      ["logo", "Zerra logo on blue"],
      ["colours", "Zerra colours: ink, navy, azure, sky and ice"],
      ["type", "DM Sans, shown on the number 3,000 next to a glass medal"],
      ["phone-home", "Landing page opening on a phone"],
      ["phone-tasks", "Finished daily tasks on a phone"],
      ["steps", "The medal in three pieces: do today’s tasks, earn XP, climb and get paid"],
      ["streak", "Four-day streak card"],
      ["leaderboard", "Leaderboard with the visitor in first place"],
      ["phone-trending", "Trending posts on a phone"],
      ["phone-steps", "How Zerra works on a phone"],
      ["closing", "Closing section with moving blue light and a large Zerra logo"],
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
