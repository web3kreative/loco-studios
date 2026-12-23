"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { animate, motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { HERO, LINKS } from "@/lib/content";
import { useKeychainMode } from "../hero-keychain";
import { Keychain } from "../keychain";
import { scrollToTarget } from "../smooth-scroll";
import { CallButtons } from "../ui";
import { isRevealed, reveal, useRevealed } from "./intro";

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

// selection box size: matches the 3D view (360px tall, 107.5px per unit, 4.2 units wide)
const BOX_W = 452;

/** A Figma-style selection dragged across the wireframe; what it passes over turns solid. */
function Selection({ sweep }: { sweep: MotionValue<number> }) {
  const x = useTransform(sweep, [0, 1], [0, BOX_W]);
  const opacity = useTransform(sweep, [0, 0.03, 0.93, 1], [0, 1, 1, 0]);
  const handle = "absolute size-[7px] border border-[#fe5704] bg-white";
  return (
    <motion.div aria-hidden style={{ opacity, width: BOX_W }} className="pointer-events-none absolute inset-y-9 left-1/2 -ml-[226px]">
      <motion.span style={{ scaleX: sweep }} className="absolute top-0 left-0 h-px w-full origin-left bg-[#fe5704]" />
      <motion.span style={{ scaleX: sweep }} className="absolute bottom-0 left-0 h-px w-full origin-left bg-[#fe5704]" />
      <span className="absolute inset-y-0 left-0 w-px bg-[#fe5704]" />
      <span className={`${handle} -top-[3px] -left-[3px]`} />
      <span className={`${handle} -bottom-[3px] -left-[3px]`} />
      <motion.div style={{ x }} className="absolute inset-y-0 left-0 w-px bg-[#fe5704]">
        <span className={`${handle} -top-[3px] -left-[3px]`} />
        <span className={`${handle} -bottom-[3px] -left-[3px]`} />
        <span className="absolute top-full left-0.5">
          <svg width="20" height="22" viewBox="0 0 20 22">
            <path d="M2 2l15 7.2-6.7 1.9L7 18z" fill={ORANGE} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          <span className="absolute top-4 left-4 rounded-md bg-[#fe5704] px-2 py-0.5 text-xs font-medium text-white">Akin</span>
        </span>
      </motion.div>
    </motion.div>
  );
}

export function HeroV2() {
  const ref = useRef<HTMLElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const mode = useKeychainMode();
  const revealed = useRevealed();
  const sweep = useMotionValue(isRevealed() ? 1 : 0);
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

  // Skipping: any scroll, key or press finishes the opening at once.
  useEffect(() => {
    if (isRevealed()) return;
    const finish = () => {
      reveal();
      animate(sweep, 1, { duration: 0.35 });
    };
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || window.location.hash || window.scrollY > 40) {
      sweep.set(1);
      reveal();
      return;
    }
    const opts = { once: true, passive: true } as const;
    const events = ["wheel", "keydown", "pointerdown", "touchmove"] as const;
    events.forEach((e) => window.addEventListener(e, finish, opts));
    // never leave anyone on a dark screen: phones go straight in, desktops wait for the 3D at most this long
    const limit = setTimeout(finish, mode === "3d" ? 2500 : 250);
    const off = () => {
      clearTimeout(limit);
      events.forEach((e) => window.removeEventListener(e, finish));
    };
    if (mode === "pending") {
      clearTimeout(limit);
      return off;
    }
    if (!ready) return off;
    clearTimeout(limit);
    // Counted in frames rather than clock time, so a slow computer sees it play out instead of
    // skipping ahead. If it's really struggling, stop waiting and show the page.
    const HOLD = 0.6;
    const LENGTH = 1.5;
    const start = performance.now();
    let last = start;
    let played = 0;
    let frame = requestAnimationFrame(function tick(now) {
      if (isRevealed() && sweep.get() < 0.9) return; // skipped
      played += Math.min(now - last, 50) / 1000;
      last = now;
      if (now - start > 5000) return finish();
      const k = Math.min(1, Math.max(0, (played - HOLD) / LENGTH));
      sweep.set(k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
      if (sweep.get() > 0.9) reveal();
      if (k < 1) frame = requestAnimationFrame(tick);
    });
    return () => {
      off();
      if (!isRevealed()) cancelAnimationFrame(frame);
    };
  }, [mode, ready, sweep]);

  useEffect(() => () => clearTimeout(leaving.current), []);

  const placeLabel = useCallback((x: number, y: number) => {
    label.current!.style.transform = `translate(${x}px, ${y}px) translateX(-50%)`;
  }, []);
  const onReady = useCallback(() => setReady(true), []);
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

      {/* on desktop the keychain is untangled mid-screen, then pulled up into its place */}
      <motion.div
        ref={stage}
        initial={false}
        animate={mode === "3d" && !revealed ? { y: "24vh", scale: 1.3 } : { y: 0, scale: 1 }}
        transition={mode === "3d" && !revealed ? { duration: 0 } : { type: "spring", stiffness: 60, damping: 13 }}
        className="relative -mt-6 w-[min(1100px,100vw)] shrink-0 md:-mt-8"
      >
        {mode === "pending" && <div className="h-[300px] w-full md:h-[360px]" />}
        {mode === "2d" && (
          <motion.div initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 70, damping: 9, delay: 0.1 }}>
            <Keychain sway={swing} onSelect={onSelect2D} active={active} tangled={!instant} />
          </motion.div>
        )}
        {mode === "3d" && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 0.5 }}>
              <KeychainMenu3D sweep={sweep} shown={shown} active={active} onLabel={placeLabel} onHover={setHover} onSelect={onSelect} onReady={onReady} />
            </motion.div>
            <Selection sweep={sweep} />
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

      {mode === "3d" && !revealed && (
        <button type="button" className="absolute bottom-8 left-1/2 -translate-x-1/2 px-4 py-2 text-sm text-white/50 hover:text-white">
          Skip
        </button>
      )}
    </section>
  );
}
