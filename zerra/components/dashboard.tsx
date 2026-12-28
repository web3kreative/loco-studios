"use client";

import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { GOAL, ranking, START, TASKS } from "@/lib/game";
import { useGame } from "./game";
import { Face, LevelCard, Seal, Stars, Tick } from "./product-ui";
import { Mark } from "./ui";

const INTERESTS = [["Technology", 70], ["Entrepreneurship", 50], ["Investing", 30], ["Crypto", 20], ["Fitness", 7]] as const;
const card = "relative overflow-hidden rounded-[1.3em] bg-black ring-[0.12em] ring-white/18 ring-inset";
const me = ranking(START).find((p) => p.you)!;

function Metric({ label, value, change, up, className = "", children }: { label: string; value: ReactNode; change: string; up: boolean; className?: string; children?: ReactNode }) {
  return (
    <div className={`${card} flex flex-col justify-between p-[1.3em] ${up ? "bg-[radial-gradient(55%_75%_at_28%_112%,#3f9d7c,transparent)]" : "bg-[radial-gradient(60%_80%_at_50%_115%,#b04350,transparent)]"} ${className}`}>
      {children}
      <p className="relative text-[0.85em] text-white/65">{label}</p>
      <p className="relative flex items-center gap-[0.25em] text-[2.6em] leading-none tracking-[-0.05em] whitespace-nowrap">
        {value}
        <span className={`rounded-full px-[0.7em] py-[0.35em] text-[0.26em] leading-none tracking-normal ${up ? "bg-[#12401f] text-[#9ff0b4]" : "bg-[#5c1c24] text-[#ffc2c7]"}`}>{up ? "Up" : "Down"} {change}</span>
      </p>
    </div>
  );
}

/** The Zerra dashboard. `arrive` goes from 0 to 1 as it scrolls into place; the tasks really can be ticked. */
export function Dashboard({ arrive }: { arrive: MotionValue<number> }) {
  const calm = useReducedMotion();
  const { done, toggle, earned, xp: total, finished } = useGame();
  const bonus = useSpring(0, { stiffness: 90, damping: 20 });
  useEffect(() => {
    if (calm) bonus.jump(earned);
    else bonus.set(earned);
  }, [bonus, earned, calm]);
  const xp = useTransform(() => arrive.get() * START + bonus.get());
  const big = useTransform(xp, (v) => Math.round(v).toLocaleString("en-US"));

  return (
    <div className="@container">
      <div className="rounded-[1.8em] bg-[radial-gradient(50%_46%_at_56%_0%,#25406e,transparent),linear-gradient(115deg,#0b0c10,#1c1d21_45%,#050506)] p-[1.1em] text-[3.9cqw] shadow-[0_0_0_1px_rgb(150_195_255/0.45),0_3em_6em_rgb(0_6_30/0.6)] @min-[700px]:p-[1.9em] @min-[700px]:text-[1.36cqw]">
        <div aria-hidden className="flex items-center justify-between px-[0.3em]">
          <Mark className="h-[1.3em]" />
          <p className="hidden items-center gap-[3.2em] text-white/60 @min-[700px]:flex">
            <span className="rounded-full px-[1.4em] py-[0.75em] text-white ring-1 ring-white/25">Dashboard</span>
            {["Tasks", "Trending", "Leaderboard", "Settings"].map((x) => <span key={x}>{x}</span>)}
          </p>
          <Face who={me} className="size-[2.9em] ring-[0.12em] ring-white/40" />
        </div>
        <div className="mt-[1.3em] mb-[1.5em] flex items-end justify-between px-[0.3em] @min-[700px]:mt-[2em] @min-[700px]:mb-[2em]">
          <p className="text-[1.9em] leading-[1.1] tracking-[-0.045em] @min-[700px]:text-[2.5em]">Welcome back, <br className="hidden @min-[700px]:block" />Akin</p>
          <p aria-hidden className="hidden items-center gap-[0.7em] leading-tight tracking-tight @min-[700px]:flex"><span className="grid size-[2.4em] place-items-center rounded-full text-[1.5em] ring-1 ring-white/50">27</span>Tue,<br />January</p>
        </div>

        <div className="grid gap-[0.9em] @min-[700px]:grid-cols-2">
          <div className="flex flex-col gap-[0.9em]">
            <LevelCard who={me} xp={xp} unlocked={finished}>
              <motion.span
                aria-hidden
                className="absolute top-[0.6em] right-[0.8em] hidden size-[4.2em] shrink-0 place-items-center rounded-full @min-[700px]:grid bg-[radial-gradient(closest-side,rgb(110_190_255/0.7),transparent)]"
                initial={false}
                animate={{ scale: finished ? 1 : 0, rotate: finished || calm ? 0 : -120, opacity: finished ? 1 : 0 }}
                transition={{ type: "spring", duration: 0.8, bounce: 0.35, delay: finished && !calm ? 0.35 : 0 }}
              >
                <Seal className="size-[2.7em]" />
              </motion.span>
            </LevelCard>
            <div className={`${card} flex-1 p-[1.3em]`}>
              <p className="flex items-baseline gap-[0.7em] pl-[0.2em] text-[1.25em] font-medium tracking-tight">
                Today’s tasks
                <span className="text-[0.72em] font-normal tracking-normal text-white/65" role="status">
                  {done.filter(Boolean).length}/{TASKS.length} done<span className="sr-only">, {total.toLocaleString("en-US")} of {GOAL.toLocaleString("en-US")} XP</span>
                </span>
              </p>
              <ul className="mt-[1em] grid gap-[0.7em]">
                {TASKS.map((t, i) => (
                  <li key={t.label}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={done[i]}
                      onClick={() => toggle(i)}
                      className="flex min-h-[max(3.4em,46px)] w-full items-center gap-[0.9em] rounded-[0.9em] bg-[#0e1013] px-[1.1em] py-[0.6em] text-left leading-snug tracking-[-0.015em] ring-1 ring-white/10 transition-colors ring-inset hover:bg-[#171b22] hover:ring-white/25 @min-[700px]:text-[1.06em]"
                    >
                      <Tick on={done[i]} />
                      <span className={`transition-colors ${done[i] ? "text-white/55 line-through decoration-white/40" : ""}`}>{t.label}</span>
                      <span className={`ml-auto shrink-0 text-[0.85em] tabular-nums transition-colors ${done[i] ? "text-sky" : "text-white/65"}`}>+{t.xp} XP</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid gap-[0.9em] @min-[700px]:grid-cols-2 @min-[700px]:grid-rows-[1.15fr_0.9fr_auto]">
            <Metric label="XP points" value={<><motion.span className="tabular-nums">{big}</motion.span> XP</>} change="22%" up className="min-h-[9.5em] @min-[700px]:col-span-2 @min-[700px]:text-[1.2em]">
              <Stars className="absolute -right-[0.4em] -bottom-[1em] w-[6.6em] @min-[700px]:w-[9em]" />
            </Metric>
            <Metric label="Total followers" value="1.78M" change="22%" up className="max-[699px]:hidden" />
            <Metric label="Influence points" value="1K" change="22%" up={false} className="max-[699px]:hidden" />
            <div className={`${card} hidden p-[1.3em] @min-[700px]:col-span-2 @min-[700px]:block`}>
              <p className="text-[0.85em] text-white/65">Top interests</p>
              <ul className="mt-[0.7em] grid gap-[0.55em]">
                {INTERESTS.map(([name, n]) => (
                  <li key={name} className="grid grid-cols-[1fr_auto] items-end gap-x-[1em] text-[0.85em] leading-tight tracking-tight">
                    <span>{name}<span className="mt-[0.35em] block h-[0.35em] rounded-full bg-white/18"><span className="block h-full rounded-full bg-[#1668ff]" style={{ width: `${n}%` }} /></span></span>
                    <span className="w-[2.6em] text-right tabular-nums">{n}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
