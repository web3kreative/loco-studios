"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { START, TASKS } from "@/lib/game";

type Game = { done: boolean[]; toggle: (i: number) => void; earned: number; xp: number; finished: boolean };
const GameContext = createContext<Game | null>(null);

/** Remembers which sample tasks are ticked, so the level, streak and podium all agree. */
export function GameProvider({ children }: { children: ReactNode }) {
  const [done, setDone] = useState(() => TASKS.map(() => false));
  const earned = TASKS.reduce((sum, t, i) => sum + (done[i] ? t.xp : 0), 0);
  return (
    <GameContext value={{ done, earned, xp: START + earned, finished: done.every(Boolean), toggle: (i) => setDone((d) => d.map((v, k) => (k === i ? !v : v))) }}>
      {children}
    </GameContext>
  );
}

export function useGame() {
  const game = useContext(GameContext);
  if (!game) throw new Error("useGame needs GameProvider");
  return game;
}
