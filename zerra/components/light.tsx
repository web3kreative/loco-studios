"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

// A curved sheet of light rising from the bottom to the top right, folding slowly, with a glow in the far corner.
// It keeps clear of the middle, where the words are. On narrow screens it lies along the bottom instead.
const FRAG = `precision highp float;
uniform vec2 size,mouse;uniform float t;
void main(){
  vec2 uv=gl_FragCoord.xy/size;
  float wide=smoothstep(.9,1.7,size.x/size.y);
  float y=uv.y;
  float edge=mix(.12+2.*y,.5+.45*pow(y,.62),wide);
  edge+=.022*sin(y*3.6+t*.5)+.014*sin(y*7.-t*.37)-mouse.x*.02;
  float d=(uv.x-edge)/mix(.75,.42,wide);
  float glow=smoothstep(-.34,.3,d);
  float fold=.5+.5*sin(d*8.5-y*2.6+t*.28+.5*sin(y*4.+t*.21)+mouse.y*.25);
  vec3 ink=vec3(.012,.031,.063),deep=vec3(.03,.2,.72),azure=vec3(.286,.56,.91),sky=vec3(.55,.8,1.),pale=vec3(.88,.96,1.);
  vec3 c=mix(ink,deep,smoothstep(0.,.45,glow));
  c=mix(c,azure,smoothstep(.35,.8,glow));
  vec3 folds=mix(mix(azure,deep,.45),mix(sky,pale,smoothstep(.55,1.,fold)),smoothstep(.12,.85,fold));
  c=mix(c,folds,smoothstep(.6,1.,glow));
  c=mix(c,mix(deep,ink,.35),smoothstep(.75,1.5,d+.12*sin(t*.3+y*3.))*.85);
  float corner=1.-smoothstep(0.,mix(.55,.42,wide),length((uv-vec2(0.,1.06))*vec2(1.,mix(1.6,.62,wide))));
  c+=mix(deep,azure,corner)*corner*corner*.95;
  float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  gl_FragColor=vec4(c+(n-.5)/90.,1.);
}`;

/** Moving light, drawn by the graphics chip and only while it is on screen. */
export function Light() {
  const ref = useRef<HTMLCanvasElement>(null);
  const calm = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!canvas || !gl) return; // the still version behind it shows instead
    const program = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const [size, time, mouse] = [at("size"), at("t"), at("mouse")];

    const aim = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let id = 0;
    const draw = (ms: number) => {
      now.x += (aim.x - now.x) * 0.04;
      now.y += (aim.y - now.y) * 0.04;
      gl.uniform2f(size, canvas.width, canvas.height);
      gl.uniform2f(mouse, now.x, now.y);
      gl.uniform1f(time, calm ? 4 : 4 + ms / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (ms: number) => {
      draw(ms);
      id = requestAnimationFrame(loop);
    };
    // soft light needs no fine detail, so half size is plenty
    const resize = new ResizeObserver(() => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth / 2));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight / 2));
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw(performance.now());
      canvas.style.opacity = "1";
    });
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(id);
      if (e.isIntersecting && !calm) id = requestAnimationFrame(loop);
    });
    const onMove = (e: PointerEvent) => {
      aim.x = (e.clientX / innerWidth) * 2 - 1;
      aim.y = (e.clientY / innerHeight) * 2 - 1;
    };
    resize.observe(canvas);
    seen.observe(canvas);
    addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      resize.disconnect();
      seen.disconnect();
      removeEventListener("pointermove", onMove);
    };
  }, [calm]);

  return (
    <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_120%_at_100%_80%,#73b1ff,#0a55d0_40%,#030810_75%)]">
      <canvas ref={ref} className="size-full opacity-0 transition-opacity duration-500" />
    </div>
  );
}
