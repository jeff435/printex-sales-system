"use client";

// A stylised sheetfed offset printing unit, built from plain geometry (no model files to
// download): plate, blanket and impression cylinders, their drive gears, the side frames and a
// sheet of paper passing through the nip. Three modes:
//   hero    — slowly swings, follows the pointer
//   explode — the same machine, pulled apart as `progress` goes from 0 to 1 (driven by scroll)
//   gears   — a cluster of meshing gears, for the contact page
// It is only ever loaded in the browser, only while visible, and never when the visitor asked for
// reduced motion — see PressCanvas.

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

export type SceneMode = "hero" | "explode" | "gears";
type Shared = { current: number };

interface Props {
  mode: SceneMode;
  progress: Shared;
  active: boolean;
}

const STEEL = "#b9c1cd";
const DARK = "#1b1d24";
const BRAND = "#ff3d00";

// ── Parts ────────────────────────────────────────────────────────────────────

/** A flat gear outline (teeth + centre bore) pushed out to a thickness. Axis = local Z. */
function gearGeometry(radius: number, teeth: number, thickness: number) {
  const depth = radius * 0.16;
  const root = radius - depth;
  const step = (Math.PI * 2) / teeth;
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
  bore.absarc(0, 0, radius * 0.36, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  const geometry = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 10 });
  geometry.translate(0, 0, -thickness / 2);
  return geometry;
}

function Gear({
  radius,
  teeth,
  speed,
  phase = 0,
  color = BRAND,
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
  const geometry = useMemo(() => gearGeometry(radius, teeth, 0.24), [radius, teeth]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const mesh = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (mesh.current) mesh.current.rotation.z += dt * speed;
  });
  return (
    <mesh
      ref={mesh}
      geometry={geometry}
      position={position}
      rotation={[0, axis === "x" ? Math.PI / 2 : 0, phase]}
    >
      <meshStandardMaterial color={color} metalness={0.55} roughness={0.38} />
    </mesh>
  );
}

function Roller({
  baseY,
  dir,
  speed,
  explode,
  band,
}: {
  baseY: number;
  dir: -1 | 0 | 1;
  speed: number;
  explode: Shared;
  band: string;
}) {
  const lift = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const gearSide = useRef<THREE.Group>(null);

  useFrame((_, dt) => {
    if (lift.current) lift.current.position.y = baseY + dir * explode.current * 1.9;
    if (spin.current) spin.current.rotation.x += dt * speed;
    if (gearSide.current) gearSide.current.position.x = -2.35 - explode.current * 2.3;
  });

  return (
    <group ref={lift} position={[0, baseY, 0]}>
      <group ref={spin}>
        {/* the cylinder body */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.9, 0.9, 3.1, 72]} />
          <meshStandardMaterial color={STEEL} metalness={0.55} roughness={0.32} />
        </mesh>
        {/* the shaft through it */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.3, 0.3, 4.1, 32]} />
          <meshStandardMaterial color="#6f7682" metalness={0.7} roughness={0.35} />
        </mesh>
        {/* bearer rings at both ends */}
        {[-1.4, 1.4].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.93, 0.93, 0.16, 72]} />
            <meshStandardMaterial color={band} metalness={0.5} roughness={0.4} />
          </mesh>
        ))}
        {/* the clamping bar in the cylinder gap — the one detail that shows it turning */}
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[2.9, 0.12, 0.3]} />
          <meshStandardMaterial color={DARK} metalness={0.4} roughness={0.5} />
        </mesh>
      </group>
      <group ref={gearSide} position={[-2.35, 0, 0]}>
        <Gear radius={0.9} teeth={30} speed={speed} phase={dir === 0 ? Math.PI / 30 : 0} />
      </group>
    </group>
  );
}

function Frame({ side, explode }: { side: -1 | 1; explode: Shared }) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (group.current) group.current.position.x = side * (1.95 + explode.current * 2.2);
  });
  return (
    <group ref={group} position={[side * 1.95, 0, 0]}>
      <mesh>
        <boxGeometry args={[0.22, 6.4, 3.4]} />
        <meshStandardMaterial color={DARK} metalness={0.4} roughness={0.55} />
      </mesh>
      <mesh position={[side * 0.12, 2.9, 0]}>
        <boxGeometry args={[0.04, 0.12, 3.0]} />
        <meshStandardMaterial color={BRAND} emissive={BRAND} emissiveIntensity={0.7} />
      </mesh>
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
      <meshStandardMaterial ref={material} color="#ffffff" side={THREE.DoubleSide} transparent opacity={0} />
    </mesh>
  );
}

// ── Rigs ─────────────────────────────────────────────────────────────────────

/** Moves the camera back far enough that the whole machine fits any screen shape. */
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
  const explode = useRef(0);
  const pointer = useThree((s) => s.pointer);
  useFit(mode === "explode" ? 9.5 : 6.6, 7.4);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const k = Math.min(1, dt * 4);
    explode.current += ((mode === "explode" ? progress.current : 0) - explode.current) * k;

    const yaw = mode === "explode" ? -0.55 + progress.current * 0.95 : Math.sin(t * 0.25) * 0.35;
    g.rotation.y += (yaw + pointer.x * 0.3 - g.rotation.y) * Math.min(1, dt * 3);
    g.rotation.x += (0.14 - pointer.y * 0.1 - g.rotation.x) * Math.min(1, dt * 3);
  });

  return (
    <group ref={group}>
      <Frame side={-1} explode={explode} />
      <Frame side={1} explode={explode} />
      <Roller baseY={1.8} dir={1} speed={0.9} explode={explode} band={BRAND} />
      <Roller baseY={0} dir={0} speed={-0.9} explode={explode} band="#59606c" />
      <Roller baseY={-1.8} dir={-1} speed={0.9} explode={explode} band={BRAND} />
      <Sheet />
    </group>
  );
}

function GearsRig() {
  const group = useRef<THREE.Group>(null);
  const pointer = useThree((s) => s.pointer);
  useFit(6, 5.8);
  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    g.rotation.y += (pointer.x * 0.45 - g.rotation.y) * Math.min(1, dt * 3);
    g.rotation.x += (-pointer.y * 0.3 - g.rotation.x) * Math.min(1, dt * 3);
  });
  return (
    <group ref={group} position={[0.5, 0, 0]}>
      <Gear axis="z" radius={1.5} teeth={26} speed={0.5} color={BRAND} position={[-1.2, -0.2, 0]} />
      <Gear axis="z" radius={1.0} teeth={17} speed={-0.765} phase={0.18} color={STEEL} position={[0.68, 1.12, 0]} />
      <Gear axis="z" radius={0.8} teeth={14} speed={-0.93} phase={0.22} color="#6f7682" position={[0.65, -1.27, 0]} />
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
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 6, 5]} intensity={2.4} />
      <directionalLight position={[-5, -2, -3]} intensity={1.1} color="#ff8a5c" />
      <pointLight position={[0, 0, 7]} intensity={35} color="#ffffff" />
      {mode === "gears" ? <GearsRig /> : <PressRig mode={mode} progress={progress} />}
    </Canvas>
  );
}
