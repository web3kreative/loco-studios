"use client";

import Image from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { ABOUT } from "@/lib/content";
import { Label, Reveal } from "./ui";

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return (
    <motion.span style={{ opacity }} className="inline">
      {word}{" "}
    </motion.span>
  );
}

/** The statement lights up word by word as you scroll, like the Figma's three reveal stages. */
export function About() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = ABOUT.parts.join(" ").split(" ");

  return (
    <section id="about" className="flex min-h-svh flex-col items-center justify-center gap-8 px-5 py-24 md:gap-10">
      <Reveal>
        <Label>About</Label>
      </Reveal>
      <p ref={ref} className="max-w-[880px] text-center text-[28px] leading-[1.2] font-medium tracking-[-1px] md:text-[44px] md:tracking-[-1.6px]">
        {words.map((w, i) => (
          <Word key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
        ))}
      </p>
      <Reveal delay={0.1} className="flex items-center gap-3 text-sm tracking-[-0.3px] text-white/70 md:text-base">
        <Image src="/images/avatar.png" alt="" width={40} height={40} className="rounded-full" />
        <span>{ABOUT.signature}</span>
      </Reveal>
    </section>
  );
}
