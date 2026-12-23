"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState, ViewTransition, type ReactNode } from "react";
import type { CaseStudy as CaseStudyData } from "@/lib/case-studies";
import { Reveal } from "./ui";

const TABS = ["The challenge", "Process", "The result", "Deliverables"] as const;
type Tab = (typeof TABS)[number];

function Plus({ className }: { className: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden className={`absolute text-white/45 ${className}`}>
      <path d="M6 0v12M0 6h12" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** A block of the info panel; every block after the first gets a divider with + marks. */
function Block({ children, first = false, className = "" }: { children: ReactNode; first?: boolean; className?: string }) {
  return (
    <div className={`relative px-5 py-6 md:px-7 ${first ? "" : "border-t border-[#2a2a2a]"} ${className}`}>
      {!first && (
        <>
          <Plus className="-top-1.5 -left-1.5" />
          <Plus className="-top-1.5 -right-1.5" />
        </>
      )}
      {children}
    </div>
  );
}

function TabBody({ tab, cs }: { tab: Tab; cs: CaseStudyData }) {
  if (tab === "The challenge" || tab === "The result") {
    const paras = tab === "The challenge" ? cs.challenge : cs.result;
    return (
      <div className="flex flex-col gap-4">
        {paras.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    );
  }
  if (tab === "Process") {
    return (
      <ol className="flex flex-col gap-3">
        {cs.process.map((s, i) => (
          <li key={s.title} className="flex gap-3">
            <span className="w-5 shrink-0 text-white/40 tabular-nums">0{i + 1}</span>
            <span>
              <span className="font-medium text-white">{s.title}</span> {s.text}
            </span>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
      {cs.deliverables.map((d) => (
        <li key={d} className="flex items-center gap-2">
          <span className="size-1 rounded-full bg-white/50" />
          {d}
        </li>
      ))}
    </ul>
  );
}

function InfoPanel({ cs }: { cs: CaseStudyData }) {
  const [tab, setTab] = useState<Tab>("The challenge");
  return (
    <div className="flex flex-col md:min-h-[720px]">
      <Block first className="flex flex-col justify-between gap-9 md:min-h-[230px]">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[34px] font-medium tracking-[-1.4px] md:text-[40px]">{cs.title}</h1>
          <p className="text-[15px] text-white/50">{cs.headline}</p>
        </div>
        <div className="flex justify-between text-[13px] font-medium">
          <span>{cs.discipline}</span>
          <span>{cs.year}</span>
        </div>
      </Block>

      <Block className="flex flex-col gap-5 md:min-h-[260px]">
        <div role="tablist" aria-label="Case study sections" className="no-scrollbar -mx-1 flex gap-5 overflow-x-auto px-1 md:justify-between md:gap-0">
          {TABS.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`relative shrink-0 pb-1.5 text-xs font-medium tracking-[0.2px] uppercase transition-colors ${tab === t ? "text-white" : "text-white/45 hover:text-white/75"}`}
            >
              {t}
              {tab === t && <motion.span layoutId="tab-line" className="absolute inset-x-0 bottom-0 h-[1.5px] bg-white" />}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            role="tabpanel"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="text-sm leading-[1.6] text-white/85"
          >
            <TabBody tab={tab} cs={cs} />
          </motion.div>
        </AnimatePresence>
      </Block>

      <Block className="flex items-center md:flex-1">
        <p className="text-xs font-medium tracking-[0.2px] uppercase">{cs.projectType}</p>
      </Block>

      <div className="relative grid grid-cols-2 border-t border-[#2a2a2a] text-xs font-medium tracking-[0.2px]">
        <Plus className="-top-1.5 -left-1.5" />
        <Plus className="-top-1.5 -right-1.5" />
        <Link href={cs.previous.href} aria-label={`Previous project: ${cs.previous.name}`} className="flex items-center justify-center gap-2 bg-raised py-3.5 transition-colors hover:bg-[#222]">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          PREVIOUS
        </Link>
        <Link href={cs.next.href} aria-label={`Next project: ${cs.next.name}`} className="flex items-center justify-center gap-2 border-l border-[#2a2a2a] bg-raised py-3.5 transition-colors hover:bg-[#222]">
          NEXT
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </Link>
      </div>
    </div>
  );
}

/**
 * Case study layout: a vertical gallery on the left and an info panel that stays
 * fixed on the right while the gallery scrolls. On phones the panel comes first,
 * then the gallery.
 */
export function CaseStudy({ cs }: { cs: CaseStudyData }) {
  return (
    <section className="mx-auto max-w-[1122px] px-0 pt-20 pb-16 md:px-0 md:pt-[120px] md:pb-[120px]">
      <div className="overflow-clip border-y border-[#2a2a2a] bg-surface md:flex md:items-start md:rounded-2xl md:border">
        <div className="border-b border-[#2a2a2a] md:sticky md:top-24 md:order-2 md:w-[480px] md:shrink-0 md:border-b-0 md:border-l">
          <InfoPanel cs={cs} />
        </div>
        <div className="flex flex-col gap-2 bg-ink md:order-1 md:w-[640px] md:shrink-0">
          {cs.gallery.map((g, i) => {
            const image = (
              <Image
                src={g.src}
                alt={g.alt}
                width={1600}
                height={1050}
                priority={i === 0}
                sizes="(min-width: 768px) 640px, 100vw"
                className="h-auto w-full"
              />
            );
            // the first board is what a clicked project cover morphs into
            return i === 0 ? (
              <ViewTransition key={g.src} name={`cover-${cs.slug}`} share="morph" default="none">
                {image}
              </ViewTransition>
            ) : (
              <Reveal key={g.src} y={30}>
                {image}
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
