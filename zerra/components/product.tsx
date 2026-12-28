"use client";

import { animate, motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import { Dashboard } from "./dashboard";

const STATS = [
  { to: 250, before: "", after: "+", label: "creators" },
  { to: 10, before: "$", after: "K", label: "paid out to creators" },
  { to: 15, before: "", after: "K", label: "impressions" },
];

/** Counts up the first time it is seen, then stays put. The real number is in the page from the start. */
function Count({ to, before, after }: (typeof STATS)[number]) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  const calm = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!seen || calm || !el) return;
    const run = animate(0, to, { duration: 1.3, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => (el.textContent = String(Math.round(v))) });
    return () => run.stop();
  }, [seen, calm, to]);
  return (
    <span className="tabular-nums">
      {before}
      <span ref={ref}>{to}</span>
      {after}
    </span>
  );
}

export function Product() {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.18"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [calm ? 0 : 38, 0]);
  const arrive = useTransform(scrollYProgress, calm ? [0, 0.01] : [0.5, 1], [0, 1]);
  const scale = useTransform(scrollYProgress, [0, 1], [calm ? 1 : 0.86, 1]);

  return (
    <section id="tasks" className="relative overflow-x-clip pt-24 pb-10 min-[900px]:pt-32 min-[900px]:pb-14">
      <div aria-hidden className="ribs ribs-band absolute inset-x-0 -top-10 bottom-0" />
      <div className="shell relative">
        <h2 className="title mx-auto max-w-[16ch] text-center">Three small tasks a day</h2>
        <p className="lede mx-auto mt-5 max-w-[30rem] text-center text-[#d5e3fa]">This is a day on Zerra. Go on, tick the tasks off and watch your level go up.</p>
        <div ref={ref} className="mt-12 perspective-[1600px] min-[900px]:mt-16">
          <motion.div style={{ rotateX, scale }} className="origin-top will-change-transform">
            <Dashboard arrive={arrive} />
          </motion.div>
        </div>
        <dl className="mt-16 grid grid-cols-3 gap-4 text-center min-[900px]:mt-20">
          {STATS.map((s) => (
            <div key={s.label} className="flex flex-col-reverse justify-end gap-1">
              <dt className="text-sm leading-snug text-[#cfe0f7] min-[900px]:text-lg">{s.label}</dt>
              <dd className="text-[clamp(2rem,1rem+4.4vw,4.5rem)] leading-none font-medium tracking-[-0.045em]"><Count {...s} /></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
