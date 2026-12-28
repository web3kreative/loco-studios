"use client";

import { motion, MotionConfig, useInView, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { FEATURES } from "@/lib/content";
import { ranking, START, type Player } from "@/lib/game";
import { useGame } from "./game";
import { Face, RankRow, Spark, You } from "./product-ui";

/** Holds a value back until its card is on screen, so nobody misses the change they caused. */
function useWhenSeen<T>(ref: RefObject<HTMLElement | null>, value: T, first: T, wait: number) {
  const [shown, setShown] = useState(first);
  const seen = useInView(ref, { amount: 0.6 });
  useEffect(() => {
    if (!seen) return;
    const id = setTimeout(() => setShown(value), wait);
    return () => clearTimeout(id);
  }, [seen, value, wait]);
  return shown;
}

function Words({ title, body, className = "" }: { title: string; body: ReactNode; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <h3 className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em] text-balance min-[900px]:text-[2.125rem]">{title}</h3>
      <p className="mt-2.5 max-w-[25rem] text-[1.0625rem] leading-normal text-pretty text-[#c9d8f2]">{body}</p>
    </div>
  );
}

const DAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];

function Streak() {
  const ref = useRef<HTMLDivElement>(null);
  const { finished } = useGame();
  const today = useWhenSeen(ref, finished, false, 900);
  const count = today ? 4 : 3;
  const pop = { type: "spring", duration: 0.55, bounce: 0.4 } as const;
  return (
    <div className="ribs flex min-h-[500px] flex-col overflow-hidden rounded-[32px] p-6 min-[900px]:p-9">
      <Words {...FEATURES.streak} />
      <div ref={ref} className="@container relative mx-auto my-auto w-full max-w-[480px] pt-10">
        <div className="relative overflow-hidden rounded-[1.5em] bg-[linear-gradient(150deg,#0c5cc0,#0650b4_55%,#2f86ee)] p-[1.3em] text-[4.3cqw] shadow-[0_2em_3.5em_rgb(0_12_60/0.55),inset_0_0_0_1px_rgb(255_255_255/0.2)]">
          <svg aria-hidden viewBox="0 0 100 120" className="absolute -top-[1em] -right-[0.5em] w-[8.5em]"><path fill="#e6f2ff" d="M52 0h48L82 44h22L44 120l14-52H30Z" /></svg>
          <p className="relative text-[2.2em] leading-none font-medium tracking-[-0.03em]">{count}-day streak</p>
          <p className="relative mt-[0.7em] text-[1.05em]">You’re doing really great, Akin</p>
          <ul className="relative mt-[1.5em] grid grid-cols-7 rounded-[1.2em] bg-[#0b4796] px-[0.5em] py-[1.1em] text-center text-[0.95em]">
            {DAYS.map((d, i) => (
              <li key={d}>
                <span className="relative mx-auto grid size-[2.3em] place-items-center rounded-full ring-1 ring-white/75">
                  {i === 3 && !today && (
                    <svg viewBox="0 0 24 24" aria-hidden className="size-[1.5em]" fill="#fff"><path d="M12.5 1c.6 4 5.5 6.5 5.5 12.8A6.2 6.2 0 0 1 11.8 20 6 6 0 0 1 6 14c0-2.6 1.3-4 2.3-5.4.3 1.5.9 2.3 1.8 2.8C9.8 7 10.3 3.5 12.5 1Z" /></svg>
                  )}
                  {i < count && (
                    <motion.span className="absolute inset-0 grid place-items-center rounded-full bg-white text-[#0b1f45]" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true, amount: 1 }} transition={{ ...pop, delay: i < 3 ? 0.15 + i * 0.14 : 0 }}>
                      <svg viewBox="0 0 24 24" aria-hidden className="size-[1.35em]" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5.5 12.5 4.3 4.3L18.5 8" /></svg>
                    </motion.span>
                  )}
                </span>
                <span className="mt-[0.6em] block">{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

const MEDALS = ["#e5a63a", "#a9b3c9", "#bf7241"];
const HEIGHTS = ["13.6em", "10.4em", "8.8em"];

function Column({ place, who, p }: { place: number; who: Player; p: MotionValue<number> }) {
  const calm = useReducedMotion();
  // third place rises first, first place last
  const from = 0.12 + (2 - place) * 0.16;
  const y = useTransform(p, [from, from + 0.45], [calm ? "0%" : "105%", "0%"]);
  return (
    <motion.li className="flex flex-col items-center justify-end" style={{ y, order: [2, 1, 3][place] }}>
      <motion.div key={who.name} layoutId={`podium-${who.name}`} transition={{ type: "spring", duration: 0.9, bounce: 0.2 }} className="flex flex-col items-center pb-[0.9em]">
        <span className="relative">
          <Face who={who} className="size-[4.6em] ring-[0.2em] ring-[#05070d]" />
          <svg aria-hidden viewBox="0 0 24 24" className="absolute -top-[0.55em] -right-[0.7em] size-[2.4em]"><circle cx="12" cy="12" r="11" fill={MEDALS[place]} stroke="#fff" strokeWidth="1.3" /><path fill="#fff" d="m12 6.2 1.7 3.8 4.1.4-3.1 2.7.9 4-3.6-2.1-3.6 2.1.9-4-3.1-2.7 4.1-.4Z" /></svg>
        </span>
        <span className="mt-[0.7em] flex items-center gap-[0.4em] leading-tight font-medium whitespace-nowrap">{who.you ? "Akin" : who.name}{who.you && <You />}</span>
        <span className="mt-[0.3em] flex items-center gap-[0.3em] leading-tight text-white/75 tabular-nums"><Spark />{who.xp.toLocaleString("en-US")}</span>
      </motion.div>
      <div className="relative w-full" style={{ height: HEIGHTS[place] }}>
        <span className="absolute inset-x-0 top-0 h-[2em] bg-[#30476a] [clip-path:polygon(9%_0,91%_0,100%_100%,0_100%)]" />
        <span className="absolute inset-x-0 top-[1.95em] bottom-0 bg-[linear-gradient(#22344f,#0b1322)]" />
        <span className="absolute inset-x-0 top-[0.9em] text-center text-[3.6em] leading-none font-semibold tracking-tight text-[#5b72ad]">{place + 1}</span>
      </div>
    </motion.li>
  );
}

const NTH = ["1st", "2nd", "3rd", "4th", "5th"];

function Leaderboard() {
  const ref = useRef<HTMLDivElement>(null);
  const { xp } = useGame();
  const shown = useWhenSeen(ref, xp, START, 900);
  const people = ranking(shown);
  const mine = people.findIndex((x) => x.you);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end 0.85"] });
  const p = useSpring(scrollYProgress, { stiffness: 200, damping: 36 });
  return (
    <div className="ribs flex flex-col overflow-hidden rounded-[32px] pt-6 min-[900px]:pt-9">
      <Words
        {...FEATURES.leaderboard}
        className="px-6 min-[900px]:px-9"
        body={<>{FEATURES.leaderboard.body} {mine === 3 ? <>You’re 4th here. <a href="#tasks" className="py-1 text-white underline decoration-white/50 underline-offset-4 hover:decoration-white">Finish today’s tasks</a> to climb.</> : `You’re ${NTH[mine]} now.`}</>}
      />
      <div ref={ref} className="@container relative mt-auto pt-8">
        <div className="text-[clamp(13px,2.55cqw,17px)]">
          <ol className="mx-auto grid max-w-[33em] grid-cols-3 px-[1em]">
            {people.slice(0, 3).map((who, i) => <Column key={i} place={i} who={who} p={p} />)}
          </ol>
          <ol start={4} className="relative -mt-[2.2em] grid gap-[0.7em] rounded-t-[1.8em] bg-[#0d1017] p-[1em] pb-[1.2em] min-[900px]:mx-[2em]">
            {people.slice(3).map((who, i) => (
              <motion.li key={who.name} layoutId={`row-${who.name}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ type: "spring", duration: 0.9, bounce: 0.15 }}>
                <RankRow place={i + 4} who={who} />
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

const POSTS = [
  { by: "Sarah Captain", title: "My Creative Journey", face: "/images/sarah.webp", line: "#7df08c", under: "#1c6a2c" },
  { by: "Adam Captain", title: "My Design Journey", face: "/images/adam.webp", line: "#ff8f8f", under: "#7a2730" },
  { by: "Adam Captain", title: "Crypto Update", face: "/images/adam.webp", line: "#ff8f8f", under: "#7a2730" },
];

function Post({ post, i, p }: { post: (typeof POSTS)[number]; i: number; p: MotionValue<number> }) {
  const calm = useReducedMotion();
  const x = useTransform(p, [0.05 + i * 0.1, 0.65 + i * 0.1], [calm ? "0%" : `${34 + i * 16}%`, "0%"]);
  const draw = useTransform(p, [0.4 + i * 0.1, 0.8 + i * 0.1], [calm ? 1 : 0, 1]);
  return (
    <motion.li style={{ x }} className={`relative overflow-hidden rounded-[1.4em] bg-[radial-gradient(48%_120%_at_0%_100%,#cbb2ff,#7a4fe0_30%,transparent)] bg-[#030207] shadow-[0_1.5em_3em_rgb(10_0_40/0.45),inset_0_0_0_0.11em_rgb(255_255_255/0.22)] ${i === 1 ? "min-[900px]:ml-[6%]" : i === 2 ? "min-[900px]:mr-[6%]" : ""}`}>
      <svg aria-hidden viewBox="0 0 160 130" preserveAspectRatio="none" fill="none" className="absolute inset-y-0 right-0 h-full w-[24%] @min-[480px]:w-[34%]">
        <path d="M20 0V130M110 0V130" stroke="#fff" strokeOpacity=".22" strokeDasharray="7 7" vectorEffect="non-scaling-stroke" />
        <motion.path d="M12 130C48 104 56 22 84 22S118 112 160 108V130Z" fill={post.under} style={{ opacity: useTransform(draw, (v) => v * 0.55) }} />
        <motion.path d="M12 130C48 104 56 22 84 22S118 112 160 108" stroke={post.line} strokeWidth="2.5" vectorEffect="non-scaling-stroke" style={{ pathLength: draw }} />
      </svg>
      <div className="relative flex items-center gap-[1.2em] p-[1.5em]">
        <Image src={post.face} width={192} height={192} alt="" sizes="120px" className="size-[5em] shrink-0 rounded-[1em] object-cover" />
        <div className="min-w-0">
          <p className="text-[0.95em] text-white/75">{post.by}</p>
          <p className="mt-[0.15em] max-w-[76%] text-[1.3em] leading-tight tracking-[-0.03em] @min-[480px]:max-w-none @min-[480px]:text-[1.4em]">{post.title}</p>
          <p className="mt-[0.6em] inline-block rounded-full bg-[#0f3d1b] px-[0.8em] py-[0.25em] text-[0.8em] text-[#a5f3b7]">Top 100</p>
        </div>
      </div>
    </motion.li>
  );
}

function Trending() {
  const ref = useRef<HTMLUListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end 0.8"] });
  const p = useSpring(scrollYProgress, { stiffness: 200, damping: 36 });
  return (
    <div className="ribs ribs-violet grid gap-10 overflow-hidden rounded-[32px] p-6 min-[900px]:col-span-2 min-[900px]:grid-cols-[1fr_1.35fr] min-[900px]:p-9">
      <Words {...FEATURES.trending} />
      <div className="@container relative min-[900px]:py-6">
        <ul ref={ref} className="grid gap-[0.8em] text-[clamp(13px,2.7cqw,17px)]">
          {POSTS.map((post, i) => <Post key={post.title} post={post} i={i} p={p} />)}
        </ul>
      </div>
    </div>
  );
}

export function Features() {
  return (
    <section id="features" className="relative py-20 min-[900px]:py-28">
      <div className="shell">
        <h2 className="title max-w-[15ch]">Built to keep you posting</h2>
        <p className="lede mt-5 max-w-[32rem]">Show up every day, see where you stand, and know what to post next.</p>
        <MotionConfig reducedMotion="user">
          <div className="mt-12 grid gap-4 min-[900px]:mt-16 min-[900px]:grid-cols-[1fr_1.25fr] min-[900px]:gap-5">
            <Streak />
            <Leaderboard />
            <Trending />
          </div>
        </MotionConfig>
      </div>
    </section>
  );
}
