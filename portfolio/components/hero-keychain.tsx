"use client";

import dynamic from "next/dynamic";
import type { MotionValue } from "motion/react";
import { useSyncExternalStore } from "react";
import { Keychain } from "./keychain";

// The 3D scene is loaded on the client only, after the page.
const Keychain3D = dynamic(() => import("./keychain-3d"), {
  ssr: false,
  loading: () => <div className="h-[300px] w-full md:h-[360px]" />,
});

const subscribe = () => () => {};

let cached: boolean | undefined;
function use3D() {
  if (cached !== undefined) return cached;
  try {
    const c = document.createElement("canvas");
    const touch = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    cached = !touch && !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    cached = false;
  }
  return cached;
}

/** 3D keychain on desktops with WebGL; the light image keychain on phones, tablets and older devices. */
export function HeroKeychain({ sway }: { sway: MotionValue<number> }) {
  // null on the server, true/false once the browser has answered
  const webgl = useSyncExternalStore(subscribe, use3D, () => null);
  const mode = webgl === null ? "pending" : webgl ? "3d" : "2d";

  if (mode === "pending") return <div className="h-[300px] w-full md:h-[360px]" />;
  if (mode === "2d") return <Keychain sway={sway} />;
  return <Keychain3D />;
}
