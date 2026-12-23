"use client";

import Image from "next/image";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, type MouseEvent } from "react";
import { HERO, LINKS } from "@/lib/content";
import { HeroKeychain } from "./hero-keychain";
import { CallButtons } from "./ui";

const ease = [0.16, 1, 0.3, 1] as const;
const ORANGE = "#fe5704";
const words: { t: string; italic?: boolean; orange?: boolean; after?: string }[] = [
  { t: "Make" }, { t: "your" }, { t: "product" }, { t: "easy", italic: true, orange: true }, { t: "to" }, { t: "understand", italic: true, orange: true, after: "." },
];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // keychain swings toward the mouse and settles back like it's hanging from a ring
  const mx = useMotionValue(0);
  const swing = useSpring(useTransform(mx, [-1, 1], [5, -5]), { stiffness: 60, damping: 6, mass: 1.2 });
  const onMove = (e: MouseEvent<HTMLElement>) => mx.set((e.clientX / window.innerWidth) * 2 - 1);

  return (
    <section id="top" ref={ref} onMouseMove={onMove} onMouseLeave={() => mx.set(0)} className="relative flex min-h-svh flex-col items-center overflow-hidden px-5 pb-20">
      <div aria-hidden className="pointer-events-none absolute top-0 left-1/2 h-[620px] w-[1100px] -translate-x-[calc(50%+34px)] md:h-[776px] md:w-[1378px] md:-translate-x-[calc(50%+43px)]">
        <Image src="/images/hero-glow.webp" alt="" fill priority sizes="(min-width: 768px) 1378px, 1100px" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent from-[28%] to-page" />
      </div>
      {/* drops in on load; each charm swings on its own when tapped */}
      <motion.div
        initial={{ y: -80, opacity: 0, rotate: -6 }}
        animate={{ y: 0, opacity: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 70, damping: 9, delay: 0.1 }}
        style={{ transformOrigin: "50% 0%" }}
        className="relative z-10 -mt-6 w-[min(1100px,100vw)] shrink-0 md:-mt-8"
      >
        <HeroKeychain sway={swing} />
      </motion.div>

      <motion.div style={{ y, opacity }} className="-mt-2 flex w-full max-w-[645px] flex-col items-center gap-[30px] text-center md:mt-0">
        <div className="flex flex-col items-center gap-2.5">
          <h1 className="text-[44px] leading-[1.05] font-medium tracking-[-2.2px] md:text-[72px] md:tracking-[-3.6px]">
            {words.map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1, ease, delay: 0.35 + i * 0.07 }}
                  className={`inline-block ${w.italic ? "font-normal italic" : ""}`}
                >
                  <span style={w.orange ? { color: ORANGE } : undefined}>{w.t}</span>
                  {w.after}
                </motion.span>
                {i < words.length - 1 && "\u00a0"}
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.9 }}
            className="max-w-[556px] text-base tracking-[-0.6px] text-white/70"
          >
            {HERO.sub}
          </motion.p>
        </div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 1.05 }} className="w-full sm:w-auto">
          <CallButtons booking={LINKS.booking} telegram={LINKS.telegram} size="sm" />
        </motion.div>
      </motion.div>
    </section>
  );
}
