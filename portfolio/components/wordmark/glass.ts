import { FRAME, GAPS, LETTERS, LETTERS_AT } from "./letters";

// The panel is a small sheet of springs. Moving across it drags the glass, the bend travels outwards
// and settles, and the letters you touch heat up and cool down. At rest it is the Figma design.

const { w: W, h: H } = FRAME;
const GW = 72; // spring grid
const GH = 20;
const CX = W / (GW - 1);
const CY = H / (GH - 1);
const N = GAPS.length + 1;
const MID = [LETTERS_AT.x, ...GAPS].map((x, i) => (x + (GAPS[i] ?? LETTERS_AT.x + LETTERS_AT.w)) / 2);

const VERT = `#version 300 es
in vec2 a; out vec2 uv;
void main(){ uv = vec2(a.x, 1. - a.y); gl_Position = vec4(a * 2. - 1., 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D plate, word, field;
uniform float drop[${N}], gap[${N - 1}], front;
const vec2 S = vec2(${W}., ${H}.);

float letter(vec2 p){
  int i = 0;
  for (int k = 0; k < ${N - 1}; k++) if (p.x > gap[k]) i = k + 1;
  p.y -= drop[i];
  vec2 q = p / S;
  return q.y > 1. || q.y < 0. ? 0. : texture(word, q).r;
}
vec3 ember(float h){
  vec3 c = mix(vec3(.42,.09,.02), vec3(.996,.34,.016), smoothstep(0., .35, h));
  c = mix(c, vec3(1.,.72,.36), smoothstep(.3, .7, h));
  return mix(c, vec3(1.,.96,.88), smoothstep(.65, 1.1, h));
}
void main(){
  vec2 px = 1. / vec2(${GW}., ${GH}.);
  vec2 g = (uv * vec2(${GW - 1}., ${GH - 1}.) + .5) * px; // grid points sit on texel centres
  vec4 f = texture(field, g);
  vec2 e = smoothstep(vec2(0.), vec2(.02, .07), uv) * smoothstep(vec2(0.), vec2(.02, .07), 1. - uv);
  vec2 d = f.xy * e.x * e.y;
  vec2 p = uv * S;

  // red, green and blue bend by different amounts, like the dispersion on the Figma glass
  vec3 b, m;
  vec2 r = p - d * .78, gg = p - d, bb = p - d * 1.24;
  b.r = texture(plate, r / S).r;  m.r = letter(r);
  b.g = texture(plate, gg / S).g; m.g = letter(gg);
  b.b = texture(plate, bb / S).b; m.b = letter(bb);

  // the light arrives from the left
  float lit = 1. - smoothstep(front - 260., front, p.x);
  b *= mix(.16, 1., lit);

  float heat = f.z;
  vec3 ink = min(vec3(1.), b * 2.);                       // white letters set to Overlay
  ink = mix(ink, max(ink, ember(heat)), smoothstep(.02, .3, heat));
  vec3 glass = b + vec3(.34, .12, .03) * min(heat, 1.) * .55; // the glass around them catches the glow

  // edges of a bend catch light
  float slope = texture(field, g + vec2(px.x, 0.)).x - texture(field, g - vec2(px.x, 0.)).x
              + texture(field, g + vec2(0., px.y)).y - texture(field, g - vec2(0., px.y)).y;
  glass += vec3(1., .72, .42) * clamp(slope * .006, -.05, .12) * e.x * e.y;

  vec3 c = mix(glass, ink, m);
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
  o = vec4(c, 1.);
}`;

function program(gl: WebGL2RenderingContext) {
  const p = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "shader");
  return p;
}

export async function startGlass(box: HTMLElement, canvas: HTMLCanvasElement) {
  const img = new Image();
  img.src = "/images/designer-glass.webp";
  await img.decode();
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return undefined;

  const prog = program(gl);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const texture = (unit: number, name: string) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(u(name), unit);
  };
  texture(0, "plate");
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  texture(1, "word");
  texture(2, "field");
  const field = new Float32Array(GW * GH * 4);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, GW, GH, 0, gl.RGBA, gl.FLOAT, field);
  gl.uniform1fv(u("gap"), GAPS);
  const uDrop = u("drop");
  const uFront = u("front");

  const resize = () => {
    const w = Math.round(box.clientWidth * Math.min(devicePixelRatio, 2));
    if (!w || w === canvas.width) return;
    canvas.width = w;
    canvas.height = Math.round((w * H) / W);
    gl.viewport(0, 0, canvas.width, canvas.height);
    // letters drawn at the exact pixel size, so they stay as sharp as text
    const c = document.createElement("canvas");
    c.width = canvas.width;
    c.height = canvas.height;
    const x = c.getContext("2d")!;
    x.fillRect(0, 0, c.width, c.height);
    x.scale(c.width / W, c.height / H);
    x.translate(LETTERS_AT.x, LETTERS_AT.y);
    x.fillStyle = "#fff";
    x.fill(new Path2D(LETTERS));
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c);
  };

  // ---------- the sheet of springs ----------
  const n = GW * GH;
  const ux = new Float32Array(n), uy = new Float32Array(n), vx = new Float32Array(n), vy = new Float32Array(n), heat = new Float32Array(n), next = new Float32Array(n);
  const each = (cx: number, cy: number, r: number, fn: (i: number, g: number, dx: number, dy: number) => void) => {
    const x0 = Math.max(0, Math.floor((cx - r * 2.4) / CX)), x1 = Math.min(GW - 1, Math.ceil((cx + r * 2.4) / CX));
    const y0 = Math.max(0, Math.floor((cy - r * 2.4) / CY)), y1 = Math.min(GH - 1, Math.ceil((cy + r * 2.4) / CY));
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const dx = x * CX - cx, dy = y * CY - cy;
        fn(y * GW + x, Math.exp(-(dx * dx + dy * dy) / (r * r)), dx, dy);
      }
  };
  const drag = (x: number, y: number, dx: number, dy: number) =>
    each(x, y, 62, (i, g) => {
      vx[i] += dx * g * 9;
      vy[i] += dy * g * 9;
    });
  const warm = (x: number, y: number, r: number, amount: number) => each(x, y, r, (i, g) => (heat[i] = Math.min(1.15, heat[i] + g * amount)));
  const burst = (x: number, y: number, power: number) =>
    each(x, y, 80, (i, g, dx, dy) => {
      const l = Math.hypot(dx, dy) + 14;
      vx[i] += (dx / l) * g * power;
      vy[i] += (dy / l) * g * power;
    });

  const step = (dt: number) => {
    let energy = 0;
    for (let y = 0; y < GH; y++)
      for (let x = 0; x < GW; x++) {
        const i = y * GW + x;
        const l = x ? i - 1 : i, r = x < GW - 1 ? i + 1 : i, t = y ? i - GW : i, b = y < GH - 1 ? i + GW : i;
        vx[i] += ((ux[l] + ux[r] + ux[t] + ux[b] - 4 * ux[i]) * 620 - ux[i] * 95 - vx[i] * 5.2) * dt;
        vy[i] += ((uy[l] + uy[r] + uy[t] + uy[b] - 4 * uy[i]) * 620 - uy[i] * 95 - vy[i] * 5.2) * dt;
        next[i] = (heat[i] + (heat[l] + heat[r] + heat[t] + heat[b] - 4 * heat[i]) * 3.2 * dt) * Math.exp(-dt * 1.15);
      }
    heat.set(next);
    for (let i = 0; i < n; i++) {
      ux[i] = Math.max(-70, Math.min(70, ux[i] + vx[i] * dt));
      uy[i] = Math.max(-70, Math.min(70, uy[i] + vy[i] * dt));
      energy = Math.max(energy, Math.abs(ux[i]), Math.abs(uy[i]), Math.abs(vx[i]) * 0.1, heat[i] * 7);
    }
    return energy;
  };

  // ---------- letters ----------
  const DOWN = H - LETTERS_AT.y + 12;
  const drop = new Float32Array(N).fill(DOWN); // how far each letter sits below its place
  const fall = new Float32Array(N);
  const landed = new Array<boolean>(N).fill(false);
  let began = 0; // when the entrance started
  let front = -10;

  let raf = 0;
  let last = 0;
  let inView = false;
  const frame = (now: number) => {
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
    last = now;
    let busy = 0;
    if (began) {
      const t = (now - began) / 1000;
      front = Math.min(W + 270, t * 1050);
      for (let i = 0; i < N; i++) {
        if (t < 0.12 + i * 0.085) {
          busy = 1;
          continue;
        }
        for (let k = 0; k < 2; k++) {
          fall[i] += (-drop[i] * 210 - fall[i] * 15) * (dt / 2);
          drop[i] += (fall[i] * dt) / 2;
        }
        if (!landed[i] && drop[i] < 4) {
          landed[i] = true;
          burst(MID[i], H - 60, 420);
          warm(MID[i], H - 95, 88, 0.95);
        }
        if (Math.abs(drop[i]) + Math.abs(fall[i]) * 0.1 > 0.05) busy = 1;
      }
      if (front < W + 270) busy = 1;
    }
    for (let k = 0; k < 3; k++) busy = Math.max(busy, step(dt / 3) > 0.06 ? 1 : 0);
    if (!busy) {
      ux.fill(0); uy.fill(0); vx.fill(0); vy.fill(0); heat.fill(0);
      if (began) drop.fill(0);
    }
    draw();
    raf = busy && inView ? requestAnimationFrame(frame) : 0;
  };
  const draw = () => {
    for (let i = 0; i < n; i++) {
      field[i * 4] = ux[i];
      field[i * 4 + 1] = uy[i];
      field[i * 4 + 2] = heat[i];
    }
    gl.activeTexture(gl.TEXTURE2);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GW, GH, gl.RGBA, gl.FLOAT, field);
    gl.uniform1fv(uDrop, drop);
    gl.uniform1f(uFront, front);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const wake = () => {
    if (raf || !inView) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  // ---------- what moves it ----------
  let px = 0, py = 0, had = false;
  const point = (e: PointerEvent) => {
    const r = box.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H] as const;
  };
  const move = (e: PointerEvent) => {
    if (!began) return;
    const [x, y] = point(e);
    if (had) {
      const dx = x - px, dy = y - py, far = Math.hypot(dx, dy);
      const parts = Math.min(12, Math.ceil(far / 30)) || 1; // fast moves still leave an unbroken trail
      const cap = Math.min(1, 90 / (far || 1));
      for (let k = 1; k <= parts; k++) {
        const qx = px + (dx * k) / parts, qy = py + (dy * k) / parts;
        drag(qx, qy, (dx * cap) / parts, (dy * cap) / parts);
        warm(qx, qy, 58, Math.min(0.3, 0.05 + far / parts / 160));
      }
    }
    px = x;
    py = y;
    had = true;
    wake();
  };
  const leave = () => (had = false);
  const press = (e: PointerEvent) => {
    if (!began) return;
    const [x, y] = point(e);
    burst(x, y, 1500);
    warm(x, y, 95, 1);
    const i = GAPS.filter((g) => x > g).length;
    fall[i] -= 620; // the letter you hit jumps
    for (const j of [i - 1, i + 1]) if (j >= 0 && j < N) fall[j] -= 220;
    wake();
  };
  let sy = window.scrollY;
  const scroll = () => {
    const dy = window.scrollY - sy;
    sy = window.scrollY;
    if (!inView || !began) return;
    const push = Math.max(-40, Math.min(40, dy)) * 1.6;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) vy[y * GW + x] += push * (0.55 + 0.45 * Math.sin(x * 0.42 + sy * 0.01));
    wake();
  };

  resize();
  draw();
  canvas.style.visibility = "visible";
  const sized = new ResizeObserver(() => {
    resize();
    draw();
  });
  sized.observe(box);
  const seen = new IntersectionObserver(
    ([e]) => {
      inView = e.isIntersecting;
      if (inView && !began && e.intersectionRatio > 0.45) began = performance.now();
      if (inView && began) wake();
    },
    { threshold: [0, 0.5, 1] },
  );
  seen.observe(box);
  const lost = () => (canvas.style.visibility = "hidden"); // the picture underneath takes over
  box.addEventListener("pointermove", move);
  box.addEventListener("pointerleave", leave);
  box.addEventListener("pointercancel", leave);
  box.addEventListener("pointerdown", press);
  canvas.addEventListener("webglcontextlost", lost);
  window.addEventListener("scroll", scroll, { passive: true });

  return () => {
    cancelAnimationFrame(raf);
    sized.disconnect();
    seen.disconnect();
    box.removeEventListener("pointermove", move);
    box.removeEventListener("pointerleave", leave);
    box.removeEventListener("pointercancel", leave);
    box.removeEventListener("pointerdown", press);
    canvas.removeEventListener("webglcontextlost", lost);
    window.removeEventListener("scroll", scroll);
    canvas.style.visibility = "";
  };
}
