"use client";

import { motion, type HTMLMotionProps } from "motion/react";
import { useId, type ReactNode } from "react";

const ease = [0.16, 1, 0.3, 1] as const;

/** Fades and lifts its children in once they scroll into view. */
export function Reveal({ delay = 0, y = 24, children, ...rest }: { delay?: number; y?: number; children: ReactNode } & HTMLMotionProps<"div">) {
  return (
    <motion.div
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.9, ease, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-base tracking-[-0.3px] text-white/50">
      <span className="size-1.5 rounded-full bg-white/50" />
      {children}
    </p>
  );
}

export function SectionTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`text-[32px] font-medium leading-[1.1] tracking-[-1.2px] md:text-[44px] md:tracking-[-1.6px] ${className}`}>{children}</h2>;
}

/** Text that rolls over to a copy of itself when its link or button is pointed at. `accent` makes the copy orange. */
export function Swap({ children, accent = false }: { children: string; accent?: boolean }) {
  return (
    <span className="swap">
      <span>{children}</span>
      <span aria-hidden className={accent ? "text-[#fe5704]" : undefined}>
        {children}
      </span>
    </span>
  );
}

/** On hover the lens tucks in, someone pops up in the window, and the lens snaps back out. */
export function MeetIcon() {
  const id = useId();
  return (
    <svg width="24" height="20" viewBox="0 0 87.5 72" aria-hidden className="meet overflow-visible">
      <clipPath id={id}>
        <path d="M20.5 20.5h29v31h-29z" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <g className="meet-guest" fill="#0d0d0d">
          <circle cx="35" cy="33" r="6.6" />
          <path d="M22.5 56c0-8.5 5.5-13.5 12.5-13.5s12.5 5 12.5 13.5z" />
        </g>
      </g>
      <path fill="#00832d" d="M49.5 36l8.53 9.75 11.47 7.33 2-17.02-2-16.64-11.69 6.44z" />
      <path className="meet-lens" fill="#00ac47" d="M82.6 8.68L69.5 19.42v33.66l13.16 10.79c1.97 1.54 4.85.135 4.85-2.37V11c0-2.535-2.945-3.925-4.91-2.32z" />
      <path fill="#0066da" d="M0 51.5V66c0 3.315 2.685 6 6 6h14.5l3-10.96-3-9.54-9.95-3z" />
      <path fill="#e94235" d="M20.5 0L0 20.5l10.55 3 9.95-3 2.95-9.41z" />
      <path fill="#2684fc" d="M20.5 20.5H0v31h20.5z" />
      <path fill="#00ac47" d="M49.5 36v15.5h-29V72h43c3.315 0 6-2.685 6-6V53.08z" />
      <path fill="#ffba00" d="M63.5 0h-43v20.5h29V36l20-16.57V6c0-3.315-2.685-6-6-6z" />
    </svg>
  );
}

export function TelegramIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="12" fill="#229ED9" />
      <path
        className="tg-plane"
        fill="#fff"
        d="M5.43 11.87c3.5-1.52 5.83-2.53 7-3.02 3.33-1.39 4.03-1.63 4.48-1.64.1 0 .32.02.47.14.12.1.15.23.17.33.02.1.04.31.02.48-.18 1.9-.96 6.5-1.36 8.63-.17.9-.5 1.2-.82 1.23-.7.06-1.23-.46-1.9-.9-1.06-.7-1.66-1.13-2.69-1.81-1.19-.78-.42-1.21.26-1.91.18-.18 3.25-2.98 3.31-3.23.01-.03.01-.15-.06-.21-.07-.06-.17-.04-.25-.02-.1.02-1.79 1.14-5.06 3.35-.48.33-.91.49-1.3.48-.43-.01-1.25-.24-1.86-.44-.75-.24-1.35-.37-1.3-.79.03-.22.33-.44.89-.66z"
      />
    </svg>
  );
}

export function CheckIcon({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path d="M20 6 9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Primary (white) and secondary (dark) call buttons, shared by the hero and the final CTA. */
export function CallButtons({ booking, telegram, stackOnMobile = true, size = "md" }: { booking: string; telegram: string; stackOnMobile?: boolean; size?: "md" | "sm" }) {
  const py = "py-2.5";
  // "sm" = the hero's smaller buttons: 16px text and a 20px Telegram icon
  const text = size === "sm" ? "text-base tracking-[-0.64px]" : "text-xl leading-6 tracking-[-0.8px]";
  return (
    <div className={`flex gap-3 ${stackOnMobile ? "w-full flex-col sm:w-auto sm:flex-row" : "flex-row"}`}>
      <motion.a
        href={booking}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        className={`flex items-center justify-center gap-2 rounded-lg bg-white px-5 ${py} ${text} font-medium text-ink shadow-[0_0_0_rgba(255,255,255,0)] transition-shadow hover:shadow-[0_8px_30px_rgba(255,255,255,0.18)]`}
      >
        <MeetIcon />
        <Swap>Book a call</Swap>
      </motion.a>
      <motion.a
        href={telegram}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        className={`hairline flex items-center justify-center gap-2 rounded-lg bg-raised px-5 ${py} ${text} font-medium text-white transition-colors hover:bg-[#222]`}
      >
        <TelegramIcon size={size === "sm" ? 20 : 24} />
        <Swap>Say hi on Telegram</Swap>
      </motion.a>
    </div>
  );
}
