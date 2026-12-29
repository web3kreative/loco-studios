"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type MouseEvent, type ReactNode } from "react";
import { LINKS, NAV } from "@/lib/content";
import { scrollToTop } from "./smooth-scroll";
import { Swap } from "./ui";

// The blur only works while no parent of a pill is faded or has a filter, so each
// piece fades itself in (nav-in) and carries its own shadow.
const pill = "nav-in rounded-full transition-[background-color,box-shadow] duration-300";
const atTop = "bg-raised/20 backdrop-blur-[7.5px]";
const overPage = "bg-raised/55 backdrop-blur-xl backdrop-saturate-150 shadow-[0_8px_24px_rgba(0,0,0,0.35)]";

/** Pages open without a reload; sections of the home page keep their plain links. */
function NavLink({ href, here, ...rest }: { href: string; here: boolean; className: string; onClick?: () => void; children: ReactNode }) {
  if (href.includes("#")) return <a href={href} {...rest} />;
  return <Link href={href} aria-current={here ? "page" : undefined} {...rest} />;
}

export function Nav({ base = "/" }: { base?: string }) {
  // sections belong to the home page being shown; the playground is a page of its own
  const links = NAV.map((l) => ({ ...l, href: l.href.replace(/^\/#/, `${base}#`) }));
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));
  const path = usePathname();
  // already on the home page: glide up to the hero (from a case study the link opens it as usual)
  const goHome = (e: MouseEvent) => {
    setOpen(false);
    if (path !== base || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (window.location.hash) window.history.replaceState(window.history.state, "", path);
    scrollToTop();
  };
  const look = scrolled ? overPage : atTop;

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 md:pt-8">
      {/* Desktop */}
      <nav className="hidden items-center gap-1 md:flex">
        <Link href={base} onClick={goHome} aria-label="akin, back to the top" className={`${pill} ${look} px-4 py-2.5 text-base font-semibold tracking-[-0.3px]`}>
          akin
        </Link>
        <div className={`${pill} ${look} flex items-center gap-5 py-1 pr-1 pl-5`}>
          {links.map((l) => (
            <NavLink key={l.href} href={l.href} here={l.href === path} className={`text-sm font-medium tracking-[-0.3px] ${l.href === path ? "text-white" : "text-white/70"}`}>
              <Swap>{l.label}</Swap>
            </NavLink>
          ))}
          <a href={LINKS.booking} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white px-3.5 py-[7px] text-sm font-medium tracking-[-0.3px] text-ink transition-transform hover:scale-[1.03]">
            <Swap>Book a call</Swap>
          </a>
        </div>
      </nav>

      {/* Mobile */}
      <nav className="flex w-full items-center justify-between md:hidden">
        <Link href={base} onClick={goHome} aria-label="akin, back to the top" className={`${pill} ${look} hairline px-4 py-2.5 text-base font-semibold`}>
          akin
        </Link>
        <div className="flex items-center gap-2">
          <a href={LINKS.booking} target="_blank" rel="noopener noreferrer" className="nav-in rounded-full bg-white px-3.5 py-2 text-sm font-medium text-ink">
            <Swap>Book a call</Swap>
          </a>
          <button
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className={`${pill} ${look} hairline grid size-10 place-items-center`}
          >
            <span className="relative block h-3 w-[18px]">
              <motion.span animate={open ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }} className="absolute top-0 left-0 h-0.5 w-full rounded bg-white" />
              <motion.span animate={open ? { rotate: -45, y: -5 } : { rotate: 0, y: 0 }} className="absolute bottom-0 left-0 h-0.5 w-full rounded bg-white" />
            </span>
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="hairline absolute inset-x-4 top-[72px] rounded-2xl bg-surface/95 p-2 backdrop-blur-md md:hidden"
          >
            {links.map((l, i) => (
              <motion.div key={l.href} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
                <NavLink href={l.href} here={l.href === path} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 text-2xl font-medium tracking-[-0.8px] active:bg-white/5">
                  {l.label}
                </NavLink>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
