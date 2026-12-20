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

// Brand marks for X, Behance and Telegram from Simple Icons (CC0). Contra uses a plain "C" mark.
const SOCIALS = [
  { label: "X (Twitter)", href: LINKS.x, path: "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z" },
  { label: "Behance", href: LINKS.behance, path: "M16.969 16.927a2.561 2.561 0 0 0 1.901.677 2.501 2.501 0 0 0 1.531-.475c.362-.235.636-.584.779-.99h2.585a5.091 5.091 0 0 1-1.9 2.896 5.292 5.292 0 0 1-3.091.88 5.839 5.839 0 0 1-2.284-.433 4.871 4.871 0 0 1-1.723-1.211 5.657 5.657 0 0 1-1.08-1.874 7.057 7.057 0 0 1-.383-2.393c-.005-.8.129-1.595.396-2.349a5.313 5.313 0 0 1 5.088-3.604 4.87 4.87 0 0 1 2.376.563c.661.362 1.231.87 1.668 1.485a6.2 6.2 0 0 1 .943 2.133c.194.821.263 1.666.205 2.508h-7.699c-.063.79.184 1.574.688 2.187ZM6.947 4.084a8.065 8.065 0 0 1 1.928.198 4.29 4.29 0 0 1 1.49.638c.418.303.748.711.958 1.182.241.579.357 1.203.341 1.83a3.506 3.506 0 0 1-.506 1.961 3.726 3.726 0 0 1-1.503 1.287 3.588 3.588 0 0 1 2.027 1.437c.464.747.697 1.615.67 2.494a4.593 4.593 0 0 1-.423 2.032 3.945 3.945 0 0 1-1.163 1.413 5.114 5.114 0 0 1-1.683.807 7.135 7.135 0 0 1-1.928.259H0V4.084h6.947Zm-.235 12.9c.308.004.616-.029.916-.099a2.18 2.18 0 0 0 .766-.332c.228-.158.411-.371.534-.619.142-.317.208-.663.191-1.009a2.08 2.08 0 0 0-.642-1.715 2.618 2.618 0 0 0-1.696-.505h-3.54v4.279h3.471Zm13.635-5.967a2.13 2.13 0 0 0-1.654-.619 2.336 2.336 0 0 0-1.163.259 2.474 2.474 0 0 0-.738.62 2.359 2.359 0 0 0-.396.792c-.074.239-.12.485-.137.734h4.769a3.239 3.239 0 0 0-.679-1.785l-.002-.001Zm-13.813-.648a2.254 2.254 0 0 0 1.423-.433c.399-.355.607-.88.56-1.413a1.916 1.916 0 0 0-.178-.891 1.298 1.298 0 0 0-.495-.533 1.851 1.851 0 0 0-.711-.274 3.966 3.966 0 0 0-.835-.073H3.241v3.631h3.293v-.014ZM21.62 5.122h-5.976v1.527h5.976V5.122Z" },
  { label: "Contra", href: LINKS.contra, path: "" },
  { label: "Telegram", href: LINKS.telegram, path: "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" },
];

function Socials() {
  return (
    <div className="flex items-center justify-center gap-3">
      {SOCIALS.map((s) => (
        <motion.a
          key={s.label}
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={s.label}
          whileHover={{ y: -3, scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          className="hairline grid size-11 place-items-center rounded-full bg-raised text-white/80 transition-colors hover:bg-white hover:text-ink"
        >
          {s.path ? (
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
              <path fill="currentColor" d={s.path} />
            </svg>
          ) : (
            <span aria-hidden className="text-[17px] leading-none font-semibold tracking-[-0.5px]">C</span>
          )}
        </motion.a>
      ))}
    </div>
  );
}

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
          <Socials />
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
        <Socials />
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
