"use client";

import { useEffect, useRef, useState } from "react";
import { useKeychainMode } from "../hero-keychain";
import { isHeroReady, isRevealed, nameDrawn, reveal } from "./intro";

// AKIN, one entry per pen stroke: first as sketched by hand, then as it should be.
// Both versions have the same number of points, so one can turn into the other.
type Stroke = { sketch: number[]; clean: number[]; draw: number; hop: number };
const STROKES: Stroke[] = [
  // A: up and over, then the crossbar
  { sketch: [14, 207, 40, 146, 74, 66, 96, 5, 120, 58, 150, 138, 180, 209], clean: [12, 200, 40, 133, 68, 67, 96, 0, 124, 67, 152, 133, 180, 200], draw: 0.46, hop: 0 },
  { sketch: [44, 143, 78, 131, 116, 134, 154, 139], clean: [43, 136, 78, 136, 114, 136, 149, 136], draw: 0.2, hop: 0.12 },
  // K: stem, then arm and leg
  { sketch: [246, 4, 240, 68, 247, 138, 241, 208], clean: [244, 0, 244, 67, 244, 133, 244, 200], draw: 0.22, hop: 0.13 },
  { sketch: [366, 3, 330, 50, 288, 88, 249, 122, 260, 112, 270, 103, 281, 94, 310, 118, 344, 166, 374, 210], clean: [366, 0, 326, 40, 285, 81, 245, 121, 257, 109, 269, 97, 281, 85, 311, 123, 342, 162, 372, 200], draw: 0.4, hop: 0.12 },
  // I
  { sketch: [444, 6, 439, 70, 446, 140, 440, 206], clean: [442, 0, 442, 67, 442, 133, 442, 200], draw: 0.2, hop: 0.12 },
  // N in one go
  { sketch: [518, 209, 513, 140, 521, 66, 515, 6, 560, 70, 610, 140, 654, 204, 650, 138, 657, 68, 652, 4], clean: [516, 200, 516, 133, 516, 67, 516, 0, 562, 67, 607, 133, 652, 200, 652, 133, 652, 67, 652, 0], draw: 0.56, hop: 0.12 },
];

const VIEW = { x: -40, y: -40, w: 748, h: 290 };
const NAME = { x: -8, y: -20, w: 680, h: 240 }; // selection box around the finished name
const DASH = 1200; // longer than any stroke
const THIN = 4;
const BOLD = 27;

const path = (p: number[]) => {
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length; i += 6) d += `C${p.slice(i, i + 6).map((v) => v.toFixed(1)).join(" ")}`;
  return d;
};
/** The points where the pen clicked: start, end and corners. */
const anchorsOf = (p: number[]) => p.flatMap((_, i) => (i % 6 === 0 ? [[p[i], p[i + 1]]] : []));

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const inOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const out = (t: number) => 1 - (1 - t) ** 4;
const lift = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (2 - 2 * t) ** 4 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// timeline, in seconds
const ARRIVE = 0.5;
const starts = STROKES.reduce<number[]>((a, s, i) => [...a, (i ? a[i - 1] + STROKES[i - 1].draw : ARRIVE) + s.hop], []);
const DRAWN = starts[STROKES.length - 1] + STROKES[STROKES.length - 1].draw;
const TIDY = 0.55; // sketch → finished letters
const GRAB = 0.42; // cursor travels to the bottom edge of the frame
const LIFT = 1;
const HELD = 0.93; // size of the frame while it is held
const LIMIT = 7500; // ms; a very slow computer goes straight in after this
const MAX_WAIT = 1.6; // longest it waits for the 3D before opening anyway

/** The site opens as a Figma frame: a cursor sketches AKIN, tidies it up, then drags the frame away. */
export function Opening() {
  const mode = useKeychainMode();
  const [done, setDone] = useState(isRevealed); // already played on this visit
  const frame = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const waitFor3D = useRef(false);

  useEffect(() => {
    waitFor3D.current = mode === "3d";
  }, [mode]);

  useEffect(() => {
    if (isRevealed()) return;
    const finish = () => {
      reveal();
      setDone(true);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.location.hash) {
      const id = requestAnimationFrame(finish);
      return () => cancelAnimationFrame(id);
    }

    const el = frame.current!;
    const art = svg.current!;
    const pointer = cursor.current!;
    const lines = [...art.querySelectorAll<SVGPathElement>("[data-line]")];
    const dots = [...art.querySelectorAll<SVGGElement>("[data-dots]")].map((g) => [...g.children] as SVGElement[]);
    const box = art.querySelector<SVGGElement>("[data-box]")!;
    const lengths = lines.map((l) => l.getTotalLength());
    const dotAt = STROKES.map((s, i) => {
      // how far along the stroke each anchor sits
      const probe = lines[i];
      return anchorsOf(s.sketch).map(([x, y]) => {
        let best = 0, near = Infinity;
        for (let k = 0; k <= 60; k++) {
          const q = probe.getPointAtLength((lengths[i] * k) / 60);
          const d = (q.x - x) ** 2 + (q.y - y) ** 2;
          if (d < near) [near, best] = [d, k / 60];
        }
        return best;
      });
    });
    // fetch the 3D early, so it is at hand when the name is finished
    if (!window.matchMedia("(pointer: coarse)").matches && window.innerWidth >= 768) import("../keychain-3d");

    const place = (x: number, y: number) => (pointer.style.transform = `translate3d(${x}px, ${y}px, 0)`);
    /** drawing units → pixels in the frame */
    const toFrame = (x: number, y: number): [number, number] => {
      const a = art.getBoundingClientRect(), f = el.getBoundingClientRect();
      return [a.left - f.left + ((x - VIEW.x) / VIEW.w) * a.width, a.top - f.top + ((y - VIEW.y) / VIEW.h) * a.height];
    };

    let t = 0; // counted in frames, so a slow computer sees all of it instead of a skip
    let last = performance.now();
    const began = last;
    let waited = 0;
    let liftAt = Infinity;
    let from: [number, number] = [0, 0];
    let raf = requestAnimationFrame(function tick(now) {
      if (now - began > LIMIT && liftAt === Infinity) return skip();
      const dt = Math.min(now - last, 40) / 1000;
      last = now;
      t += dt;
      const W = el.clientWidth, H = el.clientHeight;
      let at: [number, number] = [0, 0];

      // 1. the sketch
      if (t < DRAWN) {
        const home: [number, number] = [W * 0.82, H + 40];
        let i = starts.findIndex((s, k) => t < s + STROKES[k].draw);
        if (i < 0) i = STROKES.length - 1;
        for (let k = 0; k < STROKES.length; k++) {
          const p = inOut(clamp((t - starts[k]) / STROKES[k].draw));
          lines[k].style.strokeDashoffset = `${DASH - lengths[k] * p}`;
          lines[k].style.opacity = p > 0 ? "1" : "0";
          dots[k].forEach((d, n) => (d.style.scale = p > 0 && p >= dotAt[k][n] - 0.02 ? "1" : "0"));
        }
        if (t < starts[i]) {
          // pen up: glide to where the next stroke begins
          const s = STROKES[i].sketch;
          const to = toFrame(s[0], s[1]);
          const prev = i ? STROKES[i - 1].sketch : null;
          const a = prev ? toFrame(prev[prev.length - 2], prev[prev.length - 1]) : home;
          const len = i ? STROKES[i].hop : ARRIVE;
          const k = i ? inOut(clamp(1 - (starts[i] - t) / len)) : out(clamp(t / len));
          at = [mix(a[0], to[0], k), mix(a[1], to[1], k)];
        } else {
          const p = inOut(clamp((t - starts[i]) / STROKES[i].draw));
          const q = lines[i].getPointAtLength(lengths[i] * p);
          at = toFrame(q.x, q.y);
        }
        from = at;
        place(...at);
      } else {
        // 2. rough lines snap into proper letters
        const k = out(clamp((t - DRAWN) / TIDY));
        if (k < 1 || !lines[0].dataset.clean) {
          lines.forEach((l, i) => {
            l.style.strokeDasharray = "none";
            l.style.opacity = "1";
            l.setAttribute("d", path(STROKES[i].sketch.map((v, n) => mix(v, STROKES[i].clean[n], k))));
            l.style.strokeWidth = `${mix(THIN, BOLD, k)}`;
          });
          dots.flat().forEach((d) => (d.style.scale = `${1 - k}`));
          box.style.opacity = `${clamp(k * 2)}`;
          if (k >= 1) {
            lines[0].dataset.clean = "1";
            nameDrawn();
          }
        }
        // 3. take the frame by its bottom edge
        const g = inOut(clamp((t - DRAWN - TIDY * 0.7) / GRAB));
        const grip: [number, number] = [W / 2, H];
        at = [mix(from[0], grip[0], g), mix(from[1], grip[1], g) + Math.sin(g * Math.PI) * -18];
        place(...at);
        if (g >= 1) el.dataset.held = "";
        // the page zooms out a touch, so you see it is a frame
        const scale = mix(1, HELD, out(clamp((t - DRAWN - TIDY * 0.7 - GRAB * 0.55) / 0.45)));
        const settled = t > DRAWN + TIDY * 0.7 + GRAB + 0.3;
        if (settled && liftAt === Infinity) {
          waited += dt;
          if (!waitFor3D.current || isHeroReady() || waited > MAX_WAIT) liftAt = t;
        }
        // 4. and up it goes
        const u = clamp((t - liftAt) / LIFT);
        el.style.transform = `translate3d(0, ${-lift(u) * 108}%, 0) scale(${scale})`;
        if (u > 0.22) reveal();
        if (u >= 1) return finish();
      }
      raf = requestAnimationFrame(tick);
    });

    // a click, a key or a real scroll opens the site right away
    const skip = () => {
      if (liftAt < Infinity) return;
      nameDrawn();
      liftAt = -1;
      cancelAnimationFrame(raf);
      el.style.transition = "transform 0.6s cubic-bezier(0.7, 0, 0.15, 1)";
      el.style.transform = "translate3d(0, -108%, 0)";
      reveal();
      timer = setTimeout(finish, 620);
    };
    let timer: ReturnType<typeof setTimeout> | undefined;
    const hold = (e: Event) => {
      if (isRevealed()) return;
      e.preventDefault(); // the page underneath stays at the top
      e.stopPropagation();
      if (performance.now() - began > 1500) skip();
    };
    const key = (e: KeyboardEvent) => ["Escape", "Enter", " ", "ArrowDown", "PageDown"].includes(e.key) && skip();
    window.addEventListener("wheel", hold, { passive: false, capture: true });
    window.addEventListener("touchmove", hold, { passive: false, capture: true });
    window.addEventListener("keydown", key);
    el.addEventListener("click", skip);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener("wheel", hold, { capture: true });
      window.removeEventListener("touchmove", hold, { capture: true });
      window.removeEventListener("keydown", key);
      el.removeEventListener("click", skip);
    };
  }, []);

  if (done) return null;
  const corner = [
    [NAME.x, NAME.y],
    [NAME.x + NAME.w, NAME.y],
    [NAME.x, NAME.y + NAME.h],
    [NAME.x + NAME.w, NAME.y + NAME.h],
  ];
  return (
    <>
      <noscript>
        <style>{`.opening{display:none}`}</style>
      </noscript>
      <div ref={frame} className="opening group fixed inset-0 z-[60] flex items-center justify-center bg-surface will-change-transform motion-reduce:hidden" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.09)_1px,transparent_1px)] bg-[length:24px_24px] bg-center" />
        <svg ref={svg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="relative w-[min(72vw,760px)] overflow-visible" fill="none">
          <g data-box style={{ opacity: 0 }}>
            <rect x={NAME.x} y={NAME.y} width={NAME.w} height={NAME.h} stroke="#fe5704" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            {corner.map(([x, y]) => (
              <rect key={`${x},${y}`} x={x - 5} y={y - 5} width="10" height="10" fill="#fff" stroke="#fe5704" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          {STROKES.map((s, i) => (
            <path
              key={i}
              data-line
              d={path(s.sketch)}
              stroke="#fff"
              strokeWidth={THIN}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ opacity: 0, strokeDasharray: DASH, strokeDashoffset: DASH }}
            />
          ))}
          {STROKES.map((s, i) => (
            <g key={i} data-dots>
              {anchorsOf(s.sketch).map(([x, y], n) => (
                <rect
                  key={n}
                  x={x - 5}
                  y={y - 5}
                  width="10"
                  height="10"
                  fill="#fff"
                  stroke="#fe5704"
                  strokeWidth="2.5"
                  style={{ scale: 0, transformBox: "fill-box", transformOrigin: "center", transition: "scale 0.18s cubic-bezier(0.3, 1.8, 0.5, 1)" }}
                />
              ))}
            </g>
          ))}
        </svg>
        {/* the frame itself gets selected before it is dragged away */}
        <div className="pointer-events-none absolute inset-0 border-2 border-[#fe5704] opacity-0 transition-opacity duration-150 group-data-held:opacity-100">
          <span className="absolute -bottom-[5px] left-1/2 h-2 w-8 -translate-x-1/2 rounded-full border-2 border-[#fe5704] bg-white" />
        </div>
        <div ref={cursor} className="pointer-events-none absolute top-0 left-0 will-change-transform" style={{ transform: "translate3d(82vw, 110vh, 0)" }}>
          <svg width="26" height="28" viewBox="0 0 20 22" className="absolute -top-0.5 -left-0.5 transition-transform duration-150 group-data-held:scale-90">
            <path d="M2 2l15 7.2-6.7 1.9L7 18z" fill="#fe5704" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          <span className="absolute top-5 left-5 rounded-md bg-[#fe5704] px-2 py-0.5 text-sm font-medium tracking-[-0.2px] text-white transition-transform duration-200 group-data-held:-translate-y-11">Akin</span>
        </div>
        <button type="button" className="absolute right-6 bottom-6 px-3 py-2 text-sm text-white/50 transition-colors hover:text-white">
          Skip
        </button>
      </div>
    </>
  );
}
