"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { LOGIN, NAV, PITCH_DECK, X } from "@/lib/content";
import { Light } from "./light";
import { Button, Mark } from "./ui";

const COLUMNS = [
  { title: "Explore", links: NAV },
  {
    title: "Get started",
    links: [
      { label: "Start your journey", href: LOGIN },
      { label: "Request a campaign", href: LOGIN },
      { label: "Pitch deck", href: PITCH_DECK },
      { label: "Message us on X", href: X },
    ],
  },
];

const SOCIALS = [
  { label: "X", href: X },
  { label: "Instagram", href: "https://www.instagram.com/zerrapro" },
  { label: "TikTok", href: "https://www.tiktok.com/@zerrapro" },
];

const away = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {});

/** One piece of the big logo, rising from behind the line as the page ends. */
function Rise({ i, p, calm, children }: { i: number; p: MotionValue<number>; calm: boolean | null; children: React.ReactNode }) {
  const y = useTransform(p, [i * 0.09, 0.55 + i * 0.09], [calm ? "0%" : "75%", "0%"]);
  return <motion.span className="inline-block" style={{ y }}>{children}</motion.span>;
}

export function Footer() {
  const logo = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: logo, offset: ["start end", "end 0.94"] });

  return (
    <footer className="mt-8 p-2 min-[900px]:mt-12 min-[900px]:p-3">
      <div className="@container rounded-[32px] bg-[#070d1b] p-1.5 ring-1 ring-white/8 min-[900px]:rounded-[40px] min-[900px]:p-2">
        <section className="relative isolate grid min-h-[600px] overflow-hidden rounded-[26px] px-5 pt-20 pb-56 text-center min-[900px]:min-h-[min(72svh,640px)] min-[900px]:place-content-center min-[900px]:rounded-[32px] min-[900px]:py-24">
          <Light />
          <div className="relative">
            <h2 className="title mx-auto max-w-[14ch] min-[900px]:text-[4.25rem]">Ready to monetize your reach?</h2>
            <p className="lede mx-auto mt-5 max-w-[29rem] text-[#cddcf3]">Join 250+ creators already earning USDC on Zerra, or partner with us to launch your next managed campaign.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button href={LOGIN}>Start your journey</Button>
              <Button href="#business" look="quiet">I’m a business</Button>
            </div>
          </div>
        </section>

        <div className="px-5 min-[900px]:px-14">
          <div className="flex flex-col gap-12 pt-14 pb-16 min-[900px]:flex-row min-[900px]:justify-between min-[900px]:pt-20 min-[900px]:pb-24">
            <p className="lede max-w-[24rem] min-[900px]:self-end">The creator intelligence platform bridging social engagement and distribution with campaigns and brand payouts.</p>
            <nav aria-label="Footer" className="grid grid-cols-[auto_auto] justify-between gap-x-6 min-[900px]:gap-x-24">
              {COLUMNS.map((c) => (
                <div key={c.title}>
                  <p className="pb-2 text-[#8494b0]">{c.title}</p>
                  <ul>
                    {c.links.map((l) => (
                      <li key={l.label}>
                        <a href={l.href} {...away(l.href)} className="block py-2 text-[1.0625rem] transition-colors hover:text-sky max-[359px]:text-[15px]">{l.label}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <div ref={logo} aria-hidden className="flex h-[0.675em] justify-center gap-[0.13em] overflow-hidden text-[26.6cqw] leading-none font-semibold tracking-[-0.055em] whitespace-nowrap text-[#14244a] select-none">
            <Rise i={0} p={p} calm={calm}><Mark className="mt-[0.02em] h-[0.7em]" /></Rise>
            <span className="-mt-[0.125em]">
              {[..."Zerra"].map((c, i) => <Rise key={i} i={i + 1} p={p} calm={calm}>{c}</Rise>)}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-white/12 py-5 text-[15px] min-[900px]:grid min-[900px]:grid-cols-3">
            <ul className="flex gap-6">
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a href={s.href} {...away(s.href)} aria-label={`Zerra on ${s.label}`} className="inline-block py-3 font-medium transition-colors hover:text-sky">{s.label}</a>
                </li>
              ))}
            </ul>
            <p className="text-[#8494b0] max-[899px]:order-last min-[900px]:text-center">© 2026 Zerra Inc.</p>
            <a href="#top" className="py-3 text-mist transition-colors hover:text-white min-[900px]:justify-self-end">Back to top</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
