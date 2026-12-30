import * as THREE from "three";
import { THINGS, WALL, type Piece } from "@/lib/playground";
import type { Pose } from "./layout";
import { film, src } from "./piece";

// The hall is a ring you walk round. Websites and posts hang on the outer wall, on your right;
// the 3D things hang from the ceiling on your left. Everything hangs twice, half a turn apart,
// so the hall has no end. Sizes are in metres.

const UNIT = { site: 0.0083, post: 0.0098, thing: 0.0068 } as const; // metres per Figma pixel
const GAP = 1.05; // between two frames
const HALF = Math.PI;
const EYE = 1.62;
const MIDDLE = 1.92; // the height frames are centred on
const TOP = 4.5;

const wide = (p: Piece) => p.w * UNIT[p.group];
const BAR = 0.087; // the bar of a browser window, as a share of its width
// a recording gets a window of its own shape, so nothing is cut off
const tall = (p: Piece) => (p.video ? wide(p) * (p.size[1] / p.size[0] + BAR) : p.h * UNIT[p.group]);
const R = WALL.reduce((sum, p) => sum + wide(p) + GAP, 0) / HALF; // the outer wall
const IN = R - 6.2; // the inner wall
const HANG = IN + 0.75; // where the things hang

/** Where along the hall each piece is. Walking forward counts down. */
const PLACE: Record<string, number> = {};
{
  let along = 0;
  for (const p of WALL) {
    PLACE[p.id] = -(along + wide(p) / 2) / R;
    along += wide(p) + GAP;
  }
  THINGS.forEach((p, i) => (PLACE[p.id] = (-(i + 0.72) * HALF) / THINGS.length));
}

/** th: where you are in the ring, r: how far from its centre, yaw: 0 looks along the hall, a quarter turn faces the outer wall. */
type View = { th: number; r: number; yaw: number; y: number; look: number };
type Work = { piece: Piece; at: number; group: THREE.Group; hit: THREE.Mesh; paints: { m: THREE.MeshBasicMaterial; base: THREE.Color }[]; lit: number; swing: number; speed: number };

export type Events = {
  /** The piece you are walking past. */
  onPass: (p: Piece) => void;
  /** The piece you stepped up to, or null when you step back. */
  onStep: (p: Piece | null) => void;
  /** The first pictures are on the wall. */
  onReady: () => void;
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const near = (at: number, th: number) => at + HALF * Math.round((th - at) / HALF);

/** A rectangle with round corners, centred, with the picture stretched over it. */
function card(w: number, h: number, top: number, bottom = top) {
  const s = new THREE.Shape();
  const [x, y] = [w / 2, h / 2];
  s.moveTo(-x + bottom, -y).lineTo(x - bottom, -y).quadraticCurveTo(x, -y, x, -y + bottom);
  s.lineTo(x, y - top).quadraticCurveTo(x, y, x - top, y);
  s.lineTo(-x + top, y).quadraticCurveTo(-x, y, -x, y - top);
  s.lineTo(-x, -y + bottom).quadraticCurveTo(-x, -y, -x + bottom, -y);
  return s;
}
function sheet(shape: THREE.Shape, w: number, h: number) {
  const g = new THREE.ShapeGeometry(shape, 6);
  const at = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / w + 0.5, at.getY(i) / h + 0.5);
  return g;
}

/** Paints half of a wall: dark plaster, with a pool of light and a soft shadow for each piece. */
function plaster(radius: number, pieces: Piece[], light: number) {
  const c = document.createElement("canvas");
  c.width = 4096;
  c.height = 512;
  const x = c.getContext("2d")!;
  const across = c.width / (HALF * radius); // pixels per metre along the wall
  const up = c.height / TOP;
  const base = x.createLinearGradient(0, 0, 0, c.height);
  base.addColorStop(0, "#0e0e0f");
  base.addColorStop(0.45, "#19191b");
  base.addColorStop(0.9, "#131314");
  base.addColorStop(1, "#0a0a0a");
  x.fillStyle = base;
  x.fillRect(0, 0, c.width, c.height);
  for (const p of pieces) {
    const share = -PLACE[p.id] / HALF;
    const [w, h] = [wide(p), tall(p)];
    for (const turn of [-1, 0, 1]) {
      const px = (share + turn) * c.width;
      const pool = (rx: number, ry: number, y: number, stops: [number, string][]) => {
        x.save();
        x.translate(px, c.height - y * up);
        x.scale(rx * across, ry * up);
        const g = x.createRadialGradient(0, 0, 0, 0, 0, 1);
        stops.forEach(([o, s]) => g.addColorStop(o, s));
        x.fillStyle = g;
        x.fillRect(-1, -1, 2, 2);
        x.restore();
      };
      const white = (a: number) => `rgba(255, 246, 236, ${a * light})`;
      pool(w * 0.95, 2.1, MIDDLE + h * 0.42, [[0, white(0.62)], [0.35, white(0.34)], [0.7, white(0.09)], [1, white(0)]]);
      if (light === 1) pool(w * 0.62, h * 0.68, MIDDLE - 0.12, [[0, "rgba(0,0,0,.75)"], [0.7, "rgba(0,0,0,.5)"], [1, "rgba(0,0,0,0)"]]);
    }
  }
  // a little grain, or the soft light shows steps
  const all = x.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < all.data.length; i += 4) {
    const n = Math.random() * 5 - 2.5;
    all.data[i] += n;
    all.data[i + 1] += n;
    all.data[i + 2] += n;
  }
  x.putImageData(all, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

export class Hall {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(56, 1, 0.05, 80);
  private works: Work[] = [];
  private echoes: Work[] = []; // the same pieces, upside down under the floor
  private walls: THREE.MeshBasicMaterial[] = [];
  private ray = new THREE.Raycaster();
  private pictures: Record<string, THREE.Texture> = {};
  private clip: HTMLVideoElement | null = null;
  private clipOn = false;

  private W = 1;
  private H = 1;
  private th = 0;
  private aim = 0;
  private view: View;
  private glide: { from: View; to: View; t: number; time: number } | null = null;
  private work: Work | null = null; // the one you stepped up to
  private passing = "";
  private away = ""; // the piece that is open, and so not on the wall
  private dim = 0;
  private frame = 0;
  private last = 0;
  private slow = { from: 0, frames: 0 };
  private sharp = Infinity; // the most pixels this computer can handle
  private asleep = false;
  private gone = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private calm: boolean,
    private on: Events,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.scene.background = new THREE.Color("#000");
    this.scene.fog = new THREE.Fog("#000", 7, 27);
    this.build();
    this.size();
    this.th = this.aim = this.standBy(WALL[0].id, 0);
    this.view = this.walking();
    this.load();
  }

  /* ---------- the room ---------- */

  private build() {
    const flat = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial(o);
    const outer = flat({ map: plaster(R, WALL, 1), side: THREE.BackSide });
    const inner = flat({ map: plaster(IN, THINGS, 0.5) });
    outer.map!.repeat.x = 2;
    inner.map!.repeat.x = 2;
    this.walls = [outer, inner];
    const line = flat({ color: "#fff3e4", side: THREE.DoubleSide });
    const ceiling = flat({ color: "#070707", side: THREE.DoubleSide });

    for (const side of [1, -1]) {
      const room = new THREE.Group();
      room.scale.y = side;
      const ring = (r: number, m: THREE.Material) => {
        // starts where the first piece starts, and runs the way you walk
        const g = new THREE.CylinderGeometry(r, r, TOP, 160, 1, true, Math.PI / 2);
        const wall = new THREE.Mesh(g, m);
        wall.position.y = TOP / 2;
        room.add(wall);
      };
      ring(R, outer);
      ring(IN, inner);
      const above = new THREE.Mesh(new THREE.RingGeometry(IN, R, 120), ceiling);
      const track = new THREE.Mesh(new THREE.RingGeometry(R - 1.62, R - 1.56, 160), line);
      above.position.y = TOP;
      track.position.y = TOP - 0.03;
      above.rotation.x = track.rotation.x = Math.PI / 2;
      room.add(above, track);
      const list = side === 1 ? this.works : this.echoes;
      for (const half of [0, 1]) {
        for (const p of WALL) list.push(this.hang(p, PLACE[p.id] - half * HALF, room));
        for (const p of THINGS) list.push(this.dangle(p, PLACE[p.id] - half * HALF, room));
      }
      this.scene.add(room);
    }
    // polished floor: dark glass over the room that stands on its head below
    const floor = new THREE.Mesh(new THREE.RingGeometry(IN, R, 120), flat({ color: "#050505", transparent: true, opacity: 0.8 }));
    floor.rotation.x = -Math.PI / 2;
    floor.renderOrder = 5;
    this.scene.add(floor);
  }

  private paint(color: string, more: THREE.MeshBasicMaterialParameters = {}) {
    const m = new THREE.MeshBasicMaterial({ color, ...more });
    return { m, base: m.color.clone() };
  }

  /** A website in its window, or a post with a white edge, on the outer wall. */
  private hang(p: Piece, at: number, room: THREE.Group): Work {
    const [w, h] = [wide(p), tall(p)];
    const u = UNIT[p.group];
    const site = p.group === "site";
    const group = new THREE.Group();
    group.position.set((R - 0.06) * Math.cos(at), MIDDLE, (R - 0.06) * Math.sin(at));
    group.lookAt(0, MIDDLE, 0);
    const depth = 0.07;
    const plate = this.paint(site ? "#e8e8ea" : "#ffffff");
    const edge = this.paint(site ? "#9b9b9f" : "#a9a9a9");
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(card(w, h, (site ? 10 : 3) * u), { depth, bevelEnabled: false, curveSegments: 6 }), [plate.m, edge.m]);
    const bar = site ? w * BAR : 0;
    const rim = site ? 0 : 7 * u;
    const [iw, ih] = [w - rim * 2, h - bar - rim * 2];
    const face = this.paint("#ffffff", { map: this.blank });
    const art = new THREE.Mesh(sheet(site ? card(iw, ih, 0, 10 * u) : card(iw, ih, 0), iw, ih), face.m);
    art.position.set(0, -bar / 2, depth + 0.004);
    art.userData = { id: p.id, cover: iw / ih };
    group.add(body, art);
    const paints = [plate, edge, face];
    if (site)
      ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
        const dot = this.paint(c);
        const d = new THREE.Mesh(new THREE.CircleGeometry(4 * u, 16), dot.m);
        d.position.set(-w / 2 + (14 + i * 13) * u, h / 2 - bar / 2, depth + 0.004);
        group.add(d);
        paints.push(dot);
      });
    room.add(group);
    const work: Work = { piece: p, at, group, hit: body, paints, lit: 1, swing: 0, speed: 0 };
    body.userData.work = art.userData.work = work;
    return work;
  }

  /** A 3D thing on a cord. It turns to face you, and swings when you walk. */
  private dangle(p: Piece, at: number, room: THREE.Group): Work {
    const [w, h] = [wide(p), tall(p)];
    const group = new THREE.Group();
    group.position.set(HANG * Math.cos(at), TOP, HANG * Math.sin(at));
    const face = this.paint("#ffffff", { map: this.blank, transparent: true, alphaTest: 0.02 });
    const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), face.m);
    art.position.y = MIDDLE - TOP;
    art.userData = { id: p.id, cover: 0 };
    const cord = this.paint("#8a8a8a");
    const long = TOP - MIDDLE - h / 2 + 0.03;
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, long, 5), cord.m);
    string.position.set(0, -long / 2, -0.01);
    group.add(string, art);
    room.add(group);
    const work: Work = { piece: p, at, group, hit: art, paints: [face, cord], lit: 1, swing: 0, speed: 0 };
    art.userData.work = work;
    return work;
  }

  private blank = (() => {
    const t = new THREE.DataTexture(new Uint8Array([22, 22, 23, 0]), 1, 1);
    t.needsUpdate = true;
    return t;
  })();

  /* ---------- pictures ---------- */

  /** Loads the pictures in the order you will walk past them. */
  private async load() {
    const phone = Math.min(this.W, this.H) < 768;
    const url = (p: Piece) => (phone && p.group !== "thing" ? `/_next/image?url=${encodeURIComponent(src(p.id))}&w=828&q=75` : src(p.id));
    const loader = new THREE.TextureLoader();
    const get = async (p: Piece) => {
      const t = await loader.loadAsync(url(p)).catch(() => null);
      if (!t || this.gone) return t?.dispose();
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      this.renderer.initTexture(t);
      this.pictures[p.id] = t;
      this.dress(p.id, t, t.image.width / t.image.height);
    };
    const line = WALL.flatMap((p, i) => (THINGS[i] ? [p, THINGS[i]] : [p]));
    await Promise.all(line.slice(0, 7).map(get));
    if (this.gone) return;
    this.begin();
    for (let i = 7; i < line.length; i += 3) await Promise.all(line.slice(i, i + 3).map(get));
    if (!this.gone && !this.calm) this.roll();
  }

  /** Puts a picture on every copy of a piece, cut to its frame. */
  private dress(id: string, t: THREE.Texture, ratio: number) {
    for (const { piece, group, paints } of [...this.works, ...this.echoes]) {
      if (piece.id !== id) continue;
      const art = group.children.find((c) => c.userData.id === id)!;
      const cover = art.userData.cover as number;
      const paint = paints.find((x) => x.m === (art as THREE.Mesh).material)!;
      if (cover) {
        const [x, y] = ratio > cover ? [cover / ratio, 1] : [1, ratio / cover];
        t.repeat.set(x, y);
        t.offset.set((1 - x) / 2, (1 - y) / 2);
      }
      paint.m.map = t;
      paint.m.needsUpdate = true;
    }
    this.wake();
  }

  /** The recording of a website plays on the wall while you are near it. */
  private roll() {
    const p = WALL.find((x) => x.video);
    if (!p) return;
    const v = document.createElement("video");
    Object.assign(v, { src: film(`${p.id}-small`), muted: true, loop: true, playsInline: true, preload: "none" });
    v.addEventListener(
      "playing",
      () => {
        if (this.gone) return;
        const t = new THREE.VideoTexture(v);
        t.colorSpace = THREE.SRGBColorSpace;
        t.generateMipmaps = true; // or the words flicker from far away
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.anisotropy = 8;
        this.pictures[`${p.id}-film`] = t;
        this.dress(p.id, t, v.videoWidth / v.videoHeight);
      },
      { once: true },
    );
    this.clip = v;
    this.wake();
  }

  private begin() {
    this.on.onReady();
    if (!this.calm) {
      const to = this.view;
      this.glide = { from: { ...to, th: to.th + 0.26, look: to.look + 0.25 }, to, t: 0, time: 1.8 };
      this.view = this.glide.from;
    }
    this.wake();
  }

  /* ---------- where you stand ---------- */

  private get upright() {
    return this.W < this.H;
  }
  /** How far ahead of you the named piece hangs, in metres. */
  private get ahead() {
    // a narrow view is cut off sooner on the right
    return this.upright ? 8 : THREE.MathUtils.clamp(5.7 + (1.6 - this.W / this.H) * 3.8, 5.3, 7);
  }
  /** Where to stand to have a piece just ahead, on your right. */
  private standBy(id: string, from: number) {
    return near(PLACE[id], from) + this.ahead / R;
  }
  private walking(): View {
    return this.upright ? { th: this.th, r: R - 3, yaw: -0.03, y: EYE + 0.12, look: -0.19 } : { th: this.th, r: R - 2.75, yaw: -0.2, y: EYE + 0.1, look: -0.13 };
  }
  /** In front of a piece, as close as the screen allows, with room for the words below it. */
  private facing(w: Work): View {
    const p = w.piece;
    const phone = this.W < 768;
    const [above, below] = this.H < 560 ? [70, 120] : phone ? [96, 236] : [108, 236];
    const room = this.H - above - below;
    const perMetre = Math.tan((this.camera.fov * Math.PI) / 360) * 2;
    const far = Math.max((tall(p) * this.H) / (perMetre * room), (wide(p) * this.H) / (perMetre * this.W * (phone ? 0.86 : 0.7)));
    const d = Math.min(p.group === "thing" ? R - HANG - 0.5 : R - HANG - 0.55, far);
    const lift = ((above + room / 2 - this.H / 2) / this.H) * perMetre * d;
    const out = p.group !== "thing";
    return { th: near(w.at, this.view.th), r: out ? R - 0.13 - d : HANG + d, yaw: out ? HALF / 2 : -HALF / 2, y: MIDDLE + lift, look: 0 };
  }

  private stand(v: View) {
    const [c, s] = [Math.cos(v.th), Math.sin(v.th)];
    const x = Math.cos(v.yaw) * s + Math.sin(v.yaw) * c;
    const z = -Math.cos(v.yaw) * c + Math.sin(v.yaw) * s;
    this.camera.position.set(v.r * c, v.y, v.r * s);
    this.camera.lookAt(v.r * c + x, v.y + v.look, v.r * s + z);
    this.camera.updateMatrixWorld();
  }

  private go(to: View, time: number) {
    this.glide = { from: { ...this.view }, to, t: 0, time: this.calm ? 0 : time };
    this.wake();
  }

  /** Steps up to a piece. `at` picks one of its two copies, otherwise the nearest. */
  stepTo(id: string, at?: Work, instant = false) {
    const list = this.works.filter((w) => w.piece.id === id);
    const w = at ?? list.sort((a, b) => Math.abs(this.short(a.at)) - Math.abs(this.short(b.at)))[0];
    this.work = w;
    const to = this.facing(w);
    // facing() counts in half turns; this copy may be the other one, but they look the same
    this.go(to, 1.05);
    if (instant) this.glide!.time = 0;
    this.pass(w.piece);
    this.on.onStep(w.piece);
  }
  stepBack() {
    if (!this.work) return;
    const w = this.work;
    this.work = null;
    this.th = this.aim = this.view.th + (w.piece.group === "thing" ? 3 : this.ahead) / R;
    this.go(this.walking(), 0.95);
    this.on.onStep(null);
  }
  get focused() {
    return this.work?.piece ?? null;
  }
  private short(at: number) {
    const d = (at - this.view.th) % (HALF * 2);
    return d > HALF ? d - HALF * 2 : d < -HALF ? d + HALF * 2 : d;
  }

  /** Walks this many metres. */
  walk(metres: number) {
    if (this.work) return;
    this.aim -= metres / R;
    // still gliding: the end of the glide moves along
    if (this.glide) this.glide.to.th = this.th = this.aim;
    this.wake();
  }
  /** Walks on to the next piece, or steps sideways to it when you stand in front of one. */
  next(dir: 1 | -1) {
    if (this.work) {
      const list = this.work.piece.group === "thing" ? THINGS : WALL;
      // facing the outer wall, the way forward is on your left
      const step = this.work.piece.group === "thing" ? dir : -dir;
      return this.stepTo(list[(list.indexOf(this.work.piece) + step + list.length) % list.length].id);
    }
    const spots = WALL.map((p) => this.standBy(p.id, this.aim)).flatMap((a) => [a - HALF, a, a + HALF]);
    const ahead = spots.filter((a) => (this.aim - a) * dir > 0.02).sort((a, b) => Math.abs(a - this.aim) - Math.abs(b - this.aim));
    this.walk((this.aim - ahead[0]) * R);
  }

  /* ---------- pointing ---------- */

  private pick(x: number, y: number) {
    this.ray.setFromCamera(new THREE.Vector2((x / this.W) * 2 - 1, 1 - (y / this.H) * 2), this.camera);
    const hit = this.ray.intersectObjects(this.works.filter((w) => w.group.visible).map((w) => w.hit), false)[0];
    return (hit?.object.userData.work as Work | undefined) ?? null;
  }
  at(x: number, y: number) {
    if (this.glide) return null;
    const w = this.pick(x, y);
    return w && { piece: w.piece, focused: w === this.work || w.piece === this.work?.piece };
  }
  /** A click: steps up to a piece, says which one to open, or steps back. */
  click(x: number, y: number): Piece | null {
    const w = this.pick(x, y);
    if (w && this.work?.piece === w.piece) return w.piece;
    if (w) this.stepTo(w.piece.id, w);
    else this.stepBack();
    return null;
  }

  /** Where a piece is on the screen right now, or null when it is out of sight. */
  pose(p: Piece): Pose | null {
    let best: Pose | null = null;
    for (const w of this.works) {
      if (w.piece !== p) continue;
      w.group.updateMatrixWorld();
      const point = (x: number) => {
        const v = new THREE.Vector3(x, p.group === "thing" ? MIDDLE - TOP : 0, p.group === "thing" ? 0 : 0.07).applyMatrix4(w.group.matrixWorld);
        const ahead = v.clone().applyMatrix4(this.camera.matrixWorldInverse).z < -0.3;
        v.project(this.camera);
        return { x: ((v.x + 1) / 2) * this.W, y: ((1 - v.y) / 2) * this.H, ahead };
      };
      const [l, m, r] = [point(-wide(p) / 2), point(0), point(wide(p) / 2)];
      if (!l.ahead || !m.ahead || !r.ahead || Math.max(l.x, r.x) < 0 || Math.min(l.x, r.x) > this.W) continue;
      const s = Math.hypot(r.x - l.x, r.y - l.y) / p.w;
      if (!best || s > best.s) best = { x: m.x, y: m.y, a: 0, s };
    }
    return best;
  }

  /** Takes a piece off the wall while it is open. */
  lift(id: string) {
    this.away = id;
    this.wake();
  }

  /* ---------- time ---------- */

  size() {
    const spot = this.th - this.ahead / R;
    this.W = this.canvas.clientWidth || 1;
    this.H = this.canvas.clientHeight || 1;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.W < 768 ? 2 : 1.75, this.sharp));
    this.renderer.setSize(this.W, this.H, false);
    this.camera.aspect = this.W / this.H;
    this.camera.fov = this.upright ? 68 : 54;
    this.camera.updateProjectionMatrix();
    if (!this.view) return;
    if (this.work) {
      this.glide = null;
      this.view = this.facing(this.work);
    } else if (!this.glide) {
      this.th = this.aim = spot + this.ahead / R; // the same piece stays ahead
      this.view = this.walking();
    }
    this.wake();
  }

  /** Stops drawing while the hall is hidden. */
  sleep(on: boolean) {
    this.asleep = on;
    if (on) this.clip?.pause();
    else this.wake();
  }

  private wake() {
    if (this.frame || this.asleep || this.gone) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  /** On a computer that cannot keep up, fewer pixels are better than a slow walk. */
  private keepUp(now: number) {
    const s = this.slow;
    if (!s.from || document.hidden) return void Object.assign(s, { from: now, frames: 0 });
    if (++s.frames < 24) return;
    const each = (now - s.from) / s.frames;
    Object.assign(s, { from: now, frames: 0 });
    const ratio = this.renderer.getPixelRatio();
    if (each < 36 || ratio <= 0.75) return;
    this.sharp = Math.max(0.75, ratio * 0.72);
    this.renderer.setPixelRatio(this.sharp);
  }

  private pass(p: Piece) {
    if (this.passing === p.id) return;
    this.passing = p.id;
    this.on.onPass(p);
  }

  private tick = (now: number) => {
    this.frame = 0;
    if (this.gone) return;
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    const was = this.view.th;
    let busy = false;

    if (this.glide) {
      const g = this.glide;
      g.t = g.time ? Math.min(1, g.t + dt / g.time) : 1;
      // your feet lead and your head follows, so a piece slides in from the side and settles
      const feet = 1 - (1 - g.t) ** 4;
      const body = 1 - (1 - g.t) ** 3;
      const head = g.t < 0.5 ? 2 * g.t * g.t : 1 - (2 - 2 * g.t) ** 2 / 2;
      this.view = { th: mix(g.from.th, g.to.th, feet), r: mix(g.from.r, g.to.r, body), yaw: mix(g.from.yaw, g.to.yaw, mix(body, head, 0.35)), y: mix(g.from.y, g.to.y, body), look: mix(g.from.look, g.to.look, body) };
      if (g.t === 1) this.glide = null;
      busy = true;
    } else if (!this.work) {
      const left = this.aim - this.th;
      if (Math.abs(left) > 0.00004) {
        this.th += this.calm ? left : left * (1 - Math.exp(-dt / 0.32));
        busy = true;
      } else this.th = this.aim;
      this.view = this.walking();
      // the name changes with the piece ahead, but not while you rush past
      if (Math.abs(this.view.th - was) * R < 5 * dt || !this.passing) {
        const spot = this.th - this.ahead / R;
        this.pass(WALL.reduce((a, b) => (Math.abs(near(PLACE[a.id], spot) - spot) <= Math.abs(near(PLACE[b.id], spot) - spot) ? a : b)));
      }
    }

    // step up to one piece and the lights go down on the others
    const ease = this.calm ? 1 : 1 - Math.exp(-dt / 0.16);
    this.dim += ((this.work ? 1 : 0) - this.dim) * ease;
    for (const m of this.walls) m.color.setScalar(1 - this.dim * 0.35);
    const push = dt ? ((this.view.th - was) * R) / dt : 0;
    this.works.forEach((w, i) => {
      const goal = this.work && w.piece !== this.work.piece ? 0.22 : 1;
      if (Math.abs(goal - w.lit) > 0.004) busy = true;
      w.lit += (goal - w.lit) * ease;
      const echo = this.echoes[i];
      for (const twin of [w, echo]) {
        twin.group.visible = w.piece.id !== this.away;
        for (const { m, base } of twin.paints) m.color.copy(base).multiplyScalar(w.lit);
      }
      if (w.piece.group !== "thing") return;
      if (!this.calm) {
        w.speed += (-w.swing * 14 - w.speed * 1.5 + THREE.MathUtils.clamp(push, -9, 9) * 0.22) * dt;
        w.swing += w.speed * dt;
        if (Math.abs(w.swing) + Math.abs(w.speed) > 0.0025) busy = true;
      }
      const turn = Math.atan2(Math.cos(this.view.th) * this.view.r - w.group.position.x, Math.sin(this.view.th) * this.view.r - w.group.position.z);
      for (const twin of [w, echo]) twin.group.rotation.set(0, turn, w.swing);
    });

    if (this.clip) {
      const p = WALL.find((x) => x.video)!;
      const close = Math.abs(near(PLACE[p.id], this.view.th) - this.view.th) * R < 9 && !this.away;
      if (close !== this.clipOn) {
        this.clipOn = close;
        if (close) this.clip.play().catch(() => {});
        else this.clip.pause();
      }
      if (close && !this.clip.paused) busy = true;
    }

    this.stand(this.view);
    this.renderer.render(this.scene, this.camera);
    if (busy && !this.asleep) {
      this.frame = requestAnimationFrame(this.tick);
      this.keepUp(now);
    } else this.slow.from = 0;
  };

  dispose() {
    this.gone = true;
    cancelAnimationFrame(this.frame);
    this.clip?.pause();
    this.clip?.removeAttribute("src");
    Object.values(this.pictures).forEach((t) => t.dispose());
    this.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      [o.material].flat().forEach((m: THREE.MeshBasicMaterial) => m.dispose());
    });
    this.walls.forEach((m) => m.map?.dispose());
    this.renderer.dispose();
  }
}
