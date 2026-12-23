"use client";

import { useEffect } from "react";
import Lenis from "lenis";

let current: Lenis | null = null;

/** Scroll to an element or a pixel position, through Lenis when it's running. */
export function scrollToTarget(target: HTMLElement | number) {
  if (current) return current.scrollTo(target, { duration: 1.4 });
  const top = typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: calm ? "auto" : "smooth" });
}

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(pointer: coarse)").matches) return;
    const lenis = new Lenis({ duration: 1.1, anchors: { offset: -80 } });
    current = lenis;
    let id = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
      current = null;
    };
  }, []);
  return null;
}
