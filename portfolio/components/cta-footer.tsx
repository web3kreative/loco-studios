"use client";

import { motion, useReducedMotion } from "motion/react";
import { LINKS } from "@/lib/content";
import { CallButtons } from "./ui";
import { Wordmark } from "./wordmark";

const ease = [0.16, 1, 0.3, 1] as const;

// X from Bootstrap Icons (MIT), as in Figma. Telegram and Behance from Simple Icons (CC0).
const SOCIALS = [
  {
    label: "X (Twitter)",
    href: LINKS.x,
    size: 16,
    box: 16,
    path: "M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865z",
  },
  {
    label: "Telegram",
    href: LINKS.telegram,
    size: 24,
    path: "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z",
  },
  {
    label: "Behance",
    href: LINKS.behance,
    size: 24,
    path: "M16.969 16.927a2.561 2.561 0 0 0 1.901.677 2.501 2.501 0 0 0 1.531-.475c.362-.235.636-.584.779-.99h2.585a5.091 5.091 0 0 1-1.9 2.896 5.292 5.292 0 0 1-3.091.88 5.839 5.839 0 0 1-2.284-.433 4.871 4.871 0 0 1-1.723-1.211 5.657 5.657 0 0 1-1.08-1.874 7.057 7.057 0 0 1-.383-2.393c-.005-.8.129-1.595.396-2.349a5.313 5.313 0 0 1 5.088-3.604 4.87 4.87 0 0 1 2.376.563c.661.362 1.231.87 1.668 1.485a6.2 6.2 0 0 1 .943 2.133c.194.821.263 1.666.205 2.508h-7.699c-.063.79.184 1.574.688 2.187ZM6.947 4.084a8.065 8.065 0 0 1 1.928.198 4.29 4.29 0 0 1 1.49.638c.418.303.748.711.958 1.182.241.579.357 1.203.341 1.83a3.506 3.506 0 0 1-.506 1.961 3.726 3.726 0 0 1-1.503 1.287 3.588 3.588 0 0 1 2.027 1.437c.464.747.697 1.615.67 2.494a4.593 4.593 0 0 1-.423 2.032 3.945 3.945 0 0 1-1.163 1.413 5.114 5.114 0 0 1-1.683.807 7.135 7.135 0 0 1-1.928.259H0V4.084h6.947Zm-.235 12.9c.308.004.616-.029.916-.099a2.18 2.18 0 0 0 .766-.332c.228-.158.411-.371.534-.619.142-.317.208-.663.191-1.009a2.08 2.08 0 0 0-.642-1.715 2.618 2.618 0 0 0-1.696-.505h-3.54v4.279h3.471Zm13.635-5.967a2.13 2.13 0 0 0-1.654-.619 2.336 2.336 0 0 0-1.163.259 2.474 2.474 0 0 0-.738.62 2.359 2.359 0 0 0-.396.792c-.074.239-.12.485-.137.734h4.769a3.239 3.239 0 0 0-.679-1.785l-.002-.001Zm-13.813-.648a2.254 2.254 0 0 0 1.423-.433c.399-.355.607-.88.56-1.413a1.916 1.916 0 0 0-.178-.891 1.298 1.298 0 0 0-.495-.533 1.851 1.851 0 0 0-.711-.274 3.966 3.966 0 0 0-.835-.073H3.241v3.631h3.293v-.014ZM21.62 5.122h-5.976v1.527h5.976V5.122Z",
  },
];

function Socials({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-4 p-1 ${className}`}>
      {SOCIALS.map((s, i) => (
        <motion.a
          key={s.label}
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={s.label}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease, delay: 0.45 + i * 0.07 }}
          className="group relative grid h-6 place-items-center overflow-hidden"
          style={{ width: s.size }}
        >
          {/* rolls over to an orange copy of itself */}
          <span className="flex flex-col gap-2 transition-transform duration-500 ease-[cubic-bezier(0.7,0,0.15,1)] group-hover:-translate-y-8" style={{ marginBottom: -32 }}>
            {["text-white", "text-[#fe5704]"].map((c) => (
              <span key={c} className={`grid h-6 place-items-center ${c}`}>
                <svg width={s.size} height={s.size} viewBox={`0 0 ${s.box ?? 24} ${s.box ?? 24}`} aria-hidden>
                  <path fill="currentColor" d={s.path} />
                </svg>
              </span>
            ))}
          </span>
        </motion.a>
      ))}
    </div>
  );
}

/** The word "fix" lands crooked, hangs for a moment, then gets fixed. Point at it to knock it loose again. */
function Heading() {
  const calm = useReducedMotion();
  return (
    <motion.h2
      initial="down"
      whileInView="up"
      viewport={{ once: true, amount: 0.8 }}
      transition={{ staggerChildren: calm ? 0 : 0.08 }}
      aria-label="Got a product to fix?"
      className="text-4xl leading-[1.21] font-medium tracking-[-0.038em] whitespace-nowrap md:text-[56px]"
    >
      {["Got", "a", "product", "to"].map((w) => (
        <span key={w} aria-hidden className="-mb-[0.2em] inline-block overflow-hidden pb-[0.2em] align-top">
          <motion.span className="inline-block" variants={{ down: { y: "115%" }, up: { y: "0%", transition: { duration: calm ? 0 : 0.9, ease } } }}>
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
      <motion.span
        aria-hidden
        className="inline-block align-top"
        variants={{ down: { opacity: 0, y: "60%" }, up: { opacity: 1, y: "0%", transition: { duration: calm ? 0 : 0.7, ease } } }}
      >
        <span className="fix-sign inline-block origin-[6%_30%]">
          <motion.span
            className="inline-block origin-[6%_30%]"
            variants={{
              down: { rotate: 0 },
              up: calm ? { rotate: 0 } : { rotate: [0, 19, 9, 15, 12, 13, 13, -3, 1, 0], transition: { duration: 2.3, times: [0, 0.16, 0.27, 0.37, 0.46, 0.54, 0.76, 0.84, 0.92, 1], delay: 0.35 } },
            }}
          >
            fix?
          </motion.span>
        </span>
      </motion.span>
    </motion.h2>
  );
}

/** Closing section: call to action, socials, copyright and the DESIGNER panel. */
export function FinalCta() {
  return (
    <section id="contact" className="overflow-x-clip bg-black pt-16 md:pt-[91px]">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-5 md:flex-row md:items-start md:justify-between md:gap-4 md:pr-[50px] md:pl-[41px]">
        <div className="flex flex-col gap-2 md:w-[499px]">
          <Heading />
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease, delay: 0.3 }}
            className="max-w-[490px] text-lg leading-[1.4] tracking-[-0.38px] text-white/60 md:pl-2.5"
          >
            Tell me what you&apos;re building and what isn&apos;t working. I&apos;ll reply within 24 hours.
          </motion.p>
          <Socials className="mt-[25px] hidden md:ml-[9px] md:flex" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease, delay: 0.4 }}
          className="w-full md:w-auto"
        >
          <CallButtons booking={LINKS.booking} telegram={LINKS.telegram} />
        </motion.div>
        <Socials className="self-start md:hidden" />
      </div>

      <p className="mt-20 text-center text-[13px] leading-[1.4] tracking-[-0.2px] text-white/60 md:mt-[170px] md:text-sm">© 2027 Designed &amp; Developed by Akin</p>

      <div className="mt-8 px-5 md:mt-[34px] md:px-[49px]">
        <Wordmark />
      </div>
    </section>
  );
}
