"use client";

import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, type PointerEvent } from "react";

/**
 * DESIGNER as cut-out letters with orange light behind them. The letters rise one by one;
 * the light follows the mouse, or the scroll on phones. Multiply turns white letters into windows.
 */
export function WordmarkV2() {
  const box = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "end end"] });
  const fx = useMotionValue(0.1);
  const fy = useMotionValue(0.6);
  const sx = useSpring(fx, { stiffness: 90, damping: 18 });
  const sy = useSpring(fy, { stiffness: 90, damping: 18 });
  const x = useTransform(sx, (v) => `${v * 100}cqw`);
  const y = useTransform(sy, (v) => `${v * 27.4}cqw`);

  useEffect(() => scrollYProgress.on("change", (v) => !moved.current && fx.set(0.05 + v * 0.6)), [scrollYProgress, fx]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    moved.current = true;
    const r = box.current!.getBoundingClientRect();
    fx.set((e.clientX - r.left) / r.width);
    fy.set((e.clientY - r.top) / r.height);
  };

  return (
    <div ref={box} onPointerMove={onMove} className="relative isolate mx-auto aspect-[1181/324] w-full max-w-[1181px] overflow-hidden bg-black [container-type:inline-size]">
      <div className="absolute inset-0 bg-[#6b2606]" />
      <motion.div aria-hidden style={{ x, y }} className="absolute top-0 left-0 will-change-transform">
        <div className="absolute size-[62cqw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#fff2e2_0%,#ffb163_14%,#fe5704_36%,rgba(254,87,4,0)_68%)]" />
      </motion.div>
      <motion.p
        aria-label="Designer"
        initial="down"
        whileInView="up"
        viewport={{ once: true, amount: 0.35 }}
        transition={{ staggerChildren: 0.07 }}
        className="absolute inset-0 flex items-center justify-center bg-black font-semibold whitespace-nowrap text-white mix-blend-multiply"
        style={{ fontSize: "20.5cqw", lineHeight: 1.21, letterSpacing: "-0.05em" }}
      >
        {"DESIGNER".split("").map((l, i) => (
          <motion.span
            key={i}
            aria-hidden
            variants={{ down: { y: "110%", rotate: 8 }, up: { y: "0%", rotate: 0 } }}
            transition={{ type: "spring", stiffness: 120, damping: 14 }}
            className="inline-block"
          >
            {l}
          </motion.span>
        ))}
      </motion.p>
    </div>
  );
}
