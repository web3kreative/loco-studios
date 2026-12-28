import type { ComponentProps } from "react";

export const Z_PATH =
  "M81 0H451L207 285H328L425 177C434 169 452 174 452 195V289L392 360Q388 364 384 364H10L254 79H129L41 180Q9 125 1 98Q-2 78 11 67L63 8Q70 0 81 0Z";

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 452 364" fill="currentColor" aria-hidden className={className}>
      <path d={Z_PATH} />
    </svg>
  );
}

const LOOKS = {
  solid: "bg-white text-ink hover:bg-[#d9e9ff]",
  quiet: "bg-white/10 text-white hover:bg-white/20",
};

/** A link shaped like a button. Links that leave the site open in a new tab. */
export function Button({ look = "solid", className = "", href, ...rest }: ComponentProps<"a"> & { look?: keyof typeof LOOKS }) {
  const away = href?.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {};
  return (
    <a
      href={href}
      {...away}
      {...rest}
      className={`inline-flex h-12 items-center justify-center rounded-full px-6 font-medium whitespace-nowrap transition-colors duration-200 active:scale-[0.98] ${LOOKS[look]} ${className}`}
    />
  );
}

const ICONS = {
  X: <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />,
  TikTok: <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />,
  YouTube: <path fillRule="evenodd" d="M4.5 4.5h15A3.5 3.5 0 0 1 23 8v8a3.5 3.5 0 0 1-3.5 3.5h-15A3.5 3.5 0 0 1 1 16V8a3.5 3.5 0 0 1 3.5-3.5ZM9.8 8.4v7.2l6-3.6Z" />,
  Instagram: <path fillRule="evenodd" d="M7.5 2h9A5.5 5.5 0 0 1 22 7.500v9a5.5 5.5 0 0 1-5.5 5.500h-9A5.500 5.500 0 0 1 2 16.500v-9A5.500 5.500 0 0 1 7.500 2Zm0 2A3.500 3.500 0 0 0 4 7.500v9A3.500 3.500 0 0 0 7.500 20h9a3.500 3.500 0 0 0 3.500-3.500v-9A3.500 3.500 0 0 0 16.500 4ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.300-3.600a1.300 1.300 0 1 1 0 2.600 1.300 1.300 0 0 1 0-2.600Z" />,
};

export function SocialIcon({ name, className }: { name: keyof typeof ICONS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      {ICONS[name]}
    </svg>
  );
}
