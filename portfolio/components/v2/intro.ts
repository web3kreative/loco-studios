import { useSyncExternalStore } from "react";

// The opening plays once per visit. Coming back from a case study shows the page straight away.
let revealed = false;
const listeners = new Set<() => void>();

export const isRevealed = () => revealed;

export function reveal() {
  if (revealed) return;
  revealed = true;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export const useRevealed = () => useSyncExternalStore(subscribe, isRevealed, () => false);
