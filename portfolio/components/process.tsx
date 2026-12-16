"use client";

import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import type { MouseEvent } from "react";
import { STEPS } from "@/lib/content";
import { Label, Reveal, SectionTitle } from "./ui";

function GlassCard({ s, i }: { s: (typeof STEPS)[number]; i: number }) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [8, -8]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-8, 8]), { stiffness: 200, damping: 20 });
  const objX = useSpring(useTransform(mx, [0, 1], [-10, 10]), { stiffness: 150, damping: 18 });
  const objY = useSpring(useTransform(my, [0, 1], [-10, 10]), { stiffness: 150, damping: 18 });
  const move = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const leave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 }}
      style={{ perspective: 800 }}
      className="w-[240px] shrink-0 snap-start md:w-auto"
    >
      <motion.div
        onMouseMove={move}
        onMouseLeave={leave}
        style={{ rotateX: rx, rotateY: ry }}
        className="relative h-[340px] overflow-hidden rounded-xl border border-white/35 bg-white/[0.08] backdrop-blur-xl"
      >
        {/* crosshair + ring */}
        <span className="absolute inset-y-0 left-1/2 w-px bg-white/[0.18]" />
        <span className="absolute inset-x-0 top-[132px] h-px bg-white/[0.18]" />
        <span className="absolute top-[68px] left-1/2 size-32 -translate-x-1/2 rounded-full border border-white/20" />
        <motion.div style={{ x: objX, y: objY }} className="absolute top-[74px] left-1/2 size-[116px] -translate-x-1/2">
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 4 + i * 0.4, repeat: Infinity, ease: "easeInOut" }} className="relative size-full">
            <Image src={s.image} alt="" fill sizes="116px" className="object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.25)]" />
          </motion.div>
        </motion.div>
        <span className="absolute top-3.5 left-4 text-[13px] text-white/90">{s.n}</span>
        <svg className="absolute top-4 right-4" width="12" height="12" viewBox="0 0 24 24" aria-hidden>
          <path d="M12 0c.6 6.6 5.4 11.4 12 12-6.6.6-11.4 5.4-12 12-.6-6.6-5.4-11.4-12-12C6.6 11.4 11.4 6.6 12 0z" fill="#fff" />
        </svg>
        <div className="absolute top-[218px] right-4 left-4 flex flex-col gap-1.5">
          <h3 className="text-[22px] font-medium tracking-[-0.6px]">{s.name}</h3>
          <p className="text-[12.5px] leading-snug text-white/80">{s.line}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function Process() {
  return (
    <section id="process" className="relative overflow-hidden">
      <Image src="/images/process/sky.webp" alt="" fill sizes="100vw" className="object-cover" />
      <div className="relative mx-auto flex max-w-[1280px] flex-col gap-8 py-20 md:gap-12 md:px-20 md:py-[120px]">
        <Reveal className="flex flex-col gap-4 px-5 md:px-0">
          <Label>
            <span className="text-white/70">Process</span>
          </Label>
          <SectionTitle>How we get there</SectionTitle>
        </Reveal>
        <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 md:grid md:grid-cols-5 md:gap-4 md:overflow-visible md:px-0">
          {STEPS.map((s, i) => (
            <GlassCard key={s.name} s={s} i={i} />
          ))}
        </div>
        <p className="px-5 text-[13px] text-white/70 md:hidden">Swipe to see all 5 steps →</p>
        <Reveal className="mx-5 flex flex-col items-start gap-2 self-start rounded-2xl border border-white/25 bg-ink/45 px-4 py-3.5 backdrop-blur-xl md:mx-0 md:flex-row md:items-center md:rounded-full md:py-2 md:pr-5 md:pl-2">
          <span className="rounded-full border border-white/35 px-2.5 py-1 text-[13px] text-white/90">Design only?</span>
          <span className="text-[15px] text-white/90">Step 4 becomes Handoff: your developers get organised files, a prototype and clear notes.</span>
        </Reveal>
      </div>
    </section>
  );
}
