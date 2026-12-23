"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { HERO, LINKS } from "@/lib/content";
import { useKeychainMode } from "../hero-keychain";
import { Keychain } from "../keychain";
import { scrollToTarget } from "../smooth-scroll";
import { CallButtons } from "../ui";
import { heroIsReady, isRevealed, useStage } from "./intro";

const KeychainMenu3D = dynamic(() => import("./keychain-3d"), { ssr: false, loading: () => <div className="h-[360px] w-full" /> });

const ease = [0.16, 1, 0.3, 1] as const;
const ORANGE = "#fe5704";
const words: { t: string; italic?: boolean; orange?: boolean; after?: string }[] = [
  { t: "Make" }, { t: "your" }, { t: "product" }, { t: "easy", italic: true, orange: true }, { t: "to" }, { t: "understand", italic: true, orange: true, after: "." },
];

// what each charm opens
const MENU: Record<string, { label: string; to: string }> = {
  cursor: { label: "Questions", to: "faq" },
  figma: { label: "Selected work", to: "work" },
  person: { label: "About me", to: "about" },
  tag: { label: "How I work", to: "process" },
  keys: { label: "Pricing", to: "services" },
  sun: { label: "Book a call", to: "contact" },
};

export function HeroV2() {
  const ref = useRef<HTMLElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const mode = useKeychainMode();
  const at = useStage();
  const revealed = at === "revealed";
  const sweep = useMotionValue(1); // the keychain arrives finished
  const [ready, setReady] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [instant] = useState(isRevealed); // the opening already played on this visit
  const leaving = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const shown = active ?? hover;

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const mx = useMotionValue(0);
  const swing = useSpring(useTransform(mx, [-1, 1], [5, -5]), { stiffness: 60, damping: 6, mass: 1.2 });
  const onMove = (e: MouseEvent<HTMLElement>) => mx.set((e.clientX / window.innerWidth) * 2 - 1);

  useEffect(() => () => clearTimeout(leaving.current), []);

  const placeLabel = useCallback((x: number, y: number) => {
    label.current!.style.transform = `translate(${x}px, ${y}px) translateX(-50%)`;
  }, []);
  const onReady = useCallback(() => {
    setReady(true);
    heroIsReady();
  }, []);
  const onSelect = useCallback((id: string) => {
    setActive(id);
    clearTimeout(leaving.current);
    leaving.current = setTimeout(() => {
      const el = document.getElementById(MENU[id].to);
      if (el) scrollToTarget(el);
      leaving.current = setTimeout(() => setActive(null), 900);
    }, 650);
  }, []);
  const onSelect2D = (id: string, el: HTMLElement) => {
    const s = stage.current!.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const x = Math.min(s.width - 70, Math.max(70, r.left + r.width / 2 - s.left));
    placeLabel(x, Math.min(r.bottom - s.top - 6, s.height - 34));
    onSelect(id);
  };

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
        ref={stage}
        initial={instant ? false : { y: "-105%" }}
        animate={{ y: revealed ? "0%" : "-105%" }}
        transition={{ type: "spring", stiffness: 70, damping: 11, delay: 0.25 }}
        className="relative -mt-6 w-[min(1100px,100vw)] shrink-0 md:-mt-8"
      >
        {(mode === "pending" || (at === "drawing" && mode === "3d") || (!revealed && mode === "2d")) && <div className="h-[300px] w-full md:h-[360px]" />}
        {mode === "2d" && revealed && (
          <motion.div initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 70, damping: 9, delay: 0.1 }}>
            <Keychain sway={swing} onSelect={onSelect2D} active={active} tangled={!instant} />
          </motion.div>
        )}
        {mode === "3d" && at !== "drawing" && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 0.5 }}>
              <KeychainMenu3D sweep={sweep} shown={shown} active={active} onLabel={placeLabel} onHover={setHover} onSelect={onSelect} onReady={onReady} />
            </motion.div>
          </>
        )}
        <div ref={label} aria-live="polite" className="pointer-events-none absolute top-0 left-0 z-10">
          <span className={`block rounded-full bg-white px-3 py-1.5 text-sm font-medium tracking-[-0.3px] whitespace-nowrap text-ink transition-[opacity,scale] duration-200 ${shown && revealed ? "scale-100 opacity-100" : "scale-75 opacity-0"}`}>
            {shown ? MENU[shown].label : "\u00a0"}
          </span>
        </div>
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
          className="flex w-full flex-col items-center gap-5 sm:w-auto"
        >
          <CallButtons booking={LINKS.booking} telegram={LINKS.telegram} size="sm" />
          <p className="text-sm tracking-[-0.2px] text-white/50">Tap a charm to look around</p>
        </motion.div>
      </motion.div>

    </section>
  );
}
