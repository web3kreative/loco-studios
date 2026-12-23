"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, ViewTransition, type ReactNode } from "react";
import { PROJECTS, type Project } from "@/lib/content";

// full-screen look per project: panel colour, text colour and cover
const LOOKS: Record<string, { bg: string; ink?: boolean; image: string; slug?: string }> = {
  Shade: { bg: "#ff6a14", ink: true, image: "/images/work/shade.webp", slug: "shade" },
  Zerra: { bg: "#0b1533", image: "/images/v2/zerra.webp" },
  PlayRush: { bg: "#1f0f3d", image: "/images/v2/playrush.webp" },
  "Raise Network": { bg: "#0c3a2b", image: "/images/work/raise-network.webp" },
};

// timeline, in screens of scrolling
const GROW = 1.1; // title slides apart while the first project fills the screen
const HOLD = 0.35;
const STEP = 1.15; // each next project: 0.8 to slide over, the rest to look at it
const SLIDE = 0.8;
const startOf = (i: number) => GROW + HOLD + (i - 1) * STEP;
const TOTAL = startOf(PROJECTS.length) + 0.1;

function Cover({ slug, children }: { slug?: string; children: ReactNode }) {
  if (!slug) return children;
  return (
    <ViewTransition name={`cover-${slug}`} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}

function Panel({ p, i, t }: { p: Project; i: number; t: MotionValue<number> }) {
  const look = LOOKS[p.name];
  const first = i === 0;
  const from = first ? 0 : startOf(i);
  const covered = startOf(i + 1);
  const last = i === PROJECTS.length - 1;

  const y = useTransform(t, first ? [0, 1] : [from, from + SLIDE], first ? ["0%", "0%"] : ["104%", "0%"]);
  const rotateX = useTransform(t, first ? [0, 1] : [from, from + SLIDE], first ? [0, 0] : [-16, 0]);
  const scale = useTransform(
    t,
    first ? [0, GROW, covered, covered + SLIDE] : [from, from + SLIDE, covered, covered + SLIDE],
    [first ? 0.3 : 0.94, 1, 1, last ? 1 : 0.92],
  );
  const dim = useTransform(t, [covered, covered + SLIDE], [0, last ? 0 : 0.65]);
  const coverY = useTransform(t, [from, from + (first ? GROW : SLIDE)], [first ? "0%" : "14%", "0%"]);
  // panels that can't be seen are switched off, so the browser never paints more than two
  const visibility = useTransform(t, (v) => ((first || v > from) && (last || v < covered + SLIDE) ? "visible" : "hidden"));

  const body = (
    <>
      <div className="absolute inset-x-6 top-24 z-10 flex flex-col gap-4 md:inset-x-auto md:top-auto md:bottom-12 md:left-12 md:w-[32%] md:gap-5">
        <p className="text-sm tracking-[-0.2px] opacity-70">
          {i + 1} / {PROJECTS.length}
        </p>
        <h3 className="text-[52px] leading-[0.95] font-medium tracking-[-2.6px] md:text-[clamp(56px,7vw,112px)] md:tracking-[-0.05em]">{p.name}</h3>
        <p className="max-w-[360px] text-lg leading-snug tracking-[-0.4px] opacity-90 md:text-xl">{p.line}</p>
        <p className="text-sm tracking-[-0.2px] opacity-70">{p.label}</p>
        {look.slug ? (
          <span className="mt-1 self-start rounded-lg bg-ink px-5 py-2.5 text-base font-medium tracking-[-0.4px] text-white transition-transform group-hover:-translate-y-0.5">See the case study</span>
        ) : (
          <span className="mt-1 text-sm tracking-[-0.2px] opacity-60">Case study coming soon</span>
        )}
      </div>
      <motion.div style={{ y: coverY }} className="absolute right-[-38%] bottom-0 left-6 h-[51%] md:top-[13%] md:right-[-5%] md:bottom-auto md:left-[38%] md:h-[74%]">
        <Cover slug={look.slug}>
          <div className="relative size-full overflow-hidden rounded-t-2xl md:rounded-2xl">
            <Image src={look.image} alt={`${p.name} screens`} fill sizes="(min-width: 768px) 65vw, 130vw" className="object-cover object-left-top" />
          </div>
        </Cover>
      </motion.div>
    </>
  );

  return (
    <motion.article
      style={{ y, rotateX, scale, visibility, backgroundColor: look.bg, transformOrigin: "50% 0%", ...(first && { transformOrigin: "50% 50%" }) }}
      className={`absolute inset-2 overflow-hidden rounded-[24px] will-change-transform md:inset-3 md:rounded-[28px] motion-reduce:!visible motion-reduce:relative motion-reduce:inset-auto motion-reduce:m-3 motion-reduce:h-[90svh] motion-reduce:!transform-none ${look.ink ? "text-ink" : "text-white"}`}
    >
      {look.slug ? (
        <Link href={`/v2/work/${look.slug}`} className="group absolute inset-0 block">
          {body}
        </Link>
      ) : (
        body
      )}
      <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 z-20 bg-black motion-reduce:hidden" />
    </motion.article>
  );
}

/** Pinned work section: the title slides apart, then full-screen projects slide over each other. */
export function WorkStack() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const t = useTransform(scrollYProgress, (v) => v * TOTAL);
  const left = useTransform(t, [0, GROW], ["0vw", "-105vw"]);
  const right = useTransform(t, [0, GROW], ["0vw", "105vw"]);
  const word = "text-[19vw] leading-[0.9] font-medium tracking-[-0.06em] italic md:text-[15vw]";

  return (
    <section id="work" ref={ref} className="relative motion-reduce:!h-auto" style={{ height: `${(TOTAL + 1) * 100}svh` }}>
      <div className="sticky top-0 h-svh overflow-clip [perspective:1400px] motion-reduce:static motion-reduce:h-auto">
        {PROJECTS.map((p, i) => (
          <Panel key={p.name} p={p} i={i} t={t} />
        ))}
        <h2 className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-between py-[max(10svh,84px)] motion-reduce:static motion-reduce:order-first">
          <motion.span style={{ x: left }} className={word}>
            SELECTED
          </motion.span>
          <motion.span style={{ x: right }} className={word}>
            WORK
          </motion.span>
        </h2>
      </div>
    </section>
  );
}
