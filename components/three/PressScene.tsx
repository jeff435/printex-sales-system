"use client";

// A sheetfed offset printing unit built from plain geometry (no model files to download), lit with
// a studio reflection map so the steel, cast iron and rubber read as real materials.
//   hero    — the assembled unit, slowly swinging, follows the pointer
//   explode — the same unit coming apart in order as `progress` goes 0 → 1 (driven by scroll):
//             drive gears, side frames with their bearing housings, bearer rings, then the cylinders
//   gears   — a gear train on a back plate, for the contact page
//   parts   — a bearing, a spring, a gear and a bolt on turntables, for the home page
// It is only ever loaded in the browser, only drawn while visible, and never when the visitor asked
// for reduced motion — see PressCanvas.

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type SceneMode = "hero" | "explode" | "gears" | "parts";
type Shared = { current: number };

interface Props {
  mode: SceneMode;
  progress: Shared;
  active: boolean;
}

const BRAND = "#ff3d00";
const RUBBER = "#121317";
const TAU = Math.PI * 2;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Eased 0..1 for the part of the scroll between a and b. */
const phase = (p: number, a: number, b: number) => {
  const t = clamp01((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** How far each group of parts has been pulled away (all 0..1). */
interface Explode {
  gear: number;
  frame: number;
  ring: number;
  cyl: number;
}

// ── Materials ────────────────────────────────────────────────────────────────

function Steel({ tone = "#d3d9e2", rough = 0.24 }: { tone?: string; rough?: number }) {
  return <meshStandardMaterial color={tone} metalness={1} roughness={rough} />;
}
function Cast() {
  return <meshStandardMaterial color="#3a3f48" metalness={0.6} roughness={0.5} />;
}
function Paint({ color, rough = 0.4 }: { color: string; rough?: number }) {
  return <meshStandardMaterial color={color} metalness={0.35} roughness={rough} />;
}

/** Reflections: a studio room baked once into an environment map (nothing to download). */
function Studio() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const texture = generator.fromScene(room, 0.04).texture;
    scene.environment = texture;
    scene.environmentIntensity = 0.95;
    return () => {
      scene.environment = null;
      texture.dispose();
      generator.dispose();
      room.dispose();
    };
  }, [gl, scene]);
  return null;
}

// ── Geometry helpers ─────────────────────────────────────────────────────────

/** A flat ring, axis = local Z, centred on the origin. */
function annulus(outer: number, inner: number, depth: number, bevel = 0.015) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outer, 0, TAU, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, inner, 0, TAU, true);
  shape.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments: 48,
  });
  g.translate(0, 0, -depth / 2);
  return g;
}

function roundedRect(shape: THREE.Shape, w: number, h: number, r: number) {
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x + w, y + h - r);
  shape.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  shape.lineTo(x + r, y + h);
  shape.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + r);
  shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
}

/** A spur gear with lightening holes and a bore. Axis = local Z. */
function gearGeometry(radius: number, teeth: number, thickness: number) {
  const depth = radius * 0.15;
  const root = radius - depth;
  const step = TAU / teeth;
  const at = (r: number, a: number): [number, number] => [Math.cos(a) * r, Math.sin(a) * r];

  const shape = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const outline = [at(root, a), at(radius, a + step * 0.14), at(radius, a + step * 0.36), at(root, a + step * 0.5)];
    outline.forEach(([x, y], k) => {
      if (i === 0 && k === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
  }
  shape.closePath();

  const bore = new THREE.Path();
  bore.absarc(0, 0, radius * 0.34, 0, TAU, true);
  shape.holes.push(bore);
  if (radius > 0.7) {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU;
      const h = new THREE.Path();
      h.absarc(Math.cos(a) * radius * 0.62, Math.sin(a) * radius * 0.62, radius * 0.11, 0, TAU, true);
      shape.holes.push(h);
    }
  }

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 1,
    curveSegments: 12,
  });
  geometry.translate(0, 0, -thickness / 2);
  return geometry;
}

function Gear({
  radius,
  teeth,
  speed,
  phase: start = 0,
  color = "#aab2bf",
  axis = "x",
  position = [0, 0, 0],
}: {
  radius: number;
  teeth: number;
  speed: number;
  phase?: number;
  color?: string;
  axis?: "x" | "z";
  position?: [number, number, number];
}) {
  const geometry = useMemo(() => gearGeometry(radius, teeth, 0.26), [radius, teeth]);
  const hub = useMemo(() => annulus(radius * 0.5, radius * 0.34, 0.4, 0.01), [radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => hub.dispose(), [hub]);
  const spin = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (spin.current) spin.current.rotation.z += dt * speed;
  });
  return (
    <group position={position} rotation={[0, axis === "x" ? Math.PI / 2 : 0, 0]}>
      <group ref={spin} rotation={[0, 0, start]}>
        <mesh geometry={geometry}>
          <meshStandardMaterial color={color} metalness={0.95} roughness={0.34} />
        </mesh>
        <mesh geometry={hub}>
          <Steel tone="#9aa2af" rough={0.3} />
        </mesh>
      </group>
    </group>
  );
}

// ── The press unit ───────────────────────────────────────────────────────────

type Kind = "plate" | "blanket" | "impression";

function PressCylinder({ y, dir, speed, kind, ex }: { y: number; dir: -1 | 0 | 1; speed: number; kind: Kind; ex: Explode }) {
  const lift = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const gear = useRef<THREE.Group>(null);
  const ringL = useRef<THREE.Group>(null);
  const ringR = useRef<THREE.Group>(null);
  const ring = useMemo(() => annulus(0.99, 0.9, 0.17, 0.012), []);
  useEffect(() => () => ring.dispose(), [ring]);

  useFrame((_, dt) => {
    if (lift.current) lift.current.position.y = y + dir * ex.cyl * 1.7;
    if (spin.current) spin.current.rotation.x += dt * speed;
    if (gear.current) gear.current.position.x = -2.62 - ex.gear * 2.5;
    if (ringL.current) ringL.current.position.x = -1.47 - ex.ring * 1.0;
    if (ringR.current) ringR.current.position.x = 1.47 + ex.ring * 1.0;
  });

  const gap = 0.32; // the opening in the cylinder where the plate, blanket or grippers clamp
  const fingers = [-1.05, -0.7, -0.35, 0, 0.35, 0.7, 1.05];

  return (
    <group ref={lift} position={[0, y, 0]}>
      <group ref={spin}>
        {/* body, turned on its axis (X) */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.9, 0.9, 3.1, 96]} />
          <Steel />
        </mesh>
        {/* ground journals the bearings sit on */}
        {[-2.2, 2.2].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.32, 0.32, 1.4, 48]} />
            <Steel tone="#e6eaf0" rough={0.14} />
          </mesh>
        ))}
        {/* lock nut on the operator side */}
        <mesh position={[2.72, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.44, 0.44, 0.22, 6]} />
          <Steel tone="#8f97a4" rough={0.35} />
        </mesh>

        {/* the plate or blanket wrapped round the cylinder, open at the gap */}
        {kind !== "impression" && (
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.925, 0.925, 2.74, 96, 1, true, Math.PI / 2 + gap / 2, TAU - gap]} />
            {kind === "plate" ? (
              <meshStandardMaterial color="#eef1f5" metalness={1} roughness={0.33} side={THREE.DoubleSide} />
            ) : (
              <meshStandardMaterial color={RUBBER} metalness={0.1} roughness={0.82} side={THREE.DoubleSide} />
            )}
          </mesh>
        )}

        {/* the gap: a clamp bar, and on the impression cylinder the sheet grippers */}
        <mesh position={[0, 0.92, 0]}>
          <boxGeometry args={[2.74, 0.1, 0.34]} />
          <Paint color="#1c1e24" rough={0.55} />
        </mesh>
        {kind === "impression" &&
          fingers.map((x) => (
            <mesh key={x} position={[x, 0.985, 0]}>
              <boxGeometry args={[0.2, 0.06, 0.26]} />
              <Steel tone="#c4cad4" rough={0.3} />
            </mesh>
          ))}
      </group>

      {/* bearer rings: they roll against each other and keep the cylinders the right distance apart */}
      <group ref={ringL} position={[-1.47, 0, 0]}>
        <group rotation={[0, Math.PI / 2, 0]}>
          <mesh geometry={ring}>
            <Steel tone="#e3e7ee" rough={0.18} />
          </mesh>
        </group>
      </group>
      <group ref={ringR} position={[1.47, 0, 0]}>
        <group rotation={[0, Math.PI / 2, 0]}>
          <mesh geometry={ring}>
            <Steel tone="#e3e7ee" rough={0.18} />
          </mesh>
        </group>
      </group>

      {/* drive gear on the gear side */}
      <group ref={gear} position={[-2.62, 0, 0]}>
        <Gear radius={0.96} teeth={30} speed={speed} phase={dir === 0 ? Math.PI / 30 : 0} color={dir === 0 ? "#8e96a3" : "#b7bec9"} />
      </group>
    </group>
  );
}

/** A small rubber ink roller that rides on the plate cylinder. */
function InkRoller({ z, ex }: { z: -1 | 1; ex: Explode }) {
  const group = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (group.current) {
      group.current.position.z = z * (1.15 + ex.cyl * 1.5);
      group.current.position.y = 2.55 + ex.cyl * 1.1;
    }
    if (spin.current) spin.current.rotation.x -= dt * 2.6;
  });
  return (
    <group ref={group} position={[0, 2.55, z * 1.15]}>
      <group ref={spin}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.3, 0.3, 3.0, 40]} />
          <Paint color="#2a2c33" rough={0.7} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.1, 3.5, 20]} />
          <Steel tone="#b7bec9" />
        </mesh>
      </group>
    </group>
  );
}

function SideFrame({ side, ex }: { side: -1 | 1; ex: Explode }) {
  const group = useRef<THREE.Group>(null);
  const body = useMemo(() => {
    const shape = new THREE.Shape();
    roundedRect(shape, 3.5, 6.7, 0.28);
    [1.8, 0, -1.8].forEach((cy) => {
      const hole = new THREE.Path();
      hole.absarc(0, cy, 0.5, 0, TAU, true);
      shape.holes.push(hole);
    });
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.28, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 40 });
    g.translate(0, 0, -0.14);
    return g;
  }, []);
  const housing = useMemo(() => annulus(0.78, 0.36, 0.24, 0.015), []);
  useEffect(() => () => body.dispose(), [body]);
  useEffect(() => () => housing.dispose(), [housing]);

  useFrame(() => {
    if (group.current) group.current.position.x = side * (1.95 + ex.frame * 3.3);
  });

  return (
    <group ref={group} position={[side * 1.95, 0, 0]}>
      {/* local Z of this group is the world X axis, so "outwards" is side * Z */}
      <group rotation={[0, Math.PI / 2, 0]}>
        <mesh geometry={body}>
          <Cast />
        </mesh>
        {[1.8, 0, -1.8].map((cy) => (
          <group key={cy} position={[0, cy, side * 0.25]}>
            <mesh geometry={housing}>
              <Steel tone="#5a616c" rough={0.42} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((k) => {
              const a = (k / 6) * TAU;
              return (
                <mesh key={k} position={[Math.cos(a) * 0.6, Math.sin(a) * 0.6, side * 0.14]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.055, 0.055, 0.06, 6]} />
                  <Steel tone="#aeb5c0" rough={0.35} />
                </mesh>
              );
            })}
          </group>
        ))}
        {/* name plate */}
        <mesh position={[1.15, -2.95, side * 0.16]}>
          <boxGeometry args={[0.8, 0.22, 0.03]} />
          <Paint color={BRAND} rough={0.45} />
        </mesh>
      </group>
    </group>
  );
}

/** A sheet of paper travelling through the nip between the blanket and impression cylinders. */
function Sheet() {
  const mesh = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((state) => {
    const z = ((state.clock.elapsedTime * 0.75) % 5) - 2.5;
    if (mesh.current) mesh.current.position.z = z;
    if (material.current) material.current.opacity = Math.max(0, Math.min(1, (2.5 - Math.abs(z)) * 1.2));
  });
  return (
    <mesh ref={mesh} position={[0, -0.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.8, 2.2]} />
      <meshStandardMaterial ref={material} color="#ffffff" roughness={0.9} metalness={0} side={THREE.DoubleSide} transparent opacity={0} />
    </mesh>
  );
}

// ── Rigs ─────────────────────────────────────────────────────────────────────

/** Moves the camera back far enough that the whole scene fits any screen shape. */
function useFit(needW: number, needH: number) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const height = Math.max(needH, needW / aspect);
    const fov = (camera as THREE.PerspectiveCamera).fov ?? 35;
    camera.position.z = height / (2 * Math.tan((fov * Math.PI) / 360));
    camera.position.y = 0.4;
    camera.lookAt(0, 0, 0);
  }, [camera, size, needW, needH]);
}

function PressRig({ mode, progress }: { mode: SceneMode; progress: Shared }) {
  const group = useRef<THREE.Group>(null);
  const smooth = useRef(0);
  const ex = useRef<Explode>({ gear: 0, frame: 0, ring: 0, cyl: 0 }).current;
  const pointer = useThree((s) => s.pointer);
  useFit(mode === "explode" ? 12.6 : 7.4, mode === "explode" ? 9.6 : 8.2);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const k = Math.min(1, dt * 4);
    smooth.current += ((mode === "explode" ? progress.current : 0) - smooth.current) * k;
    const p = smooth.current;
    ex.gear = phase(p, 0.02, 0.28);
    ex.frame = phase(p, 0.26, 0.52);
    ex.ring = phase(p, 0.5, 0.74);
    ex.cyl = phase(p, 0.72, 0.98);

    const yaw = mode === "explode" ? -0.5 + p * 0.85 : Math.sin(t * 0.25) * 0.38;
    g.rotation.y += (yaw + pointer.x * 0.3 - g.rotation.y) * Math.min(1, dt * 3);
    g.rotation.x += (0.16 - pointer.y * 0.1 - g.rotation.x) * Math.min(1, dt * 3);
    // Bigger while assembled, settling to fit once everything is pulled apart.
    const s = mode === "explode" ? 1.3 - 0.3 * p : 1;
    g.scale.setScalar(s);
  });

  return (
    <group ref={group}>
      <SideFrame side={-1} ex={ex} />
      <SideFrame side={1} ex={ex} />
      <PressCylinder y={1.8} dir={1} speed={0.9} kind="plate" ex={ex} />
      <PressCylinder y={0} dir={0} speed={-0.9} kind="blanket" ex={ex} />
      <PressCylinder y={-1.8} dir={-1} speed={0.9} kind="impression" ex={ex} />
      <InkRoller z={-1} ex={ex} />
      <InkRoller z={1} ex={ex} />
      <Sheet />
    </group>
  );
}

/** A gear train bolted to a back plate. */
function GearsRig() {
  const group = useRef<THREE.Group>(null);
  const pointer = useThree((s) => s.pointer);
  const plate = useMemo(() => {
    const shape = new THREE.Shape();
    roundedRect(shape, 6.4, 5.6, 0.35);
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 24 });
    g.translate(0, 0, -0.11);
    return g;
  }, []);
  useEffect(() => () => plate.dispose(), [plate]);
  useFit(7.2, 6.4);
  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    g.rotation.y += (pointer.x * 0.45 - g.rotation.y) * Math.min(1, dt * 3);
    g.rotation.x += (-pointer.y * 0.3 - g.rotation.x) * Math.min(1, dt * 3);
  });
  const centres: [number, number][] = [
    [-1.2, -0.2],
    [0.68, 1.12],
    [0.65, -1.27],
  ];
  return (
    <group ref={group} position={[0.4, 0, 0]}>
      <mesh geometry={plate} position={[0, 0, -0.42]}>
        <Cast />
      </mesh>
      {centres.map(([x, y]) => (
        <mesh key={`${x}${y}`} position={[x, y, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 1.1, 32]} />
          <Steel tone="#e6eaf0" rough={0.16} />
        </mesh>
      ))}
      {[
        [-3.0, 2.5],
        [3.0, 2.5],
        [-3.0, -2.5],
        [3.0, -2.5],
      ].map(([x, y]) => (
        <mesh key={`${x}${y}`} position={[x, y, -0.27]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.1, 6]} />
          <Steel tone="#aeb5c0" rough={0.35} />
        </mesh>
      ))}
      <Gear axis="z" radius={1.5} teeth={26} speed={0.5} color="#d84a1c" position={[-1.2, -0.2, 0]} />
      <Gear axis="z" radius={1.0} teeth={17} speed={-0.765} phase={0.18} color="#c4cad4" position={[0.68, 1.12, 0]} />
      <Gear axis="z" radius={0.8} teeth={14} speed={-0.93} phase={0.22} color="#8e96a3" position={[0.65, -1.27, 0]} />
    </group>
  );
}

// ── Parts showcase ───────────────────────────────────────────────────────────

class Helix extends THREE.Curve<THREE.Vector3> {
  radius: number;
  height: number;
  turns: number;
  constructor(radius: number, height: number, turns: number) {
    super();
    this.radius = radius;
    this.height = height;
    this.turns = turns;
  }
  getPoint(t: number, target = new THREE.Vector3()) {
    const a = t * this.turns * TAU;
    return target.set(Math.cos(a) * this.radius, (t - 0.5) * this.height, Math.sin(a) * this.radius);
  }
}

function Turntable({ x, speed = 0.6, tilt = -0.5, children }: { x: number; speed?: number; tilt?: number; children: React.ReactNode }) {
  const outer = useRef<THREE.Group>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (outer.current) {
      outer.current.rotation.y = t * speed + x;
      outer.current.position.y = Math.sin(t * 0.9 + x) * 0.12;
    }
  });
  return (
    <group position={[x, 0, 0]}>
      <group rotation={[tilt, 0, 0]}>
        <group ref={outer}>{children}</group>
      </group>
    </group>
  );
}

function BallBearing() {
  const outer = useMemo(() => annulus(0.98, 0.74, 0.46, 0.02), []);
  const inner = useMemo(() => annulus(0.48, 0.27, 0.46, 0.02), []);
  const cage = useMemo(() => annulus(0.68, 0.54, 0.05, 0.005), []);
  useEffect(() => () => { outer.dispose(); inner.dispose(); cage.dispose(); }, [outer, inner, cage]);
  return (
    <group>
      <mesh geometry={outer}><Steel tone="#dde2ea" rough={0.2} /></mesh>
      <mesh geometry={inner}><Steel tone="#dde2ea" rough={0.2} /></mesh>
      <mesh geometry={cage} position={[0, 0, 0.12]}><meshStandardMaterial color="#b58a4d" metalness={0.85} roughness={0.38} /></mesh>
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * TAU;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.61, Math.sin(a) * 0.61, 0]}>
            <sphereGeometry args={[0.135, 24, 16]} />
            <Steel tone="#f1f4f8" rough={0.1} />
          </mesh>
        );
      })}
    </group>
  );
}

function CoilSpring() {
  const curve = useMemo(() => new Helix(0.46, 2.1, 7), []);
  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 220, 0.075, 10, false), [curve]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry}>
      <Steel tone="#b8c2d4" rough={0.22} />
    </mesh>
  );
}

function HexBolt() {
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.52, 0.52, 0.34, 6]} />
        <Steel tone="#9aa2af" rough={0.32} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 1.7, 32]} />
        <Steel tone="#c3cad5" rough={0.26} />
      </mesh>
      {Array.from({ length: 11 }, (_, i) => (
        <mesh key={i} position={[0, -0.62 + i * 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.27, 0.03, 6, 28]} />
          <Steel tone="#8e96a3" rough={0.3} />
        </mesh>
      ))}
    </group>
  );
}

function PartsRig() {
  useFit(11.4, 3.7);
  return (
    <group>
      <Turntable x={-3.9} speed={0.55} tilt={-0.7}>
        <BallBearing />
      </Turntable>
      <Turntable x={-1.3} speed={0.7} tilt={-0.25}>
        <CoilSpring />
      </Turntable>
      <Turntable x={1.4} speed={0.5} tilt={-0.7}>
        <Gear axis="z" radius={1.0} teeth={24} speed={0.4} color="#d84a1c" />
      </Turntable>
      <Turntable x={3.9} speed={0.65} tilt={-0.1}>
        <HexBolt />
      </Turntable>
    </group>
  );
}

// ── Canvas ───────────────────────────────────────────────────────────────────

export default function PressScene({ mode, progress, active }: Props) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0.4, 11.4], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ touchAction: "pan-y" }}
    >
      <Studio />
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 6, 5]} intensity={1.7} />
      <directionalLight position={[-5, -2, -3]} intensity={1.0} color="#ff8a5c" />
      {mode === "gears" ? <GearsRig /> : mode === "parts" ? <PartsRig /> : <PressRig mode={mode} progress={progress} />}
    </Canvas>
  );
}
