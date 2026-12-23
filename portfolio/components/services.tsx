"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { ADD_ON, LINKS, SERVICES, SERVICES_NOTE } from "@/lib/content";
import { CheckIcon, Reveal, SectionTitle, Swap } from "./ui";

export function Services() {
  return (
    <section id="services" className="mx-auto flex max-w-[1280px] flex-col gap-8 px-5 py-20 md:gap-8 md:px-20 md:py-[120px]">
      <Reveal className="flex flex-col gap-4">
        <SectionTitle>What I can do for you</SectionTitle>
        <p className="text-lg tracking-[-0.3px] text-white/60">Two main services. Each one ends with something you can use, not just something to look at.</p>
      </Reveal>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        {SERVICES.map((s, i) => (
          <Reveal key={s.name} delay={i * 0.1} className="h-full">
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
              className="hairline relative flex h-full flex-col gap-7 overflow-hidden rounded-[20px] bg-surface p-6 pt-20 transition-colors hover:border-white/40 md:p-8 md:pt-[88px]"
            >
              {/* orange glow across the top, baked onto the card colour; the two cards glow from opposite sides */}
              <Image
                src="/images/card-glow.webp"
                alt=""
                width={1337}
                height={250}
                unoptimized // already tiny, and compressing it again leaves bands
                aria-hidden
                className="pointer-events-none absolute top-0 max-w-none select-none"
                style={{ left: i === 0 ? -124 : -696, width: 1337, height: 250 }}
              />
              <div className="relative flex flex-col gap-3">
                <h3 className="text-2xl leading-[1.21] font-medium tracking-[-0.8px] md:text-[28px] md:tracking-[-1px]">{s.name}</h3>
                <p className="text-xl leading-[1.21] font-medium tracking-[-0.6px] text-white/90">{s.price}</p>
                <p className="text-base leading-[1.21] tracking-[-0.3px] text-white/60">{s.line}</p>
              </div>
              <div className="relative h-px w-full bg-line/60" />
              <div className="relative flex flex-1 flex-col gap-3.5">
                <p className="text-sm leading-[1.21] font-medium tracking-[-0.2px] text-white/50">What you get</p>
                <ul className="flex flex-col gap-3.5">
                  {s.items.map((it) => (
                    <li key={it} className="flex items-start gap-2.5 text-base leading-5 tracking-[-0.3px] text-white/85">
                      <CheckIcon className="shrink-0 text-white/70" />
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
              <a href={LINKS.booking} target="_blank" rel="noopener noreferrer" className="relative self-stretch rounded-lg bg-white px-5 py-2.5 text-center text-lg leading-[22px] font-medium tracking-[-0.6px] text-ink transition-transform hover:scale-[1.02] md:self-start">
                <Swap>{s.button}</Swap>
              </a>
            </motion.div>
          </Reveal>
        ))}
      </div>

      <Reveal className="hairline flex flex-col gap-2.5 rounded-2xl bg-surface px-6 py-6 md:flex-row md:items-center md:gap-4 md:px-8">
        <span className="hairline self-start rounded-full px-2.5 py-1 text-[13px] text-white/70 md:self-auto">Add-on</span>
        <h3 className="text-xl font-medium tracking-[-0.6px] whitespace-nowrap">{ADD_ON.name}</h3>
        <p className="text-base tracking-[-0.3px] text-white/60">{ADD_ON.line}</p>
      </Reveal>

      <p className="text-center text-base tracking-[-0.3px] text-white/50">{SERVICES_NOTE}</p>
    </section>
  );
}
