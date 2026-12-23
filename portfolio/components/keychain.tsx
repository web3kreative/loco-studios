"use client";

import Image from "next/image";
import { animate, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";

// Stage the keychain is laid out on (same size as the old flat image), scaled to fit.
const STAGE_W = 897;
const STAGE_H = 504;
const RING = { w: 126, h: 120, x: 448, y: 0 }; // x = ring centre
const RING_CENTRE_Y = RING.y + RING.h / 2;

// Charms left → right. w/h = display size, ax = where the chain sits across the top (0–1),
// angle = where the chain leaves the ring, rest = how far the charm hangs out to the side.
const CHARMS = [
  { id: "cursor", label: "Cursor", w: 88, h: 250, ax: 0.417, angle: -52, rest: 40 },
  { id: "figma", label: "Figma", w: 101, h: 235, ax: 0.501, angle: -32, rest: 24 },
  { id: "person", label: "Person", w: 96, h: 290, ax: 0.497, angle: -12, rest: 8 },
  { id: "tag", label: "Intentional tag", w: 45, h: 380, ax: 0.494, angle: 8, rest: -6, z: 2 },
  { id: "keys", label: "Keyboard keys", w: 67, h: 300, ax: 0.495, angle: 28, rest: -22 },
  { id: "sun", label: "Sun tile", w: 111, h: 255, ax: 0.495, angle: 50, rest: -46 },
] as const;

// where each charm's visible body starts and ends in its image (the rest is chain and empty space)
const BODY: Record<string, string> = { cursor: "47% 0 8%", figma: "36% 0 6%", person: "49% 0 1%", tag: "12% 0 0", keys: "44% 0 0", sun: "55% 0 0" };
const TANGLE = [-75, 58, -50, 46, -64, 80]; // starting angles when tangled
const R = 52; // radius where chains leave the ring

type Knock = (velocity: number) => void;

function Charm({
  c,
  sway,
  register,
  onTap,
  onSelect,
  muted = false,
  tangle = 0,
}: {
  c: (typeof CHARMS)[number];
  sway: MotionValue<number>;
  register: (fn: Knock) => void;
  onTap: (velocity: number) => void;
  onSelect?: (id: string, el: HTMLElement) => void;
  muted?: boolean;
  tangle?: number;
}) {
  const knock = useMotionValue(tangle);
  const rotate = useTransform(() => c.rest + sway.get() + knock.get());

  useEffect(() => {
    register((v) => animate(knock, 0, { type: "spring", stiffness: 45, damping: 2.6, velocity: knock.getVelocity() + v }));
  }, [knock, register]);

  // starts out of place and swings into its spot
  useEffect(() => {
    if (tangle) animate(knock, 0, { type: "spring", stiffness: 40, damping: 4, delay: 0.5 });
  }, [knock, tangle]);

  const rad = (c.angle * Math.PI) / 180;
  const anchorX = RING.x + R * Math.sin(rad);
  const anchorY = RING_CENTRE_Y + R * Math.cos(rad) * 0.9;

  const tap = (e: PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    const side = Math.max(-1, Math.min(1, ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) || 0));
    // pushing the right side swings the bottom left (positive rotation) and vice versa
    onTap((side >= 0 ? 1 : -1) * (260 + Math.abs(side) * 220));
  };

  return (
    <motion.div
      role="button"
      aria-label={onSelect ? c.label : `Swing the ${c.label} charm`}
      onPointerDown={tap}
      onClick={onSelect && ((e) => onSelect(c.id, e.currentTarget))}
      style={{
        rotate,
        left: anchorX - c.w * c.ax,
        top: anchorY,
        width: c.w,
        height: c.h,
        zIndex: "z" in c ? c.z : 1,
        transformOrigin: `${c.ax * 100}% 0%`,
      }}
      whileHover={{ scale: 1.03 }}
      className={`absolute touch-manipulation select-none ${onSelect ? "pointer-events-none" : "before:absolute before:inset-y-0 before:-inset-x-3 before:content-['']"}`}
    >
      {/* as a menu, only the charm itself takes taps, so neighbours don't steal them */}
      {onSelect && <span className="pointer-events-auto absolute" style={{ inset: BODY[c.id] }} />}
      <Image src={`/images/charms/${c.id}.webp`} alt="" fill sizes={`${c.w * 2}px`} className={`pointer-events-none object-contain ${onSelect ? "transition-[filter,opacity] duration-300" : ""} ${muted ? "opacity-40 grayscale" : ""}`} draggable={false} />
    </motion.div>
  );
}

/** A keychain where each charm swings on its own chain when tapped. */
export function Keychain({
  sway,
  onSelect,
  active = null,
  tangled = false,
}: {
  sway: MotionValue<number>;
  onSelect?: (id: string, el: HTMLElement) => void;
  active?: string | null;
  tangled?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const knocks = useRef<Knock[]>([]);
  const ringKnock = useMotionValue(0);
  const ringRotate = useTransform(() => sway.get() * 0.4 + ringKnock.get());

  useEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / STAGE_W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const hit = (i: number, v: number) => {
    knocks.current.forEach((k, j) => {
      const d = Math.abs(i - j);
      k(d === 0 ? v : v * (d === 1 ? 0.3 : 0.1)); // neighbours jiggle a little
    });
    animate(ringKnock, 0, { type: "spring", stiffness: 120, damping: 6, velocity: ringKnock.getVelocity() + v * 0.15 });
  };

  return (
    <div ref={box} className="relative aspect-[897/504] w-full">
      <div className="absolute top-0 left-0" style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
        {CHARMS.map((c, i) => (
          <Charm
            key={c.id}
            c={c}
            sway={sway}
            register={(fn) => (knocks.current[i] = fn)}
            onTap={(v) => hit(i, v)}
            onSelect={onSelect}
            muted={active !== null && active !== c.id}
            tangle={tangled ? TANGLE[i] : 0}
          />
        ))}
        <motion.div
          style={{ rotate: ringRotate, left: RING.x - RING.w / 2, top: RING.y, width: RING.w, height: RING.h, zIndex: 3 }}
          className="pointer-events-none absolute"
        >
          <Image src="/images/charms/ring.webp" alt="" fill sizes="252px" priority className="object-contain" />
        </motion.div>
      </div>
    </div>
  );
}
