"use client";

import Image from "next/image";
import { motion, useTransform, type MotionValue } from "motion/react";
import type { ReactNode } from "react";
import { BADGE, GOAL, type Player } from "@/lib/game";

/* Pieces of the Zerra app, drawn in code from the product design. Sizes are in em, so each one scales as a whole. */

export function Tick({ on, className = "" }: { on: boolean | MotionValue<number>; className?: string }) {
  const box = "grid size-[1.5em] shrink-0 place-items-center rounded-[0.42em] ring-[0.1em] ring-inset";
  const mark = <svg viewBox="0 0 24 24" className="size-[1.1em]" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="m5.5 12.5 4.3 4.3L18.5 8" /></svg>;
  if (typeof on !== "boolean")
    return (
      <span className={`relative ${box} ring-white/30 ${className}`}>
        <motion.span className="absolute inset-0 grid place-items-center rounded-[0.42em] bg-azure text-white" style={{ opacity: on, scale: on }}>{mark}</motion.span>
      </span>
    );
  return <span className={`${box} transition-colors duration-200 ${on ? "bg-azure text-white ring-azure" : "text-transparent ring-white/35"} ${className}`}>{mark}</span>;
}

export function Face({ who, className = "" }: { who: Player; className?: string }) {
  if (who.face) return <Image src={who.face} width={192} height={192} alt="" sizes="96px" className={`rounded-full object-cover ${className}`} />;
  return <span className={`grid place-items-center rounded-full font-medium ${className}`} style={{ background: who.color }}>{who.name[0]}</span>;
}

export const Spark = () => (
  <svg viewBox="0 0 20 20" aria-hidden className="size-[0.95em] text-[#a48bff]"><path fill="currentColor" d="M10 0c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10Z" /></svg>
);

export const You = () => <span className="rounded-[0.35em] bg-[#2f6fed] px-[0.5em] py-[0.15em] text-[0.7em] font-medium text-white">You</span>;

/** The seal beside a creator's name. */
export const Seal = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden className={className}>
    <path fill="#f58b8b" d="m12 0 2.7 2.2 3.3-.9 1.3 3.2 3.3 1-.3 3.5L24 12l-1.7 3 .3 3.5-3.3 1-1.3 3.2-3.3-.9L12 24l-2.7-2.2-3.3.9-1.3-3.2-3.3-1 .3-3.5L0 12l1.7-3-.3-3.5 3.3-1L6 1.3l3.3.9Z" />
    <circle cx="12" cy="12" r="6.5" fill="#8e2431" />
    <path d="m9 12.2 2.2 2.2 4-4.4" fill="none" stroke="#ffd9d9" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const glow = "rounded-[1.5em] bg-black shadow-[inset_0_0_2.8em_#1f6be0,inset_0_0_0.7em_#4d9dff,inset_0_-0.4em_1.3em_#7bd3ff]";

/** The striped bar. `fill` runs from 0 to 1. */
export function LevelBar({ fill }: { fill: MotionValue<number> }) {
  const x = useTransform(fill, (v) => `${(Math.min(v, 1) - 1) * 100}%`);
  return (
    <span className="block h-[2.9em] overflow-hidden rounded-full bg-[linear-gradient(90deg,#000_45%,#0f4aa8)] ring-1 ring-[#1c5dc4] ring-inset">
      <motion.span className="block h-full rounded-full bg-[repeating-linear-gradient(120deg,rgb(0_40_120/0.42)_0_0.7em,transparent_0.7em_2em),linear-gradient(90deg,#1b62c9,#3b93ff)]" style={{ x }} />
    </span>
  );
}

export function LevelCard({ who, xp, unlocked, children }: { who: Player; xp: MotionValue<number>; unlocked: boolean; children?: ReactNode }) {
  const fill = useTransform(xp, (v) => v / GOAL);
  const text = useTransform(xp, (v) => `${Math.round(v).toLocaleString("en-US")} XP`);
  return (
    <div className={`relative p-[2em] ${glow}`}>
      <div className="flex items-center gap-[1em]">
        <Face who={who} className="size-[5.2em] shrink-0" />
        <div className="min-w-0">
          <p className="flex items-center gap-[0.3em] text-[1.85em] leading-tight tracking-[-0.045em]">
            {who.name}
            <motion.span className="shrink-0" initial={false} animate={{ scale: unlocked ? 1.25 : 1, rotate: unlocked ? 360 : 0 }} transition={{ type: "spring", duration: 0.9, bounce: 0.4 }}>
              <Seal className="size-[0.8em]" />
            </motion.span>
          </p>
          <p className="mt-[0.2em] text-[0.9em] text-white/65">Early creator</p>
        </div>
        {children}
      </div>
      <div className="mt-[2.2em] mb-[1.2em] flex items-baseline justify-between gap-[1em] tracking-[-0.02em]">
        <p className="text-white/70">
          {unlocked ? <><span className="text-white">{BADGE}</span> unlocked</> : <>{(GOAL - 2000).toLocaleString("en-US")} XP more to get <span className="text-white">{BADGE}</span></>}
        </p>
        <motion.p className="whitespace-nowrap tabular-nums">{text}</motion.p>
      </div>
      <LevelBar fill={fill} />
    </div>
  );
}

/** A leaderboard row, with its place cut off behind the name. */
export function RankRow({ place, who, className = "" }: { place: number; who: Player; className?: string }) {
  return (
    <div className={`relative flex h-[4.8em] items-center overflow-hidden rounded-[1.1em] bg-[#1c1f27] pr-[1.2em] pl-[5em] ${className}`}>
      <span aria-hidden className="absolute -bottom-[0.26em] left-[0.12em] text-[5.2em] leading-none font-semibold tracking-tight text-white/14">{place}</span>
      <Face who={who} className="relative size-[2.9em] shrink-0" />
      <div className="relative ml-[0.9em] min-w-0">
        <p className="flex items-center gap-[0.5em] leading-tight font-medium whitespace-nowrap">{who.name}{who.you && <You />}</p>
        <p className="mt-[0.2em] flex items-center gap-[0.35em] text-[0.95em] leading-tight text-white/70 tabular-nums"><Spark />{who.xp.toLocaleString("en-US")}</p>
      </div>
    </div>
  );
}

const STAR = "M50 6 62 37 95 40 70 61 78 94 50 76 22 94 30 61 5 40 38 37Z";

/** The pile of stars from the XP card. */
export const Stars = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 190 165" aria-hidden className={className} fill="#1b2335" strokeLinejoin="round" strokeWidth="17">
    <path d={STAR} stroke="#3d4049" transform="translate(48 42) rotate(14 50 50) scale(1.3)" />
    <path d={STAR} stroke="#4c4f58" transform="translate(4 62) rotate(-10 50 50) scale(.72)" />
    <path d={STAR} stroke="#585b64" transform="translate(98 2) rotate(16 50 50) scale(.76)" />
  </svg>
);
