import type * as MatterNS from "matter-js";
import { DROP_ORDER, PIECES } from "@/lib/playground";
import type { Pose } from "./layout";

type M = typeof MatterNS;
type Point = { x: number; y: number };

const STEP = 1000 / 120;
const SIZE = Object.fromEntries(PIECES.map((p) => [p.id, p]));
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The same "random" numbers every time, so the first drop always lands the way it was tested. */
const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** How long the piece in the air is held, in ms. */
export const HOLD = 6500;

/** The physics of the pile. It knows nothing about the page: it is told the size, and asked for the poses. */
export class Pile {
  private engine: MatterNS.Engine;
  private bodies = new Map<string, MatterNS.Body>();
  private floor: MatterNS.Body;
  private hand: MatterNS.Constraint | null = null;
  private held: string | null = null;
  private acc = 0;
  /** While above zero, pieces gently turn upright, so the work stays readable. */
  private upright = 0;
  private emptying = 0;
  private next = 1;
  private hanging: { b: MatterNS.Body; x: number; y: number; t: number } | null = null;
  /** Pieces that shrink or grow into their pile size, coming from the tidy view. */
  private grow = new Map<string, { from: number; t: number }>();

  constructor(
    private M: M,
    readonly W: number,
    readonly H: number,
    readonly k: number,
  ) {
    this.engine = M.Engine.create({ enableSleeping: true, positionIterations: 12, velocityIterations: 10 });
    const wall = (x: number, y: number, w: number, h: number) => M.Bodies.rectangle(x, y, w, h, { isStatic: true, friction: 0.6 });
    this.floor = wall(W / 2, H + 150, W * 3, 300);
    M.Composite.add(this.engine.world, [this.floor, wall(-150 + k * 6, H / 2 - 3000, 300, 9000), wall(W + 150 - k * 6, H / 2 - 3000, 300, 9000)]);
  }

  /**
   * Finds a drop that leaves the headline readable and the work the right way up. A whole drop takes a few
   * hundredths of a second to work out, so a few are played ahead of time and the tidiest one is shown.
   */
  static pickSeed(M: M, W: number, H: number, k: number, top: number, hold?: { id: string; x: number; y: number }) {
    const until = performance.now() + (hold ? 240 : 160);
    let best = { seed: 1, score: Infinity };
    for (let i = 0; i < 12 && best.score > 0 && performance.now() < until; i++) {
      const seed = Math.floor(Math.random() * 1e9) + 1;
      const pile = new Pile(M, W, H, k);
      pile.drop({}, { seed, hold });
      if (hold) {
        for (let t = 0; t < HOLD; t += STEP * 2) pile.advance(STEP * 2);
        pile.release();
      }
      for (let n = 0; n < 700 && pile.advance(STEP * 2); n++);
      const score = pile.mess(top);
      if (score < best.score) best = { seed, score };
    }
    return best.seed;
  }

  /** How far the pile covers the headline, plus the pieces that ended up on their side. */
  private mess(top: number) {
    const text = this.W < 768 ? this.W : this.W * 0.46;
    let score = 0;
    let peak = Infinity;
    for (const [id, b] of this.bodies) {
      if (b.bounds.min.x < text) peak = Math.min(peak, b.bounds.min.y);
      if (b.bounds.min.y < 90) score += 60;
      if (id !== "o-usdc" && Math.cos(b.angle) < 0.5) score += 25;
    }
    return score + 1.5 * Math.max(0, top - 20 - peak);
  }

  /**
   * Lets everything fall in. Pieces in `from` start from where they are instead of above the screen, and
   * `hold` keeps one piece in the air until `release`.
   */
  drop(from: Record<string, Pose> = {}, { seed = 1, hold }: { seed?: number; hold?: { id: string; x: number; y: number } } = {}) {
    const { M, W, k } = this;
    const R = seeded(seed);
    for (const b of this.bodies.values()) M.Composite.remove(this.engine.world, b);
    this.bodies.clear();
    this.grow.clear();
    this.hanging = null;
    let waiting = 0;
    for (const id of DROP_ORDER) {
      const { w, h } = SIZE[id];
      const at = from[id];
      const tilt = (R() - 0.5) * 1.1;
      const across = R();
      const x = at ? clamp(at.x, k * w * 0.5, W - k * w * 0.5) : k * 160 + (W < 768 ? across : across ** 0.7) * (W - k * 320);
      const y = at ? at.y : -200 * k - waiting++ * 135 * k;
      const o = { friction: 0.35, frictionStatic: 0.6, restitution: 0.12, density: 0.001, frictionAir: 0.012, label: id, angle: at ? at.a : tilt };
      const b = id === "o-usdc" ? M.Bodies.circle(x, y, (w / 2) * k * 0.96, o) : M.Bodies.rectangle(x, y, w * k * 0.95, h * k * 0.95, o);
      if (at) {
        this.grow.set(id, { from: at.s, t: 0 });
        M.Body.setAngularVelocity(b, (R() - 0.5) * 0.04);
      }
      if (hold?.id === id) {
        M.Body.setPosition(b, hold);
        M.Body.setAngle(b, -0.12);
        M.Body.setStatic(b, true);
        b.isSensor = true; // the others fall past it
        this.hanging = { b, x: hold.x, y: hold.y, t: 0 };
      }
      this.bodies.set(id, b);
      M.Composite.add(this.engine.world, b);
    }
    this.upright = 6000;
  }

  get holding() {
    return !!this.hanging;
  }

  /** Drops the piece that was kept in the air. */
  release() {
    if (!this.hanging) return;
    const { b } = this.hanging;
    this.hanging = null;
    b.isSensor = false;
    this.M.Body.setStatic(b, false);
    this.wake();
    this.upright = Math.max(this.upright, 4000);
  }

  /** The floor gives way, and once everything has fallen out it all drops in again. */
  dropAgain(seed: number) {
    this.next = seed;
    this.release();
    this.letGo();
    this.wake();
    this.M.Composite.remove(this.engine.world, this.floor);
    this.emptying = 1;
  }

  private wake() {
    for (const b of this.bodies.values()) this.M.Sleeping.set(b, false);
  }

  grab(id: string, p: Point) {
    const b = this.bodies.get(id);
    if (!b || this.emptying) return;
    this.letGo();
    this.wake();
    this.held = id;
    this.hand = this.M.Constraint.create({
      pointA: { ...p },
      bodyB: b,
      pointB: { x: p.x - b.position.x, y: p.y - b.position.y },
      length: 0.01,
      stiffness: 0.14,
      damping: 0.12,
    });
    this.M.Composite.add(this.engine.world, this.hand);
  }

  move(p: Point) {
    if (this.hand) this.hand.pointA = { x: clamp(p.x, 0, this.W), y: clamp(p.y, 0, this.H) };
  }

  letGo() {
    const b = this.held && this.bodies.get(this.held);
    if (this.hand) this.M.Composite.remove(this.engine.world, this.hand);
    if (b) {
      const v = this.M.Body.getVelocity(b);
      const speed = Math.hypot(v.x, v.y);
      if (speed > 34) this.M.Body.setVelocity(b, { x: (v.x * 34) / speed, y: (v.y * 34) / speed });
      this.upright = Math.max(this.upright, 3500);
    }
    this.hand = null;
    this.held = null;
  }

  private step() {
    const { M, H, W } = this;
    if (this.hanging) {
      const h = this.hanging;
      h.t += STEP / 1000;
      M.Body.setPosition(h.b, { x: h.x + Math.sin(h.t * 1.3) * 7, y: h.y + Math.sin(h.t * 1.9) * 5 });
      M.Body.setAngle(h.b, -0.12 + Math.sin(h.t * 1.3 + 0.6) * 0.025);
    }
    if (this.upright > 0) {
      this.upright -= STEP;
      const pull = 3e-5 * Math.min(1, Math.max(0, this.upright) / 2500); // eases off, so nothing topples at once
      for (const [id, b] of this.bodies) if (id !== this.held && !b.isSleeping && id !== "o-usdc") if (!b.isStatic) b.torque -= Math.sin(b.angle / 2) * Math.sign(Math.cos(b.angle / 2)) * b.inertia * pull;
    }
    M.Engine.update(this.engine, STEP);
    for (const g of this.grow.values()) g.t += STEP;

    if (this.emptying) {
      this.emptying += STEP;
      const out = [...this.bodies.values()].every((b) => b.position.y > H + 260 * this.k);
      if (!out && this.emptying < 1800) return;
      this.emptying = 0;
      M.Composite.add(this.engine.world, this.floor);
      return this.drop({}, { seed: this.next });
    }
    // a hard throw can push a piece out of the room: it comes back from above
    for (const b of this.bodies.values()) {
      if (b.position.y < H + 400 && b.position.x > -400 && b.position.x < W + 400) continue;
      M.Body.setPosition(b, { x: W / 2, y: -200 });
      M.Body.setVelocity(b, { x: 0, y: 0 });
    }
  }

  /** Moves time on. Says whether anything is still moving. */
  advance(ms: number) {
    this.acc += Math.min(ms, 50);
    while (this.acc >= STEP) {
      this.acc -= STEP;
      this.step();
    }
    return !!this.hanging || !!this.hand || !!this.emptying || [...this.bodies.values()].some((b) => !b.isSleeping && !b.isStatic);
  }

  /** Straight to the end, for visitors who ask for less motion. */
  settle() {
    for (let i = 0; i < 1500; i++) this.step();
    this.grow.clear();
  }

  pose(id: string): Pose {
    const b = this.bodies.get(id)!;
    const g = this.grow.get(id);
    const left = g ? (1 - Math.min(1, g.t / 450)) ** 3 : 0;
    return { x: b.position.x, y: b.position.y, a: b.angle, s: this.k + (g ? (g.from - this.k) * left : 0) };
  }
}
