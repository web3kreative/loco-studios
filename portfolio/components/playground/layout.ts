import { PIECES, type Piece } from "@/lib/playground";

/** Where a piece is: its centre, its tilt in radians and how much it is scaled. */
export type Pose = { x: number; y: number; a: number; s: number };
type Text = { id: string; text: string; x: number; y: number };
export type Tidy = { height: number; poses: Record<string, Pose>; heads: Text[]; labels: (Text & { kind: string; w: number })[] };

const of = (g: Piece["group"]) => PIECES.filter((p) => p.group === g);
const chunk = <T,>(list: T[], sizes: number[]) => {
  let at = 0;
  return sizes.map((n) => list.slice(at, (at += n)));
};

/** The side margin of the page, shared with the headline (see .play-pad in globals.css). */
export const margin = (W: number) => (W < 768 ? 20 : Math.max(W < 1200 ? 32 : 64, (W - 1312) / 2));

/** How big the pieces are in the pile: they fill the same share of the free space on every screen. */
export const pileScale = (W: number, H: number, top: number) => Math.min(1.25, Math.max(0.36, (W < 1024 ? 0.00086 : 0.00092) * Math.sqrt(W * Math.max(260, H - top))));

/** Lines up the websites and posts below `top`. The 3D things only live in the pile. */
export function tidy(W: number, top: number): Tidy {
  const m = margin(W);
  const C = W - 2 * m;
  const phone = W < 768;
  const out: Tidy = { height: 0, poses: {}, heads: [], labels: [] };
  let y = top;

  const place = (p: Piece, x: number, py: number, w: number) => {
    const s = w / p.w;
    out.poses[p.id] = { x: x + w / 2, y: py + (p.h * s) / 2, a: 0, s };
  };
  const label = (p: Piece, x: number, ly: number, w: number) => out.labels.push({ id: p.id, text: p.name, kind: p.kind, x, y: ly, w });
  const head = (id: string, text: string) => {
    out.heads.push({ id, text, x: m, y });
    y += phone ? 48 : 64;
  };

  /** Phones: two columns, each piece goes to the shorter one. */
  const columns = (list: Piece[]) => {
    const w = (C - 12) / 2;
    const ends = [y, y];
    for (const p of list) {
      const i = ends[0] <= ends[1] ? 0 : 1;
      const x = m + i * (w + 12);
      const h = (p.h * w) / p.w;
      place(p, x, ends[i], w);
      label(p, x, ends[i] + h + 10, w);
      ends[i] += h + 72;
    }
    y = Math.max(...ends) + 16;
  };
  /** Wider screens: each row fills the width, all its pieces the same height. */
  const rows = (list: Piece[][]) => {
    for (const row of list) {
      const h = (C - 20 * (row.length - 1)) / row.reduce((sum, p) => sum + p.w / p.h, 0);
      let x = m;
      for (const p of row) {
        const w = (h * p.w) / p.h;
        place(p, x, y, w);
        label(p, x, y + h + 14, w);
        x += w + 20;
      }
      y += h + 92;
    }
    y += 24;
  };

  head("sites", "Websites");
  if (phone) columns(of("site"));
  else rows(chunk(of("site"), [3, 3]));
  head("posts", "Posts and covers");
  if (phone) columns(of("post"));
  else rows(chunk(of("post"), [3, 4, 4]));
  out.height = Math.round(y + (phone ? 20 : 40));
  return out;
}
