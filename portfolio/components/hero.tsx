"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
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

  return (
    <section id="top" ref={ref} className="relative flex min-h-svh items-center justify-center px-5 pt-28 pb-20">
      <motion.div style={{ y, opacity }} className="flex w-full max-w-[645px] flex-col items-center gap-[30px] text-center">
        <div className="flex flex-col items-center gap-2.5">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
            className="flex items-center gap-2 text-xl tracking-[-0.4px] text-white/70"
          >
            {HERO.greetingBefore}
            <motion.span
              initial={{ rotate: -20, scale: 0.6 }}
              animate={{ rotate: 0, scale: 1 }}
              whileHover={{ rotate: [0, -12, 12, -6, 0], transition: { duration: 0.6 } }}
              transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.2 }}
              className="inline-block"
            >
              <Image src="/images/avatar.png" alt="Alimi Akin" width={45} height={45} className="rounded-full" priority />
            </motion.span>
            {HERO.greetingAfter}
          </motion.p>

          <h1 className="text-[44px] leading-[1.05] font-medium tracking-[-2.2px] md:text-[72px] md:tracking-[-3.6px]">
            {words.map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1, ease, delay: 0.15 + i * 0.07 }}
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
            transition={{ duration: 0.9, ease, delay: 0.7 }}
            className="max-w-[556px] text-base tracking-[-0.6px] text-white/70"
          >
            {HERO.sub}
          </motion.p>
        </div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.85 }} className="w-full sm:w-auto">
          <CallButtons booking={LINKS.booking} telegram={LINKS.telegram} />
        </motion.div>
      </motion.div>
    </section>
  );
}
