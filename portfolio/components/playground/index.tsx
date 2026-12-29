"use client";

import { useEffect, useEffectEvent, useRef, useState, type PointerEvent } from "react";
import { DROP_ORDER, PIECES, type Piece } from "@/lib/playground";
import { jump } from "../smooth-scroll";
import { Closer } from "./closer";
import { pileScale, tidy, type Pose, type Tidy } from "./layout";
import type { Pile } from "./pile";
import { PieceArt } from "./piece";

const byId = Object.fromEntries(PIECES.map((p) => [p.id, p]));
const CURSOR = "M2 2l15 7.2-6.7 1.9L7 18z";
const EASE = "cubic-bezier(0.3, 1, 0.3, 1)";
const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const css = (p: Piece, { x, y, a, s }: Pose) => `translate(${(x - p.w / 2).toFixed(2)}px, ${(y - p.h / 2).toFixed(2)}px) rotate(${a.toFixed(4)}rad) scale(${s.toFixed(4)})`;

export function Playground() {
  const stage = useRef<HTMLElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const els = useRef<Record<string, HTMLButtonElement | null>>({});
  const pile = useRef<Pile | null>(null);
  const engine = useRef<typeof import("matter-js") | null>(null);
  const loop = useRef({ id: 0, last: 0 });
  const flight = useRef<Animation[]>([]);
  const front = useRef(DROP_ORDER.length);
  const press = useRef<{ id: string; x: number; y: number; dragged: boolean } | null>(null);
  const thrown = useRef(false); // the last press moved the piece, so it was not a click
  const back = useRef<string | null>(null);
  const ghostTimer = useRef(0);

  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<"pile" | "tidy">("pile");
  const [grid, setGrid] = useState<Tidy | null>(null);
  const [open, setOpen] = useState<Piece | null>(null);
  const [named, setNamed] = useState("");

  /** The size of the room, and where the headline ends. */
  const room = () => {
    const box = stage.current!;
    const text = intro.current!;
    return { W: box.clientWidth, H: Math.max(600, window.innerHeight), top: text.offsetTop + text.offsetHeight + (box.clientWidth < 768 ? 36 : 40) };
  };

  /** Where a piece is drawn right now, even halfway through a flight. */
  const poseNow = (id: string): Pose => {
    const p = byId[id];
    const m = new DOMMatrix(getComputedStyle(els.current[id]!).transform);
    return { x: m.e + p.w / 2, y: m.f + p.h / 2, a: Math.atan2(m.b, m.a), s: Math.hypot(m.a, m.b) };
  };

  const live = (on: boolean) => stage.current?.classList.toggle("play-live", on);
  const land = () => {
    flight.current.forEach((a) => a.cancel());
    flight.current = [];
  };
  const paint = () => {
    const now = pile.current!;
    for (const p of PIECES) els.current[p.id]!.style.transform = css(p, now.pose(p.id));
    if (ghost.current && now.holding) {
      const at = now.pose("numen");
      ghost.current.style.transform = `translate(${at.x + 60 * at.s}px, ${at.y + 38 * at.s}px)`;
    }
  };

  const stop = () => {
    cancelAnimationFrame(loop.current.id);
    loop.current.id = 0;
  };
  const run = () => {
    if (loop.current.id) return;
    live(true);
    loop.current.last = performance.now();
    const frame = (t: number) => {
      const moving = pile.current!.advance(t - loop.current.last);
      loop.current.last = t;
      paint();
      if (moving) loop.current.id = requestAnimationFrame(frame);
      else {
        loop.current.id = 0;
        live(false);
      }
    };
    loop.current.id = requestAnimationFrame(frame);
  };

  const hideGhost = () => {
    clearTimeout(ghostTimer.current);
    ghost.current?.style.setProperty("opacity", "0");
  };
  /** The other cursor lets go of the piece it was showing off. */
  const release = () => {
    if (!pile.current?.holding) return;
    hideGhost();
    pile.current.release();
    run();
  };

  /** Starts a new pile. `from` says which pieces are already on the screen. */
  const drop = async (from: Record<string, Pose> = {}, demo = false) => {
    const { Pile, HOLD } = await import("./pile");
    const M = engine.current!;
    if (!stage.current) return;
    stop();
    hideGhost();
    const { W, H, top } = room();
    const k = pileScale(W, H, top);
    const hold = demo && W >= 1024 && !isCalm() ? { id: "numen", x: W * 0.564, y: 206 } : undefined;
    const seed = Pile.pickSeed(M, W, H, k, top, hold);
    const next = new Pile(M, W, H, k);
    next.drop(from, { seed, hold });
    pile.current = next;
    DROP_ORDER.forEach((id, i) => (els.current[id]!.style.zIndex = String(i + 1)));
    front.current = DROP_ORDER.length;
    if (isCalm()) {
      next.settle();
      paint();
      return;
    }
    paint();
    run();
    if (hold) {
      ghost.current!.style.opacity = "1";
      ghostTimer.current = window.setTimeout(release, HOLD);
    }
  };

  /** Flies every piece to its place in the tidy view. */
  const lineUp = (animated: boolean) => {
    const { W, top } = room();
    const next = tidy(W, top + (W < 768 ? 24 : 50));
    const was = Object.fromEntries(PIECES.map((p) => [p.id, poseNow(p.id)]));
    land();
    const screen = window.innerHeight;
    if (animated) live(true);
    PIECES.forEach((p, i) => {
      const el = els.current[p.id]!;
      const place = next.poses[p.id];
      if (!place) {
        // not in the tidy view: it drops off the bottom of the screen
        if (!animated || grid) return;
        const at = was[p.id];
        const gone = css(p, { ...at, y: window.scrollY + screen + p.h, a: at.a + (i % 2 ? 0.7 : -0.7) });
        flight.current.push(el.animate({ transform: [css(p, at), gone], visibility: ["visible", "visible"] }, { duration: 600, delay: i * 8, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)", fill: "backwards" }));
        return;
      }
      const to = css(p, place);
      el.style.transform = to;
      if (!animated) return;
      flight.current.push(el.animate({ transform: [css(p, was[p.id]), to] }, { duration: 900, delay: i * 16, easing: EASE, fill: "backwards" }));
    });
    if (animated) {
      const mine = flight.current;
      Promise.all(mine.map((a) => a.finished)).then(
        () => mine === flight.current && live(false),
        () => {},
      );
    }
    stage.current!.style.height = `${Math.max(next.height, screen)}px`;
    setGrid(next);
  };

  const tidyUp = () => {
    stop();
    hideGhost();
    setNamed("");
    setMode("tidy");
    lineUp(!isCalm());
  };

  const makeMess = () => {
    const down = window.scrollY;
    const { H } = room();
    const from: Record<string, Pose> = {};
    for (const p of PIECES) {
      if (!grid?.poses[p.id]) continue;
      const at = poseNow(p.id);
      at.y -= down;
      // what is on the screen falls from where it is; the rest comes in from above
      if (at.y > -p.h && at.y < H - 40) from[p.id] = at;
    }
    land();
    jump(0);
    stage.current!.style.height = "";
    setMode("pile");
    setGrid(null);
    drop(from);
  };

  const dropAgain = async () => {
    setNamed("");
    if (isCalm()) return drop();
    const { Pile } = await import("./pile");
    const { W, H, top } = room();
    hideGhost();
    pile.current?.dropAgain(Pile.pickSeed(engine.current!, W, H, pile.current.k, top));
    run();
  };

  const begin = useEffectEvent(async (gone: () => boolean) => {
    const pictures = Object.values(els.current).flatMap((el) => [...(el?.querySelectorAll("img") ?? [])]);
    const [M] = await Promise.all([
      import("matter-js"),
      Promise.race([Promise.allSettled(pictures.map((i) => i.decode())), new Promise((r) => setTimeout(r, 1800))]),
    ]);
    if (gone()) return;
    engine.current = (M as unknown as { default?: typeof M }).default ?? M;
    await drop({}, true);
    if (!gone()) setReady(true);
  });
  const resized = useEffectEvent(() => {
    if (!engine.current) return;
    if (mode === "tidy") return lineUp(false);
    const { W, H } = room();
    // phones change the height by themselves when the address bar slides away
    if (pile.current && pile.current.W === W && Math.abs(pile.current.H - H) < 130) return;
    drop();
  });

  useEffect(() => {
    let off = false;
    let wait = 0;
    const timer = ghostTimer;
    const frames = loop;
    const start = requestAnimationFrame(() => void begin(() => off));
    const onResize = () => {
      clearTimeout(wait);
      wait = window.setTimeout(() => resized(), 200);
    };
    window.addEventListener("resize", onResize);
    return () => {
      off = true;
      cancelAnimationFrame(start);
      clearTimeout(wait);
      clearTimeout(timer.current);
      cancelAnimationFrame(frames.current.id);
      frames.current.id = 0;
      window.removeEventListener("resize", onResize);
    };
  }, []);

  /* ---------- hands ---------- */

  const pieceAt = (e: PointerEvent) => (e.target as HTMLElement).closest<HTMLElement>("[data-piece]")?.dataset.piece;
  const point = (e: PointerEvent) => {
    const box = stage.current!.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  const showName = (e: PointerEvent, id: string | undefined) => {
    if (e.pointerType !== "mouse") return;
    const name = id && mode === "pile" ? byId[id].name : "";
    if (name !== named) setNamed(name);
    const { x, y } = point(e);
    const flip = x > stage.current!.clientWidth - 190;
    label.current!.style.transform = `translate(${x + (flip ? -10 : 22)}px, ${y + 24}px) translateX(${flip ? "-100%" : "0"})`;
  };

  const onDown = (e: PointerEvent) => {
    const id = pieceAt(e);
    if (!id || mode !== "pile" || e.button !== 0 || !pile.current) return;
    release();
    thrown.current = false;
    press.current = { id, x: e.clientX, y: e.clientY, dragged: false };
    els.current[id]!.setPointerCapture(e.pointerId);
    els.current[id]!.style.zIndex = String(++front.current);
    pile.current.grab(id, point(e));
    run();
  };
  const onMove = (e: PointerEvent) => {
    const p = press.current;
    showName(e, p?.id ?? pieceAt(e));
    if (!p) return;
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 6) p.dragged = true;
    pile.current?.move(point(e));
  };
  const onUp = () => {
    if (!press.current) return;
    thrown.current = press.current.dragged;
    press.current = null;
    pile.current?.letGo();
    run();
  };
  const onPick = (p: Piece, byKeyboard: boolean) => {
    if (thrown.current && !byKeyboard) return;
    stop();
    hideGhost();
    setNamed("");
    setOpen(p);
  };

  const onClosed = () => {
    back.current = open?.id ?? null;
    setOpen(null);
    if (mode === "pile") run();
  };
  // the piece is hidden while it is open, so it can only take the focus back once it shows again
  useEffect(() => {
    if (open || !back.current) return;
    els.current[back.current]?.focus({ preventScroll: true });
    back.current = null;
  }, [open]);
  const onScreen = (id: string) => {
    const at = poseNow(id);
    return { ...at, y: at.y - window.scrollY };
  };

  const messy = mode === "pile";
  const button = "rounded-full px-5 py-3 text-[15px] leading-[1.3] font-medium tracking-[-0.2px] transition-[background-color,transform] active:scale-[0.97]";

  return (
    <section
      ref={stage}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerLeave={() => setNamed("")}
      className={`relative isolate h-svh min-h-[600px] overflow-hidden bg-black ${messy ? "play-pile" : ""}`}
    >
      <noscript>
        <style>{".play-piece{position:relative!important;display:inline-block;margin:12px;opacity:1!important}.play-stage{height:auto!important}"}</style>
      </noscript>
      <div ref={intro} className="play-pad pointer-events-none absolute inset-x-0 top-[88px] z-[1000] md:top-[112px]">
        <div key={mode} className="play-in">
          <h1 className="text-[40px] leading-[1.1] font-medium tracking-[-0.05em] md:text-[64px]">{messy ? "Pick something up." : "There, all tidy."}</h1>
          <p className="mt-2.5 max-w-[350px] text-[15px] leading-[1.45] tracking-[-0.015em] text-white/70 md:mt-3.5 md:max-w-[440px] md:text-[17px] md:leading-[1.5]">
            {messy ? (
              <>
                Websites, posts and small things that never got a case study. <span className="pointer-coarse:hidden">Drag them around, or click one to look closer.</span>
                <span className="hidden pointer-coarse:inline">Drag them, or tap one to look closer.</span>
              </>
            ) : (
              "The websites and posts, lined up so you can see them all in one go."
            )}
          </p>
        </div>
        <div className="pointer-events-auto mt-4 flex w-fit gap-2 md:mt-5">
          <button type="button" onClick={messy ? tidyUp : makeMess} disabled={!ready} className={`${button} bg-white text-ink hover:bg-white/85`}>
            {messy ? "Tidy up" : "Make a mess"}
          </button>
          {messy && (
            <button type="button" onClick={dropAgain} disabled={!ready} className={`${button} bg-[#1f1f1f] text-white hover:bg-[#333]`}>
              Drop them again
            </button>
          )}
        </div>
      </div>

      {grid?.heads.map((h) => (
        <h2 key={h.id} className="play-in absolute top-0 left-0 text-[26px] leading-[1.2] font-medium tracking-[-0.035em] md:text-[32px]" style={{ left: h.x, top: h.y, animationDelay: "0.35s" }}>
          {h.text}
        </h2>
      ))}
      {grid?.labels.map((l) => (
        <p key={l.id} aria-hidden className="play-in absolute text-sm leading-[1.45] tracking-[-0.2px] md:text-[15px]" style={{ left: l.x, top: l.y, width: l.w, animationDelay: "0.5s" }}>
          {l.text}
          <span className="block text-[13px] text-white/60 md:text-sm">{l.kind}</span>
        </p>
      ))}

      {PIECES.map((p) => (
        <button
          key={p.id}
          ref={(el) => void (els.current[p.id] = el)}
          type="button"
          data-piece={p.id}
          aria-label={`${p.name}, ${p.kind}`}
          onClick={(e) => onPick(p, e.detail === 0)}
          onDragStart={(e) => e.preventDefault()}
          className="play-piece block rounded-[10px] text-left outline-offset-4 focus-visible:outline-2 focus-visible:outline-white"
          style={{ width: p.w, height: p.h, opacity: ready ? 1 : 0, visibility: open?.id === p.id || (grid && !grid.poses[p.id]) ? "hidden" : undefined }}
        >
          <PieceArt piece={p} playing={ready && !open} />
        </button>
      ))}

      <div ref={ghost} aria-hidden className="pointer-events-none absolute top-0 left-0 z-[1001] opacity-0 transition-opacity duration-300">
        <svg width="26" height="28" viewBox="0 0 20 22" fill="none">
          <path d={CURSOR} fill="#fe5704" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
        <span className="absolute top-6 left-[22px] rounded-full bg-[#fe5704] px-3 py-[7px] text-sm leading-[1.3] font-medium tracking-[-0.2px] whitespace-nowrap text-ink">Numen</span>
      </div>
      <div ref={label} aria-hidden className={`pointer-events-none absolute top-0 left-0 z-[1001] rounded-full bg-[#fe5704] px-3 py-[7px] text-sm leading-[1.3] font-medium tracking-[-0.2px] whitespace-nowrap text-ink ${named ? "" : "invisible"}`}>
        {named}
      </div>

      {open && <Closer piece={open} among={grid ? PIECES.filter((p) => grid.poses[p.id]) : PIECES} onGo={setOpen} onClosed={onClosed} poseOf={onScreen} />}
    </section>
  );
}
