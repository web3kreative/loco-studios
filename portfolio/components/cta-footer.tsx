"use client";

import Image from "next/image";
import { LINKS, PROMISES } from "@/lib/content";
import { CallButtons, CheckIcon, Reveal } from "./ui";

export function FinalCta() {
  return (
    <section id="contact" className="mx-auto max-w-[1280px] px-5 py-16 md:px-20 md:py-[120px]">
      <Reveal className="hairline flex flex-col items-center gap-5 rounded-3xl bg-surface px-5 py-12 text-center md:px-10 md:py-20">
        <Image src="/images/avatar.png" alt="Alimi Akin" width={56} height={56} className="rounded-full" />
        <h2 className="text-4xl font-medium tracking-[-1.8px] md:text-[56px] md:tracking-[-2.4px]">Got a product to fix?</h2>
        <p className="max-w-[480px] text-lg leading-[1.4] tracking-[-0.3px] text-white/60">
          Tell me what you&apos;re building and what isn&apos;t working. I&apos;ll reply within 24 hours.
        </p>
        <div className="mt-2 w-full sm:w-auto">
          <CallButtons booking={LINKS.booking} telegram={LINKS.telegram} />
        </div>
        <a href={LINKS.email ? `mailto:${LINKS.email}` : "#contact"} className="text-base tracking-[-0.3px] text-white/60 underline underline-offset-4 hover:text-white">
          Prefer to write? Send a message.
        </a>
        <div className="mt-3 h-px w-full max-w-[480px] bg-line/60" />
        <ul className="flex flex-col items-center gap-2.5 md:flex-row md:gap-7">
          {PROMISES.map((p) => (
            <li key={p} className="flex items-center gap-2 text-sm tracking-[-0.2px] text-white/60">
              <CheckIcon size={16} className="text-white/60" />
              {p}
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

const XIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
    <path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);
const TgIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
    <path fill="currentColor" d="M21.9 4.3 18.7 19.4c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13.1l-4.8-1.5c-1-.3-1.1-1 .2-1.5L20.4 2.9c.9-.3 1.7.2 1.5 1.4z" />
  </svg>
);

export function Footer() {
  const cols: [string, [string, string][]][] = [
    ["Pages", [["Home", "#top"], ["Work", "#work"], ["About", "#about"], ["Contact", "#contact"]]],
    ["Elsewhere", [["X", LINKS.x], ["Behance", LINKS.behance], ["Contra", LINKS.contra], ["Telegram", LINKS.telegram]]],
    ["Contact", [["Book a call", LINKS.booking], [LINKS.email || "[your email]", LINKS.email ? `mailto:${LINKS.email}` : "#contact"]]],
  ];
  return (
    <footer className="border-t-[0.5px] border-line">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-5 pt-12 pb-8 md:gap-14 md:px-20 md:pt-[72px] md:pb-10">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <Image src="/images/avatar.png" alt="" width={32} height={32} className="rounded-full" />
              <span className="text-lg font-medium tracking-[-0.5px]">Alimi Akin</span>
            </div>
            <p className="text-sm tracking-[-0.3px] text-white/55">Product designer for Web3 and SaaS founders.</p>
            <div className="flex items-center gap-3.5 text-white/80">
              <a href={LINKS.x} aria-label="X" className="hover:text-white"><XIcon /></a>
              <a href={LINKS.behance} aria-label="Behance" className="text-sm font-bold hover:text-white">Bē</a>
              <a href={LINKS.telegram} aria-label="Telegram" className="hover:text-white"><TgIcon /></a>
            </div>
          </div>
          <div className="flex justify-between gap-6 md:gap-24">
            {cols.map(([title, items]) => (
              <div key={title} className="flex flex-col gap-3.5">
                <p className="text-sm font-medium tracking-[-0.2px]">{title}</p>
                {items.map(([label, href]) => (
                  <a key={label} href={href} className="text-sm tracking-[-0.2px] text-white/55 transition-colors hover:text-white">
                    {label}
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="h-px w-full bg-line/60" />
        <div className="flex flex-col gap-2 text-[13px] tracking-[-0.1px] text-white/45 md:flex-row md:justify-between">
          <p>© 2026 Alimi Akin. Working worldwide from West Africa Time.</p>
          <p>Designed in Figma. Built with Claude.</p>
        </div>
      </div>
    </footer>
  );
}
