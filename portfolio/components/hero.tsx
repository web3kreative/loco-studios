"use client";

import Image from "next/image";
import { animate, motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, type MouseEvent, type PointerEvent } from "react";
import { HERO, LINKS } from "@/lib/content";
import { CallButtons } from "./ui";

const ease = [0.16, 1, 0.3, 1] as const;
const words: { t: string; italic?: boolean }[] = [
  { t: "Make" }, { t: "your" }, { t: "product" }, { t: "easy", italic: true }, { t: "to" }, { t: "understand.", italic: true },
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

  // tapping the keychain knocks it: it swings away from where you tapped, then settles on its ring
  const knock = useMotionValue(0);
  const bounce = useMotionValue(0);
  const rotate = useTransform(() => swing.get() + knock.get());
  const onTap = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const side = ((e.clientX - r.left) / r.width) * 2 - 1; // -1 left … 1 right
    const lowness = (e.clientY - r.top) / r.height; // taps lower down have more leverage
    const kick = -side * (120 + lowness * 150);
    animate(knock, 0, { type: "spring", stiffness: 55, damping: 3.2, mass: 1, velocity: knock.getVelocity() + kick });
    animate(bounce, [0, 10, 0], { duration: 0.35, ease: "easeOut" });
  };

  return (
    <section id="top" ref={ref} onMouseMove={onMove} onMouseLeave={() => mx.set(0)} className="relative flex min-h-svh flex-col items-center overflow-hidden px-5 pb-20">
      {/* outer layer: drop-in on load; inner layer: mouse sway + tap swing */}
      <motion.div
        initial={{ y: -80, opacity: 0, rotate: -6 }}
        animate={{ y: 0, opacity: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 70, damping: 9, delay: 0.1 }}
        style={{ transformOrigin: "50% 0%" }}
        className="relative -mt-12 aspect-[897/504] w-[min(897px,135vw)] shrink-0 md:-mt-[107px]"
      >
        <motion.div
          style={{ rotate, y: bounce, transformOrigin: "50% 0%" }}
          onPointerDown={onTap}
          className="absolute inset-0 touch-manipulation select-none"
        >
          <Image src="/images/hero-keychain.webp" alt="Keychain with a cursor, a Figma key, a keyboard key and an “Intentional” tag" fill priority sizes="(min-width: 900px) 897px, 135vw" className="pointer-events-none object-contain" draggable={false} />
        </motion.div>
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
                  {w.t}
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
          <CallButtons booking={LINKS.booking} telegram={LINKS.telegram} />
        </motion.div>
      </motion.div>
    </section>
  );
}
