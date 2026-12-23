"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import Lenis from "lenis";
import { reveal } from "./v2/intro";

let current: Lenis | null = null;

/** Scroll to an element or a pixel position, through Lenis when it's running. */
export function scrollToTarget(target: HTMLElement | number) {
  if (current) return current.scrollTo(target, { duration: 1.4 });
  const top = typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: calm ? "auto" : "smooth" });
}

/** A page opened from a link starts at its top. Without this, a glide still in progress carries on into the new page. */
function useStartAtTop() {
  const path = usePathname();
  const seen = useRef(path);
  const back = useRef(false);

  useEffect(() => {
    const onPop = () => (back.current = true);
    const onClick = () => (back.current = false);
    window.addEventListener("popstate", onPop);
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("click", onClick, true);
    };
  }, []);

  useLayoutEffect(() => {
    if (seen.current === path) return;
    seen.current = path;
    // drop the glide; Back and links to a section keep the position the browser gives them
    if (!back.current && !window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
    current?.reset();
  }, [path]);
}

export function SmoothScroll() {
  useStartAtTop();
  useEffect(() => {
    // someone who landed on another page first goes to the home page without the opening
    if (window.location.pathname !== "/") reveal();
  }, []);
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
