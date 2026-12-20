"use client";

import Image from "next/image";
import { ShaderEffect, type Shader } from "@figma/expressive-components";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { LINKS } from "@/lib/content";
import {
  manifest as lensManifest,
  render as lensRender,
  setup as lensSetup,
} from "@/lib/custom-effects/CodeComponentId_505065ffcd2ca330e2c78951d58d5c7d9d78a08d_414";
import { CallButtons } from "./ui";

// Lens distortion exactly as set in Figma.
const shaders: Shader[] = [
  {
    setup: lensSetup,
    render: lensRender,
    manifest: lensManifest,
    params: { chromaticMode: 0, distortionStrength: 0.5, aberrationStrength: 0.09999999403953552, centre: { x: 50, y: 50 }, quality: 1 },
  },
];

const TAGS = [
  { t: "UI Design", x: 131, y: 761 },
  { t: "UX Design", x: 263, y: 691 },
  { t: "Conversion", x: 453, y: 765 },
  { t: "Intuitive", x: 671, y: 724 },
];

function Hand({ className, delay = 0 }: { className: string; delay?: number }) {
  return (
    <motion.div
      animate={{ rotate: [-27, -19, -27], y: [0, -8, 0] }}
      transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay }}
      whileHover={{ scale: 1.1 }}
      className={`absolute ${className}`}
    >
      <Image src="/images/rock-hand.webp" alt="" fill sizes="161px" className="object-contain" />
    </motion.div>
  );
}

function Content({ mobile }: { mobile: boolean }) {
  if (mobile) {
    return (
      <div className="relative h-[640px] w-[390px] bg-ink">
        <Hand className="top-[40px] left-[262px] h-[110px] w-[106px]" />
        <Hand className="top-[400px] left-[4px] h-[110px] w-[106px]" delay={0.6} />
        <div className="absolute top-[150px] left-1/2 flex w-[350px] -translate-x-1/2 flex-col items-center gap-6 text-center">
          <div className="flex flex-col gap-2">
            <h2 className="text-4xl font-medium tracking-[-1.6px]">Got a product to fix?</h2>
            <p className="text-base leading-[1.4] tracking-[-0.3px] text-white/60">Tell me what you&apos;re building and what isn&apos;t working. I&apos;ll reply within 24 hours.</p>
          </div>
          <CallButtons booking={LINKS.booking} telegram={LINKS.telegram} />
        </div>
        <p className="absolute bottom-[34px] left-1/2 -translate-x-1/2 text-[48px] leading-none font-medium tracking-[-3.6px] whitespace-nowrap">DESIGN DOCTOR</p>
        {TAGS.map((g, i) => (
          <span key={g.t} style={{ left: 24 + i * 88, top: i % 2 ? 548 : 590 }} className="absolute rounded-full bg-[#1c1c1c]/45 p-1 text-[10px] font-medium tracking-[-0.8px] backdrop-blur-[2px]">
            {g.t}
          </span>
        ))}
      </div>
    );
  }
  return (
    <div className="relative h-[832px] w-[1280px] bg-ink">
      <div className="absolute top-[262px] left-1/2 flex w-[499px] -translate-x-1/2 flex-col items-center gap-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-[56px] font-medium tracking-[-2.4px]">Got a product to fix?</h2>
          <p className="w-[480px] text-lg leading-[1.4] tracking-[-0.3px] text-white/60">Tell me what you&apos;re building and what isn&apos;t working. I&apos;ll reply within 24 hours.</p>
        </div>
        <CallButtons booking={LINKS.booking} telegram={LINKS.telegram} stackOnMobile={false} />
      </div>
      <Hand className="top-[178px] left-[969px] h-[167px] w-[161px]" />
      <Hand className="top-[419px] left-[72px] h-[167px] w-[161px]" delay={0.6} />
      <p className="absolute top-[671px] left-[99px] text-[148px] leading-none font-medium tracking-[-11.76px] whitespace-nowrap">DESIGN DOCTOR</p>
      {TAGS.map((g) => (
        <span key={g.t} style={{ left: g.x, top: g.y }} className="absolute rounded-full bg-[#1c1c1c]/45 p-[4.3px] text-[10.4px] font-medium tracking-[-0.86px] backdrop-blur-[2px]">
          {g.t}
        </span>
      ))}
    </div>
  );
}

/**
 * Final call to action. The section is laid out at the Figma frame size
 * (1280×832 desktop, 390×640 phone) and scaled to fit, then run through
 * Figma's lens distortion shader. Browsers without WebGPU + HTML-in-Canvas
 * show the same section without the distortion.
 */
export function FinalCta() {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);

  useEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const mobile = w > 0 && w < 768;
  const baseW = mobile ? 390 : 1280;
  const baseH = mobile ? 640 : 832;
  const scale = w ? Math.min(w / baseW, 1) : 1;
  const width = Math.round(baseW * scale);
  const height = Math.round(baseH * scale);

  return (
    <section id="contact" className="overflow-hidden">
      <div ref={box} className="mx-auto w-full max-w-[1280px]" style={{ height: w ? height : undefined }}>
        {w > 0 && (
          <div className="mx-auto" style={{ width, height }}>
            <ShaderEffect key={`${width}x${height}`} shaders={shaders} width={width} height={height}>
              <div style={{ width, height, overflow: "hidden" }}>
                <div style={{ transform: `scale(${scale})`, transformOrigin: "0 0" }}>
                  <Content mobile={mobile} />
                </div>
              </div>
            </ShaderEffect>
          </div>
        )}
      </div>
    </section>
  );
}
