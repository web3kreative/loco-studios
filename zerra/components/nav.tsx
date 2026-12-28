"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { LOGIN, NAV } from "@/lib/content";
import { Button, Mark } from "./ui";

/** Steps out of the way while you read down the page and comes back as soon as you scroll up. */
export function Nav() {
  const { scrollY } = useScroll();
  const [away, setAway] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    const moved = y - (scrollY.getPrevious() ?? y);
    if (Math.abs(moved) > 2) setAway(moved > 0 && y > 240);
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 bg-ink/70 backdrop-blur-md min-[900px]:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setOpen(false)}
          />
        )}
      </AnimatePresence>
      <header
        className={`fixed inset-x-4 top-4 z-50 mx-auto max-w-[760px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-within:translate-y-0 min-[900px]:top-6 ${away && !open ? "-translate-y-[180%]" : ""}`}
      >
        <div className="overflow-hidden rounded-[30px] bg-[#04070e]/90 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.09)] backdrop-blur-xl">
          <div className="flex h-[60px] items-center justify-between pr-[6px] pl-5">
            <a href="#top" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight" onClick={() => setOpen(false)}>
              <Mark className="h-[18px]" />
              <span className="max-[359px]:sr-only">Zerra</span>
            </a>
            <nav aria-label="Main" className="hidden gap-7 text-[15px] text-mist min-[900px]:flex">
              {NAV.map((l) => (
                <a key={l.href} href={l.href} className="transition-colors hover:text-white">{l.label}</a>
              ))}
            </nav>
            <div className="flex items-center gap-1">
              <button
                ref={toggle}
                type="button"
                aria-expanded={open}
                aria-controls="menu"
                onClick={() => setOpen(!open)}
                className="h-12 rounded-full px-4 text-[15px] font-medium min-[900px]:hidden"
              >
                {open ? "Close" : "Menu"}
              </button>
              <Button href={LOGIN} className="px-5 text-[15px] max-[359px]:px-4">Start your journey</Button>
            </div>
          </div>
          <AnimatePresence initial={false}>
            {open && (
              <motion.nav
                id="menu"
                aria-label="Menu"
                className="min-[900px]:hidden"
                initial={{ height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0 }}
                transition={{ type: "spring", duration: 0.5, bounce: 0.12 }}
              >
                <ul className="px-5 pt-2 pb-5">
                  {NAV.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} onClick={() => setOpen(false)} className="block py-3 text-2xl font-medium tracking-tight">{l.label}</a>
                    </li>
                  ))}
                </ul>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </header>
    </>
  );
}
