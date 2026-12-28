"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useState } from "react";
import { FEATURES, type Audience } from "@/lib/content";
import { FeatureArt } from "./feature-art";

const TABS = Object.keys(FEATURES) as Audience[];

export function Features() {
  const [tab, setTab] = useState<Audience>("Creators");
  return (
    <section id="features" className="relative py-20 min-[900px]:py-24">
      <div className="shell">
        <div className="flex flex-col items-center text-center">
          <h2 className="title max-w-[14ch]">Powerful features on both sides</h2>
          <p className="lede mt-5 max-w-[34rem]">Creators find campaigns and get paid in USDC. Businesses get campaigns run for them, with analytics they can check.</p>
          <div role="tablist" aria-label="Who the features are for" className="mt-9 flex rounded-full bg-white/7 p-1">
            {TABS.map((t, i) => (
              <button
                key={t}
                id={`tab-${t}`}
                role="tab"
                type="button"
                aria-selected={tab === t}
                aria-controls="feature-cards"
                tabIndex={tab === t ? 0 : -1}
                onClick={() => setTab(t)}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                  const next = TABS[(i + 1) % TABS.length];
                  setTab(next);
                  document.getElementById(`tab-${next}`)?.focus();
                }}
                className={`relative h-11 rounded-full px-6 font-medium transition-colors duration-300 ${tab === t ? "text-ink" : "text-mist hover:text-white"}`}
              >
                {tab === t && <motion.span layoutId="tab" className="absolute inset-0 rounded-full bg-white" transition={{ type: "spring", duration: 0.5, bounce: 0.18 }} />}
                <span className="relative">{t}</span>
              </button>
            ))}
          </div>
        </div>
        <MotionConfig reducedMotion="user">
          <div id="feature-cards" role="tabpanel" aria-labelledby={`tab-${tab}`} className="relative mt-12">
            <div aria-hidden className="absolute inset-x-[4%] top-1/4 -bottom-8 bg-[radial-gradient(closest-side,rgb(73_143_232/0.5),transparent)]" />
            <ul className="relative grid gap-4 min-[900px]:grid-cols-3 min-[900px]:gap-5">
              {FEATURES[tab].map((f, i) => (
                <li key={i} className="glass flex flex-col overflow-hidden rounded-[28px] p-2.5">
                  <div className="px-4 pt-5 pb-7 min-[900px]:min-h-[172px]">
                    <h3 className="text-2xl leading-tight font-medium tracking-[-0.025em] text-balance">{f.title}</h3>
                    <p className="mt-2.5 leading-normal text-pretty text-mist">{f.body}</p>
                  </div>
                  <div aria-hidden className="relative mt-auto h-[230px] overflow-hidden rounded-[20px] bg-[linear-gradient(#02050c_25%,#123a78_78%,#5ba2f5)]">
                    <AnimatePresence initial={false}>
                      <motion.div
                        key={f.art}
                        className="absolute inset-0"
                        initial={{ y: "70%", opacity: 0 }}
                        animate={{ y: "0%", opacity: 1 }}
                        exit={{ y: "-70%", opacity: 0 }}
                        transition={{ type: "spring", duration: 0.75, bounce: 0.15, delay: i * 0.06 }}
                      >
                        <FeatureArt art={f.art} />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </MotionConfig>
      </div>
    </section>
  );
}
