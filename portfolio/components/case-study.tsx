"use client";

import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, ViewTransition, type ReactNode } from "react";
import { getNeighbours, type CaseStudy as CaseStudyData } from "@/lib/case-studies";
import { Film } from "./film";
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
    <div className={`relative px-[18px] md:px-7 ${first ? "" : "border-t border-[#2a2a2a]"} ${className}`}>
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
  if (tab !== "Deliverables") {
    const paras = tab === "The challenge" ? cs.challenge : tab === "Process" ? cs.process : cs.result;
    return (
      <div className="flex flex-col gap-4">
        {paras.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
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
  const panel = useRef<HTMLDivElement>(null);

  // Desktop: the tabs follow the gallery, each one owning an equal part of it. A clicked tab
  // stays until the scroll moves into the next part. Phones have a swipe gallery, so tabs are tapped.
  useEffect(() => {
    const sticky = panel.current!.parentElement!;
    const card = sticky.parentElement!;
    let part = -1;
    let frame = 0;
    const follow = () => {
      if (!card.offsetHeight || getComputedStyle(sticky).position !== "sticky") return;
      const travel = card.offsetHeight - sticky.offsetHeight; // how far the gallery moves past the panel
      const gone = parseFloat(getComputedStyle(sticky).top) - card.getBoundingClientRect().top;
      const now = travel > 0 ? Math.min(TABS.length - 1, Math.max(0, Math.floor((gone / travel) * TABS.length))) : 0;
      if (now === part) return;
      part = now;
      setTab(TABS[now]);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(follow);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const { previous, next } = getNeighbours(cs.slug);
  return (
    <div ref={panel} className="flex flex-col md:min-h-[720px]">
      <Block first className="flex flex-col justify-between gap-9 pt-6 pb-[22px] md:min-h-[230px] md:pb-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[34px] leading-[1.15] font-medium tracking-[-1.4px] lg:text-[40px] lg:leading-[inherit]">{cs.title}</h1>
          <p className="text-[15px] text-white/50">{cs.headline}</p>
        </div>
        <div className="flex justify-between text-[13px] font-medium">
          <span>{cs.discipline}</span>
          <span>{cs.year}</span>
        </div>
      </Block>

      <Block className="flex flex-col gap-5 py-5 md:min-h-[260px] md:py-6">
        <div role="tablist" aria-label="Case study sections" className="no-scrollbar -mx-[18px] flex gap-[22px] overflow-x-auto px-[18px] md:mx-0 md:flex-wrap md:justify-between md:gap-x-4 md:gap-y-2 md:px-0">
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

      <Block className="flex items-center py-5 md:flex-1 md:py-6">
        {cs.live ? (
          <a href={cs.live} target="_blank" rel="noopener" className="group -my-3 inline-flex items-center gap-1.5 py-3 text-xs font-medium tracking-[0.2px]">
            VIEW LIVE SITE
            <span className="sr-only"> (opens in a new tab)</span>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"><path d="M6 18L18 6M8 6h10v10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        ) : (
          <p className="text-xs font-medium tracking-[0.2px] uppercase">{cs.projectType}</p>
        )}
      </Block>

      <div className="relative grid grid-cols-2 border-t border-[#2a2a2a] text-xs font-medium tracking-[0.2px]">
        <Plus className="-top-1.5 -left-1.5" />
        <Plus className="-top-1.5 -right-1.5" />
        <Link href={`/work/${previous.slug}`} aria-label={`Previous project: ${previous.title}`} className="flex items-center justify-center gap-2 bg-raised py-3.5 transition-colors hover:bg-[#222]">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          PREVIOUS
        </Link>
        <Link href={`/work/${next.slug}`} aria-label={`Next project: ${next.title}`} className="flex items-center justify-center gap-2 border-l border-[#2a2a2a] bg-raised py-3.5 transition-colors hover:bg-[#222]">
          NEXT
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </Link>
      </div>
    </div>
  );
}

/** The opening board: the wide version on desktop, the phone slide on phones. A clicked project cover morphs into it. */
function FirstBoard({ cs }: { cs: CaseStudyData }) {
  const [file, alt, w, h] = cs.rows[0][0];
  const [slide, slideAlt] = cs.slides[0];
  const dir = `/images/work/${cs.slug}`;
  if (cs.film) {
    return (
      <ViewTransition name={`cover-${cs.slug}`} share="morph" default="none">
        <div className="w-full shrink-0 snap-center md:shrink">
          <Film src={`${dir}/video.mp4`} small={`${dir}/m/video.mp4`} poster={`${dir}/${file}.webp`} alt={alt} width={w} height={h} />
        </div>
      </ViewTransition>
    );
  }
  const { props: wide } = getImageProps({ src: `${dir}/${file}.webp`, alt, width: w, height: h, sizes: "640px" });
  const { props: tall } = getImageProps({ src: `${dir}/m/${slide}.webp`, alt: slideAlt, width: 1080, height: cs.slideHeight ?? 1350, sizes: "100vw", loading: "eager", fetchPriority: "high" });
  return (
    <ViewTransition name={`cover-${cs.slug}`} share="morph" default="none">
      <picture className="block w-full shrink-0 snap-center md:shrink">
        <source media="(min-width: 768px)" srcSet={wide.srcSet} sizes={wide.sizes} width={w} height={h} />
        <img {...tall} alt={slideAlt} className="block h-auto w-full" />
      </picture>
    </ViewTransition>
  );
}

/** Desktop: boards stacked with thin white gaps, as in Figma. Phones: a swipe gallery with a counter and dots. */
function Gallery({ cs }: { cs: CaseStudyData }) {
  const [active, setActive] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  // pages already seen are kept in memory with their last slide; always start from the first
  useLayoutEffect(() => {
    strip.current!.scrollLeft = 0;
  }, []);
  const dir = `/images/work/${cs.slug}`;
  const total = cs.slides.length;
  return (
    <div className={`relative bg-black ${cs.gaps === "dark" ? "md:bg-surface" : "md:bg-white"}`}>
      <div
        ref={strip}
        role="region"
        aria-label={`${cs.title} gallery`}
        tabIndex={0}
        onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain md:snap-none md:flex-col md:gap-[6.67px] md:overflow-visible"
      >
        <FirstBoard cs={cs} />
        {cs.slides.slice(1).map(([file, alt], i) => (
          <Image
            key={file}
            src={`${dir}/m/${file}.webp`}
            alt={alt}
            width={1080}
            height={cs.slideHeight ?? 1350}
            sizes="100vw"
            // fetch the next two slides ahead of the swipe
            loading={active > 0 && i + 1 <= active + 2 ? "eager" : "lazy"}
            className="h-auto w-full shrink-0 snap-center md:hidden"
          />
        ))}
        {cs.rows.slice(1).map((row) => (
          // dark behind each row, so boards fade in from dark and only the gaps are white
          <div key={row[0][0]} className="hidden overflow-clip bg-ink md:block">
            <Reveal y={30} className={`grid gap-[6.67px] ${cs.gaps === "dark" ? "bg-surface" : "bg-white"}`} style={{ gridTemplateColumns: row.map(([, , w]) => `${w}fr`).join(" ") }}>
              {row.map(([file, alt, w, h]) => (
                <Image key={file} src={`${dir}/${file}.webp`} alt={alt} width={w} height={h} sizes={row.length > 1 ? "400px" : "640px"} className="h-auto w-full" />
              ))}
            </Reveal>
          </div>
        ))}
      </div>
      <span className="pointer-events-none absolute top-3.5 right-[18px] rounded-full bg-black/60 px-2.5 py-1 text-xs leading-[1.45] font-medium tracking-[-0.2px] tabular-nums md:hidden">
        {active + 1}/{total}
      </span>
      <div aria-hidden className="pointer-events-none absolute bottom-2.5 left-1/2 flex -translate-x-1/2 gap-[5px] rounded-full bg-black/45 px-2 py-[5px] md:hidden">
        {cs.slides.map(([file], i) => (
          <span key={file} className={`size-1.5 rounded-full bg-white transition-opacity ${i === active ? "" : "opacity-40"}`} />
        ))}
      </div>
    </div>
  );
}

/**
 * Case study layout. Desktop: a vertical gallery on the left (640px of 1120, narrower on tablets) and an info panel that stays
 * fixed on the right while the gallery scrolls. Phones: a swipe gallery first, then the panel.
 */
export function CaseStudy({ cs }: { cs: CaseStudyData }) {
  return (
    <section className="mx-auto max-w-[1122px] pt-20 pb-16 md:w-[calc(100%-48px)] md:pt-[120px] md:pb-[120px]">
      <div className="overflow-clip border-b border-[#2a2a2a] md:flex md:items-start md:rounded-2xl md:border md:bg-surface">
        <div className="md:w-[calc(100%*4/7)] md:shrink-0">
          <Gallery cs={cs} />
        </div>
        <div className="border-[#2a2a2a] md:sticky md:top-24 md:min-w-0 md:flex-1 md:border-l">
          <InfoPanel cs={cs} />
        </div>
      </div>
    </section>
  );
}
