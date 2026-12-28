"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { NAV, PITCH_DECK, X } from "@/lib/content";
import { Mark, SocialIcon } from "./ui";

const SOCIALS = [
  { name: "X", href: X },
  { name: "Instagram", href: "https://www.instagram.com/zerrapro" },
  { name: "TikTok", href: "https://www.tiktok.com/@zerrapro" },
] as const;

function Letter({ c, i, p, calm }: { c: string; i: number; p: MotionValue<number>; calm: boolean | null }) {
  const y = useTransform(p, [i * 0.1, 0.6 + i * 0.1], [calm ? "0%" : "85%", "0%"]);
  return <motion.span className="inline-block" style={{ y }}>{c}</motion.span>;
}

export function Footer() {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  return (
    <footer className="overflow-clip">
      <div className="shell flex flex-col gap-12 pb-16 min-[900px]:flex-row min-[900px]:justify-between">
        <div className="max-w-[25rem]">
          <p className="flex items-center gap-2.5 text-xl font-semibold tracking-tight"><Mark className="h-5" />Zerra</p>
          <p className="lede mt-4">The creator intelligence platform bridging social engagement and distribution with campaigns and brand payouts.</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-16 text-[1.0625rem] text-mist">
          {[...NAV, { label: "Pitch deck", href: PITCH_DECK }].map((l) => (
            <a key={l.href} href={l.href} className="py-2 transition-colors hover:text-white">{l.label}</a>
          ))}
        </nav>
      </div>
      <div className="shell flex items-center justify-between gap-4 pb-8 text-[15px] text-mist">
        <p>© 2026 Zerra Inc.</p>
        <ul className="flex gap-2">
          {SOCIALS.map((s) => (
            <li key={s.name}>
              <a href={s.href} target="_blank" rel="noreferrer" aria-label={`Zerra on ${s.name}`} className="grid size-11 place-items-center rounded-full bg-white/8 text-white transition-colors hover:bg-white/18">
                <SocialIcon name={s.name} className="size-[18px]" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div ref={ref} aria-hidden className="relative h-[27vw] overflow-hidden bg-[radial-gradient(60%_90%_at_50%_100%,rgb(73_143_232/0.55),transparent)] text-center text-[36vw] leading-[0.9] font-semibold tracking-[-0.05em] text-[#3f78dd] select-none">
        {[..."Zerra"].map((c, i) => <Letter key={i} c={c} i={i} p={scrollYProgress} calm={calm} />)}
      </div>
    </footer>
  );
}
