"use client";

import Image from "next/image";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import type { Piece } from "@/lib/playground";
import type { Pose } from "./layout";
import { film, Lights, src } from "./piece";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const fit = (w: number, h: number, maxW: number, maxH: number) => {
  const s = Math.min(maxW / w, maxH / h);
  return { w: Math.round(w * s), h: Math.round(h * s) };
};

/** The size of the opened piece on this screen. */
function sizeOf(p: Piece, W: number, H: number) {
  const phone = W < 768;
  const maxW = Math.min(960, W - (phone ? 32 : 160));
  const maxH = Math.max(220, Math.min(680, H - (phone ? 250 : 220)));
  const bar = phone ? 32 : 40;
  if (p.group === "site") {
    if (p.video) {
      const f = fit(p.size[0], p.size[1], maxW, maxH - bar);
      return { w: f.w, h: f.h + bar, bar, maxW, maxH };
    }
    return { w: maxW, h: maxH, bar, maxW, maxH };
  }
  const f = p.group === "post" ? fit(p.w, p.h, maxW, maxH) : fit(p.w, p.h, maxW * 0.8, maxH * 0.86);
  return { ...f, bar, maxW, maxH };
}

function RoundButton({ label, d, onClick, className = "" }: { label: string; d: string; onClick: () => void; className?: string }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={`grid size-12 place-items-center rounded-full bg-[#1f1f1f] text-white transition-colors hover:bg-[#333] ${className}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={d} />
      </svg>
    </button>
  );
}

function Movie({ piece: p }: { piece: Piece }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) ref.current!.play().catch(() => {});
  }, []);
  return (
    <>
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="auto"
        poster={src(p.id)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        aria-label={`${p.name}, a recording of the site`}
        className="block size-full object-cover"
      >
        <source src={film(p.id)} type="video/mp4" media="(min-width: 768px)" />
        <source src={film(`${p.id}-small`)} type="video/mp4" />
      </video>
      <button
        type="button"
        aria-label={playing ? "Pause the video" : "Play the video"}
        onClick={() => (ref.current!.paused ? ref.current!.play().catch(() => {}) : ref.current!.pause())}
        className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/80"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d={playing ? "M6 4h4.500v16H6zM13.500 4H18v16h-4.500z" : "M7 4l13 8-13 8z"} />
        </svg>
      </button>
    </>
  );
}

type Props = {
  piece: Piece;
  /** The pieces that the next and previous buttons go through. */
  among: Piece[];
  onGo: (p: Piece) => void;
  onClosed: () => void;
  /** Where that piece lies on the screen right now. */
  poseOf: (id: string) => Pose;
};

/** One piece, lifted out of the pile and opened. */
export function Closer({ piece: p, among, onGo, onClosed, poseOf }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const turn = useRef(0); // -1 or 1 when it was reached with the arrows, 0 when it was picked from the pile
  const closing = useRef(false);
  const [view, setView] = useState(() => ({ W: window.innerWidth, H: window.innerHeight }));
  const { w, h, bar, maxW, maxH } = sizeOf(p, view.W, view.H);
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** The transform that puts the opened piece exactly over the one in the pile. */
  const overPiece = () => {
    const at = poseOf(p.id);
    const el = media.current!;
    const box = el.parentElement!.getBoundingClientRect();
    return `translate(${at.x - (box.left + box.width / 2)}px, ${at.y - (box.top + box.height / 2)}px) rotate(${at.a}rad) scale(${(p.w * at.s) / el.offsetWidth})`;
  };

  useEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
    const onResize = () => setView({ W: window.innerWidth, H: window.innerHeight });
    // the page behind must not scroll along; the open website still does
    const hold = (e: Event) => {
      const s = scroller.current;
      if (!s || !s.contains(e.target as Node) || s.scrollHeight <= s.clientHeight) e.preventDefault();
    };
    window.addEventListener("resize", onResize);
    d.addEventListener("wheel", hold, { passive: false });
    d.addEventListener("touchmove", hold, { passive: false });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shade.current!.animate({ opacity: [0, 1] }, { duration: 350, easing: "ease-out" });
      words.current!.animate({ opacity: [0, 1] }, { duration: 350, delay: 150, fill: "backwards" });
    }
    return () => {
      window.removeEventListener("resize", onResize);
      d.removeEventListener("wheel", hold);
      d.removeEventListener("touchmove", hold);
    };
  }, []);

  const enter = useEffectEvent(() => {
    if (scroller.current) scroller.current.scrollTop = 0;
    if (calm()) return;
    const dir = turn.current;
    if (dir) media.current!.animate({ opacity: [0, 1], transform: [`translateX(${dir * 60}px)`, "none"] }, { duration: 380, easing: EASE });
    else if (dialog.current!.open) media.current!.animate({ transform: [overPiece(), "none"] }, { duration: 560, easing: EASE });
  });
  // after the effect above, which opens the dialog, so that sizes can be measured
  useEffect(() => enter(), [p.id]);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const done = () => {
      dialog.current?.close();
      onClosed();
    };
    if (calm()) return done();
    const o = { duration: 420, easing: "cubic-bezier(0.5, 0, 0.1, 1)", fill: "forwards" } as const;
    shade.current!.animate({ opacity: [1, 0] }, o);
    words.current!.animate({ opacity: [1, 0] }, { ...o, duration: 180 });
    media.current!.animate({ transform: ["none", overPiece()] }, o).finished.then(done, done);
  };

  const go = (dir: 1 | -1) => {
    if (closing.current) return;
    turn.current = dir;
    onGo(among[(among.indexOf(p) + dir + among.length) % among.length]);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  };
  const onEmpty = (e: MouseEvent) => {
    if ((e.target as HTMLElement).dataset.empty !== undefined) close();
  };

  useLayoutEffect(() => {
    turn.current = 0;
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={`${p.name}, ${p.kind}`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={() => closing.current || onClosed()} // some browsers may close it without asking first
      onKeyDown={onKey}
      onClick={onEmpty}
      data-lenis-prevent
      className="play-closer fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent text-white backdrop:bg-transparent"
    >
      <div ref={shade} data-empty className="absolute inset-0 bg-black/70 backdrop-blur-[14px]" />
      <div data-empty className="relative flex size-full flex-col items-center justify-center max-md:pt-14">
        <div data-empty className="relative grid place-items-center" style={{ width: maxW, height: maxH }}>
          <div key={p.id} className="absolute grid place-items-center" style={{ width: w, height: h }}>
            <div ref={media} className="relative size-full">
              {p.group === "site" ? (
                <div className="play-window size-full overflow-hidden rounded-[14px] md:rounded-2xl">
                  <div className="flex items-center pl-3 md:pl-4" style={{ height: bar }}>
                    <Lights size={view.W < 768 ? 10 : 12} gap={view.W < 768 ? 6 : 8} />
                  </div>
                  {p.video ? (
                    <div className="relative" style={{ height: h - bar }}>
                      <Movie piece={p} />
                    </div>
                  ) : (
                    <div ref={scroller} tabIndex={0} role="region" aria-label={`${p.name}, the whole page`} className="relative overflow-y-auto overscroll-contain outline-none" style={{ height: h - bar }}>
                      {p.top && <Image src={src(p.id)} alt="" width={p.size[0]} height={p.size[1]} sizes="(min-width: 768px) 440px, 46vw" className="absolute inset-x-0 top-0 w-full" />}
                      <Image src={src(`${p.id}-page`)} alt={`The ${p.name} landing page`} width={p.page![0]} height={p.page![1]} sizes="(min-width: 768px) 960px, 100vw" loading="eager" className="relative block h-auto w-full" />
                    </div>
                  )}
                </div>
              ) : (
                <div className={`size-full ${p.group === "post" ? "play-print rounded p-2.5 md:p-4" : ""}`}>
                  <div className="relative size-full overflow-hidden">
                    <Image src={src(p.id)} alt={`${p.name}, ${p.kind}`} fill sizes="(min-width: 768px) 960px, 100vw" loading="eager" className="object-cover" />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <div ref={words} data-empty className="mt-5 flex items-start justify-between gap-4" style={{ width: maxW }}>
          <div aria-live="polite">
            <p className="text-[28px] leading-[1.2] font-medium tracking-[-0.035em] md:text-[32px]">{p.name}</p>
            <p className="mt-1 text-[15px] tracking-[-0.2px] text-white/70 md:text-base">
              {p.kind}
              {p.page && <span className="max-md:hidden">. Scroll to see the rest of it.</span>}
            </p>
          </div>
          <div className="flex gap-2">
            <RoundButton label="Previous piece" d="M15 5l-7 7 7 7" onClick={() => go(-1)} />
            <RoundButton label="Next piece" d="M9 5l7 7-7 7" onClick={() => go(1)} />
          </div>
        </div>
      </div>
      <RoundButton label="Close" d="M6 6l12 12M18 6L6 18" onClick={close} className="absolute top-5 right-4 md:right-8 md:top-8" />
    </dialog>
  );
}
