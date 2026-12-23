"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { FAQS, LINKS } from "@/lib/content";
import { Label, Reveal, SectionTitle, Swap } from "./ui";

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto flex max-w-[1280px] flex-col gap-10 px-5 py-20 md:flex-row md:gap-20 md:px-20 md:py-[120px]">
      <Reveal className="flex flex-col gap-4 md:sticky md:top-32 md:flex-1 md:self-start">
        <Label>FAQ</Label>
        <SectionTitle>Good questions to ask first</SectionTitle>
        <p className="text-base tracking-[-0.3px] text-white/60">Still unsure? Ask me on a call.</p>
        <a href={LINKS.booking} target="_blank" rel="noopener noreferrer" className="mt-2 self-start rounded-lg bg-white px-5 py-2.5 text-lg font-medium tracking-[-0.6px] text-ink transition-transform hover:scale-[1.03]">
          <Swap>Book a call</Swap>
        </a>
      </Reveal>

      <div className="border-b-[0.5px] border-line md:w-[680px]">
        {FAQS.map(([q, a], i) => {
          const isOpen = open === i;
          return (
            <Reveal key={q} delay={i * 0.03} y={12} className="border-t-[0.5px] border-line">
              <button onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="group flex w-full items-center gap-6 py-6 text-left">
                <span className="flex-1 text-lg font-medium tracking-[-0.6px] md:text-xl">{q}</span>
                <motion.span
                  animate={{ backgroundColor: isOpen ? "#ffffff" : "#1a1a1a", rotate: isOpen ? 45 : 0 }}
                  transition={{ duration: 0.3 }}
                  className="hairline grid size-8 shrink-0 place-items-center rounded-full"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path d="M12 5v14M5 12h14" stroke={isOpen ? "#0d0d0d" : "#fff"} strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="pr-14 pb-6 text-base leading-[1.5] tracking-[-0.3px] text-white/60">{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
