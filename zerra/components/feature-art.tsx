"use client";

import Image from "next/image";
import { motion } from "motion/react";
import type { Art } from "@/lib/content";
import { Mark, SocialIcon } from "./ui";

const draw = { initial: { pathLength: 0 }, whileInView: { pathLength: 1 }, viewport: { once: true, amount: 0.8 }, transition: { duration: 1.1, delay: 0.25, ease: [0.65, 0, 0.35, 1] as const } };
const pill = "absolute rounded-full bg-[#040912] px-4 py-2 text-sm font-medium ring-1 ring-white/15";

export function FeatureArt({ art }: { art: Art }) {
  if (art === "verify")
    return (
      <div className="absolute top-0 left-1/2 h-[230px] w-[300px] -translate-x-1/2">
        <svg viewBox="0 0 300 230" fill="none" stroke="#73b1ff" strokeWidth="2" className="absolute inset-0">
          <motion.path d="M150 78V108Q150 124 134 124H84Q68 124 68 140V160" {...draw} />
          <motion.path d="M150 78V108Q150 124 166 124H216Q232 124 232 140V160" {...draw} />
        </svg>
        <span className="absolute top-7 left-1/2 grid size-[68px] -translate-x-1/2 place-items-center rounded-full bg-[#0b1020] ring-1 ring-white/20"><Mark className="h-6" /></span>
        <span className="absolute top-[156px] left-[42px] grid size-[52px] place-items-center rounded-2xl bg-[#0b1020] ring-1 ring-white/20"><SocialIcon name="TikTok" className="size-6" /></span>
        <span className="absolute top-[156px] right-[42px] grid size-[52px] place-items-center rounded-2xl bg-[#0b1020] ring-1 ring-white/20"><SocialIcon name="YouTube" className="size-6" /></span>
      </div>
    );
  if (art === "coin")
    return (
      <>
        <Image src="/images/usdc.webp" width={760} height={760} alt="" sizes="260px" className="absolute top-[62px] left-1/2 w-[250px] max-w-none -translate-x-1/2" />
        <Image src="/images/usdc.webp" width={760} height={760} alt="" sizes="80px" className="absolute top-5 left-6 w-[58px] -rotate-12" />
        <Image src="/images/usdc.webp" width={760} height={760} alt="" sizes="80px" className="absolute top-9 right-7 w-[44px] rotate-[24deg]" />
      </>
    );
  if (art === "deals")
    return (
      <>
        <span className={`${pill} top-[44px] left-1/2 -translate-x-[96%] !text-base`}>Bounties</span>
        <Image src="/images/plane.webp" width={420} height={384} alt="" sizes="180px" className="absolute top-[82px] left-1/2 w-[150px] -translate-x-[14%]" />
      </>
    );
  if (art === "chart")
    return (
      <div className="absolute inset-x-6 top-8 bottom-0 rounded-t-2xl bg-[#080d1a] p-5 ring-1 ring-white/15">
        <p className="text-sm text-mist">Verified impressions</p>
        <svg viewBox="0 0 260 130" preserveAspectRatio="none" fill="none" className="mt-4 h-[130px] w-full overflow-visible">
          <path d="M0 20H260M0 65H260M0 110H260" stroke="#fff" strokeOpacity=".1" vectorEffect="non-scaling-stroke" />
          <motion.path d="M0 108C40 104 54 78 92 82S150 40 188 44S236 18 260 10" stroke="#73b1ff" strokeWidth="3" strokeLinecap="round" {...draw} />
        </svg>
      </div>
    );
  if (art === "managed")
    return (
      <div className="absolute inset-x-0 top-7 mx-auto w-[240px]">
        {["Creators sourced", "Brief written", "Payouts handled"].map((x, i) => (
          <motion.p
            key={x}
            initial={{ x: (i % 2 ? 1 : -1) * 36, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true, amount: 1 }}
            transition={{ type: "spring", duration: 0.7, bounce: 0.2, delay: 0.2 + i * 0.12 }}
            className="mb-2.5 flex h-[52px] items-center justify-between rounded-2xl bg-[#080d1a] pr-3 pl-4 text-[15px] font-medium ring-1 ring-white/15"
          >
            {x}
            <svg viewBox="0 0 24 24" className="size-6 rounded-full bg-azure" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m7 12.500 3.400 3.400L17 9" /></svg>
          </motion.p>
        ))}
      </div>
    );
  return <Image src="/images/medal-top.webp" width={1200} height={1152} alt="" sizes="300px" className="absolute -top-[30px] left-1/2 w-[270px] max-w-none -translate-x-[54%]" />;
}
