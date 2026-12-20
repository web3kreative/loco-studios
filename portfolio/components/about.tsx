"use client";

import Image from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";
import { ABOUT } from "@/lib/content";

// Small images that sit inside the sentence, right after the word they belong to.
const INLINE: Record<string, { src: string; w: number; h: number; alt: string; round?: boolean }> = {
  "Akin,": { src: "/images/avatar.png", w: 33, h: 33, alt: "Akin", round: true },
  "Figma": { src: "/images/about-figma.webp", w: 73, h: 55, alt: "Figma" },
  "code,": { src: "/images/about-code.webp", w: 64, h: 60, alt: "Code" },
};

function Reveal({ children, progress, range }: { children: ReactNode; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return (
    <motion.span style={{ opacity }} className="inline">
      {children}
    </motion.span>
  );
}

/** The statement lights up word by word as you scroll; the inline images light up with their word. */
export function About() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = ABOUT.parts.join(" ").split(" ");

  return (
    <section id="about" className="flex min-h-svh flex-col items-center justify-center px-5 py-24">
      <p ref={ref} className="max-w-[880px] text-center text-[28px] leading-[1.2] font-medium tracking-[-1px] md:text-[44px] md:tracking-[-1.6px]">
        {words.map((w, i) => {
          const range: [number, number] = [i / words.length, (i + 1) / words.length];
          const img = INLINE[w];
          if (!img) return <Reveal key={i} progress={scrollYProgress} range={range}>{w} </Reveal>;
          const word = w.replace(/,$/, "");
          const comma = w.endsWith(",") ? "," : "";
          return (
            <Reveal key={i} progress={scrollYProgress} range={range}>
              {word}
              <motion.span
                whileHover={{ rotate: [0, -10, 10, 0], scale: 1.15 }}
                transition={{ duration: 0.5 }}
                className="mx-[0.12em] inline-block align-middle"
                style={{ width: `${img.w / 44}em`, height: `${img.h / 44}em` }}
              >
                <Image src={img.src} alt={img.alt} width={img.w * 2} height={img.h * 2} className={`size-full object-contain ${img.round ? "rounded-full" : ""}`} />
              </motion.span>
              {comma}{" "}
            </Reveal>
          );
        })}
      </p>
    </section>
  );
}
