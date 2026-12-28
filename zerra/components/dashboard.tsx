"use client";

import { motion, useReducedMotion } from "motion/react";

const SIDE = [
  ["Account", "Dashboard", "Portfolio", "Influence", "Explore", "Referrals"],
  ["Activities", "Market", "Wallet"],
];
const BEST = [["Platform", "TikTok"], ["Content", "AI"], ["Format", "Video"], ["Time", "7–9 PM"]];
const LINE = "M0 150C50 150 70 132 120 112S210 74 262 70S330 86 360 100";

/** The Zerra analytics screen, drawn in code so it stays sharp. All sizes are in em, so it scales as one piece. */
export function Dashboard() {
  const calm = useReducedMotion();
  return (
    <div role="img" aria-label="The Zerra dashboard: 1.8M impressions in 30 days, and the best platform, content, format and time to post." className="@container">
      <div className="flex overflow-hidden rounded-[1.6em] bg-[linear-gradient(115deg,#0b1020,#1b2338_38%,#07090f_72%)] text-[4.1cqw] shadow-[0_0_0_0.5em_rgb(255_255_255/0.1),0_4em_7em_rgb(3_8_16/0.55)] @min-[700px]:text-[1.5cqw]">
        <div className="hidden w-[11em] shrink-0 bg-[#06090f]/75 p-[1.4em] @min-[700px]:block">
          <p className="border-b border-white/20 pb-[0.8em] text-[1.6em] font-semibold tracking-tight">Zerra</p>
          <p className="mt-[1em] text-[1.5em] tracking-tight">Hello, Berry</p>
          {SIDE.map(([head, ...items]) => (
            <div key={head} className="mt-[1.7em]">
              <p className="mb-[0.6em] text-[0.7em] text-white/50">{head}</p>
              {items.map((x) => (
                <p key={x} className={`rounded-[0.5em] px-[0.9em] py-[0.6em] text-[0.8em] ${x === "Dashboard" ? "bg-white/8 text-white" : "text-white/70"}`}>{x}</p>
              ))}
            </div>
          ))}
        </div>
        <div className="min-w-0 flex-1 p-[1.4em] @min-[700px]:p-[2em]">
          <p className="text-[1.5em] font-medium tracking-tight">Analytics</p>
          <p className="mt-[0.3em] text-[0.8em] text-white/60">Track your TikTok performance in real time</p>
          <div className="mt-[1.4em] flex gap-[1.8em] overflow-hidden text-[0.85em] whitespace-nowrap text-white/50">
            <span className="border-b border-sky pb-[0.5em] text-white">Overview</span>
            {["Audience", "Content", "Engagement", "Earnings", "Campaigns"].map((x) => <span key={x}>{x}</span>)}
          </div>
          <div className="mt-[1.4em] grid gap-[1.2em] @min-[700px]:grid-cols-[1.2fr_1fr]">
            <div className="rounded-[1em] bg-white/6 p-[1.2em] ring-1 ring-white/10">
              <p className="text-[0.75em] text-white/70">Total impressions, last 30 days</p>
              <p className="mt-[0.1em] text-[2.4em] leading-tight font-semibold tracking-tight">1.8M <span className="text-[0.36em] font-medium tracking-normal text-sky">+34%</span></p>
              <svg viewBox="0 0 360 160" fill="none" className="mt-[0.8em] block w-full overflow-visible">
                <path d="M0 40H360M0 95H360M0 150H360" stroke="#fff" strokeOpacity=".09" />
                <motion.path
                  d={`${LINE}V150H0Z`}
                  fill="url(#under)"
                  initial={calm ? false : { opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ delay: 0.9, duration: 0.8 }}
                />
                <motion.path
                  d={LINE}
                  stroke="#73b1ff"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={calm ? false : { pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 1.5, ease: [0.65, 0, 0.35, 1] }}
                />
                <defs>
                  <linearGradient id="under" x1="0" y1="60" x2="0" y2="150" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#498fe8" stopOpacity=".5" />
                    <stop offset="1" stopColor="#498fe8" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div className="rounded-[1em] bg-white/4 p-[1.2em] ring-1 ring-white/10">
              <p className="text-[1.3em] font-medium tracking-tight">Performance</p>
              <div className="mt-[0.8em]">
                {BEST.map(([k, v]) => (
                  <p key={k} className="flex justify-between border-b border-white/10 py-[0.8em] text-[0.8em] last:border-0">
                    <span className="text-white/65">Best {k.toLowerCase()}</span>
                    {v}
                  </p>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-[1.2em] rounded-[1em] bg-[radial-gradient(60%_120%_at_70%_100%,rgb(32_66_160/0.6),transparent)] p-[1.2em] ring-1 ring-white/10">
            <p className="text-[0.75em] text-sky">Zerra insight</p>
            <p className="mt-[0.3em] text-[1.1em] font-medium tracking-tight">Your AI content is performing 2.4x better than your average</p>
          </div>
        </div>
      </div>
    </div>
  );
}
