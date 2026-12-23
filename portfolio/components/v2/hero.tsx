"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useCallback, useRef, useState, type MouseEvent } from "react";
import { HERO, LINKS } from "@/lib/content";
import { useKeychainMode } from "../hero-keychain";
import { Keychain } from "../keychain";
import { CallButtons } from "../ui";
import { heroIsReady, isRevealed, useStage } from "./intro";

const Keychain3D = dynamic(() => import("../keychain-3d"), { ssr: false, loading: () => <div className="h-[376px] w-full" /> });

const ease = [0.16, 1, 0.3, 1] as const;
const ORANGE = "#fe5704";
const words: { t: string; italic?: boolean; orange?: boolean; after?: string }[] = [
  { t: "Make" }, { t: "your" }, { t: "product" }, { t: "easy", italic: true, orange: true }, { t: "to" }, { t: "understand", italic: true, orange: true, after: "." },
];

export function HeroV2() {
  const ref = useRef<HTMLElement>(null);
  const mode = useKeychainMode();
  const at = useStage();
  const revealed = at === "revealed";
  const [ready, setReady] = useState(false);
  const [instant] = useState(isRevealed); // the opening already played on this visit

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const mx = useMotionValue(0);
  const swing = useSpring(useTransform(mx, [-1, 1], [5, -5]), { stiffness: 60, damping: 6, mass: 1.2 });
  const onMove = (e: MouseEvent<HTMLElement>) => mx.set((e.clientX / window.innerWidth) * 2 - 1);

  const onReady = useCallback(() => {
    setReady(true);
    heroIsReady();
  }, []);

  return (
    <section id="top" ref={ref} onMouseMove={onMove} onMouseLeave={() => mx.set(0)} className="relative flex min-h-svh flex-col items-center overflow-hidden px-5 pb-20">
      {/* the sun comes up from below the fold */}
      <motion.div
        aria-hidden
        initial={instant ? false : { y: "75vh", opacity: 0 }}
        animate={revealed ? { y: 0, opacity: 1 } : { y: "75vh", opacity: 0 }}
        transition={{ duration: 1.9, ease }}
        className="pointer-events-none absolute top-0 left-[calc(50%-584px)] h-[620px] w-[1100px] md:left-[min(calc(50%-732px),0px)] md:h-[max(776px,44vw)] md:w-[max(1378px,calc(100vw+92px))]"
      >
        <Image src="/images/hero-glow.webp" alt="" fill priority sizes="(min-width: 1378px) 107vw, (min-width: 768px) 1378px, 1100px" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent from-[28%] to-page" />
        {/* soft top edge while it rises */}
        <motion.div
          initial={instant ? false : { opacity: 1 }}
          animate={{ opacity: revealed ? 0 : 1 }}
          transition={{ duration: 1.3, ease: "easeInOut", delay: 0.25 }}
          className="absolute inset-x-0 -top-px h-3/4 bg-gradient-to-b from-page from-[8%] to-transparent"
        />
      </motion.div>

      {/* the keychain drops in once the opening frame lifts */}
      <motion.div
        initial={instant ? false : { y: "-105%" }}
        animate={{ y: revealed ? "0%" : "-105%" }}
        transition={{ type: "spring", stiffness: 70, damping: 11, delay: 0.25 }}
        className="relative z-10 -mt-6 w-[min(1100px,100vw)] shrink-0 md:-mt-8"
      >
        {(mode === "pending" || (at === "drawing" && mode === "3d") || (!revealed && mode === "2d")) && <div className="h-[300px] w-full md:h-[376px]" />}
        {mode === "2d" && revealed && (
          <motion.div initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 70, damping: 9, delay: 0.1 }}>
            <Keychain sway={swing} tangled={!instant} />
          </motion.div>
        )}
        {mode === "3d" && at !== "drawing" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 0.5 }}>
            <Keychain3D onReady={onReady} />
          </motion.div>
        )}
      </motion.div>

      <motion.div style={{ y, opacity }} className="-mt-2 flex w-full max-w-[645px] flex-col items-center gap-[30px] text-center md:mt-0">
        <div className="flex flex-col items-center gap-2.5">
          <h1 className="text-[44px] leading-[1.05] font-medium tracking-[-2.2px] md:text-[72px] md:tracking-[-3.6px]">
            {words.map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span
                  initial={instant ? false : { y: "110%" }}
                  animate={{ y: revealed ? "0%" : "110%" }}
                  transition={{ duration: 1, ease, delay: 0.1 + i * 0.07 }}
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
            initial={instant ? false : { opacity: 0, y: 12 }}
            animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.9, ease, delay: 0.6 }}
            className="max-w-[556px] text-base tracking-[-0.6px] text-white/70"
          >
            {HERO.sub}
          </motion.p>
        </div>
        <motion.div
          initial={instant ? false : { opacity: 0, y: 12 }}
          animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.9, ease, delay: 0.75 }}
          className="w-full sm:w-auto"
        >
          <CallButtons booking={LINKS.booking} telegram={LINKS.telegram} size="sm" />
        </motion.div>
      </motion.div>

    </section>
  );
}
