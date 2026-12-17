"use client";

import { useEffect, useRef } from "react";

// Display size of the 3D pixel arrow and where its tip sits in the SVG (fractions of its box).
const W = 34;
const H = Math.round((W * 222) / 152);
const TIP_X = 0.0395;
const TIP_Y = 0.027;

/**
 * Replaces the mouse pointer with a 3D pixel arrow.
 * The arrow's tip is the click point. It tilts up a little over links and buttons
 * and presses down on click. Touch screens keep their normal behaviour.
 */
export function ArrowCursor() {
  const arrow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const root = document.documentElement;
    root.classList.add("arrow-cursor");

    const pos = { x: -200, y: -200 };
    let visible = false;
    let hovering = false;
    let pressed = false;

    const onMove = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      visible = true;
      hovering = !!(e.target as Element | null)?.closest?.("a, button, [role='tab']");
    };
    const onDown = () => (pressed = true);
    const onUp = () => (pressed = false);
    const onLeave = () => (visible = false);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.addEventListener("pointerleave", onLeave);

    let raf = 0;
    const tick = () => {
      const ar = arrow.current;
      if (ar) {
        const scale = pressed ? 0.88 : hovering ? 1.12 : 1;
        const tilt = hovering ? -8 : 0;
        ar.style.transform = `translate3d(${pos.x - W * TIP_X}px, ${pos.y - H * TIP_Y}px, 0) rotate(${tilt}deg) scale(${scale})`;
        ar.style.opacity = visible ? "1" : "0";
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("arrow-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={arrow}
      aria-hidden
      style={{
        width: W,
        height: H,
        backgroundImage: "url(/images/cursor-pixel.svg)",
        backgroundSize: "contain",
        backgroundRepeat: "no-repeat",
        transformOrigin: `${TIP_X * 100}% ${TIP_Y * 100}%`,
        transition: "opacity 0.2s, scale 0.15s",
      }}
      className="pointer-events-none fixed top-0 left-0 z-[61] hidden opacity-0 [.arrow-cursor_&]:block"
    />
  );
}
