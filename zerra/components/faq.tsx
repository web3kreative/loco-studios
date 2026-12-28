"use client";

import { useState } from "react";
import { FAQS, X } from "@/lib/content";
import { Button } from "./ui";

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faqs" className="py-20 min-[900px]:py-28">
      <div className="shell grid gap-12 min-[900px]:grid-cols-[1fr_1.15fr] min-[900px]:gap-20">
        <div className="min-[900px]:sticky min-[900px]:top-[22svh] min-[900px]:self-start">
          <h2 className="title max-w-[17ch]">Frequently asked questions</h2>
          <p className="lede mt-5 max-w-[26rem]">Can’t find your answer here? Ask the team.</p>
          <Button href={X} look="quiet" className="mt-8">Message us on X</Button>
        </div>
        <ul>
          {FAQS.map(([q, a], i) => (
            <li key={q} className="glass mb-3 rounded-[26px]">
              <h3>
                <button
                  type="button"
                  id={`q${i}`}
                  aria-expanded={open === i}
                  aria-controls={`a${i}`}
                  onClick={() => setOpen(open === i ? null : i)}
                  className="flex min-h-[64px] w-full items-center justify-between gap-6 rounded-[26px] px-6 py-4 text-left text-lg leading-snug font-medium tracking-[-0.015em]"
                >
                  {q}
                  <svg viewBox="0 0 20 20" aria-hidden className={`size-5 shrink-0 text-sky transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${open === i ? "rotate-45" : ""}`} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M10 3v14M3 10h14" /></svg>
                </button>
              </h3>
              <div id={`a${i}`} role="region" aria-labelledby={`q${i}`} className="answer" data-open={open === i}>
                <div className="overflow-hidden">
                  <p className="lede px-6 pr-14 pb-6">{a}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
