"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { TESTIMONIALS } from "@/lib/content";
import { Label, Reveal, SectionTitle } from "./ui";

export function Testimonials() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const t = TESTIMONIALS[active];

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setActive((a) => (a + 1) % TESTIMONIALS.length), 6000);
    return () => clearInterval(id);
  }, [paused]);

  return (
    <section
      className="mx-auto flex max-w-[1280px] flex-col gap-14 px-5 py-24 md:gap-28 md:px-20 md:py-40"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <Reveal className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-10">
        <div className="flex flex-col gap-4">
          <Label>Testimonials</Label>
          <SectionTitle>What people say</SectionTitle>
        </div>
        <p className="max-w-[360px] text-base leading-normal tracking-[-0.3px] text-white/60">A few words from founders and teammates I&apos;ve worked with, in their own words.</p>
      </Reveal>

      <div className="flex flex-col gap-8 md:flex-row md:gap-10">
        <div role="tablist" aria-label="Clients" className="flex flex-wrap gap-5 md:w-1/2 md:flex-col">
          {TESTIMONIALS.map((x, i) => (
            <button
              key={x.client}
              role="tab"
              aria-selected={i === active}
              onClick={() => {
                setActive(i);
                setPaused(true);
              }}
              className={`relative text-left text-sm uppercase tracking-[0.2px] transition-colors ${i === active ? "font-medium text-white" : "text-white/30 hover:text-white/60"}`}
            >
              {x.client}
            </button>
          ))}
        </div>
        <div className="min-h-[260px] md:w-1/2">
          <AnimatePresence mode="wait">
            <motion.figure
              key={active}
              initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-8 md:gap-14"
            >
              <blockquote className="max-w-[560px] text-2xl leading-[1.3] font-medium tracking-[-0.7px] md:text-[30px] md:tracking-[-0.9px]">“{t.quote}”</blockquote>
              <figcaption className="flex items-center gap-4">
                <span className="hairline size-[52px] rounded-full bg-raised" />
                <span className="flex flex-col gap-1">
                  <span className="text-[17px] font-medium tracking-[-0.4px]">{t.name}</span>
                  <span className="text-sm tracking-[-0.2px] text-white/50">{t.role}</span>
                </span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
