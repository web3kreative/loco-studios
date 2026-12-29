"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Piece } from "@/lib/playground";

export const src = (id: string) => `/images/playground/${id}.webp`;
export const film = (id: string) => `/images/playground/${id}.mp4`;

const LIGHTS = ["#ff5f57", "#febc2e", "#28c840"];
/** The three dots of a browser window. */
export function Lights({ size, gap }: { size: number; gap: number }) {
  return (
    <span className="flex items-center" style={{ gap }}>
      {LIGHTS.map((c) => (
        <span key={c} className="rounded-full" style={{ width: size, height: size, background: c }} />
      ))}
    </span>
  );
}

/** A silent clip that plays while it can be seen. `on` stops it, for example while something else is open. */
function Clip({ id, on }: { id: string; on: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!;
    if (!on || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    seen.observe(v);
    return () => {
      seen.disconnect();
      v.pause();
    };
  }, [on]);
  return <video ref={ref} src={film(`${id}-small`)} muted loop playsInline preload="none" aria-hidden tabIndex={-1} className="absolute inset-0 size-full object-cover" />;
}

/** What a piece looks like: a browser window, a print with a white edge, or a cut-out object. */
export function PieceArt({ piece: p, playing }: { piece: Piece; playing: boolean }) {
  const img = (
    <Image
      src={src(p.id)}
      alt=""
      fill
      loading="eager"
      draggable={false}
      sizes={p.group === "thing" ? "200px" : "(min-width: 768px) 440px, 46vw"}
      className="pointer-events-none object-cover"
    />
  );
  if (p.group === "thing") return img;
  if (p.group === "post")
    return (
      <span className="play-print absolute inset-0 rounded-[3px] p-[7px]">
        <span className="relative block size-full overflow-hidden rounded-[1px]">{img}</span>
      </span>
    );
  const bar = Math.round(p.w * 0.087);
  return (
    <span className="play-window absolute inset-0 overflow-hidden rounded-[10px]">
      <span className="flex items-center pl-2.5" style={{ height: bar }}>
        <Lights size={8} gap={5} />
      </span>
      <span className="absolute inset-x-0 bottom-0" style={{ top: bar }}>
        {img}
        {p.video && <Clip id={p.id} on={playing} />}
      </span>
    </span>
  );
}
