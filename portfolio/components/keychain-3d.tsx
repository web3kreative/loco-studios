"use client";

import * as THREE from "three";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox, Text } from "@react-three/drei";
import {
  CuboidCollider,
  BallCollider,
  Physics,
  RigidBody,
  interactionGroups,
  useRopeJoint,
  useSphericalJoint,
  type RapierRigidBody,
} from "@react-three/rapier";
import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";

/* ---------- materials ---------- */

export const metal = new THREE.MeshStandardMaterial({ color: "#dfe2e7", metalness: 1, roughness: 0.16 });
const rubber = new THREE.MeshStandardMaterial({ color: "#151517", roughness: 0.62 });
const glossyCache = new Map<string, THREE.MeshPhysicalMaterial>();
const glossy = (color: string) => {
  let m = glossyCache.get(color);
  if (!m) {
    m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12 });
    glossyCache.set(color, m);
  }
  return m;
};
const purpleGlass = new THREE.MeshPhysicalMaterial({
  color: "#9d7bff",
  emissive: "#3a1d8f",
  emissiveIntensity: 0.35,
  roughness: 0.08,
  clearcoat: 1,
  clearcoatRoughness: 0.05,
  transparent: true,
  opacity: 0.92,
});
const cream = new THREE.MeshPhysicalMaterial({ color: "#efe3cc", roughness: 0.45, clearcoat: 0.4 });

/* ---------- charm models (built from simple shapes, centred on their own origin) ---------- */

function JumpRing({ y }: { y: number }) {
  return (
    <mesh position={[0, y, 0]} rotation={[0, Math.PI / 2, 0]} material={metal}>
      <torusGeometry args={[0.055, 0.014, 12, 28]} />
    </mesh>
  );
}

function CursorCharm() {
  const geometry = useMemo(() => {
    const s = new THREE.Shape();
    const pts: [number, number][] = [[0, 0], [0, -1], [0.25, -0.78], [0.42, -1.14], [0.56, -1.08], [0.39, -0.72], [0.7, -0.72]];
    s.moveTo(...pts[0]);
    pts.slice(1).forEach((p) => s.lineTo(...p));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 5 });
    g.scale(0.62, 0.62, 1);
    g.center();
    // move the tip of the arrow to x = 0 so the chain hangs it from its tip
    g.computeBoundingBox();
    g.translate(-g.boundingBox!.min.x - 0.03, 0, 0);
    return g;
  }, []);
  return (
    <group>
      <mesh geometry={geometry} material={purpleGlass} />
      <JumpRing y={0.42} />
    </group>
  );
}

// Rounded rectangle with its own radius per corner: [top-left, top-right, bottom-right, bottom-left].
function roundedRect(x0: number, y0: number, x1: number, y1: number, [tl, tr, br, bl]: number[]) {
  const sh = new THREE.Shape();
  sh.moveTo(x0 + bl, y0);
  sh.lineTo(x1 - br, y0);
  if (br) sh.quadraticCurveTo(x1, y0, x1, y0 + br);
  sh.lineTo(x1, y1 - tr);
  if (tr) sh.quadraticCurveTo(x1, y1, x1 - tr, y1);
  sh.lineTo(x0 + tl, y1);
  if (tl) sh.quadraticCurveTo(x0, y1, x0, y1 - tl);
  sh.lineTo(x0, y0 + bl);
  if (bl) sh.quadraticCurveTo(x0, y0, x0 + bl, y0);
  return sh;
}

/** The Figma mark as five chunky glossy pieces. */
function FigmaCharm() {
  const pieces = useMemo(() => {
    const u = 0.22; // one cell
    const r = u / 2;
    const extrude = (sh: THREE.Shape) =>
      new THREE.ExtrudeGeometry(sh, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.018, bevelSegments: 4, curveSegments: 24 }).translate(0, 0, -0.045);
    const blue = new THREE.Shape();
    blue.absarc(r, 0, r * 0.98, 0, Math.PI * 2, false);
    return [
      { g: extrude(roundedRect(-u, r, 0, 3 * r, [r, 0, 0, r])), c: "#f24e1e" }, // top left
      { g: extrude(roundedRect(0, r, u, 3 * r, [0, r, r, 0])), c: "#ff7262" }, // top right
      { g: extrude(roundedRect(-u, -r, 0, r, [r, 0, 0, r])), c: "#a259ff" }, // middle left
      { g: extrude(blue), c: "#1abcfe" }, // middle right (circle)
      { g: extrude(roundedRect(-u, -3 * r, 0, -r, [r, 0, r, r])), c: "#0acf83" }, // bottom left
    ];
  }, []);
  return (
    <group>
      {pieces.map((p, i) => (
        <mesh key={i} geometry={p.g} material={glossy(p.c)} />
      ))}
      <JumpRing y={0.4} />
    </group>
  );
}

function PersonCharm() {
  return (
    <group>
      <mesh position={[0, 0.22, 0]} material={rubber}>
        <sphereGeometry args={[0.17, 32, 24]} />
      </mesh>
      <RoundedBox args={[0.52, 0.42, 0.18]} radius={0.12} smoothness={4} position={[0, -0.16, 0]} material={rubber} />
      <JumpRing y={0.44} />
    </group>
  );
}

function TagCharm() {
  return (
    <group>
      <RoundedBox args={[0.28, 1.5, 0.06]} radius={0.03} smoothness={3} material={rubber} />
      <mesh position={[0, 0.58, 0.035]} rotation={[0, 0, 0]}>
        <circleGeometry args={[0.055, 3]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <Text
        font="/fonts/inter-700.woff"
        fontSize={0.1}
        letterSpacing={0.18}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        position={[0, -0.08, 0.034]}
        rotation={[0, 0, -Math.PI / 2]}
      >
        INTENTIONAL
      </Text>
      <RoundedBox args={[0.13, 0.24, 0.08]} radius={0.04} smoothness={3} position={[0, 0.86, 0]} material={glossy("#1f5bff")} />
    </group>
  );
}

function KeysCharm() {
  const caps: [number, string][] = [[0.34, "#ff7a1a"], [0, "#cfd3d8"], [-0.34, "#cfd3d8"]];
  return (
    <group>
      <RoundedBox args={[0.44, 1.08, 0.16]} radius={0.06} smoothness={3} material={rubber} />
      {caps.map(([y, c], i) => (
        <RoundedBox key={i} args={[0.32, 0.3, 0.14]} radius={0.05} smoothness={3} position={[0, y, 0.08]} material={glossy(c)} />
      ))}
      <JumpRing y={0.6} />
    </group>
  );
}

function SunCharm() {
  const orange = glossy("#ff6a13");
  return (
    <group>
      <RoundedBox args={[0.74, 0.74, 0.2]} radius={0.15} smoothness={4} material={cream} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return (
          <RoundedBox
            key={i}
            args={[0.08, 0.24, 0.07]}
            radius={0.035}
            smoothness={3}
            position={[Math.sin(a) * 0.14, Math.cos(a) * 0.14, 0.12]}
            rotation={[0, 0, -a]}
            material={orange}
          />
        );
      })}
      <mesh position={[0, 0, 0.12]} material={orange}>
        <sphereGeometry args={[0.06, 20, 16]} />
      </mesh>
      <JumpRing y={0.42} />
    </group>
  );
}

/* ---------- physics: ring + strands ---------- */

export const RING_Y = 1.2;
export const RING_R = 0.85;
export const NO_COLLIDE = interactionGroups(1, []);

export type CharmDef = {
  id: string;
  angle: number; // where the chain leaves the ring (degrees from the bottom)
  seg: number; // chain segment length (3 segments per chain)
  spread: number; // where the charm likes to rest sideways, so the bunch fans out
  top: number; // distance from charm centre to where the chain attaches
  size: [number, number, number]; // collider half-extents
  node: ReactNode;
};

export const CHARMS: CharmDef[] = [
  { id: "cursor", angle: -76, seg: 0.16, spread: -1.2, top: 0.42, size: [0.22, 0.36, 0.08], node: <CursorCharm /> },
  { id: "figma", angle: -46, seg: 0.22, spread: -0.78, top: 0.4, size: [0.22, 0.33, 0.07], node: <FigmaCharm /> },
  { id: "person", angle: -16, seg: 0.18, spread: -0.26, top: 0.46, size: [0.26, 0.4, 0.09], node: <PersonCharm /> },
  { id: "tag", angle: 14, seg: 0.12, spread: 0.24, top: 0.98, size: [0.14, 0.86, 0.04], node: <TagCharm /> },
  { id: "keys", angle: 44, seg: 0.18, spread: 0.74, top: 0.62, size: [0.22, 0.54, 0.08], node: <KeysCharm /> },
  { id: "sun", angle: 74, seg: 0.14, spread: 1.18, top: 0.44, size: [0.37, 0.37, 0.1], node: <SunCharm /> },
];

export const LINK_GEO = new THREE.TorusGeometry(0.042, 0.013, 10, 24).scale(1, 1.5, 1);
export const MAX_LINKS = 72;
// The charms hang in a VIEW_H tall strip, but the canvas carries on below it (behind the headline),
// so a charm pulled down is never cut off. HALF_H is half the strip in world units.
const VIEW_H = 360;
const CANVAS_H = 660;
const HALF_H = 10 * Math.tan((19 * Math.PI) / 360);
const UNIT = VIEW_H / (HALF_H * 2); // px per world unit
const FLOOR = HALF_H - CANVAS_H / UNIT; // lowest visible point
const tmp = {
  curve: new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3()]),
  m: new THREE.Matrix4(),
  q: new THREE.Quaternion(),
  twist: new THREE.Quaternion(),
  up: new THREE.Vector3(0, 1, 0),
  dir: new THREE.Vector3(),
  top: new THREE.Vector3(),
  pointer: new THREE.Vector3(),
  ray: new THREE.Vector3(),
};

function Strand({ ring, def, index }: { ring: RefObject<RapierRigidBody | null>; def: CharmDef; index: number }) {
  const j1 = useRef<RapierRigidBody>(null);
  const j2 = useRef<RapierRigidBody>(null);
  const j3 = useRef<RapierRigidBody>(null);
  const charm = useRef<RapierRigidBody>(null);
  const links = useRef<THREE.InstancedMesh>(null);
  const [dragged, setDragged] = useState<THREE.Vector3 | false>(false);
  const down = useRef<{ x: number; y: number; t: number } | null>(null);

  const a = (def.angle * Math.PI) / 180;
  const anchor: [number, number, number] = [Math.sin(a) * RING_R, -Math.cos(a) * RING_R, 0];
  const ax = anchor[0];
  const ay = RING_Y + anchor[1];
  const z = (index % 2 ? 0.06 : -0.06);

  type Body = RefObject<RapierRigidBody>;
  useRopeJoint(ring as Body, j1 as Body, [anchor, [0, 0, 0], def.seg]);
  useRopeJoint(j1 as Body, j2 as Body, [[0, 0, 0], [0, 0, 0], def.seg]);
  useRopeJoint(j2 as Body, j3 as Body, [[0, 0, 0], [0, 0, 0], def.seg]);
  useSphericalJoint(j3 as Body, charm as Body, [[0, 0, 0], [0, def.top, 0]]);

  const points = useMemo(() => Array.from({ length: 5 }, () => new THREE.Vector3()), []);

  useFrame((state) => {
    if (!charm.current || !j1.current || !j2.current || !j3.current) return;

    // when let go, each charm drifts back to its own spot so the bunch stays fanned out
    if (!dragged) {
      const p = charm.current.translation();
      const v = charm.current.linvel();
      const m = charm.current.mass();
      const dt = 1 / 60;
      // soft spring (scaled by weight) with a little damping so it doesn't wobble forever
      if (Math.abs(def.spread - p.x) > 0.01 || Math.abs(v.x) > 0.01 || Math.abs(z - p.z) > 0.01) {
        charm.current.applyImpulse({ x: ((def.spread - p.x) * 60 - v.x * 1.5) * m * dt, y: 0, z: ((z - p.z) * 30 - v.z) * m * dt }, true);
      }
    }

    // follow the pointer while dragging
    if (dragged) {
      tmp.pointer.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      tmp.ray.copy(tmp.pointer).sub(state.camera.position).normalize();
      const t = -state.camera.position.z / tmp.ray.z;
      tmp.pointer.copy(state.camera.position).add(tmp.ray.multiplyScalar(t));
      [j1, j2, j3, charm].forEach((r) => r.current?.wakeUp());
      // stay in sight, however far the pointer goes
      const wall = state.size.width / UNIT / 2 - 0.5;
      const x = Math.min(wall, Math.max(-wall, tmp.pointer.x - dragged.x));
      const y = Math.max(FLOOR + def.size[1] + 0.15, tmp.pointer.y - dragged.y);
      charm.current.setNextKinematicTranslation({ x, y, z: 0 });
    }

    // draw the chain as metal links along a smooth curve through the joints
    const c = charm.current.translation();
    const r = charm.current.rotation();
    tmp.top.set(0, def.top, 0).applyQuaternion(tmp.q.set(r.x, r.y, r.z, r.w)).add(c as THREE.Vector3);
    points[0].set(ax, ay, z);
    points[1].copy(j1.current.translation() as THREE.Vector3);
    points[2].copy(j2.current.translation() as THREE.Vector3);
    points[3].copy(j3.current.translation() as THREE.Vector3);
    points[4].copy(tmp.top);
    tmp.curve.points = points;
    tmp.curve.updateArcLengths(); // the curve is reused, so measure it afresh
    const len = tmp.curve.getLength();
    const n = Math.min(MAX_LINKS, Math.max(2, Math.round(len / 0.1)));
    const mesh = links.current!;
    for (let i = 0; i < n; i++) {
      const p = tmp.curve.getPointAt((i + 0.5) / n);
      tmp.dir.copy(tmp.curve.getTangentAt((i + 0.5) / n)).normalize();
      tmp.q.setFromUnitVectors(tmp.up, tmp.dir);
      tmp.twist.setFromAxisAngle(tmp.up, i % 2 ? Math.PI / 2 : 0);
      tmp.q.multiply(tmp.twist);
      tmp.m.compose(p, tmp.q, new THREE.Vector3(1, 1, 1));
      mesh.setMatrixAt(i, tmp.m);
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
  });

  const onDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    (e.target as Element).setPointerCapture?.(e.pointerId);
    down.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    const t = charm.current!.translation();
    setDragged(new THREE.Vector3(e.point.x - t.x, e.point.y - t.y, 0));
  };
  const onUp = (e: ThreeEvent<PointerEvent>) => {
    (e.target as Element).releasePointerCapture?.(e.pointerId);
    setDragged(false);
    // a quick tap (no real drag) knocks the charm away from where it was hit
    const d = down.current;
    if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6 && performance.now() - d.t < 350) {
      const ct = charm.current!.translation();
      const side = Math.sign(e.point.x - ct.x) || 1;
      charm.current!.applyImpulse({ x: -side * 0.35, y: 0.08, z: 0.25 }, true);
      charm.current!.applyTorqueImpulse({ x: 0, y: side * 0.02, z: side * 0.03 }, true);
    }
    down.current = null;
  };

  // start each chain already fanned out towards its resting spot
  const L = def.seg * 3;
  const dx = def.spread - ax;
  const dy = -Math.sqrt(Math.max(L * L - dx * dx, 0.05));
  const start = (k: number) => [ax + (dx * k) / 3, ay + (dy * k) / 3, z] as [number, number, number];

  return (
    <>
      <RigidBody ref={j1} position={start(1)} colliders={false} linearDamping={1.5} angularDamping={2}>
        <BallCollider args={[0.03]} density={60} collisionGroups={NO_COLLIDE} />
      </RigidBody>
      <RigidBody ref={j2} position={start(2)} colliders={false} linearDamping={1.5} angularDamping={2}>
        <BallCollider args={[0.03]} density={60} collisionGroups={NO_COLLIDE} />
      </RigidBody>
      <RigidBody ref={j3} position={start(3)} colliders={false} linearDamping={1.5} angularDamping={2}>
        <BallCollider args={[0.03]} density={60} collisionGroups={NO_COLLIDE} />
      </RigidBody>
      <RigidBody
        ref={charm}
        position={[ax + dx, ay + dy - def.top, z]}
        colliders={false}
        type={dragged ? "kinematicPosition" : "dynamic"}
        linearDamping={0.6}
        angularDamping={2.2}
        enabledRotations={[true, false, true]}
        canSleep={false}
      >
        <CuboidCollider args={def.size} density={1} />
        <group onPointerDown={onDown} onPointerUp={onUp}>
          {def.node}
        </group>
      </RigidBody>
      <instancedMesh ref={links} args={[LINK_GEO, metal, MAX_LINKS]} frustumCulled={false} />
    </>
  );
}

function Rig({ onReady }: { onReady?: () => void }) {
  const ring = useRef<RapierRigidBody>(null);
  const frames = useRef(0);
  useFrame(({ camera, size }) => {
    if (++frames.current === 3) onReady?.();
    // keep the strip's framing and show more of the scene underneath it
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / VIEW_H;
    if (!cam.view || Math.abs(cam.aspect - aspect) > 0.001) cam.setViewOffset(size.width, VIEW_H, 0, 0, size.width, size.height);
  }, -1);
  return (
    <>
      <RigidBody ref={ring} type="fixed" position={[0, RING_Y, 0]} colliders={false}>
        <mesh material={metal} rotation={[0, 0.35, 0]}>
          <torusGeometry args={[RING_R, 0.06, 24, 128]} />
        </mesh>
      </RigidBody>
      {CHARMS.map((c, i) => (
        <Strand key={c.id} ring={ring} def={c} index={i} />
      ))}
    </>
  );
}

/** Real-time 3D keychain: drag, fling or tap any charm. Pauses completely while off screen. */
export default function Keychain3D({ onReady }: { onReady?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(box.current!);
    const onVis = () => setVisible(!document.hidden && box.current!.getBoundingClientRect().bottom > -100);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div ref={box} className="relative h-[376px] w-full" style={{ touchAction: "pan-y" }}>
      <Canvas
        dpr={[1, 1.5]}
        style={{ position: "absolute", top: 0, left: 0, width: "100%", height: CANVAS_H }}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0.25, 10], fov: 19 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        eventSource={box as RefObject<HTMLElement>}
        aria-label="3D keychain you can drag"
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[3, 4, 5]} intensity={1.6} />
        <Physics gravity={[0, -14, 0]} timeStep={1 / 60} numSolverIterations={8} paused={!visible}>
          <Rig onReady={onReady} />
        </Physics>
        <Environment resolution={64} frames={1}>
          <Lightformer intensity={2.2} position={[0, 4, 4]} scale={[10, 2, 1]} />
          <Lightformer intensity={1.4} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
          <Lightformer intensity={1.4} position={[5, -1, 2]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} />
          <Lightformer intensity={0.8} color="#b9c8ff" position={[0, -4, 3]} scale={[10, 1, 1]} />
        </Environment>
      </Canvas>
    </div>
  );
}
