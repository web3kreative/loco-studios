"use client";

import Image from "next/image";
import { motion, useMotionValue, useSpring } from "motion/react";
import type { MouseEvent } from "react";
import { PROJECTS, type Project } from "@/lib/content";
import { Reveal } from "./ui";

function Card({ p, i }: { p: Project; i: number }) {
  const x = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 });
  const y = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 });
  const move = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
  };

  return (
    <Reveal delay={(i % 2) * 0.1}>
      <a href={p.href ?? "#work"} className="group flex flex-col gap-4" aria-label={`View ${p.name}`}>
        <div onMouseMove={move} className="hairline relative aspect-[548/380] overflow-hidden rounded-2xl bg-raised">
          {p.image ? (
            <Image
              src={p.image}
              alt={`${p.name} cover`}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
          ) : (
            <div className="grid h-full place-items-center text-2xl font-medium tracking-[-0.8px] text-white/20">{p.name}</div>
          )}
          {/* cursor-following "View project" chip, desktop only */}
          <motion.span
            style={{ x, y }}
            className="pointer-events-none absolute top-0 left-0 hidden -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-white px-4 py-2 text-sm font-medium whitespace-nowrap text-ink transition-transform duration-300 group-hover:scale-100 md:block"
          >
            View project
          </motion.span>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-[22px] font-medium tracking-[-0.6px]">{p.name}</h3>
            <span className="hairline rounded-full bg-raised px-2.5 py-1 text-[13px] tracking-[-0.2px] text-white/70">{p.label}</span>
          </div>
          <p className="text-base tracking-[-0.3px] text-white/60">{p.line}</p>
        </div>
      </a>
    </Reveal>
  );
}

export function Work() {
  return (
    <section id="work" className="mx-auto flex max-w-[1280px] flex-col gap-12 px-5 py-20 md:gap-20 md:px-20 md:py-[120px]">
      <Reveal className="flex items-center justify-center gap-2 md:gap-2.5">
        <h2 className="text-[42px] leading-[1.02] font-medium tracking-[-2px] italic sm:text-[80px] md:text-[120px] md:tracking-[-6px]">
          SELECTED
          <br />
          WORK
        </h2>
        <motion.div
          animate={{ y: [0, -10, 0], rotate: [0, 3, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="relative aspect-[327/245] w-[30vw] max-w-[327px] shrink-0"
        >
          <Image src="/images/work-icon.webp" alt="" fill sizes="327px" className="object-contain" />
        </motion.div>
      </Reveal>
      <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 md:gap-y-14">
        {PROJECTS.map((p, i) => (
          <Card key={p.name} p={p} i={i} />
        ))}
      </div>
      <Reveal className="flex justify-end">
        <a href="#" className="group flex items-center gap-1.5 text-base font-medium tracking-[-0.3px] text-white/90">
          See all projects
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden>
            <path d="M7 17 17 7M8 7h9v9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </Reveal>
    </section>
  );
}
