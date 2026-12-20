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
        <Hand className="top-[70px] left-[14px] h-[100px] w-[96px]" delay={0.6} />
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

// "Reach me" list under the closing section: label on the left, links on the right.
const REACH: { label: string; links: { name: string; href: string }[] }[] = [
  { label: "Instant", links: [{ name: "Telegram", href: LINKS.telegram }] },
  { label: "Work", links: [{ name: "Behance", href: LINKS.behance }, { name: "Contra", href: LINKS.contra }] },
  { label: "Updates", links: [{ name: "Twitter (X)", href: LINKS.x }] },
];

function Plus({ className }: { className: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden className={`absolute ${className}`}>
      <path d="M8 0v16M0 8h16" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function ReachMe() {
  return (
    <div className="mx-auto max-w-[1280px] px-5 pb-16 md:px-20 md:pb-24">
      <div className="relative border-y-[0.5px] border-line/70 py-10 text-white/80 md:py-14">
        <Plus className="-top-2 -right-2" />
        <Plus className="-bottom-2 -left-2" />
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-y-5 md:grid-cols-[1fr_1fr_1fr]">
          <p className="col-span-2 mb-3 text-sm tracking-[0.2px] text-white/50 uppercase md:col-span-1 md:row-span-3 md:mb-0">Reach me</p>
          {REACH.map((r) => (
            <div key={r.label} className="contents">
              <p className="text-base tracking-[0.2px] text-white/40 uppercase">{r.label}</p>
              <p className="flex flex-wrap gap-x-5 gap-y-1 text-base tracking-[-0.3px]">
                {r.links.map((l) => (
                  <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" className="group relative text-white">
                    {l.name}
                    <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-white transition-transform duration-300 group-hover:scale-x-100" />
                  </a>
                ))}
              </p>
            </div>
          ))}
        </div>
      </div>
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
      <ReachMe />
    </section>
  );
}
