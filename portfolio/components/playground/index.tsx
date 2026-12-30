"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { PIECES, THINGS, WALL, type Piece } from "@/lib/playground";
import { jump } from "../smooth-scroll";
import { Closer } from "./closer";
import type { Hall } from "./hall";
import { tidy, type Pose, type Tidy } from "./layout";
import { PieceArt } from "./piece";

const byId = Object.fromEntries(PIECES.map((p) => [p.id, p]));
const EASE = "cubic-bezier(0.3, 1, 0.3, 1)";
const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const css = (p: Piece, { x, y, a, s }: Pose) => `translate(${(x - p.w / 2).toFixed(2)}px, ${(y - p.h / 2).toFixed(2)}px) rotate(${a.toFixed(4)}rad) scale(${s.toFixed(4)})`;

const button = "rounded-full px-5 py-3 text-[15px] leading-[1.3] font-medium tracking-[-0.2px] transition-[background-color,transform] active:scale-[0.97]";
const light = `${button} bg-white text-ink hover:bg-white/85`;
const dark = `${button} bg-[#1f1f1f] text-white hover:bg-[#333]`;

function Arrow({ label, d, onClick }: { label: string; d: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="grid size-[45px] place-items-center rounded-full bg-[#1f1f1f] text-white transition-[background-color,transform] hover:bg-[#333] active:scale-[0.94]">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={d} />
      </svg>
    </button>
  );
}

export function Playground() {
  const stage = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const els = useRef<Record<string, HTMLButtonElement | null>>({});
  const hall = useRef<Hall | null>(null);
  const flight = useRef<Animation[]>([]);
  const was = useRef<Record<string, Pose | null>>({}); // where the pieces were before the list
  const press = useRef<{ x: number; y: number; lastX: number; lastY: number; moved: boolean } | null>(null);
  const mouse = useRef<{ x: number; y: number } | null>(null);
  const wheel = useRef({ at: 0, coasting: false });
  const look = useRef(0);
  const back = useRef<string | null>(null);

  const [ready, setReady] = useState(false);
  const [flat, setFlat] = useState(false); // this browser cannot draw the hall
  const [grid, setGrid] = useState<Tidy | null>(null); // set while the list is shown
  const [moved, setMoved] = useState(false);
  const [passing, setPassing] = useState<Piece>(WALL[0]);
  const [step, setStep] = useState<Piece | null>(null);
  const [open, setOpen] = useState<Piece | null>(null);
  const [tag, setTag] = useState("");
  const walking = !grid;

  /* ---------- the hall ---------- */

  const layOut = () => {
    const W = stage.current!.clientWidth;
    const text = intro.current!;
    return tidy(W, text.offsetTop + text.offsetHeight + (W < 768 ? 44 : 72));
  };

  const begin = useEffectEvent(async (gone: () => boolean) => {
    // the page is kept when you leave it, and starts over when you come back
    setReady(false);
    setMoved(false);
    setStep(null);
    setOpen(null);
    setGrid(null);
    setTag("");
    try {
      const { Hall } = await import("./hall");
      if (gone()) return;
      hall.current = new Hall(canvas.current!, isCalm(), {
        onReady: () => setReady(true),
        onPass: setPassing,
        onStep: (p) => {
          setStep(p);
          if (p) setMoved(true);
        },
      });
    } catch {
      if (gone()) return;
      setFlat(true);
      setReady(true);
      setGrid(layOut());
    }
  });
  const resized = useEffectEvent(() => {
    hall.current?.size();
    if (grid) setGrid(layOut());
  });

  const pointAt = (x: number, y: number) => {
    const hit = !open && !grid && hall.current?.at(x, y);
    setTag(hit ? (hit.focused ? "Open" : hit.piece.name) : "");
    const flip = x > window.innerWidth - 190;
    label.current!.style.transform = `translate(${x + (flip ? -10 : 22)}px, ${y + 24}px) translateX(${flip ? "-100%" : "0"})`;
  };

  const pick = (p: Piece) => {
    setTag("");
    if (!grid) hall.current?.lift(p.id);
    setOpen(p);
  };

  const onWheel = useEffectEvent((e: WheelEvent) => {
    if (grid || open || e.ctrlKey || !hall.current) return;
    e.preventDefault();
    const w = wheel.current;
    const still = e.timeStamp - w.at > 180;
    w.at = e.timeStamp;
    if (still) w.coasting = false;
    if (w.coasting) return; // a trackpad keeps rolling for a moment after you clicked
    const d = (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode === 1 ? 33 : 1);
    setTag("");
    if (hall.current.focused) {
      if (Math.abs(d) < 4) return;
      w.coasting = true;
      return hall.current.stepBack();
    }
    setMoved(true);
    hall.current.walk(d * 0.017);
  });

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    const h = hall.current;
    if (grid || open || !h || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape" && h.focused) return h.stepBack();
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key] as 1 | -1 | undefined;
    if (dir) {
      e.preventDefault();
      setMoved(true);
      h.next(dir);
    }
    if (e.key === "Enter" && h.focused && e.target === document.body) pick(h.focused);
  });

  useEffect(() => {
    let off = false;
    let wait = 0;
    const start = requestAnimationFrame(() => void begin(() => off));
    const roll = (e: WheelEvent) => onWheel(e);
    const type = (e: KeyboardEvent) => onKey(e);
    const onResize = () => {
      clearTimeout(wait);
      wait = window.setTimeout(() => resized(), 60);
    };
    window.addEventListener("wheel", roll, { passive: false });
    window.addEventListener("keydown", type);
    window.addEventListener("resize", onResize);
    return () => {
      off = true;
      cancelAnimationFrame(start);
      clearTimeout(wait);
      window.removeEventListener("wheel", roll);
      window.removeEventListener("keydown", type);
      window.removeEventListener("resize", onResize);
      hall.current?.dispose();
      hall.current = null;
    };
  }, []);

  const lookAgain = useEffectEvent(() => pointAt(mouse.current!.x, mouse.current!.y));
  // once you have stepped up to a piece it lies under the mouse, which did not move
  useEffect(() => {
    const id = window.setTimeout(() => mouse.current && lookAgain(), 1150);
    return () => clearTimeout(id);
  }, [step]);

  /* ---------- hands ---------- */

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0 || !ready) return;
    press.current = { x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, moved: false };
    canvas.current!.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    const { clientX: x, clientY: y } = e;
    const p = press.current;
    if (e.pointerType === "mouse") mouse.current = { x, y };
    if (!p) {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(look.current);
      look.current = requestAnimationFrame(() => pointAt(x, y));
      return;
    }
    if (!p.moved && Math.hypot(x - p.x, y - p.y) < 7) return;
    if (!p.moved) setTag("");
    p.moved = true;
    const h = hall.current;
    if (h && !h.focused) {
      const [dx, dy] = [x - p.lastX, y - p.lastY];
      setMoved(true);
      h.walk(-(Math.abs(x - p.x) > Math.abs(y - p.y) ? dx : dy) * (e.pointerType === "mouse" ? 0.026 : 0.036));
    }
    p.lastX = x;
    p.lastY = y;
  };
  const onUp = (e: PointerEvent) => {
    const p = press.current;
    const h = hall.current;
    press.current = null;
    if (!p || !h) return;
    if (p.moved) {
      // in front of a piece, a swipe goes to the one beside it and any other pull steps back
      const [dx, dy] = [p.lastX - p.x, p.lastY - p.y];
      if (!h.focused || Math.hypot(dx, dy) < 30) return;
      if (Math.abs(dx) > Math.abs(dy)) h.next(dx < 0 ? 1 : -1);
      else h.stepBack();
      return;
    }
    cancelAnimationFrame(look.current);
    setTag("");
    wheel.current.coasting = true;
    const found = h.click(e.clientX, e.clientY);
    if (found) pick(found);
  };
  const onCancel = () => (press.current = null);

  /* ---------- opening a piece ---------- */

  const onGo = (p: Piece) => {
    if (!grid) {
      hall.current?.stepTo(p.id, undefined, true);
      hall.current?.lift(p.id);
    }
    setOpen(p);
  };
  const onClosed = () => {
    back.current = open?.id ?? null;
    hall.current?.lift("");
    setOpen(null);
  };
  // in the list the piece is hidden while it is open, so it can only take the focus back once it shows again
  useEffect(() => {
    if (open || !back.current) return;
    if (grid) els.current[back.current]?.focus({ preventScroll: true });
    back.current = null;
  }, [open, grid]);
  const poseOf = (id: string): Pose => {
    const p = byId[id];
    if (grid) {
      const at = grid.poses[id];
      return { ...at, y: at.y - window.scrollY };
    }
    return hall.current?.pose(p) ?? { x: window.innerWidth / 2, y: window.innerHeight / 2, a: 0, s: 0.2 };
  };

  /* ---------- the list ---------- */

  const seeAll = () => {
    was.current = isCalm() ? {} : Object.fromEntries(PIECES.map((p) => [p.id, hall.current!.pose(p)]));
    setTag("");
    setGrid(layOut());
  };
  const listed = !!grid;
  /** The pieces you could see fly from the wall to their place; the rest rise into view. */
  const unpack = useEffectEvent(() => {
    hall.current?.sleep(true);
    if (isCalm()) return;
    flight.current.forEach((a) => a.cancel());
    let late = 0;
    flight.current = PIECES.flatMap((p) => {
      const place = grid?.poses[p.id];
      const el = els.current[p.id];
      if (!place || !el || place.y - p.h > window.innerHeight * 1.2) return [];
      const from = was.current[p.id];
      const to = css(p, place);
      if (from) return [el.animate({ transform: [css(p, from), to] }, { duration: 900, easing: EASE })];
      return [el.animate({ transform: [css(p, { ...place, y: place.y + 60 }), to], opacity: [0, 1] }, { duration: 700, delay: 120 + 40 * late++, easing: EASE, fill: "backwards" })];
    });
  });
  useLayoutEffect(() => {
    if (listed) unpack();
  }, [listed]);

  const walkAgain = () => {
    const down = window.scrollY;
    const h = hall.current!;
    const calm = isCalm();
    flight.current.forEach((a) => a.cancel());
    flight.current = calm
      ? []
      : PIECES.flatMap((p) => {
          const place = grid!.poses[p.id];
          const el = els.current[p.id];
          if (!place || !el || Math.abs(place.y - down - window.innerHeight / 2) > window.innerHeight) return [];
          const at = { ...place, y: place.y - down };
          const to = h.pose(p);
          return [el.animate({ transform: [css(p, at), css(p, to ?? { ...at, y: at.y + 50 })], opacity: to ? [1, 1, 0] : [1, 0], visibility: ["visible", "visible"] }, { duration: to ? 700 : 300, easing: EASE })];
        });
    jump(0);
    setGrid(null);
    h.sleep(false);
    h.size();
  };

  const named = step ?? passing;
  const title = moved ? named.name : "Playground";

  return (
    <section
      ref={stage}
      aria-label="Playground"
      data-lenis-prevent={walking || undefined}
      className="relative isolate min-h-svh overflow-hidden bg-black"
      style={{ height: grid ? grid.height + 60 : "100svh" }}
    >
      <canvas
        ref={canvas}
        aria-hidden
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
        onPointerLeave={() => setTag("")}
        className={`absolute inset-x-0 top-0 h-svh w-full touch-none transition-opacity duration-700 select-none ${ready && walking ? "" : "pointer-events-none opacity-0"}`}
      />
      <noscript>
        <p className="play-pad absolute inset-x-0 top-1/3 text-lg text-white/70">Turn on JavaScript to walk around the playground.</p>
      </noscript>

      {/* Walking */}
      <div className={`play-pad pointer-events-none absolute inset-x-0 top-0 z-10 flex h-svh flex-col justify-end pb-5 transition-opacity duration-300 md:pb-9 ${walking ? "" : "invisible opacity-0"}`}>
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[46%] bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
        <div aria-hidden className={`absolute inset-x-0 bottom-0 -z-10 h-[34%] bg-gradient-to-t from-black from-55% to-transparent transition-opacity duration-700 ${step ? "" : "opacity-0"}`} />
        <h1 className="sr-only">Playground</h1>
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10">
          <div aria-live={step ? "polite" : "off"} className="min-w-0">
            <p key={title} className={`overflow-hidden pb-[0.12em] text-[44px] leading-[1] font-medium tracking-[-0.055em] text-balance md:max-w-[820px] ${title.length > 14 ? "md:text-[clamp(38px,5vw,76px)]" : "md:text-[clamp(64px,7.4vw,112px)]"} [@media(max-height:560px)]:text-[36px]`}>
              <span className="play-name block">{title}</span>
            </p>
            {moved ? (
              <p className="mt-1 text-[15px] leading-[1.45] tracking-[-0.2px] text-white/70 md:mt-2 md:text-[17px]">{named.kind}</p>
            ) : (
              <p className="mt-2 max-w-[340px] text-pretty text-[15px] leading-[1.45] tracking-[-0.015em] text-white/70 md:mt-3 md:max-w-[460px] md:text-[17px] md:leading-[1.5]">
                Websites, posts and small things that never got a case study.{" "}
                <span className="pointer-coarse:hidden">Scroll to walk past them, and click one to step closer.</span>
                <span className="hidden pointer-coarse:inline">Swipe to walk past them, and tap one to step closer.</span>
              </p>
            )}
          </div>
          <div className="pointer-events-auto flex shrink-0 items-center gap-2 md:pb-2">
            {step ? (
              <>
                <button type="button" onClick={() => pick(step)} className={light}>
                  Open
                </button>
                <button type="button" onClick={() => hall.current?.stepBack()} className={dark}>
                  Step back
                </button>
              </>
            ) : (
              <button type="button" onClick={seeAll} disabled={!ready} className={light}>
                See them all
              </button>
            )}
            <span className="ml-auto flex gap-2 md:ml-0">
              <Arrow label="Previous piece" d="M15 5l-7 7 7 7" onClick={() => (setMoved(true), hall.current?.next(-1))} />
              <Arrow label="Next piece" d="M9 5l7 7-7 7" onClick={() => (setMoved(true), hall.current?.next(1))} />
            </span>
          </div>
        </div>
        {/* the same pieces for keyboards and screen readers: moving to one steps up to it */}
        <ul aria-label="Pieces in the hall" className="pointer-events-auto">
          {[...WALL, ...THINGS].map((p) => (
            <li key={p.id}>
              <button type="button" disabled={!ready} onFocus={(e) => e.target.matches(":focus-visible") && hall.current?.focused !== p && hall.current?.stepTo(p.id)} onClick={() => pick(p)} className="sr-only">
                {`Open ${p.name}, ${p.kind}`}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* The list */}
      <div ref={intro} className={`play-pad absolute inset-x-0 top-[88px] md:top-[128px] ${grid ? "" : "invisible"}`}>
        <div key={String(listed)} className="play-in">
          <p className="text-[40px] leading-[1.1] font-medium tracking-[-0.05em] md:text-[64px]">Everything at once</p>
          <p className="mt-2.5 max-w-[350px] text-pretty text-[15px] leading-[1.45] tracking-[-0.015em] text-white/70 md:mt-3.5 md:max-w-[440px] md:text-[17px] md:leading-[1.5]">The websites and posts, side by side. Pick one to look closer.</p>
        </div>
      </div>
      {grid?.heads.map((h) => (
        <h2 key={h.id} className="play-in absolute text-[26px] leading-[1.2] font-medium tracking-[-0.035em] md:text-[32px]" style={{ left: h.x, top: h.y, animationDelay: "0.35s" }}>
          {h.text}
        </h2>
      ))}
      {grid?.labels.map((l) => (
        <p key={l.id} aria-hidden className="play-in absolute text-sm leading-[1.45] tracking-[-0.2px] md:text-[15px]" style={{ left: l.x, top: l.y, width: l.w, animationDelay: "0.5s" }}>
          {l.text}
          <span className="block text-[13px] text-white/60 md:text-sm">{l.kind}</span>
        </p>
      ))}
      {ready &&
        PIECES.filter((p) => p.group !== "thing").map((p) => (
          <button
            key={p.id}
            ref={(el) => void (els.current[p.id] = el)}
            type="button"
            data-piece={p.id}
            aria-label={`${p.name}, ${p.kind}`}
            onClick={() => pick(p)}
            className="play-piece block rounded-[10px] text-left outline-offset-4 focus-visible:outline-2 focus-visible:outline-white"
            style={{ width: p.w, height: p.h, transform: grid ? css(p, grid.poses[p.id]) : undefined, visibility: !grid || open?.id === p.id ? "hidden" : undefined }}
          >
            <PieceArt piece={p} playing={!!grid && !open} />
          </button>
        ))}
      {grid && !flat && (
        <button type="button" onClick={walkAgain} className={`${light} play-in fixed bottom-5 left-1/2 z-20 -ml-[74px] w-[148px] shadow-[0_8px_30px_rgba(0,0,0,0.6)] md:bottom-9`}>
          Walk around
        </button>
      )}

      <div ref={label} aria-hidden className={`pointer-events-none absolute top-0 left-0 z-30 rounded-full bg-[#fe5704] px-3 py-[7px] text-sm leading-[1.3] font-medium tracking-[-0.2px] whitespace-nowrap text-ink ${tag ? "" : "invisible"}`}>
        {tag}
      </div>

      {open && <Closer piece={open} among={grid ? PIECES.filter((p) => grid.poses[p.id]) : open.group === "thing" ? THINGS : WALL} onGo={onGo} onClosed={onClosed} poseOf={poseOf} />}
    </section>
  );
}
