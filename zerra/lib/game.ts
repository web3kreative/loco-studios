/** The sample day shown on the page. Visitors can finish the tasks themselves. */
export const TASKS = [
  { label: "Post 1 Short / Reel to TikTok & YouTube", xp: 300 },
  { label: "Reply to 20 comments", xp: 300 },
  { label: "Pitch to 2 devs", xp: 400 },
];

export const START = 2000;
export const GOAL = 3000;
export const BADGE = "Inner circle CT badge";

export type Player = { name: string; xp: number; face?: string; color?: string; you?: boolean };

const OTHERS: Player[] = [
  { name: "Sarah", xp: 2480, face: "/images/sarah.webp" },
  { name: "Adam", xp: 2310, face: "/images/adam.webp" },
  { name: "Dee", xp: 2150, face: "/images/dee.webp" },
  { name: "Bela", xp: 1870, color: "#8b63f1" },
];

/** Everyone in order, with the visitor placed by the XP they have earned so far. */
export const ranking = (xp: number): Player[] =>
  [...OTHERS, { name: "Akin Kreative", xp, face: "/images/akin.webp", you: true }].sort((a, b) => b.xp - a.xp);
