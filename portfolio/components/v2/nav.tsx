"use client";

import { Nav } from "../nav";
import { useRevealed } from "./intro";

/** The normal nav, held back until the opening has played. */
export function NavV2() {
  return useRevealed() ? <Nav base="/v2" /> : null;
}
