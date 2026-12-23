"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { FRAME, LETTERS, LETTERS_AT } from "./letters";

/**
 * The DESIGNER panel from Figma. The picture underneath is the exact design, and is all that shows
 * without WebGL or with reduced motion. The canvas on top draws the same thing, but as soft hot glass.
 */
export function Wordmark() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current;
    const cv = canvas.current;
    if (!el || !cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop: (() => void) | undefined;
    let gone = false;
    // load it shortly before it scrolls into view
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        import("./glass").then(async ({ startGlass }) => {
          if (gone) return;
          const end = await startGlass(el, cv).catch(() => undefined);
          if (gone) end?.();
          else stop = end;
        });
      },
      { rootMargin: "900px 0px" },
    );
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      stop?.();
    };
  }, []);

  return (
    <div
      ref={box}
      role="img"
      aria-label="Designer"
      className="relative isolate mx-auto w-full max-w-[1181px] touch-pan-y overflow-hidden select-none"
      style={{ aspectRatio: `${FRAME.w} / ${FRAME.h}` }}
    >
      <Image src="/images/designer-glass.webp" alt="" fill sizes="(min-width: 1280px) 1181px, 94vw" className="object-cover" />
      <svg viewBox={`0 0 ${FRAME.w} ${FRAME.h}`} className="absolute inset-0 size-full mix-blend-overlay" aria-hidden>
        <path d={LETTERS} fill="#fff" transform={`translate(${LETTERS_AT.x} ${LETTERS_AT.y})`} />
      </svg>
      <canvas ref={canvas} aria-hidden className="invisible absolute inset-0 size-full" />
    </div>
  );
}
