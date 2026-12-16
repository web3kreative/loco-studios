"use client";

import { useEffect, useRef } from "react";

/**
 * Site-wide night map background + navigation-arrow cursor.
 * - The map is barely visible everywhere; a glow around the pointer reveals the streets.
 * - On mouse devices the cursor is a glowing arrow that turns toward its direction
 *   of travel and leaves a fading light trail.
 * - On touch devices there is no arrow: the glow follows the finger and drifts when idle.
 */
export function MapCursor() {
  const layer = useRef<HTMLDivElement>(null);
  const arrow = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    if (fine) root.classList.add("map-cursor");

    const target = { x: window.innerWidth / 2, y: window.innerHeight * 0.45 };
    const pos = { ...target };
    let angle = 0;
    let hovering = false;
    let lastMove = 0;
    let visible = !fine; // arrow appears after the first mouse move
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
      target.x = e.clientX;
      target.y = e.clientY;
      lastMove = performance.now();
      if (!visible) {
        visible = true;
        pos.x = target.x;
        pos.y = target.y;
      }
      const el = e.target as Element | null;
      hovering = !!el?.closest?.("a, button, [role='tab']");
    };
    const onLeave = () => {
      if (fine) visible = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", resize);

    let raf = 0;
    const tick = (now: number) => {
      // idle drift on touch screens so the map still feels alive
      if (!fine && now - lastMove > 2500) {
        const t = now / 4000;
        target.x = window.innerWidth * (0.5 + Math.sin(t) * 0.25);
        target.y = window.innerHeight * (0.45 + Math.cos(t * 0.8) * 0.15);
      }
      const k = fine ? 0.28 : 0.06;
      const dx = target.x - pos.x;
      const dy = target.y - pos.y;
      pos.x += dx * k;
      pos.y += dy * k;

      // reveal mask + glow
      const l = layer.current;
      if (l) {
        l.style.setProperty("--mx", `${pos.x}px`);
        l.style.setProperty("--my", `${pos.y}px`);
        l.style.setProperty("--r", `${hovering ? 340 : 280}px`);
        l.style.setProperty("--on", visible ? "1" : "0");
      }

      if (fine) {
        // arrow heading follows movement direction
        const speed = Math.hypot(dx, dy);
        if (speed > 0.8) {
          const a = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
          let diff = a - angle;
          diff = ((diff + 540) % 360) - 180;
          angle += diff * 0.2;
        }
        const ar = arrow.current;
        if (ar) {
          ar.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) rotate(${angle}deg) scale(${hovering ? 1.25 : 1})`;
          ar.style.opacity = visible ? "1" : "0";
        }

        // light trail
        if (!reduced && visible) trail.push({ x: pos.x, y: pos.y, t: now });
        while (trail.length && now - trail[0].t > 420) trail.shift();
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        if (trail.length > 2) {
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          for (let i = 1; i < trail.length; i++) {
            const p0 = trail[i - 1];
            const p1 = trail[i];
            const life = 1 - (now - p1.t) / 420;
            ctx.strokeStyle = `rgba(200, 220, 255, ${life * 0.85})`;
            ctx.shadowColor = "rgba(150, 190, 255, 0.9)";
            ctx.shadowBlur = 12;
            ctx.lineWidth = 1 + life * 3;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("map-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <>
      {/* background map: faint base + revealed copy under the glow */}
      <div ref={layer} aria-hidden className="map-layer pointer-events-none fixed inset-0 z-0">
        <div className="map-base absolute inset-0" />
        <div className="map-reveal absolute inset-0" />
        <div className="map-glow absolute inset-0" />
      </div>
      {/* trail + arrow sit above the content but never block clicks */}
      <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-[60] hidden size-full [.map-cursor_&]:block" />
      <div
        ref={arrow}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[61] hidden opacity-0 transition-opacity duration-300 [.map-cursor_&]:block"
      >
        <svg width="30" height="30" viewBox="0 0 30 30" className="drop-shadow-[0_0_10px_rgba(170,200,255,0.95)]">
          <defs>
            <linearGradient id="arrow-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#a9c4f5" />
            </linearGradient>
            <radialGradient id="arrow-core" cx="0.5" cy="0.78" r="0.35">
              <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d="M15 2 L27 26 Q15 19.5 3 26 Z" fill="url(#arrow-fill)" stroke="#e8f0ff" strokeWidth="0.8" strokeLinejoin="round" />
          <path d="M15 2 L27 26 Q15 19.5 3 26 Z" fill="url(#arrow-core)" />
        </svg>
      </div>
    </>
  );
}
