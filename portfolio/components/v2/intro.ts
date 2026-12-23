import { useSyncExternalStore } from "react";

// The opening plays once per page load. Coming back from a case study shows the page straight away.
// drawing → drawn (the name is finished, the 3D may load now) → revealed (the frame is lifting)
type Stage = "drawing" | "drawn" | "revealed";
let stage: Stage = "drawing";
let heroReady = false;
const listeners = new Set<() => void>();

const go = (next: Stage) => {
  if (stage === next || stage === "revealed") return;
  stage = next;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export const isRevealed = () => stage === "revealed";
export const nameDrawn = () => go("drawn");
export const reveal = () => go("revealed");

/** The hero says when its 3D is on screen, so the frame never lifts onto an empty page. */
export const heroIsReady = () => void (heroReady = true);
export const isHeroReady = () => heroReady;

export const useStage = () => useSyncExternalStore(subscribe, () => stage, () => "drawing" as Stage);
export const useRevealed = () => useStage() === "revealed";
