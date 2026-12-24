"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValue, useScroll, useSpring, useTransform, useVelocity, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, ViewTransition, type ReactNode } from "react";
import { PROJECTS, type Project } from "@/lib/content";

// timeline, in screens of scrolling
const GROW = 1.1; // title slides apart while the first cover grows
const HOLD = 0.35;
const STEP = 1; // each next cover: 0.75 to land on the pile, the rest to look at it
const SLIDE = 0.75;
const startOf = (i: number) => GROW + HOLD + (i - 1) * STEP;
const TOTAL = startOf(PROJECTS.length) + 0.1;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const landing = (t: number, i: number) => 1 - (1 - clamp((t - startOf(i)) / SLIDE)) ** 2;
/** How many covers lie on top of cover i, counting the one still landing as a fraction. */
const depthOf = (t: number, i: number) => {
  let d = 0;
  for (let j = i + 1; j < PROJECTS.length; j++) d += landing(t, j);
  return d;
};

// Where the mouse was last seen. Kept outside the component, so it is still known after a visit to a project.
let mouse: { x: number; y: number } | null = null;
if (typeof window !== "undefined") {
  const see = (e: PointerEvent) => (mouse = e.pointerType === "mouse" ? { x: e.clientX, y: e.clientY } : null);
  window.addEventListener("pointermove", see, { passive: true, capture: true });
  document.documentElement.addEventListener("pointerleave", () => (mouse = null));
}

const labelOf = (p: Project) => (p.href ? "VIEW PRODUCT" : "COMING SOON");
const GLASS = "rounded-full border border-white/20 bg-ink/35 font-medium whitespace-nowrap text-white backdrop-blur-xl backdrop-saturate-150";

function Morph({ slug, children }: { slug?: string; children: ReactNode }) {
  if (!slug) return children;
  return (
    <ViewTransition name={`cover-${slug}`} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}

function Cover({ p, i, t }: { p: Project; i: number; t: MotionValue<number> }) {
  const first = i === 0;
  const lean = i % 2 ? 5 : -5;
  const y = useTransform(t, (v) => (first ? "0svh" : `${(1 - landing(v, i)) * 100}svh`));
  const lift = useTransform(t, (v) => -12 * depthOf(v, i)); // older covers peek out behind the top one
  const scale = useTransform(t, (v) => (first ? 0.3 + 0.7 * clamp(v / GROW) : 1) * (1 - 0.05 * depthOf(v, i)));
  const rotate = useTransform(t, (v) => (first ? 0 : (1 - landing(v, i)) * lean));
  const zoom = useTransform(t, (v) => 1 + 0.14 * (1 - (first ? clamp(v / GROW) : landing(v, i))));
  const dim = useTransform(t, (v) => Math.min(0.8, depthOf(v, i) * 0.42));
  // a cover that hasn't arrived yet is switched off, so the browser never paints it
  const visibility = useTransform(t, (v) => (first || v > startOf(i) ? "visible" : "hidden"));
  const origin = useTransform(t, (v) => (v < GROW ? "50% 50%" : "50% 0%"));

  const inside = (
    <>
      <Morph slug={p.href?.split("/").pop()}>
        <div className="relative size-full overflow-hidden rounded-2xl">
          <motion.div style={{ scale: zoom }} className="absolute inset-0 motion-reduce:!transform-none">
            <Image src={p.image} alt={`${p.name}, ${p.label}`} fill sizes="(min-width: 768px) 80vw, 180vw" className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]" />
          </motion.div>
          <div className="hairline absolute inset-0 rounded-2xl" />
        </div>
      </Morph>
      {/* touch screens can't hover, so the label sits on the cover */}
      <span aria-hidden className={`absolute bottom-4 left-1/2 hidden -translate-x-1/2 px-4 py-2 text-[13px] tracking-[-0.2px] [@media(hover:none)]:block ${GLASS}`}>
        {labelOf(p)}
      </span>
    </>
  );
  const box = "group absolute inset-0 block rounded-2xl outline-offset-4";

  return (
    <motion.article
      style={{ y, translateY: lift, scale, rotate, visibility, transformOrigin: origin }}
      className="absolute top-[calc(50%+26px)] left-1/2 -mt-[calc(var(--w)*380/350/2)] -ml-[calc(var(--w)/2)] aspect-[350/380] w-(--w) will-change-transform [--w:min(100vw-40px,(100svh-200px)*350/380)] md:-mt-[calc(var(--w)*380/548/2)] md:aspect-[548/380] md:[--w:min(100vw-96px,(100svh-150px)*548/380)] motion-reduce:!visible motion-reduce:static motion-reduce:relative motion-reduce:top-auto motion-reduce:left-auto motion-reduce:mx-auto motion-reduce:my-4 motion-reduce:!transform-none"
    >
      <h3 className="sr-only">{p.name}</h3>
      {p.href ? (
        <Link href={p.href} data-label={labelOf(p)} aria-label={`View ${p.name}`} className={box}>
          {inside}
        </Link>
      ) : (
        <div data-label={labelOf(p)} role="img" aria-label={`${p.name}, case study coming soon`} className={box}>
          {inside}
        </div>
      )}
      <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 rounded-2xl bg-black motion-reduce:hidden" />
    </motion.article>
  );
}

/** Pinned work section: the title slides apart, then the covers land on each other like a pile of prints. */
export function WorkStack() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const t = useTransform(scrollYProgress, (v) => v * TOTAL);
  const left = useTransform(t, [0, GROW], ["0vw", "-105vw"]);
  const right = useTransform(t, [0, GROW], ["0vw", "105vw"]);
  const word = "text-[19vw] leading-[0.9] font-medium tracking-[-0.06em] italic md:text-[15vw]";

  // over a cover, the cursor becomes a glass label that swings a little as it moves
  const [label, setLabel] = useState("VIEW PRODUCT");
  const [over, setOver] = useState(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 700, damping: 45 });
  const y = useSpring(my, { stiffness: 700, damping: 45 });
  const tilt = useSpring(useTransform(useVelocity(x), [-2400, 2400], [-16, 16], { clamp: true }), { stiffness: 260, damping: 14 });

  // The page also moves under a mouse that is standing still, so look again after every scroll.
  useEffect(() => {
    let showing = false;
    let frame = 0;
    let settle: ReturnType<typeof setTimeout> | undefined;
    const look = () => {
      const at = mouse;
      const text = at && document.elementFromPoint(at.x, at.y)?.closest<HTMLElement>("[data-label]")?.dataset.label;
      if (at) {
        mx.set(at.x);
        my.set(at.y);
        if (text && !showing) {
          x.jump(at.x);
          y.jump(at.y);
        }
      }
      if (text) setLabel(text);
      showing = !!text;
      setOver(showing);
    };
    const onScroll = () => {
      if (!mouse) return;
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      frame = requestAnimationFrame(look);
      settle = setTimeout(look, 120); // once more when the covers have stopped
    };
    const root = document.documentElement;
    onScroll(); // back from a project: the mouse may already be over a cover
    window.addEventListener("pointermove", look, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    root.addEventListener("pointerleave", look);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      window.removeEventListener("pointermove", look);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      root.removeEventListener("pointerleave", look);
      setOver(false);
    };
  }, [mx, my, x, y]);

  return (
    <section
      id="work"
      ref={ref}
      className={`relative motion-reduce:!h-auto ${over ? "cursor-none" : ""}`}
      style={{ height: `${(TOTAL + 1) * 100}svh` }}
    >
      <div className="sticky top-0 h-svh overflow-clip motion-reduce:static motion-reduce:h-auto">
        {PROJECTS.map((p, i) => (
          <Cover key={p.name} p={p} i={i} t={t} />
        ))}
        <h2 className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-between py-[max(10svh,84px)] motion-reduce:static">
          <motion.span style={{ x: left }} className={word}>
            SELECTED
          </motion.span>
          <motion.span style={{ x: right }} className={word}>
            WORK
          </motion.span>
        </h2>
      </div>
      <motion.div aria-hidden style={{ x, y, rotate: tilt }} className="pointer-events-none fixed top-0 left-0 z-40 hidden [@media(hover:hover)]:block">
        <span
          className={`absolute -translate-x-1/2 -translate-y-1/2 px-6 py-3.5 text-base tracking-[-0.3px] shadow-[0_12px_40px_rgba(0,0,0,0.25)] transition-[scale,opacity] duration-300 ease-[cubic-bezier(0.3,1.6,0.5,1)] ${GLASS} ${over ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
        >
          {label}
        </span>
      </motion.div>
    </section>
  );
}
