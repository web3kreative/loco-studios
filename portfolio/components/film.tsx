"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Props = { src: string; small: string; poster: string; alt: string; width: number; height: number };

/**
 * A silent screen recording that plays by itself while it is on screen. Its opening picture shows first, so
 * nothing jumps. Visitors who ask for less motion get the picture and press play themselves.
 */
export function Film({ src, small, poster, alt, width, height }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const paused = useRef(false); // the visitor pressed pause: leave it paused
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const v = video.current!;
    paused.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) v.pause();
        else if (!paused.current) v.play().catch(() => {}); // blocked (low power mode): the play button is there
      },
      { threshold: 0.35 },
    );
    seen.observe(v);
    return () => {
      seen.disconnect();
      v.pause();
    };
  }, []);

  const toggle = () => {
    const v = video.current!;
    paused.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <div className="relative flex aspect-4/5 items-center bg-[#0b1228] md:block md:aspect-auto">
      <div className="relative w-full" style={{ aspectRatio: `${width} / ${height}` }}>
        <Image src={poster} alt={alt} fill sizes="(min-width: 768px) 640px, 100vw" loading="eager" fetchPriority="high" className="object-cover" />
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
          tabIndex={-1}
          onPlaying={() => {
            setPlaying(true);
            setStarted(true);
          }}
          onPause={() => setPlaying(false)}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-300 ${started ? "" : "opacity-0"}`}
        >
          <source src={src} type="video/mp4" media="(min-width: 768px)" />
          <source src={small} type="video/mp4" />
        </video>
      </div>
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause the video" : "Play the video"}
        className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/80"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d={playing ? "M6 4h4.500v16H6zM13.500 4H18v16h-4.500z" : "M7 4l13 8-13 8z"} />
        </svg>
      </button>
    </div>
  );
}
