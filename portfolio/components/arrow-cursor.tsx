"use client";

import { useEffect, useRef } from "react";

// Display size of the arrow and where its tip sits inside the image (fractions).
const W = 30;
const H = Math.round((W * 113) / 105);
const TIP_X = 0.51;
const TIP_Y = 0.08;

/**
 * Replaces the mouse pointer with the glowing navigation arrow.
 * The arrow's tip is the click point; a short light trail follows it.
 * Touch screens keep their normal behaviour (no custom cursor).
 */
export function ArrowCursor() {
  const arrow = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    root.classList.add("arrow-cursor");

    const pos = { x: -100, y: -100 };
    let visible = false;
    let hovering = false;
    const trail: { x: number; y: number; t: number }[] = [];

    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = window.innerWidth * dpr;
      cv.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const onMove = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      visible = true;
      hovering = !!(e.target as Element | null)?.closest?.("a, button, [role='tab']");
    };
    const onLeave = () => {
      visible = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", resize);

    let raf = 0;
    const tick = (now: number) => {
      const ar = arrow.current;
      if (ar) {
        const s = hovering ? 1.15 : 1;
        ar.style.transform = `translate3d(${pos.x - W * TIP_X}px, ${pos.y - H * TIP_Y}px, 0) scale(${s})`;
        ar.style.opacity = visible ? "1" : "0";
      }
      // short light trail from the arrow's base
      if (!reduced && visible) trail.push({ x: pos.x, y: pos.y + H * 0.75, t: now });
      while (trail.length && now - trail[0].t > 350) trail.shift();
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (trail.length > 2) {
        ctx.lineCap = "round";
        ctx.shadowColor = "rgba(150, 190, 255, 0.9)";
        ctx.shadowBlur = 10;
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const life = 1 - (now - p1.t) / 350;
          ctx.strokeStyle = `rgba(215, 228, 255, ${life * 0.8})`;
          ctx.lineWidth = 0.8 + life * 2.6;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("arrow-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <>
      <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-[60] hidden size-full [.arrow-cursor_&]:block" />
      <div
        ref={arrow}
        aria-hidden
        style={{ width: W, height: H, backgroundImage: "url(/images/cursor-arrow.png)", backgroundSize: "contain" }}
        className="pointer-events-none fixed top-0 left-0 z-[61] hidden origin-top opacity-0 transition-opacity duration-200 [.arrow-cursor_&]:block"
      />
    </>
  );
}
