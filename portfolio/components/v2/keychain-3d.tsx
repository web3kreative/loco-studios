"use client";

import * as THREE from "three";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint, type RapierRigidBody } from "@react-three/rapier";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { MotionValue } from "motion/react";
import { CHARMS, LINK_GEO, MAX_LINKS, NO_COLLIDE, RING_R, RING_Y, metal, type CharmDef } from "../keychain-3d";

/** World x the reveal travels across: -SWEEP_X → SWEEP_X. The hero draws its selection box over the same range. */
export const SWEEP_X = 2.1;

const WIRE = "#ff7a3d";
const GREY = new THREE.Color("#4a4a4d");
const FLAT: [boolean, boolean, boolean] = [false, false, true]; // keeps charms facing us while they untangle
const FREE: [boolean, boolean, boolean] = [true, false, true];
const RING_TWIST = 2.5; // how far the ring is turned while tangled (radians)

// solid on the left of the sweep, wireframe on the right
const solidSide = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 100);
const wireSide = new THREE.Plane(new THREE.Vector3(1, 0, 0), 100);
const wireLine = new THREE.LineBasicMaterial({ color: WIRE, transparent: true, opacity: 0.75, clippingPlanes: [wireSide] });
const wireLink = new THREE.MeshBasicMaterial({ color: WIRE, transparent: true, opacity: 0.35, clippingPlanes: [wireSide] });
const ringMetal = metal.clone();
ringMetal.clippingPlanes = [solidSide];

const ease = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const tmp = {
  curve: new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3()]),
  m: new THREE.Matrix4(),
  q: new THREE.Quaternion(),
  twist: new THREE.Quaternion(),
  up: new THREE.Vector3(0, 1, 0),
  one: new THREE.Vector3(1, 1, 1),
  dir: new THREE.Vector3(),
  top: new THREE.Vector3(),
  pointer: new THREE.Vector3(),
  ray: new THREE.Vector3(),
};

type Tinted = THREE.MeshStandardMaterial;

/** Gives a model its own materials (so it can go grey alone) and an outline for the wireframe stage. */
function useSkin(holder: RefObject<THREE.Group | null>, wired: boolean) {
  const skins = useRef<{ mat: Tinted; base: THREE.Color; glow?: THREE.Color }[]>([]);
  const texts = useRef<THREE.Object3D[]>([]);
  useEffect(() => {
    const undo: (() => void)[] = [];
    const meshes: THREE.Mesh[] = [];
    holder.current!.traverse((o) => {
      if ("text" in o) texts.current.push(o);
      else if (o instanceof THREE.Mesh) meshes.push(o);
    });
    for (const mesh of meshes) {
      const original = mesh.material as Tinted;
      const mat = original.clone();
      mat.clippingPlanes = [solidSide];
      mesh.material = mat;
      skins.current.push({ mat, base: original.color.clone(), glow: original.emissive?.clone() });
      let line: THREE.LineSegments | undefined;
      if (wired) {
        line = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 14), wireLine);
        line.raycast = () => {};
        mesh.add(line);
      }
      undo.push(() => {
        mesh.material = original;
        mat.dispose();
        if (line) {
          mesh.remove(line);
          line.geometry.dispose();
        }
      });
    }
    return () => {
      undo.forEach((u) => u());
      skins.current = [];
      texts.current = [];
    };
  }, [holder, wired]);
  return { skins, texts };
}

type Shared = {
  sweep: MotionValue<number>;
  shown: string | null;
  active: string | null;
  onLabel: (x: number, y: number) => void; // where the shown charm is, in px
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
};

function Strand({ ring, def, index, wired, sweep, shown, active, onLabel, onHover, onSelect }: Shared & { ring: RefObject<RapierRigidBody | null>; def: CharmDef; index: number; wired: boolean }) {
  const j1 = useRef<RapierRigidBody>(null);
  const j2 = useRef<RapierRigidBody>(null);
  const j3 = useRef<RapierRigidBody>(null);
  const charm = useRef<RapierRigidBody>(null);
  const links = useRef<THREE.InstancedMesh>(null);
  const wireLinks = useRef<THREE.InstancedMesh>(null);
  const holder = useRef<THREE.Group>(null);
  const mute = useRef(0);
  const freed = useRef(!wired);
  const [dragged, setDragged] = useState<THREE.Vector3 | false>(false);
  const down = useRef<{ x: number; y: number; t: number } | null>(null);
  const { skins, texts } = useSkin(holder, wired);
  const [linkMetal] = useState(() => {
    const m = metal.clone();
    m.clippingPlanes = [solidSide];
    return m;
  });

  const a = (def.angle * Math.PI) / 180;
  const anchor: [number, number, number] = [Math.sin(a) * RING_R, -Math.cos(a) * RING_R, 0];
  const restZ = index % 2 ? 0.06 : -0.06;
  const messZ = (index - 2.5) * 0.21; // layered while tangled, so nothing jams

  type Body = RefObject<RapierRigidBody>;
  useRopeJoint(ring as Body, j1 as Body, [anchor, [0, 0, 0], def.seg]);
  useRopeJoint(j1 as Body, j2 as Body, [[0, 0, 0], [0, 0, 0], def.seg]);
  useRopeJoint(j2 as Body, j3 as Body, [[0, 0, 0], [0, 0, 0], def.seg]);
  useSphericalJoint(j3 as Body, charm as Body, [[0, 0, 0], [0, def.top, 0]]);

  const points = useMemo(() => Array.from({ length: 5 }, () => new THREE.Vector3()), []);

  useFrame((state) => {
    if (!charm.current || !j1.current || !j2.current || !j3.current) return;
    const s = sweep.get();
    const order = ease(s); // 0 = tangled, 1 = in its place
    const z = messZ + (restZ - messZ) * order;

    // once it hangs still and upright, let it swing in depth too
    if (s >= 1 && !freed.current) {
      const q = charm.current.rotation();
      if (Math.abs(q.z) < 0.06 && Math.abs(charm.current.angvel().z) < 0.15) {
        freed.current = true;
        charm.current.setEnabledRotations(...FREE, true);
      }
    }

    // each charm drifts to its own spot, so the bunch fans out as it untangles
    if (!dragged) {
      const p = charm.current.translation();
      const v = charm.current.linvel();
      const m = charm.current.mass();
      const dt = 1 / 60;
      const pull = 60 * order;
      charm.current.applyImpulse({ x: ((def.spread - p.x) * pull - v.x * 1.5) * m * dt, y: 0, z: ((z - p.z) * 30 - v.z) * m * dt }, true);
    } else {
      tmp.pointer.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      tmp.ray.copy(tmp.pointer).sub(state.camera.position).normalize();
      const t = -state.camera.position.z / tmp.ray.z;
      tmp.pointer.copy(state.camera.position).add(tmp.ray.multiplyScalar(t));
      [j1, j2, j3, charm].forEach((r) => r.current?.wakeUp());
      charm.current.setNextKinematicTranslation({ x: tmp.pointer.x - dragged.x, y: tmp.pointer.y - dragged.y, z: 0 });
    }

    // go grey while another charm is picked
    const target = active !== null && active !== def.id ? 1 : 0;
    if (Math.abs(target - mute.current) > 0.004) {
      mute.current += (target - mute.current) * 0.14;
      for (const k of skins.current) {
        k.mat.color.copy(k.base).lerp(GREY, mute.current);
        if (k.glow) k.mat.emissive.copy(k.glow).multiplyScalar(1 - mute.current);
      }
    }

    const c = charm.current.translation();
    const r = charm.current.rotation();
    texts.current.forEach((t) => (t.visible = c.x < solidSide.constant));

    // keep the name label under this charm
    if (shown === def.id) {
      tmp.top.set(c.x, c.y - def.size[1] - 0.1, c.z).project(state.camera);
      onLabel(((tmp.top.x + 1) / 2) * state.size.width, Math.min(((1 - tmp.top.y) / 2) * state.size.height, state.size.height - 34));
    }

    // the chain: metal links along a smooth curve from the (possibly turned) ring to the charm
    const turn = RING_TWIST * (1 - order);
    tmp.top.set(0, def.top, 0).applyQuaternion(tmp.q.set(r.x, r.y, r.z, r.w)).add(c as THREE.Vector3);
    points[0].set(anchor[0] * Math.cos(turn) - anchor[1] * Math.sin(turn), RING_Y + anchor[0] * Math.sin(turn) + anchor[1] * Math.cos(turn), z * order);
    points[1].copy(j1.current.translation() as THREE.Vector3);
    points[2].copy(j2.current.translation() as THREE.Vector3);
    points[3].copy(j3.current.translation() as THREE.Vector3);
    points[4].copy(tmp.top);
    tmp.curve.points = points;
    const n = Math.min(MAX_LINKS, Math.max(2, Math.round(tmp.curve.getLength() / 0.1)));
    const mesh = links.current!;
    for (let i = 0; i < n; i++) {
      const p = tmp.curve.getPointAt((i + 0.5) / n);
      tmp.dir.copy(tmp.curve.getTangentAt((i + 0.5) / n)).normalize();
      tmp.q.setFromUnitVectors(tmp.up, tmp.dir);
      tmp.twist.setFromAxisAngle(tmp.up, i % 2 ? Math.PI / 2 : 0);
      tmp.m.compose(p, tmp.q.multiply(tmp.twist), tmp.one);
      mesh.setMatrixAt(i, tmp.m);
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    if (wireLinks.current) {
      wireLinks.current.instanceMatrix = mesh.instanceMatrix;
      wireLinks.current.count = n;
    }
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
    // a quick tap picks the charm; anything longer was a drag
    const d = down.current;
    if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6 && performance.now() - d.t < 400) {
      const side = Math.sign(e.point.x - charm.current!.translation().x) || 1;
      charm.current!.applyImpulse({ x: -side * 0.35, y: 0.08, z: 0.25 }, true);
      onSelect(def.id);
    }
    down.current = null;
  };

  // hang straight down from wherever the ring starts, or already fanned out when there is no intro
  const [spawn] = useState(() => {
    if (wired) {
      const x = anchor[0] * Math.cos(RING_TWIST) - anchor[1] * Math.sin(RING_TWIST);
      const y = RING_Y + anchor[0] * Math.sin(RING_TWIST) + anchor[1] * Math.cos(RING_TWIST);
      const at = (k: number) => [x, y - def.seg * k, messZ] as [number, number, number];
      return [at(1), at(2), at(3), [x, y - def.seg * 3 - def.top, messZ] as [number, number, number]];
    }
    const L = def.seg * 3;
    const dx = def.spread - anchor[0];
    const dy = -Math.sqrt(Math.max(L * L - dx * dx, 0.05));
    const at = (k: number) => [anchor[0] + (dx * k) / 3, RING_Y + anchor[1] + (dy * k) / 3, restZ] as [number, number, number];
    const end = at(3);
    return [at(1), at(2), end, [end[0], end[1] - def.top, restZ] as [number, number, number]];
  });

  return (
    <>
      <RigidBody ref={j1} position={spawn[0]} colliders={false} linearDamping={1.5} angularDamping={2}>
        <BallCollider args={[0.03]} density={60} collisionGroups={NO_COLLIDE} />
      </RigidBody>
      <RigidBody ref={j2} position={spawn[1]} colliders={false} linearDamping={1.5} angularDamping={2}>
        <BallCollider args={[0.03]} density={60} collisionGroups={NO_COLLIDE} />
      </RigidBody>
      <RigidBody ref={j3} position={spawn[2]} colliders={false} linearDamping={1.5} angularDamping={2}>
        <BallCollider args={[0.03]} density={60} collisionGroups={NO_COLLIDE} />
      </RigidBody>
      <RigidBody
        ref={charm}
        position={spawn[3]}
        colliders={false}
        type={dragged ? "kinematicPosition" : "dynamic"}
        linearDamping={0.6}
        angularDamping={2.2}
        enabledRotations={wired ? FLAT : FREE}
        canSleep={false}
      >
        <CuboidCollider args={def.size} density={1} />
        <group ref={holder} onPointerDown={onDown} onPointerUp={onUp} onPointerOver={(e) => (e.stopPropagation(), onHover(def.id))} onPointerOut={() => onHover(null)}>
          {def.node}
        </group>
      </RigidBody>
      <instancedMesh ref={links} args={[LINK_GEO, linkMetal, MAX_LINKS]} frustumCulled={false} />
      {wired && <instancedMesh ref={wireLinks} args={[LINK_GEO, wireLink, MAX_LINKS]} frustumCulled={false} />}
    </>
  );
}

function Rig({ onReady, wired, ...shared }: Shared & { onReady: () => void; wired: boolean }) {
  const ring = useRef<RapierRigidBody>(null);
  const frames = useRef(0);
  const ringEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.TorusGeometry(RING_R, 0.06, 10, 64), 14), []);

  useFrame((state) => {
    if (++frames.current === 3) onReady();
    const s = shared.sweep.get();
    const x = s >= 1 ? 100 : -SWEEP_X + s * SWEEP_X * 2;
    solidSide.constant = x;
    wireSide.constant = -x;
    state.camera.position.y = 0.25 + 0.4 * (1 - ease(clamp01(s))); // show the whole ring during the opening
    const turn = RING_TWIST * (1 - ease(clamp01(s)));
    ring.current?.setNextKinematicRotation(tmp.twist.setFromAxisAngle(tmp.dir.set(0, 0, 1), turn));
  }, -1);

  return (
    <>
      <RigidBody ref={ring} type="kinematicPosition" position={[0, RING_Y, 0]} rotation={[0, 0, wired ? RING_TWIST : 0]} colliders={false}>
        <mesh material={ringMetal}>
          <torusGeometry args={[RING_R, 0.06, 24, 128]} />
        </mesh>
        {wired && <lineSegments geometry={ringEdges} material={wireLine} />}
      </RigidBody>
      {CHARMS.map((c, i) => (
        <Strand key={c.id} ring={ring} def={c} index={i} wired={wired} {...shared} />
      ))}
    </>
  );
}

/** The 3D keychain as a menu: arrives as a tangled wireframe, then each charm can be dragged or picked. */
export default function KeychainMenu3D(props: Shared & { onReady: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [wired] = useState(() => props.sweep.get() < 1);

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
    <div ref={box} className={`h-[360px] w-full ${props.shown ? "cursor-pointer" : ""}`} style={{ touchAction: "pan-y" }}>
      <Canvas
        dpr={[1, 1.5]}
        resize={{ offsetSize: true, scroll: false }} // measure the real size, not the enlarged opening
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0.25, 10], fov: 19 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.localClippingEnabled = true;
        }}
        eventSource={box as RefObject<HTMLElement>}
        aria-hidden
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[3, 4, 5]} intensity={1.6} />
        <Physics gravity={[0, -14, 0]} timeStep={1 / 60} numSolverIterations={8} paused={!visible}>
          <Rig {...props} wired={wired} />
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
