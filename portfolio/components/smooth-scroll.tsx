"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import Lenis from "lenis";
import { reveal } from "./v2/intro";

let current: Lenis | null = null;

/** Glide back up to the hero. */
export function scrollToTop() {
  if (current) return current.scrollTo(0, { duration: 1.4 });
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: calm ? "instant" : "smooth" });
}

/** Go somewhere at once, without the glide. */
export const jump = (top: number) => {
  window.scrollTo({ top, behavior: "instant" });
  current?.reset(); // drop any glide still in progress, or it carries on into the new page
};

/**
 * A page opened from a link starts at its top. Back returns to where you were: with a section in
 * the address (/#about) the browser would go to that section instead.
 */
function useStartAtTop() {
  const path = usePathname();
  const seen = useRef(path);
  const back = useRef(false);
  const places = useRef<Record<string, number>>({});

  useEffect(() => {
    const onPop = () => (back.current = true);
    const onClick = () => (back.current = false);
    const onScroll = () => (places.current[seen.current] = window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", onPop);
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("click", onClick, true);
    };
  }, []);

  useLayoutEffect(() => {
    if (seen.current === path) return;
    seen.current = path;
    const place = back.current ? places.current[path] : window.location.hash ? undefined : 0;
    if (place === undefined) return current?.reset();
    jump(place);
    if (!back.current) return;
    // the browser may still make its own jump just after this
    const id = requestAnimationFrame(() => jump(place));
    return () => cancelAnimationFrame(id);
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
