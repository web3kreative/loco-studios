"use client";

import { animate, AnimatePresence, motion, useDragControls, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { PROJECTS, TESTIMONIALS } from "@/lib/content";
import { Label, Reveal, SectionTitle } from "../ui";

// The testimonials as a Figma file: each client's cursor drops a comment on the work it is about.
// All positions are canvas pixels at 100% on a desktop; smaller screens shrink them with `z`.

type Board = { src: string; name: string; x: number; y: number; w: number; h: number; size: readonly [number, number] };
type Spot = { short?: string; color: string; ink: string; main: Board; extra: Board; pin: { x: number; y: number }; from: { x: number; y: number } };

const SPOTS: Record<string, Spot> = {
  Zerra: {
    color: "#1c6bff",
    ink: "#fff",
    main: { src: "zerra/desktop", name: "Zerra / Dashboard", x: 0, y: 0, w: 600, h: 394, size: [1920, 1260] },
    extra: { src: "zerra/tasks-2", name: "Zerra / Streak", x: 60, y: 440, w: 300, h: 275, size: [1180, 1080] },
    pin: { x: 430, y: 150 },
    from: { x: -420, y: 320 },
  },
  PlayRush: {
    color: "#8f2bff",
    ink: "#fff",
    main: { src: "playrush/games", name: "PlayRush / Ownership", x: 980, y: 150, w: 600, h: 394, size: [1920, 1260] },
    extra: { src: "playrush/rewards-1", name: "PlayRush / Rewards", x: 1030, y: -190, w: 300, h: 280, size: [1180, 1100] },
    pin: { x: 1410, y: 300 },
    from: { x: 60, y: 480 },
  },
  "Raise Network": {
    short: "Raise",
    color: "#00e5a8",
    ink: "#04140f",
    main: { src: "raise-network/presale", name: "Raise / Presale", x: 1960, y: 0, w: 440, h: 440, size: [1080, 1080] },
    extra: { src: "raise-network/why-raise", name: "Raise / Why $RAISE", x: 2000, y: 486, w: 270, h: 270, size: [1080, 1080] },
    pin: { x: 2270, y: 150 },
    from: { x: 420, y: -320 },
  },
  Shade: {
    color: "#ff6a14",
    ink: "#1c0a00",
    main: { src: "shade/welcome", name: "Shade / Welcome", x: 2820, y: 150, w: 600, h: 394, size: [1920, 1260] },
    extra: { src: "shade/success-2", name: "Shade / Success", x: 2870, y: -190, w: 300, h: 280, size: [1180, 1100] },
    pin: { x: 3250, y: 300 },
    from: { x: 420, y: 380 },
  },
};

const WIDE = TESTIMONIALS.filter((t) => SPOTS[t.client]).map((t) => ({
  ...t,
  ...SPOTS[t.client],
  // until a real name is filled in, the cursor carries the client's name; after that, the person's first name
  tag: t.name.startsWith("[") ? t.client : t.name.split(" ")[0],
  href: PROJECTS.find((p) => p.name === t.client)?.href,
}));

// phones: one board per client, in a zigzag so that they all fit the tall frame
const TALL = WIDE.map((c, i) => {
  const at = { x: i * 500, y: (i % 2) * 1200 };
  return { ...c, main: { ...c.main, ...at }, pin: { x: at.x + c.main.w * 0.25, y: at.y + 170 } };
});

/** What the opening view has to fit in. */
const AREA = {
  wide: { left: -80, right: 3560, top: -230, bottom: 770 },
  tall: { left: -40, right: 2200, top: -150, bottom: 1700 },
};
const ease = [0.16, 1, 0.3, 1] as const;

const onResize = (cb: () => void) => {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};
const zoomNow = () => (window.innerWidth < 768 ? 0.5 : window.innerWidth < 1024 ? 0.7 : 1);
const isTouch = () => window.matchMedia("(pointer: coarse)").matches;

/** The quote appears letter by letter. The unwritten part is there but invisible, so the bubble never changes size. */
function Typed({ text, color, calm }: { text: string; color: string; calm: boolean }) {
  const [n, setN] = useState(calm ? text.length : 0);
  useEffect(() => {
    if (calm) return;
    const step = Math.max(1, text.length / 80); // about 1.6 seconds, however long the quote is
    let at = 0;
    const id = setInterval(() => {
      at += step;
      setN(Math.floor(at));
      if (at >= text.length) clearInterval(id);
    }, 20);
    return () => clearInterval(id);
  }, [text, calm]);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.slice(0, n)}
        {n < text.length && <span className="absolute h-[1.2em] w-0.5" style={{ background: color }} />}
        <span className="opacity-0">{text.slice(n)}</span>
      </span>
    </>
  );
}

function Avatar({ letter, color, ink, className }: { letter: string; color: string; ink: string; className: string }) {
  return (
    <span className={`grid place-items-center rounded-full font-semibold ${className}`} style={{ background: color, color: ink }}>
      {letter}
    </span>
  );
}

export function TestimonialsCanvas() {
  const calm = !!useReducedMotion();
  const z = useSyncExternalStore(onResize, zoomNow, () => 1);
  const touch = useSyncExternalStore(onResize, isTouch, () => false);
  const phone = z === 0.5;
  const clients = phone ? TALL : WIDE;

  const frame = useRef<HTMLDivElement>(null);
  const seen = useInView(frame, { once: true, amount: 0.4 });
  const [active, setActive] = useState<number | null>(null);
  const [limits, setLimits] = useState({ left: 0, right: 0, top: 0, bottom: 0 });

  // the camera: where the canvas sits and how far it is zoomed (1 is 100%)
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(0.4);
  const keep = useTransform(scale, (v) => 1 / v); // cursors, pins and labels stay the same size, as in Figma
  const dotX = useTransform(x, (v) => (((v % 24) + 24) % 24) - 24);
  const dotY = useTransform(y, (v) => (((v % 24) + 24) % 24) - 24);
  const drag = useDragControls();
  const moved = useRef(false);
  const glide = useRef<(() => void) | null>(null);

  /** Camera position that puts a client's board and comment in the middle. */
  const aim = (i: number) => {
    const { main, pin } = clients[i];
    const { clientWidth: w, clientHeight: h } = frame.current!;
    const fx = phone ? main.x * z + 150 : (main.x * z + pin.x * z + 412) / 2;
    // phones: the board starts near the top, leaving the rest for the comment
    const y = phone ? 56 - main.y * z : h / 2 - (main.y + main.h / 2) * z - 60;
    return { x: w / 2 - fx, y };
  };

  const moveTo = (to: { x: number; y: number }, duration: number) => {
    glide.current?.();
    if (calm || !duration) {
      x.set(to.x);
      y.set(to.y);
      scale.set(1);
      return;
    }
    const all = [animate(x, to.x, { duration, ease }), animate(y, to.y, { duration, ease }), animate(scale, 1, { duration, ease })];
    glide.current = () => all.forEach((a) => a.stop());
  };

  /** Open a comment. A hover only nudges the canvas enough to fit the bubble; anything else centres it. */
  const open = (i: number, nudge = false) => {
    let to = aim(i);
    if (nudge && active !== null) {
      const { pin } = clients[i];
      const { clientWidth: w, clientHeight: h } = frame.current!;
      const px = pin.x * z;
      const py = pin.y * z;
      to = {
        x: Math.max(24 - px, Math.min(x.get(), w - 24 - 412 - px)),
        y: Math.max(64 - py, Math.min(y.get(), h - 340 - py)),
      };
    }
    setActive(i);
    moveTo(to, 0.9);
  };

  // Before anyone has looked: zoomed out, with every project in view. Also keeps things centred on resize.
  const fit = useEffectEvent(() => {
    const el = frame.current;
    if (!el?.clientWidth) return;
    const spots = clients.map((_, i) => aim(i));
    const xs = spots.map((s) => s.x);
    const ys = spots.map((s) => s.y);
    setLimits({ left: Math.min(...xs) - 160, right: Math.max(...xs) + 160, top: Math.min(...ys) - 220, bottom: Math.max(...ys) + 220 });
    if (active !== null) return moveTo(aim(active), 0);
    const area = phone ? AREA.tall : AREA.wide;
    const width = (area.right - area.left) * z;
    const height = (area.bottom - area.top) * z;
    const s = Math.min(el.clientWidth / width, (el.clientHeight - 90) / height);
    scale.set(s);
    x.set(el.clientWidth / 2 - (area.left * z + width / 2) * s);
    y.set((el.clientHeight - 60) / 2 - (area.top * z + height / 2) * s);
  });
  useEffect(() => {
    const watch = new ResizeObserver(() => fit());
    watch.observe(frame.current!);
    return () => {
      watch.disconnect();
      glide.current?.();
    };
  }, [z]);

  // once all pins are down, zoom into the first comment
  const begin = useEffectEvent(() => active === null && open(0));
  useEffect(() => {
    if (!seen) return;
    const id = setTimeout(() => begin(), calm ? 0 : 2100);
    return () => clearTimeout(id);
  }, [seen, calm]);

  const onDown = (e: PointerEvent) => {
    moved.current = false;
    if (active === null || e.button !== 0 || (e.target as Element).closest("[data-fixed]")) return;
    glide.current?.();
    scale.set(1);
    drag.start(e);
  };

  /** Touch screens swipe from client to client. */
  const settle = (speed: number) => {
    if (!touch) return;
    const goal = x.get() + speed * 0.25;
    const away = clients.map((_, i) => Math.abs(aim(i).x - goal));
    let next = away.indexOf(Math.min(...away));
    // never skip a client in one swipe, and let a short flick count
    if (active !== null) {
      if (next === active && Math.abs(speed) > 250) next = active - Math.sign(speed);
      next = Math.max(active - 1, Math.min(active + 1, next));
    }
    open(Math.max(0, Math.min(clients.length - 1, next)));
  };

  const current = active === null ? null : clients[active];

  return (
    <section className="mx-auto flex max-w-[1280px] flex-col gap-10 px-5 py-24 md:gap-16 md:py-40">
      <Reveal className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-10 md:px-[60px]">
        <div className="flex flex-col gap-4">
          <Label>Testimonials</Label>
          <SectionTitle>What people say</SectionTitle>
        </div>
        <p className="max-w-[360px] text-base leading-normal tracking-[-0.3px] text-white/60">A few words from founders and teammates I&apos;ve worked with, in their own words.</p>
      </Reveal>

      <div
        ref={frame}
        role="group"
        aria-label="Client comments on a design canvas"
        onPointerDown={onDown}
        className="hairline relative h-[620px] touch-pan-y overflow-clip rounded-2xl bg-[#121212] select-none md:h-[min(680px,84svh)] md:min-h-[560px] [@media(hover:hover)]:cursor-grab [@media(hover:hover)]:active:cursor-grabbing"
      >
        <motion.div aria-hidden style={{ x: dotX, y: dotY }} className="pointer-events-none absolute -inset-6 bg-[radial-gradient(rgba(255,255,255,0.13)_1px,transparent_1px)] bg-size-[24px_24px]" />

        <motion.div
          drag={touch ? "x" : true}
          dragControls={drag}
          dragListener={false}
          dragConstraints={limits}
          dragElastic={0.12}
          dragMomentum={!touch}
          dragTransition={{ power: 0.25, timeConstant: 220 }}
          onDragStart={() => {
            moved.current = true;
          }}
          onDragEnd={(_, info) => settle(info.velocity.x)}
          style={{ x, y }}
          className="absolute top-0 left-0"
        >
          <motion.div style={{ scale, transformOrigin: "0 0" }}>
            {clients.map((c, i) =>
              (phone ? [c.main] : [c.extra, c.main]).map((b) => {
                const picked = active === i && b === c.main;
                return (
                  <div key={b.src} className="absolute" style={{ left: b.x * z, top: b.y * z, width: b.w * z, height: b.h * z }}>
                    <motion.span
                      style={{ scale: keep, transformOrigin: "0 100%", color: picked ? c.color : undefined }}
                      className="absolute bottom-full left-0 pb-1.5 text-xs tracking-[-0.1px] whitespace-nowrap text-white/45 transition-colors duration-300"
                    >
                      {b.name}
                    </motion.span>
                    <Image src={`/images/work/${b.src}.webp`} alt="" width={b.size[0]} height={b.size[1]} sizes={b === c.main ? "(min-width: 768px) 600px, 300px" : "300px"} draggable={false} className="size-full" />
                    {/* Figma's selection box */}
                    <span aria-hidden className={`pointer-events-none absolute -inset-px border-[1.5px] transition-opacity duration-300 ${picked ? "" : "opacity-0"}`} style={{ borderColor: c.color }}>
                      {["-top-1 -left-1", "-top-1 -right-1", "-bottom-1 -left-1", "-right-1 -bottom-1"].map((at) => (
                        <span key={at} className={`absolute size-[7px] border-[1.5px] bg-white ${at}`} style={{ borderColor: c.color }} />
                      ))}
                      {!phone && (
                        <span className="absolute top-full left-1/2 mt-2 -translate-x-1/2 rounded-[3px] px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap tabular-nums" style={{ background: c.color, color: c.ink }}>
                          {b.size[0]} × {b.size[1]}
                        </span>
                      )}
                    </span>
                  </div>
                );
              }),
            )}

            {clients.map((c, i) => (
              <motion.div key={c.client} className="absolute z-10" style={{ left: c.pin.x * z, top: c.pin.y * z, scale: keep, transformOrigin: "0 0" }}>
                <motion.button
                  type="button"
                  tabIndex={-1} // the toolbar does the same job for keyboards
                  aria-label={`Read the comment from ${c.client}`}
                  aria-expanded={active === i}
                  initial={{ scale: 0 }}
                  animate={{ scale: seen ? 1 : 0 }}
                  transition={calm ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 20, delay: active === null ? 0.8 + i * 0.25 : 0 }}
                  whileHover={{ scale: 1.12 }}
                  onPointerEnter={(e) => e.pointerType === "mouse" && !e.buttons && active !== null && active !== i && open(i, true)}
                  onClick={() => !moved.current && open(i)}
                  className="absolute bottom-0 left-0 origin-bottom-left rounded-full rounded-bl-[3px] bg-white p-[3px] shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
                >
                  <Avatar letter={c.tag[0]} color={c.color} ink={c.ink} className="size-8 text-sm" />
                </motion.button>
              </motion.div>
            ))}

            <AnimatePresence>
              {current && (
                <motion.figure
                  key={current.client}
                  initial={calm ? false : { opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1, transition: calm ? { duration: 0 } : { type: "spring", stiffness: 340, damping: 26, delay: 0.3 } }}
                  exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.15 } }}
                  style={phone ? { left: current.main.x * z, top: (current.main.y + 402) * z, width: 300 } : { left: current.pin.x * z + 52, top: current.pin.y * z - 38, width: 360 }}
                  className="absolute z-20 origin-top-left rounded-2xl border border-white/10 bg-[#2c2c2c] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
                >
                  <figcaption className="flex items-center gap-3">
                    <Avatar letter={current.tag[0]} color={current.color} ink={current.ink} className="size-9 shrink-0 text-[15px]" />
                    <span className="flex flex-col">
                      <span className="text-[15px] font-medium tracking-[-0.3px]">{current.name}</span>
                      <span className="text-[13px] tracking-[-0.2px] text-white/55">{current.role}</span>
                    </span>
                  </figcaption>
                  <blockquote className="mt-4 text-[17px] leading-[1.4] font-medium tracking-[-0.4px] md:text-xl md:tracking-[-0.5px]">
                    <Typed text={current.quote.replace(/ (\S+)$/, "\u00a0$1")} color={current.color} calm={calm} />
                  </blockquote>
                  {current.href && (
                    <Link href={current.href} data-fixed draggable={false} className="mt-4 inline-flex items-center gap-1.5 text-sm tracking-[-0.2px] text-white/60 transition-colors hover:text-white">
                      See the {current.client} project
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </Link>
                  )}
                </motion.figure>
              )}
            </AnimatePresence>

            {clients.map((c, i) => {
              // flies in, drops the pin, then steps aside: next to its comment, or resting on its board
              const at = !seen
                ? { x: (c.pin.x + c.from.x) * z, y: (c.pin.y + c.from.y) * z }
                : active === null
                  ? { x: c.pin.x * z, y: c.pin.y * z }
                  : active === i
                    ? { x: c.pin.x * z + (phone ? 62 : -150), y: c.pin.y * z + (phone ? 22 : 70) }
                    : { x: (c.main.x + c.main.w * 0.2) * z, y: (c.main.y + c.main.h * 0.7) * z };
              const delay = active === null ? i * 0.25 : 0.15;
              return (
                <motion.div
                  key={c.client}
                  aria-hidden
                  initial={false}
                  animate={{ ...at, opacity: seen ? 1 : 0 }}
                  // two different curves, so it travels in an arc like a hand would
                  transition={calm ? { duration: 0 } : { x: { duration: 0.95, ease: [0.3, 0, 0.1, 1], delay }, y: { duration: 0.95, ease: [0.55, 0, 0.2, 1], delay }, opacity: { duration: 0.2, delay } }}
                  className="pointer-events-none absolute top-0 left-0 z-30"
                >
                  <motion.div style={{ scale: keep, transformOrigin: "0 0" }}>
                    <div className="drift" style={{ animationDelay: `${i * -1.7}s` }}>
                      <svg width="24" height="26" viewBox="0 0 20 22" className="absolute -top-0.5 -left-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]">
                        <path d="M2 2l15 7.2-6.7 1.9L7 18z" fill={c.color} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
                      </svg>
                      <span className="absolute top-[22px] left-[15px] rounded-full rounded-tl-[4px] px-2.5 py-1 text-[13px] leading-none font-medium tracking-[-0.2px] whitespace-nowrap" style={{ background: c.color, color: c.ink }}>
                        {c.tag}
                      </span>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>

        {/* like Figma's toolbar: jump to a client */}
        <div data-fixed className="absolute bottom-4 left-1/2 z-40 flex -translate-x-1/2 gap-0.5 rounded-xl border border-white/10 bg-[#2c2c2c] p-1 shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
          {clients.map((c, i) => (
            <button
              key={c.client}
              type="button"
              aria-pressed={active === i}
              onClick={() => open(i)}
              className={`relative flex items-center gap-1.5 rounded-lg px-2 py-2 text-[13px] md:gap-2 md:px-3 font-medium tracking-[-0.2px] whitespace-nowrap transition-colors ${active === i ? "text-white" : "text-white/55 hover:text-white"}`}
            >
              {active === i && <motion.span layoutId="testimonial-tab" transition={{ type: "spring", stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-lg bg-white/12" />}
              <span className="relative size-2 rounded-full" style={{ background: c.color }} />
              <span className="relative">{phone ? (c.short ?? c.client) : c.client}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
