"use client";

import Image from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { STEPS } from "@/lib/content";
import { Process } from "../process";

// timeline, in screens of scrolling
const STEP = 0.6;
const SHIP = STEP * (STEPS.length - 1); // the last step starts here
const IGNITE = SHIP + 0.15;
const LIFT = SHIP + 0.45;
const GONE = LIFT + 1.05;
const TOTAL = GONE + 0.45;

// fixed pseudo-random stars, the same on server and browser
const STARS = Array.from({ length: 170 }, (_, i) => {
  const r = (n: number) => {
    const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  return { x: (r(1) * 1600).toFixed(1), y: (r(2) * 1400).toFixed(1), s: (0.8 + r(3) * 1.7).toFixed(2), o: (0.35 + r(4) * 0.65).toFixed(2) };
});

const SMOKE = [
  { x: -150, s: 1.1, d: 0 }, { x: 150, s: 1.15, d: 0.03 }, { x: -70, s: 0.85, d: 0.06 }, { x: 80, s: 0.9, d: 0.02 }, { x: 0, s: 1.2, d: 0.08 }, { x: -250, s: 0.8, d: 0.1 }, { x: 250, s: 0.75, d: 0.12 },
];

function Puff({ c, t }: { c: (typeof SMOKE)[number]; t: MotionValue<number> }) {
  const a = IGNITE + c.d;
  const scale = useTransform(t, [a, LIFT + 0.7], [0.15, c.s * 1.5]);
  const opacity = useTransform(t, [a, a + 0.15, LIFT + 0.2, LIFT + 0.75], [0, 0.95, 0.8, 0]);
  const x = useTransform(t, [a, LIFT + 0.7], [c.x * 0.15, c.x]);
  return (
    <motion.span
      style={{ x, scale, opacity }}
      className="absolute bottom-[-90px] left-1/2 -ml-[130px] size-[260px] rounded-full bg-[radial-gradient(circle,rgba(255,214,184,0.95)_0%,rgba(255,150,90,0.5)_40%,rgba(255,120,60,0)_70%)]"
    />
  );
}

function Step({ s, i, t }: { s: (typeof STEPS)[number]; i: number; t: MotionValue<number> }) {
  const a = i * STEP;
  const last = i === STEPS.length - 1;
  const b = last ? LIFT + 0.25 : a + STEP;
  const opacity = useTransform(t, i === 0 ? [a, b - 0.12, b] : [a, a + 0.12, b - 0.12, b], i === 0 ? [1, 1, 0] : [0, 1, 1, 0]);
  const y = useTransform(t, i === 0 ? [a, b - 0.12, b] : [a, a + 0.14, b - 0.12, b], i === 0 ? [0, 0, -40] : [50, 0, 0, -40]);
  return (
    <motion.li style={{ opacity, y }} className="absolute inset-x-0 top-0 flex flex-col gap-3 md:gap-4">
      <span className="text-sm text-white/80 tabular-nums">
        {i + 1} / {STEPS.length}
      </span>
      <h3 className="text-[64px] leading-[0.95] font-medium tracking-[-3.4px] md:text-[clamp(80px,10vw,150px)] md:tracking-[-0.05em]">{s.name}</h3>
      <p className="max-w-[420px] text-lg leading-snug tracking-[-0.4px] text-white/90 md:text-[22px]">{s.line}</p>
      {s.name === "Build" && (
        <p className="max-w-[420px] text-[15px] leading-snug text-white/75">
          Design only? This step becomes Handoff: your developers get organised files, a prototype and clear notes.
        </p>
      )}
    </motion.li>
  );
}

/** Each step's object floats beside the rocket, then gets loaded into it. */
function Cargo({ s, i, t }: { s: (typeof STEPS)[number]; i: number; t: MotionValue<number> }) {
  const a = i * STEP;
  const b = a + STEP;
  const k = useTransform(t, [b - 0.28, b], [0, 1]); // 0 = floating, 1 = inside the rocket
  const transform = useTransform(k, (v) => `translate(calc(var(--dx) * ${v}), calc(var(--dy) * ${v})) scale(${1 - v * 0.88}) rotate(${v * 50}deg)`);
  const opacity = useTransform(t, i === 0 ? [a, b - 0.05, b] : [a, a + 0.14, b - 0.05, b], i === 0 ? [1, 1, 0] : [0, 1, 1, 0]);
  return (
    <motion.div
      style={{ transform, opacity }}
      className="absolute bottom-[15svh] left-[6vw] size-[27vw] [--dx:29vw] [--dy:-10svh] md:bottom-auto md:top-[24svh] md:left-[50%] md:size-[clamp(120px,13vw,200px)] md:[--dx:15vw] md:[--dy:6svh]"
    >
      <Image src={s.image} alt="" fill sizes="200px" className="object-contain" />
    </motion.div>
  );
}

export function ProcessLaunch() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const t = useTransform(scrollYProgress, (v) => v * TOTAL);

  const sunset = useTransform(t, [STEP * 0.8, SHIP - 0.3], [1, 0]);
  const dusk = useTransform(t, [STEP * 1.5, SHIP, LIFT + 0.6], [1, 1, 0]);
  const stars = useTransform(t, [STEP * 2, LIFT], [0, 1]);
  const starsY = useTransform(t, [LIFT, TOTAL], ["0svh", "55svh"]);
  const ground = useTransform(t, [LIFT, LIFT + 0.85], ["0svh", "70svh"]);
  const rocketY = useTransform(t, [LIFT, LIFT + 0.35, GONE], ["0svh", "-9svh", "-125svh"]);
  const rumble = useTransform(t, (v) => (v > IGNITE && v < GONE ? Math.sin(v * 260) * 3 : 0));
  const flame = useTransform(t, [IGNITE, LIFT, LIFT + 0.4], [0, 0.55, 1.15]);
  const flameOn = useTransform(t, (v) => (v > IGNITE && v < GONE ? "visible" : "hidden"));
  const smokeOn = useTransform(t, (v) => (v > IGNITE && v < LIFT + 0.8 ? "visible" : "hidden"));
  const live = useTransform(t, [GONE - 0.35, GONE], [0, 1]);
  const liveY = useTransform(t, [GONE - 0.35, GONE], [60, 0]);
  const rail = useTransform(t, [0, SHIP + STEP], [0, 1]);
  const railOpacity = useTransform(t, [LIFT, LIFT + 0.25], [1, 0]);

  return (
    <>
      <section id="process" className="motion-reduce:hidden">
        <div ref={ref} className="relative" style={{ height: `${(TOTAL + 1) * 100}svh` }}>
          <div className="sticky top-0 h-svh overflow-clip bg-ink">
            {/* sky: night underneath, dusk and sunset fade off it */}
            <motion.svg aria-hidden style={{ opacity: stars, y: starsY }} viewBox="0 0 1600 1400" preserveAspectRatio="xMidYMid slice" className="absolute inset-x-0 -top-[60svh] h-[165svh] w-full will-change-transform">
              {STARS.map((s, i) => (
                <circle key={i} cx={s.x} cy={s.y} r={s.s} opacity={s.o} fill="#fff" />
              ))}
            </motion.svg>
            <motion.div aria-hidden style={{ opacity: dusk }} className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(13,13,13,0)_0%,rgba(46,18,40,0.55)_45%,#7a2416_82%,#b83c10_100%)]" />
            <motion.div aria-hidden style={{ opacity: sunset }} className="absolute inset-0 bg-[linear-gradient(to_bottom,#0d0d0d_0%,#3a120a_22%,#a8330a_50%,#ff6a13_76%,#ffb066_100%)]" />

            {/* ground drops away at lift-off */}
            <motion.div aria-hidden style={{ y: ground }} className="absolute top-[87svh] left-1/2 h-[60svh] w-[240vw] -translate-x-1/2 rounded-[50%] bg-[#0d0806] shadow-[0_-2px_0_rgba(255,140,70,0.45)] md:w-[170vw]" />

            {/* rocket */}
            <motion.div aria-hidden style={{ y: rocketY, x: rumble }} className="absolute bottom-[10.5svh] left-[62%] h-[40svh] w-[19.5svh] will-change-transform md:left-[68%] md:h-[60svh] md:w-[29.25svh]">
              <motion.div style={{ visibility: flameOn, scaleY: flame, transformOrigin: "50% 0%" }} className="absolute top-[97%] left-1/2 h-[42%] w-[38%] -translate-x-1/2">
                <div className="flame size-full rounded-[50%_50%_50%_50%/12%_12%_88%_88%] bg-[linear-gradient(to_bottom,#fff_0%,#ffe08a_18%,#ff8a1f_50%,rgba(254,87,4,0)_100%)]" />
              </motion.div>
              <Image src="/images/v2/rocket.webp" alt="" fill sizes="(min-width: 768px) 30vh, 20vh" className="object-contain" />
            </motion.div>
            <motion.div aria-hidden style={{ visibility: smokeOn }} className="absolute bottom-[10.5svh] left-[62%] h-0 w-[19.5svh] md:left-[68%] md:w-[29.25svh]">
              {SMOKE.map((c, i) => (
                <Puff key={i} c={c} t={t} />
              ))}
            </motion.div>
            <div aria-hidden>
              {STEPS.slice(0, -1).map((s, i) => (
                <Cargo key={s.name} s={s} i={i} t={t} />
              ))}
            </div>

            {/* copy */}
            <div className="absolute inset-x-6 top-[13svh] md:inset-x-auto md:top-0 md:bottom-0 md:left-[max(5vw,48px)] md:flex md:w-[42%] md:flex-col md:justify-center">
              <motion.h2 style={{ opacity: railOpacity }} className="mb-6 text-xl font-medium tracking-[-0.6px] md:mb-10 md:text-2xl">
                How we get there
              </motion.h2>
              <ol className="relative h-[270px] md:h-[360px]">
                {STEPS.map((s, i) => (
                  <Step key={s.name} s={s} i={i} t={t} />
                ))}
              </ol>
            </div>
            <motion.div aria-hidden style={{ opacity: railOpacity }} className="absolute top-1/2 right-4 h-40 w-0.5 -translate-y-1/2 overflow-hidden rounded bg-white/25 md:right-8">
              <motion.span style={{ scaleY: rail }} className="absolute inset-0 origin-top bg-white" />
            </motion.div>
            <motion.p style={{ opacity: live, y: liveY }} className="pointer-events-none absolute inset-x-0 top-[40%] text-center text-[56px] leading-none font-medium tracking-[-3px] md:text-[clamp(90px,11vw,170px)] md:tracking-[-0.05em]">
              You&apos;re <span className="font-normal text-[#fe5704] italic">live.</span>
            </motion.p>
          </div>
        </div>
      </section>
      {/* calm version for people who turn animations off */}
      <div className="hidden motion-reduce:block">
        <Process id="process-steps" />
      </div>
    </>
  );
}
