"use client";

import Image from "next/image";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { CREATOR_STEPS, LOGIN } from "@/lib/content";
import { GOAL, ranking, START, TASKS } from "@/lib/game";
import { LevelBar, RankRow, Tick } from "./product-ui";
import { Button } from "./ui";

/**
 * The three pieces of the medal, base first. The pictures are cropped differently, so each says how wide
 * it is next to the base and where its own middle is; `rest` is how far down it sits when the medal is closed.
 */
const LAYERS = [
  { src: "/images/medal-base.webp", w: 1000, h: 892, size: 1, cx: 50, cy: 50, rest: 0.13, open: 1 },
  { src: "/images/medal-ring.webp", w: 840, h: 748, size: 1.006, cx: 50, cy: 50, rest: 0.065, open: 0 },
  { src: "/images/medal-top.webp", w: 1200, h: 1152, size: 1.2, cx: 54.2, cy: 63.6, rest: 0, open: -1 },
];

// Where each part happens along the scroll, from 0 to 1.
const OPEN = [0.1, 0.26];
const STEPS = [0.26, 0.45, 0.65, 0.86];
const CLOSE = [0.87, 0.96];

/** 1 while step i is the lit one, fading over a short stretch to the next. */
function useLit(p: MotionValue<number>, i: number) {
  const f = 0.025;
  return useTransform(p, [STEPS[i] - f, STEPS[i] + f, STEPS[i + 1] - f, STEPS[i + 1] + f], [0, 1, 1, 0]);
}

type Shared = { p: MotionValue<number>; spread: MotionValue<number>; px: MotionValue<number>; py: MotionValue<number> };

function Layer({ i, p, spread, px, py }: Shared & { i: number }) {
  const l = LAYERS[i];
  const lit = useLit(p, i);
  const showing = useTransform(p, [OPEN[1] - 0.05, OPEN[1], CLOSE[0], CLOSE[0] + 0.03], [0, 1, 1, 0]);
  // unlit layers step back while the steps are being read; otherwise all are at full strength
  const opacity = useTransform(() => 1 - showing.get() * (1 - lit.get()) * 0.62);
  const depth = 6 + (1 - l.open) * 7; // the badge follows the pointer more than the base does
  const transform = useMotionTemplate`translate3d(${useTransform(() => px.get() * depth)}px, calc(var(--gap) * ${useTransform(() => spread.get() * l.open)} + var(--medal) * ${useTransform(() => (1 - spread.get()) * l.rest)} + ${useTransform(() => py.get() * depth)}px), 0)`;
  return (
    <motion.div className="layer" style={{ transform, opacity }}>
      <div className="settle" style={{ "--from": `calc(var(--gap) * ${l.open * 0.7})` } as CSSProperties}>
        <Image
          src={l.src}
          width={l.w}
          height={l.h}
          alt=""
          loading="eager"
          sizes="(min-width: 900px) 36vw, 80vw"
          style={{ width: `calc(var(--medal) * ${l.size})`, transform: `translate(-${l.cx}%, -${l.cy}%)` }}
        />
      </div>
    </motion.div>
  );
}

const PIECE = "@container mx-auto mb-6 w-full max-w-[340px] min-[900px]:mx-0 min-[900px]:mb-8 min-[900px]:max-w-[460px]";

function MiniTask({ i, p }: { i: number; p: MotionValue<number> }) {
  const at = STEPS[0] + 0.05 + i * 0.045;
  const on = useTransform(p, [at, at + 0.012], [0, 1]);
  return (
    <p className="mt-[0.5em] flex h-[3em] items-center gap-[0.8em] rounded-[0.9em] bg-[#0a0d14] px-[1em] text-left whitespace-nowrap ring-1 ring-white/15 ring-inset first:mt-0">
      <Tick on={on} />
      {TASKS[i].label}
    </p>
  );
}

function MiniLevel({ p }: { p: MotionValue<number> }) {
  const fill = useTransform(p, [STEPS[1], STEPS[1] + 0.13], [0, START / GOAL]);
  const xp = useTransform(fill, (v) => `${Math.round((v * GOAL) / 10) * 10}`.replace(/(?=(\d{3})$)/, (_, __, at) => (at ? "," : "")));
  return (
    <div className="rounded-[1.4em] bg-black p-[1.5em] text-left shadow-[inset_0_0_2.2em_#1f6be0,inset_0_0_0.6em_#4d9dff,inset_0_-0.3em_1em_#7bd3ff]">
      <p className="mb-[0.7em] text-[1.9em] leading-none tracking-[-0.045em] tabular-nums"><motion.span>{xp}</motion.span> XP</p>
      <LevelBar fill={fill} />
    </div>
  );
}

const TOP = ranking(START);

/** What each step looks like in the app. */
function Piece({ i, p }: { i: number; p: MotionValue<number> }) {
  const pieces: ReactNode[] = [
    TASKS.map((t, k) => <MiniTask key={t.label} i={k} p={p} />),
    <MiniLevel key="level" p={p} />,
    <div key="rank" className="relative text-left">
      <RankRow place={1} who={TOP[0]} className="ring-1 ring-white/12 ring-inset" />
      <RankRow place={2} who={TOP[1]} className="mt-[0.5em] ring-1 ring-white/12 ring-inset" />
      <Image src="/images/usdc.webp" width={760} height={760} alt="" sizes="110px" className="absolute -top-[1em] -right-[0.8em] w-[5.6em] rotate-12" />
    </div>,
  ];
  return <div aria-hidden className={PIECE}><div className="text-[4.05cqw]">{pieces[i]}</div></div>;
}

function Step({ i, p }: { i: number; p: MotionValue<number> }) {
  const lit = useLit(p, i);
  return (
    <motion.li className="step" style={{ "--on": lit } as unknown as CSSProperties}>
      <Piece i={i} p={p} />
      <h3 className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em] min-[900px]:text-[2.25rem]">
        <span className="mr-3 text-sky tabular-nums">{i + 1}</span>
        {CREATOR_STEPS[i].title}
      </h3>
      <p className="lede mx-auto mt-3 max-w-[30rem] min-[900px]:mx-0">{CREATOR_STEPS[i].body}</p>
    </motion.li>
  );
}

export function MedalScene() {
  const ref = useRef<HTMLElement>(null);
  const calm = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 260, damping: 42, restDelta: 0.0002 });

  const spread = useTransform(p, [...OPEN, ...CLOSE], [0, 1, 1, calm ? 1 : 0]);
  // the medal waits low in the hero, moves aside for the steps, and closes in the middle of the screen
  const aside = useTransform(p, [...OPEN, ...CLOSE], [0, 1, 1, 0]);
  const waiting = useTransform(p, OPEN, [1, 0]);
  const pose = useMotionTemplate`translate3d(calc(var(--open-x) * ${aside}), calc(var(--rest-y) * ${waiting} + var(--open-y) * ${aside}), 0) scale(calc(1 + (var(--open-scale) - 1) * ${aside}))`;

  const introOut = useTransform(p, [0.02, 0.1], [1, 0]);
  const introY = useTransform(p, [0, 0.1], [0, calm ? 0 : -90]);
  const introOn = useTransform(p, (v) => (v > 0.09 ? "hidden" : "visible"));
  const stepsIn = useTransform(p, [OPEN[1] - 0.05, OPEN[1], CLOSE[0], CLOSE[0] + 0.03], [0, 1, 1, 0]);
  const light = useTransform(p, [0, 0.2, 0.86, 0.95, 1], [1, 0.38, 0.38, 1, 0.7]);
  const leftX = useTransform(p, [0, 0.22], ["0%", calm ? "0%" : "-75%"]);
  const rightX = useTransform(p, [0, 0.22], ["0%", calm ? "0%" : "75%"]);
  const sides = useTransform(p, [0.1, 0.22], [1, 0]);
  const flash = useTransform(p, [CLOSE[1] - 0.04, CLOSE[1], 1], [0, 1, 0.55]);

  // the medal leans towards the mouse
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 90, damping: 18 });
  const py = useSpring(my, { stiffness: 90, damping: 18 });

  return (
    <section
      ref={ref}
      className="scene"
      onPointerMove={(e) => {
        if (calm || e.pointerType !== "mouse") return;
        mx.set((e.clientX / innerWidth) * 2 - 1);
        my.set((e.clientY / innerHeight) * 2 - 1);
      }}
    >
      <div id="how" className="absolute top-[112svh] min-[900px]:top-[126svh]" />
      <div className="stage">
        <motion.div aria-hidden className="absolute inset-0" style={{ opacity: light }}>
          <div className="light-on absolute inset-0">
            <div className="beams absolute inset-0" />
            <div className="shafts absolute top-0 left-1/2 h-[72%] w-[min(520px,92vw)] -translate-x-1/2" />
            <div className="dots absolute inset-0" />
          </div>
        </motion.div>
        <div aria-hidden className="absolute inset-0 bg-[url(/images/stars.webp)] bg-[length:900px] opacity-70" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-ink" />

        <motion.div aria-hidden className="absolute top-[26%] left-[max(-28vw,-330px)] w-[min(52vw,560px)] max-[899px]:top-[44%]" style={{ x: leftX, opacity: sides }}>
          <Image src="/images/medal-base.webp" width={1000} height={892} alt="" loading="eager" sizes="40vw" className="h-auto w-full" />
        </motion.div>
        <motion.div aria-hidden className="absolute -top-[24%] right-[max(-32vw,-320px)] w-[min(56vw,600px)] max-[899px]:-top-[8%]" style={{ x: rightX, opacity: sides }}>
          <Image src="/images/medal-base.webp" width={1000} height={892} alt="" loading="eager" sizes="40vw" className="h-auto w-full" />
        </motion.div>

        <motion.div aria-hidden className="absolute top-1/2 left-1/2" style={{ transform: pose }}>
          <motion.div
            className="absolute size-[calc(var(--medal)*2.6)] -translate-1/2 bg-[radial-gradient(closest-side,rgb(90_165_255/0.55),transparent)]"
            style={{ opacity: flash }}
          />
          {LAYERS.map((l, i) => (
            <Layer key={l.src} i={i} p={p} spread={spread} px={px} py={py} />
          ))}
        </motion.div>

        <motion.div
          className="absolute inset-x-5 top-[clamp(104px,15svh,170px)] text-center"
          style={{ opacity: introOut, y: introY, visibility: introOn }}
        >
          <h1 className="text-[min(8.8vw,10svh,5.75rem)] leading-[1.02] font-medium tracking-[-0.045em]">
            <span className="block">Where creators </span>
            <span className="block">grow, rank and earn.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-[34rem] text-[1.0625rem] leading-normal text-pretty text-[#dbe8fb] min-[900px]:text-lg">
            Finish daily tasks, earn XP, climb the leaderboard, and get paid in USDC for real performance.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3 max-[359px]:*:px-4 max-[359px]:*:text-[15px]">
            <Button href={LOGIN}>Start your journey</Button>
            <Button href="#business" look="quiet">I’m a business</Button>
          </div>
        </motion.div>

        <motion.div className="pointer-events-none absolute inset-0" style={{ opacity: stepsIn }}>
          <h2 className="title absolute inset-x-5 top-[clamp(64px,10svh,100px)] text-center min-[900px]:left-[54vw] min-[900px]:text-left">How Zerra works</h2>
          <ol className="steps">
            {CREATOR_STEPS.map((s, i) => (
              <Step key={s.title} i={i} p={p} />
            ))}
          </ol>
        </motion.div>
      </div>
    </section>
  );
}
