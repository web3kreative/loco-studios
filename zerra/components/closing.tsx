"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { LOGIN } from "@/lib/content";
import { Button, Z_PATH } from "./ui";

/** The Zerra mark draws itself as the panel scrolls in. */
export function Closing() {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "end 0.85"] });
  const drawn = useTransform(scrollYProgress, [0, 1], [calm ? 1 : 0, 1]);
  const fill = useTransform(scrollYProgress, [0.75, 1], [0, 0.16]);
  return (
    <section className="shell pt-8 pb-24 min-[900px]:pb-32">
      <div ref={ref} className="relative overflow-hidden rounded-[32px] bg-[radial-gradient(90%_130%_at_100%_100%,#73b1ff,#2b62b8_28%,#0b1228_66%)] px-6 pt-10 pb-60 min-[900px]:px-14 min-[900px]:py-24">
        <div className="relative max-w-[35rem]">
          <h2 className="title">Ready to monetize your reach?</h2>
          <p className="lede mt-5 max-w-[30rem] text-[#d3e1f7]">Join 250+ creators already earning USDC on Zerra, or partner with us to launch your next managed campaign.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={LOGIN}>Start your journey</Button>
            <Button href="#business" look="quiet">I’m a business</Button>
          </div>
        </div>
        <svg viewBox="-6 -6 464 376" aria-hidden className="absolute right-6 bottom-7 w-[200px] overflow-visible min-[900px]:right-[5%] min-[900px]:bottom-1/2 min-[900px]:w-[34%] min-[900px]:translate-y-1/2">
          <motion.path d={Z_PATH} fill="#fff" style={{ opacity: fill }} />
          <motion.path d={Z_PATH} fill="none" stroke="#d6e9ff" strokeWidth="5" strokeLinejoin="round" style={{ pathLength: drawn }} />
        </svg>
      </div>
    </section>
  );
}
