// 3D-Sets (ofix 18.12.2026): detailreiche Low-Poly-Räume mit echtem Licht, Schatten, Nebel und Tiefe.
// Die 2D-Spielebene (Figuren + Requisiten) wird jedes Bild als Textur auf eine Fläche bei z=0 gelegt: Sie wirft Schatten,
// wird vom Raumlicht getroffen, Vordergrund-Objekte verdecken sie, und die 3D-Kamera übernimmt die Einstellungen
// (Totale, Close-up, Ranfahren) mit echter Parallaxe. Maßstab: 1,5 m Figur = Höhe in der 2D-Totale, Boden z=0 = FEET_Y.
import React, { createContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useCurrentFrame, useDelayRender } from "remotion";
import type { Scene } from "../../pipeline/story-schema";
import { MORE_SETS } from "./Sets3Db";
import { SceneExtras } from "./Extras2D";
import { BACKS, Backside } from "./Backside3D";

/** true = 3D-Sets statt 2D, wo es sie gibt (StoryVideo setzt das aus story.three) */
export const Use3D = createContext(false);

const DIST = 3.4, FOV = 60, SW = 1080, SH = 1920, FEET = 1330;
const K = SH / (2 * DIST * Math.tan((FOV / 2) * Math.PI / 180)); // Pixel pro Meter auf der Spielebene in der Totale
const LIFT = 0.03; // Spielebene knapp über Boden/Teppich
const TILT = 0.2; // Kamera-Neigung nach unten (rad)
const S = 2; // Textur in doppelter Auflösung, damit Close-ups scharf bleiben

/* ---------- Bausteine ---------- */
export type V3 = [number, number, number];
export const Mat: React.FC<{ c: string; e?: string; ei?: number; r?: number; dw?: boolean }> = ({ c, e, ei = 1, r = 0.85, dw = true }) => (
  <meshStandardMaterial color={c} roughness={r} flatShading emissive={e ?? "#000"} emissiveIntensity={e ? ei : 0} depthWrite={dw} />
);
/** floor = Bodenfläche: wird zuerst gezeichnet und schreibt keine Tiefe, damit nichts aus der 2D-Ebene im Boden versinkt
 *  (was im 2D-Bild unter der Fußlinie steht, steht vorn auf dem Boden) */
export const B: React.FC<{ p: V3; s: V3; c: string; ry?: number; rz?: number; e?: string; ei?: number; shadow?: boolean; floor?: number }> = ({ p, s, c, ry = 0, rz = 0, e, ei, shadow = true, floor }) => (
  <mesh position={p} rotation={[0, ry, rz]} castShadow={shadow && floor === undefined} receiveShadow renderOrder={floor === undefined ? 0 : -10 + floor}>
    <boxGeometry args={s} />
    <Mat c={c} e={e} ei={ei} dw={floor === undefined} />
  </mesh>
);
export const Cyl: React.FC<{ p: V3; r: number; h: number; c: string; seg?: number; rx?: number; rz?: number; r2?: number; e?: string; ei?: number }> = ({ p, r, h, c, seg = 10, rx = 0, rz = 0, r2, e, ei }) => (
  <mesh position={p} rotation={[rx, 0, rz]} castShadow receiveShadow>
    <cylinderGeometry args={[r2 ?? r, r, h, seg]} />
    <Mat c={c} e={e} ei={ei} />
  </mesh>
);
export const Cone: React.FC<{ p: V3; r: number; h: number; c: string; seg?: number; e?: string; ei?: number; rx?: number; rz?: number }> = ({ p, r, h, c, seg = 9, e, ei, rx = 0, rz = 0 }) => (
  <mesh position={p} rotation={[rx, 0, rz]} castShadow receiveShadow>
    <coneGeometry args={[r, h, seg]} />
    <Mat c={c} e={e} ei={ei} />
  </mesh>
);
export const Ball: React.FC<{ p: V3; r: number; c: string; e?: string; ei?: number; d?: number }> = ({ p, r, c, e, ei, d = 1 }) => (
  <mesh position={p} castShadow>
    <icosahedronGeometry args={[r, d]} />
    <Mat c={c} e={e} ei={ei} r={0.4} />
  </mesh>
);
/** Satteldach: dreieckiges Prisma entlang x */
export const Roof: React.FC<{ p: V3; w: number; d: number; h: number; c: string }> = ({ p, w, d, h, c }) => {
  const g = useMemo(() => {
    const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]);
    const geo = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
    geo.translate(0, 0, -w / 2);
    geo.rotateY(Math.PI / 2);
    return geo;
  }, [w, d, h]);
  return <mesh position={p} geometry={g} castShadow receiveShadow><Mat c={c} /></mesh>;
};
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Fallender Schnee als instanzierte Flocken, frame-genau */
export const Snow: React.FC<{ f: number; n: number; box: [number, number, number, number, number, number]; size?: number; speed?: number }> = ({ f, n, box, size = 0.025, speed = 0.012 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const [x0, x1, y0, y1, z0, z1] = box;
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const hgt = y1 - y0;
      const y = y1 - ((rnd(i * 3 + 1) * hgt + f * speed * (0.7 + rnd(i) * 0.6)) % hgt);
      const x = x0 + rnd(i * 3) * (x1 - x0) + Math.sin(f / 30 + i) * 0.05;
      const z = z0 + rnd(i * 3 + 2) * (z1 - z0);
      m.makeTranslation(x, y, z);
      ref.current!.setMatrixAt(i, m);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [f, n, x0, x1, y0, y1, z0, z1, speed]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]}>
      <icosahedronGeometry args={[size, 0]} />
      <meshBasicMaterial color="#ffffff" />
    </instancedMesh>
  );
};

/* ---------- Wohnzimmer zu Weihnachten ---------- */
const Tree: React.FC<{ p: V3; f: number }> = ({ p, f }) => {
  const layers = [[0.95, 0.35], [0.8, 0.85], [0.62, 1.3], [0.44, 1.72]] as const;
  const balls = Array.from({ length: 34 }, (_, i) => {
    const L = layers[i % 4], a = rnd(i + 5) * Math.PI * 2, k = 0.25 + rnd(i + 9) * 0.6;
    const y = L[1] - 0.05 + k * 0.45, r = L[0] * (1 - k * 0.75);
    return { pos: [Math.cos(a) * r, y, Math.sin(a) * r] as V3, c: ["#D7263D", "#F2C230", "#2E86DE", "#E8E8F0", "#C0399B"][i % 5] };
  });
  const bulbs = Array.from({ length: 46 }, (_, i) => {
    const t = i / 46, y = 0.35 + t * 1.75, r = 0.95 * (1 - t * 0.78) + 0.02, a = t * Math.PI * 9;
    const on = Math.sin(f / 7 + i * 1.7) > -0.3;
    return { pos: [Math.cos(a) * r, y, Math.sin(a) * r] as V3, c: ["#FFD27A", "#FF6B6B", "#7AD7FF", "#FFD27A"][i % 4], on };
  });
  return (
    <group position={p}>
      <Cyl p={[0, 0.15, 0]} r={0.09} h={0.3} c="#5A3A20" />
      <Cyl p={[0, 0.08, 0]} r={0.28} r2={0.32} h={0.16} c="#9B2C2C" seg={12} />
      {layers.map(([r, y], i) => <Cone key={i} p={[0, y + 0.3, 0]} r={r} h={0.75} c={["#1F5E3B", "#236B42", "#287649", "#2E8250"][i]} seg={11} />)}
      {balls.map((b, i) => <Ball key={i} p={b.pos} r={0.055} c={b.c} />)}
      {bulbs.map((b, i) => <Ball key={`l${i}`} p={b.pos} r={0.025} c={b.c} e={b.c} ei={b.on ? 2.2 : 0.2} d={0} />)}
      <mesh position={[0, 2.42, 0]} rotation={[0, f / 60, 0]}><octahedronGeometry args={[0.14, 0]} /><Mat c="#FFE15A" e="#FFC400" ei={1.6} /></mesh>
      <pointLight position={[0, 1.2, 0.6]} intensity={2.2} distance={3.5} decay={1.6} color="#FFB45A" />
      {/* Geschenke */}
      {[[-0.55, 0.45, "#C0392B", "#F2C230", 0.34], [0.35, 0.55, "#2E86DE", "#fff", 0.28], [0.7, 0.15, "#7D3C98", "#F2C230", 0.22], [-0.15, 0.75, "#27AE60", "#D7263D", 0.24]].map(([x, z, c, rb, s], i) => (
        <group key={i} position={[x as number, (s as number) / 2, z as number]} rotation={[0, rnd(i) * 1.2, 0]}>
          <B p={[0, 0, 0]} s={[s as number, s as number, s as number]} c={c as string} />
          <B p={[0, 0, 0]} s={[(s as number) * 1.02, (s as number) * 1.02, 0.05]} c={rb as string} />
          <B p={[0, 0, 0]} s={[0.05, (s as number) * 1.02, (s as number) * 1.02]} c={rb as string} />
          <Ball p={[0, (s as number) / 2 + 0.03, 0]} r={0.05} c={rb as string} d={0} />
        </group>
      ))}
    </group>
  );
};

const Fireplace: React.FC<{ p: V3; f: number }> = ({ p, f }) => {
  const fl = (i: number) => 1 + 0.18 * Math.sin(f * 0.55 + i * 2.1) * Math.sin(f * 0.23 + i);
  return (
    <group position={p}>
      <B p={[0, 0.65, 0]} s={[1.7, 1.3, 0.5]} c="#9C4A36" />
      {Array.from({ length: 9 }, (_, r) => Array.from({ length: 6 }, (_, k) => (
        <B key={`${r}-${k}`} p={[-0.7 + k * 0.28 + (r % 2) * 0.14, 0.08 + r * 0.145, 0.255]} s={[0.25, 0.12, 0.02]} c={rnd(r * 7 + k) > 0.5 ? "#B0573F" : "#8E4231"} shadow={false} />
      )))}
      <B p={[0, 1.34, 0.05]} s={[2.0, 0.1, 0.66]} c="#4A2C18" />
      <B p={[0, 0.42, 0.2]} s={[0.9, 0.8, 0.2]} c="#140C0A" shadow={false} />
      <B p={[0, 0.03, 0.45]} s={[1.1, 0.06, 0.5]} c="#3B3B3B" />
      <Cyl p={[-0.12, 0.12, 0.3]} r={0.06} h={0.6} c="#6B4423" rz={Math.PI / 2} seg={7} />
      <Cyl p={[0.12, 0.17, 0.27]} r={0.055} h={0.55} c="#5A3A20" rz={Math.PI / 2 - 0.2} seg={7} />
      {[[-0.15, "#FF7A1A"], [0.05, "#FFD23F"], [0.18, "#FF4D1A"], [-0.02, "#FFB02E"]].map(([x, c], i) => (
        <group key={i} position={[x as number, 0.2, 0.32]} scale={[1, fl(i), 1]}>
          <Cone p={[0, 0.16, 0]} r={0.09 - i * 0.01} h={0.36 - i * 0.04} c={c as string} e={c as string} ei={2.5} seg={6} />
        </group>
      ))}
      <spotLight position={[0, 0.45, 0.5]} target-position={[0, 0, 4]} angle={1.2} penumbra={0.9} intensity={22 * fl(0)} distance={9} decay={1.5} color="#FF9A3C" />
      <pointLight position={[0, 0.5, 0.7]} intensity={3 * fl(1)} distance={4} decay={1.5} color="#FF8A2A" />
      {/* Girlande mit Lichtern, Strümpfe, Kerzen, Bild */}
      {Array.from({ length: 22 }, (_, i) => <Ball key={i} p={[-0.95 + i * 0.09, 1.28 - Math.sin((i / 21) * Math.PI) * 0.1, 0.37]} r={0.06} c="#2C6B3F" d={0} />)}
      {Array.from({ length: 11 }, (_, i) => <Ball key={`g${i}`} p={[-0.9 + i * 0.18, 1.25 - Math.sin((i / 10) * Math.PI) * 0.1, 0.42]} r={0.022} c="#FFD27A" e="#FFC04A" ei={Math.sin(f / 9 + i) > 0 ? 2 : 0.6} d={0} />)}
      {[-0.55, 0, 0.55].map((x, i) => (
        <group key={i} position={[x, 1.05, 0.4]} rotation={[0, 0, Math.sin(f / 40 + i) * 0.04]}>
          <B p={[0, 0, 0]} s={[0.16, 0.32, 0.06]} c={i === 1 ? "#2E7D32" : "#C62828"} />
          <B p={[0.06, -0.15, 0]} s={[0.24, 0.1, 0.06]} c={i === 1 ? "#2E7D32" : "#C62828"} />
          <B p={[0, 0.17, 0]} s={[0.2, 0.08, 0.08]} c="#F5F5F5" />
        </group>
      ))}
      {[-0.75, 0.75].map((x, i) => (
        <group key={i} position={[x, 1.39, 0.1]}>
          <Cyl p={[0, 0.12, 0]} r={0.04} h={0.24} c="#F3E9D2" />
          <Cone p={[0, 0.28, 0]} r={0.02} h={0.07} c="#FFD23F" e="#FFB000" ei={3} seg={5} />
          <pointLight position={[0, 0.35, 0.1]} intensity={0.6} distance={1.6} color="#FFC86A" />
        </group>
      ))}
      <B p={[0, 1.95, 0.0]} s={[0.9, 0.62, 0.06]} c="#B08D57" />
      <B p={[0, 1.95, 0.035]} s={[0.78, 0.5, 0.02]} c="#3E6E8E" shadow={false} />
      <B p={[0, 1.82, 0.048]} s={[0.78, 0.22, 0.01]} c="#6E9B5A" shadow={false} />
      <Ball p={[0.2, 2.06, 0.05]} r={0.05} c="#FFE7A0" e="#FFE7A0" ei={0.8} d={0} />
    </group>
  );
};

const Armchair: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 0.28, 0]} s={[0.9, 0.22, 0.8]} c="#2F5D50" />
    <B p={[0, 0.72, -0.34]} s={[0.9, 0.75, 0.16]} c="#2A5347" />
    <B p={[-0.4, 0.48, 0.02]} s={[0.14, 0.3, 0.78]} c="#2A5347" />
    <B p={[0.4, 0.48, 0.02]} s={[0.14, 0.3, 0.78]} c="#2A5347" />
    {[[-0.38, -0.33], [0.38, -0.33], [-0.38, 0.33], [0.38, 0.33]].map(([x, z], i) => <B key={i} p={[x, 0.08, z]} s={[0.07, 0.16, 0.07]} c="#3B2414" />)}
    <B p={[0.05, 0.45, -0.1]} s={[0.5, 0.18, 0.3]} c="#C9A227" ry={0.3} />
  </group>
);

const LivingRoom: React.FC<{ f: number }> = ({ f }) => {
  const backZ = -3.2;
  return (
    <>
      <color attach="background" args={["#1a0f0b"]} />
      <fog attach="fog" args={["#24140e", 6, 16]} />
      <hemisphereLight args={["#ffd9b0", "#3a2015", 0.3]} />
      {/* Boden: Dielen + Teppich */}
      {Array.from({ length: 16 }, (_, i) => <B key={i} p={[-4 + i * 0.5 + 0.25, -0.03, 0]} s={[0.49, 0.06, 14]} c={["#6B4428", "#5E3B22", "#734A2C", "#62402A"][i % 4]} floor={0} />)}
      <B p={[0, 0.005, -0.4]} s={[3.6, 0.02, 2.4]} c="#7A1E1E" floor={1} />
      <B p={[0, 0.012, -0.4]} s={[3.2, 0.02, 2.0]} c="#A3322B" floor={2} />
      <B p={[0, 0.016, -0.4]} s={[2.2, 0.02, 1.2]} c="#C9A227" floor={3} />
      <B p={[0, 0.02, -0.4]} s={[2.0, 0.02, 1.0]} c="#8E2525" floor={4} />
      {/* Rückwand mit Tapete, Holzvertäfelung, Leiste */}
      <B p={[0, 1.5, backZ]} s={[9, 3.2, 0.2]} c="#6E2A26" />
      {Array.from({ length: 26 }, (_, i) => <B key={i} p={[-4.4 + i * 0.35, 1.95, backZ + 0.105]} s={[0.05, 2.1, 0.01]} c="#7E3530" shadow={false} />)}
      <B p={[0, 0.48, backZ + 0.13]} s={[9, 0.96, 0.06]} c="#4A2A1C" />
      {Array.from({ length: 12 }, (_, i) => <B key={`p${i}`} p={[-4.1 + i * 0.75, 0.48, backZ + 0.165]} s={[0.6, 0.7, 0.02]} c="#55311F" shadow={false} />)}
      <B p={[0, 0.97, backZ + 0.17]} s={[9, 0.06, 0.08]} c="#3A2014" />
      <B p={[0, 2.9, backZ + 0.15]} s={[9, 0.14, 0.12]} c="#3A2014" />
      {/* Seitenwände */}
      <B p={[-4.2, 1.5, 0]} s={[0.2, 3.2, 9]} c="#5E2420" />
      <B p={[4.2, 1.5, 0]} s={[0.2, 3.2, 9]} c="#5E2420" />
      <B p={[0, 3.05, -0.5]} s={[9, 0.1, 6]} c="#2A1812" />
      {[-2.4, -1, 0.4].map((z) => <B key={z} p={[0, 2.95, z]} s={[9, 0.18, 0.22]} c="#3A2014" />)}
      {/* Fenster mit Schneenacht, Vorhängen, Kerzen auf dem Sims */}
      <group position={[-0.35, 0, backZ + 0.1]}>
        <mesh position={[0, 1.75, 0.02]}><planeGeometry args={[1.3, 1.5]} /><meshBasicMaterial color="#1F3360" /></mesh>
        <mesh position={[0, 1.12, 0.03]}><planeGeometry args={[1.3, 0.25]} /><meshBasicMaterial color="#C9D6EA" /></mesh>
        {[[-0.35, 1.32, 0.18], [0.25, 1.28, 0.22]].map(([x, y, s], i) => <Cone key={i} p={[x, y, 0.03]} r={s / 2.5} h={s} c="#0F1C33" seg={5} />)}
        <Ball p={[0.42, 2.3, 0.03]} r={0.1} c="#F4F1DE" e="#F4F1DE" ei={1.2} />
        <Snow f={f} n={70} box={[-0.62, 0.62, 1.05, 2.48, 0.04, 0.06]} size={0.012} speed={0.006} />
        <B p={[0, 1.75, 0.08]} s={[0.05, 1.5, 0.05]} c="#E9E2D0" />
        <B p={[0, 1.75, 0.08]} s={[1.3, 0.05, 0.05]} c="#E9E2D0" />
        <B p={[0, 2.53, 0.08]} s={[1.46, 0.08, 0.1]} c="#E9E2D0" />
        <B p={[0, 0.97, 0.14]} s={[1.6, 0.07, 0.3]} c="#E9E2D0" />
        <B p={[-0.69, 1.75, 0.08]} s={[0.08, 1.6, 0.1]} c="#E9E2D0" />
        <B p={[0.69, 1.75, 0.08]} s={[0.08, 1.6, 0.1]} c="#E9E2D0" />
        <Cyl p={[0, 2.72, 0.2]} r={0.02} h={2.3} c="#B08D57" rz={Math.PI / 2} />
        {[-1, 1].map((sd) => Array.from({ length: 5 }, (_, i) => (
          <Cyl key={`${sd}${i}`} p={[sd * (0.82 + i * 0.07), 1.62, 0.18 + (i % 2) * 0.03]} r={0.055} r2={0.04} h={2.2} c={i % 2 ? "#1E5A3A" : "#236842"} seg={6} />
        )))}
        {[-0.45, -0.32, 0.38].map((x, i) => (
          <group key={i} position={[x, 1.0, 0.18]}>
            <Cyl p={[0, 0.08 + i * 0.02, 0]} r={0.03} h={0.16 + i * 0.04} c="#F3E9D2" />
            <Cone p={[0, 0.2 + i * 0.04, 0]} r={0.016} h={0.05} c="#FFD23F" e="#FFB000" ei={3} seg={5} />
          </group>
        ))}
        <pointLight position={[-0.35, 1.3, 0.4]} intensity={0.9} distance={2} color="#FFC86A" />
        {Array.from({ length: 16 }, (_, i) => <Ball key={`w${i}`} p={[-0.75 + i * 0.1, 2.62 - Math.sin((i / 15) * Math.PI) * 0.14, 0.2]} r={0.05} c="#2C6B3F" d={0} />)}
        <Ball p={[0, 2.5, 0.22]} r={0.07} c="#C62828" d={0} />
      </group>
      {/* Licht von rechts vorn (Kaminseite): Figurenschatten fällt sichtbar nach links hinten auf den Boden */}
      <directionalLight position={[4.5, 3.4, 2.6]} intensity={1.9} color="#FFD7A8" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005}
        shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-far={20} />
      {/* Mondlicht durchs Fenster */}
      <directionalLight position={[1.5, 4, -8]} intensity={0.35} color="#8FB0FF" />
      <Tree p={[-1.4, 0, -2.0]} f={f} />
      <Fireplace p={[1.3, 0, backZ + 0.35]} f={f} />
      <Armchair p={[2.35, 0, -1.1]} ry={-0.7} />
      {/* Beistelltisch mit Lampe links hinten */}
      <group position={[-2.9, 0, -2.6]}>
        <Cyl p={[0, 0.3, 0]} r={0.25} h={0.04} c="#5A3A20" seg={12} />
        <Cyl p={[0, 0.15, 0]} r={0.03} h={0.3} c="#3B2414" />
        <Cyl p={[0, 0.55, 0]} r={0.05} h={0.5} c="#B08D57" />
        <Cyl p={[0, 0.9, 0]} r={0.12} r2={0.22} h={0.28} c="#F3DDB0" e="#FFC86A" ei={0.9} seg={10} />
        <pointLight position={[0, 0.85, 0.2]} intensity={2.2} distance={4} decay={1.6} color="#FFC070" />
      </group>
      {/* Vordergrund unscharf-dunkel: Sesselecke rechts unten gibt Tiefe */}
      <B p={[1.9, 0.25, 1.9]} s={[0.6, 0.5, 0.6]} c="#2A1810" ry={0.5} />
    </>
  );
};

/* ---------- Verschneite Straße in der Dämmerung ---------- */
const House: React.FC<{ x: number; z: number; w: number; d: number; h: number; wall: string; roof: string; seed: number; face: 1 | -1; f: number }> = ({ x, z, w, d, h, wall, roof, seed, face, f }) => {
  const wins = Array.from({ length: Math.max(2, Math.round(d / 1.3)) }, (_, i) => i);
  return (
    <group position={[x, 0, z]}>
      <B p={[0, h / 2, 0]} s={[w, h, d]} c={wall} />
      <B p={[0, 0.15, 0]} s={[w + 0.06, 0.3, d + 0.06]} c="#4A4A55" />
      <group position={[0, h, 0]} rotation={[0, Math.PI / 2, 0]}>
        <Roof p={[0, 0, 0]} w={d + 0.4} d={w + 0.5} h={1.3} c={roof} />
        <Roof p={[0, 0.07, 0]} w={d + 0.42} d={w + 0.42} h={1.22} c="#EEF3FA" />
      </group>
      <B p={[w * 0.2, h + 1.0, -d * 0.25]} s={[0.35, 1.0, 0.35]} c="#7A3B30" />
      <B p={[w * 0.2, h + 1.52, -d * 0.25]} s={[0.42, 0.08, 0.42]} c="#EEF3FA" />
      {/* Fenster zur Straße, warm beleuchtet */}
      {[0.32, 0.7].map((fy, r) => wins.map((i) => {
        const on = rnd(seed * 31 + i * 7 + r) > 0.3;
        const zz = -d / 2 + (i + 0.5) * (d / wins.length);
        return (
          <group key={`${r}-${i}`} position={[face * (w / 2 + 0.01), h * fy, zz]}>
            <B p={[0, 0, 0]} s={[0.04, 0.62, 0.5]} c="#3A2A20" />
            <B p={[face * 0.02, 0, 0]} s={[0.02, 0.52, 0.4]} c={on ? "#FFC36A" : "#2B3150"} e={on ? "#FFB347" : undefined} ei={on ? 1.6 + Math.sin(f / 40 + i) * 0.1 : 0} shadow={false} />
            <B p={[face * 0.035, 0, 0]} s={[0.01, 0.52, 0.03]} c="#3A2A20" shadow={false} />
            <B p={[face * 0.035, 0, 0]} s={[0.01, 0.03, 0.4]} c="#3A2A20" shadow={false} />
            <B p={[face * 0.08, -0.33, 0]} s={[0.14, 0.05, 0.56]} c="#EEF3FA" />
          </group>
        );
      }))}
      {/* Tür mit Kranz */}
      <group position={[face * (w / 2 + 0.01), 0, d * 0.32]}>
        <B p={[0, 0.55, 0]} s={[0.05, 1.1, 0.55]} c={["#7A2E2E", "#2E4A7A", "#2E6B4A"][seed % 3]} />
        <mesh position={[face * 0.05, 0.78, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.13, 0.045, 6, 12]} /><Mat c="#2C6B3F" /></mesh>
        <Ball p={[face * 0.06, 0.66, 0]} r={0.035} c="#C62828" d={0} />
        <B p={[face * 0.3, 0.06, 0]} s={[0.5, 0.12, 0.8]} c="#BFC8D6" />
      </group>
    </group>
  );
};

const Lamp: React.FC<{ p: V3; light: boolean }> = ({ p, light }) => (
  <group position={p}>
    <Cyl p={[0, 1.4, 0]} r={0.05} h={2.8} c="#1E1E26" seg={8} />
    <Cyl p={[0, 0.06, 0]} r={0.14} h={0.12} c="#1E1E26" seg={8} />
    <Cyl p={[0, 2.95, 0]} r={0.13} r2={0.2} h={0.32} c="#FFE2A8" e="#FFC86A" ei={2.4} seg={6} />
    <Cone p={[0, 3.2, 0]} r={0.24} h={0.18} c="#1E1E26" seg={6} />
    <Cone p={[0, 3.27, 0]} r={0.22} h={0.12} c="#EEF3FA" seg={6} />
    {light && <pointLight position={[0, 2.85, 0]} intensity={6} distance={7} decay={1.4} color="#FFB45A" />}
  </group>
);

const Pine: React.FC<{ p: V3; s: number }> = ({ p, s }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.25, 0]} r={0.08} h={0.5} c="#4A3020" seg={6} />
    {[[0.75, 0.75], [0.6, 1.25], [0.42, 1.7]].map(([r, y], i) => (
      <group key={i}>
        <Cone p={[0, y, 0]} r={r} h={0.8} c={["#1E4D36", "#245A3F", "#2A6648"][i]} seg={7} />
        <Cone p={[0, y + 0.18, 0]} r={r * 0.75} h={0.45} c="#EEF3FA" seg={7} />
      </group>
    ))}
  </group>
);

const Snowman: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Ball p={[0, 0.32, 0]} r={0.36} c="#F4F7FB" />
    <Ball p={[0, 0.85, 0]} r={0.26} c="#F4F7FB" />
    <Ball p={[0, 1.25, 0]} r={0.18} c="#F4F7FB" />
    <Cone p={[0, 1.25, 0.25]} r={0.035} h={0.18} c="#F07F1E" rx={Math.PI / 2} seg={6} />
    {[-0.07, 0.07].map((x) => <Ball key={x} p={[x, 1.32, 0.15]} r={0.025} c="#111" d={0} />)}
    {[0.95, 0.82, 0.69].map((y) => <Ball key={y} p={[0, y, 0.25]} r={0.03} c="#111" d={0} />)}
    <Cyl p={[0, 1.42, 0]} r={0.2} h={0.03} c="#1A1A1A" seg={12} />
    <Cyl p={[0, 1.55, 0]} r={0.13} h={0.25} c="#1A1A1A" seg={12} />
    <Cyl p={[0, 1.45, 0]} r={0.135} h={0.05} c="#C62828" seg={12} />
    <B p={[0, 1.08, 0.12]} s={[0.4, 0.07, 0.12]} c="#C62828" ry={0.2} />
    <B p={[0.12, 0.95, 0.2]} s={[0.08, 0.25, 0.06]} c="#C62828" rz={0.2} />
    <Cyl p={[0.42, 1.0, 0]} r={0.015} h={0.6} c="#5A3A20" rz={-1.0} seg={5} />
    <Cyl p={[-0.42, 1.0, 0]} r={0.015} h={0.6} c="#5A3A20" rz={1.1} seg={5} />
  </group>
);

const SnowyStreet: React.FC<{ f: number }> = ({ f }) => {
  const sky = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 4; c.height = 256;
    const g = c.getContext("2d")!, gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#1C2350"); gr.addColorStop(0.55, "#4A4C86"); gr.addColorStop(0.8, "#C98A8A"); gr.addColorStop(1, "#F3B98C");
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  const houses = Array.from({ length: 16 }, (_, i) => {
    const side = i % 2 ? 1 : -1, k = Math.floor(i / 2);
    return { x: side * (4.6 + rnd(i) * 0.6), z: -2.5 - k * 6.2 - rnd(i + 3) * 1.2, w: 3 + rnd(i + 1) * 1.2, d: 4.4 + rnd(i + 2) * 1.4, h: 2.6 + rnd(i + 4) * 1.4,
      wall: ["#8FB3C9", "#E8D3A8", "#C99A8A", "#A8B88F", "#D8C2E0", "#E6B47A"][i % 6], roof: ["#5B4A6B", "#7A3B3B", "#3E5A4A", "#4A5A7A"][i % 4], face: (-side) as 1 | -1 };
  });
  return (
    <>
      <color attach="background" args={["#2B3366"]} />
      <fog attach="fog" args={["#5A5C90", 9, 55]} />
      <mesh position={[0, 30, -90]}><planeGeometry args={[260, 120]} /><meshBasicMaterial map={sky} fog={false} /></mesh>
      <mesh position={[7, 24, -80]}><icosahedronGeometry args={[2.4, 2]} /><meshBasicMaterial color="#FFF6E0" fog={false} /></mesh>
      <hemisphereLight args={["#7F8CC8", "#E8EEF8", 0.45]} />
      <directionalLight position={[-8, 12, -14]} intensity={0.9} color="#AFC3FF"
        shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-camera-far={60} />
      {/* Boden: Schnee, Straße mit Reifenspuren, Gehsteige */}
      <B p={[0, -0.05, -40]} s={[60, 0.1, 100]} c="#E6ECF5" floor={0} />
      <B p={[0, 0.005, -40]} s={[3.2, 0.02, 100]} c="#9AA4B8" floor={2} />
      {[-0.75, -0.45, 0.45, 0.75].map((x) => <B key={x} p={[x, 0.012, -40]} s={[0.18, 0.02, 100]} c="#7E889E" shadow={false} floor={3} />)}
      {[-1, 1].map((s) => <B key={s} p={[s * 1.75, 0.07, -40]} s={[0.3, 0.14, 100]} c="#F2F5FA" />)}
      {[-1, 1].map((s) => <B key={`w${s}`} p={[s * 2.4, 0.03, -40]} s={[1.0, 0.06, 100]} c="#B9C3D4" floor={1} />)}
      {/* Schneehaufen am Straßenrand */}
      {Array.from({ length: 14 }, (_, i) => <Ball key={i} p={[(i % 2 ? 1 : -1) * (1.95 + rnd(i) * 0.2), 0.05, 1 - i * 3.3]} r={0.25 + rnd(i + 7) * 0.2} c="#F4F7FB" d={1} />)}
      {houses.map((h, i) => <House key={i} {...h} seed={i} f={f} />)}
      {/* Zäune vor den Häusern */}
      {Array.from({ length: 24 }, (_, i) => {
        const s = i % 2 ? 1 : -1, z = -1 - Math.floor(i / 2) * 3.1;
        return <group key={i} position={[s * 3.1, 0, z]}>
          <B p={[0, 0.38, 0]} s={[0.05, 0.05, 2.6]} c="#6B4A2B" />
          <B p={[0, 0.2, 0]} s={[0.05, 0.05, 2.6]} c="#6B4A2B" />
          {Array.from({ length: 6 }, (_, k) => <B key={k} p={[0, 0.25, -1.2 + k * 0.48]} s={[0.06, 0.5, 0.08]} c="#7A5534" />)}
          <B p={[0, 0.42, 0]} s={[0.08, 0.04, 2.6]} c="#F4F7FB" shadow={false} />
        </group>;
      })}
      {Array.from({ length: 8 }, (_, i) => <Lamp key={i} p={[(i % 2 ? 1 : -1) * 2.05, 0, -1.5 - Math.floor(i / 2) * 8]} light={i < 6} />)}
      {[[-3.6, -6.5, 1.3], [3.7, -11, 1.5], [-3.8, -17.5, 1.6], [3.5, -24, 1.4], [-3.4, -31, 1.7], [3.9, -38, 1.5], [-2.9, 1.2, 1.1]].map(([x, z, s], i) => <Pine key={i} p={[x, 0, z]} s={s} />)}
      <Snowman p={[-1.55, 0.02, -2.6]} ry={0.5} />
      {/* warmes Laternenlicht von rechts vorn: Figurenschatten fällt nach links hinten auf den Schnee */}
      <spotLight position={[4.5, 3.6, 3.2]} angle={0.8} penumbra={0.8} intensity={55} distance={20} decay={1.3} color="#FFC27A" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005} />
      {/* Geparktes Auto rechts, eingeschneit */}
      <group position={[1.15, 0, -7.5]}>
        <B p={[0, 0.45, 0]} s={[1.5, 0.55, 3.2]} c="#8E2A2A" />
        <B p={[0, 0.9, -0.1]} s={[1.3, 0.45, 1.7]} c="#7A2424" />
        <B p={[0, 1.15, -0.1]} s={[1.32, 0.1, 1.72]} c="#F4F7FB" />
        <B p={[0, 0.76, 1.0]} s={[1.48, 0.08, 1.0]} c="#F4F7FB" />
        <B p={[0.66, 0.9, -0.1]} s={[0.01, 0.32, 1.5]} c="#3A4466" shadow={false} />
        <B p={[-0.66, 0.9, -0.1]} s={[0.01, 0.32, 1.5]} c="#3A4466" shadow={false} />
        {[[-0.7, 1.05], [0.7, 1.05], [-0.7, -1.05], [0.7, -1.05]].map(([x, z], i) => <Cyl key={i} p={[x, 0.22, z]} r={0.22} h={0.18} c="#151515" rz={Math.PI / 2} seg={10} />)}
        {[-0.5, 0.5].map((x) => <B key={x} p={[x, 0.5, 1.61]} s={[0.25, 0.12, 0.02]} c="#FFF4D0" e="#FFF4D0" ei={0.4} shadow={false} />)}
      </group>
      {/* Lichterkette quer über die Straße */}
      {Array.from({ length: 30 }, (_, i) => {
        const t = i / 29, x = -4.2 + t * 8.4, y = 3.6 - Math.sin(t * Math.PI) * 0.6;
        return <Ball key={i} p={[x, y, -9]} r={0.05} c={["#FF6B6B", "#FFD27A", "#7AD7FF", "#9BFF8A"][i % 4]} e={["#FF6B6B", "#FFD27A", "#7AD7FF", "#9BFF8A"][i % 4]} ei={Math.sin(f / 8 + i) > -0.2 ? 2.5 : 0.4} d={0} />;
      })}
      <Snow f={f} n={500} box={[-6, 6, 0, 6, -14, 2.4]} size={0.022} speed={0.018} />
    </>
  );
};

/* ---------- gemeinsame Teile ---------- */
/** Hauptlicht von rechts vorn mit Schatten: Figuren werfen ihren Schatten nach links hinten */
export const Key: React.FC<{ c?: string; i?: number }> = ({ c = "#FFE2C0", i = 1.8 }) => (
  <directionalLight position={[4.5, 3.4, 2.6]} intensity={i} color={c} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005}
    shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-far={24} />
);
export const Planks: React.FC<{ cs: string[]; w?: number }> = ({ cs, w = 0.5 }) => (
  <>{Array.from({ length: 20 }, (_, i) => <B key={i} p={[-5 + i * w + w / 2, -0.03, -2]} s={[w - 0.01, 0.06, 18]} c={cs[i % cs.length]} floor={0} />)}</>
);
/** Spot mit Ziel in der Szene (target-position allein wirkt nicht, das Ziel muss im Szenengraph hängen) */
export const Spot: React.FC<{ p: V3; to: V3; a: number; i: number; c: string }> = ({ p, to, a, i, c }) => {
  const [t] = useState(() => new THREE.Object3D());
  t.position.set(...to);
  return <><primitive object={t} /><spotLight position={p} target={t} angle={a} penumbra={0.8} intensity={i} distance={9} decay={1.3} color={c} /></>;
};
/** Lichtkegel (sichtbarer Strahl), additiv */
const Beam: React.FC<{ from: V3; to: V3; r: number; c: string; o?: number }> = ({ from, to, r, c, o = 0.12 }) => {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), len = a.distanceTo(b);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.clone().sub(a).normalize());
  const mid = a.clone().add(b).multiplyScalar(0.5);
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[0.05, r, len, 20, 1, true]} />
      <meshBasicMaterial color={c} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/* ---------- Bühne mit rotem Vorhang (Tims Studio) ---------- */
const StudioStage: React.FC<{ f: number }> = ({ f }) => (
  <>
    <color attach="background" args={["#14040a"]} />
    <fog attach="fog" args={["#14040a", 7, 15]} />
    <hemisphereLight args={["#ffd9d0", "#3a1a14", 0.6]} />
    <Key c="#FFE6C8" i={1.6} />
    <Planks cs={["#4A3226", "#553A2C", "#44301F", "#4E3628"]} />
    {/* Bühnenkante mit Rampenlichtern */}
    <B p={[0, -0.2, 1.45]} s={[10, 0.4, 0.12]} c="#2A160E" />
    <B p={[0, 0.0, 1.45]} s={[10, 0.04, 0.16]} c="#C9A227" />
    {Array.from({ length: 11 }, (_, i) => <Ball key={i} p={[-2.5 + i * 0.5, 0.04, 1.36]} r={0.03} c="#FFE7A0" e="#FFD27A" ei={2} d={0} />)}
    {/* Hauptvorhang hinten: Falten */}
    {Array.from({ length: 34 }, (_, i) => (
      <Cyl key={i} p={[-5 + i * 0.3, 2.1, -2.6 + Math.sin(i * 1.3) * 0.06]} r={0.17} h={4.4} c={i % 2 ? "#8E1020" : "#A8162A"} seg={8} />
    ))}
    {/* Volant oben mit Goldkante und Fransen */}
    <B p={[0, 3.45, -2.3]} s={[10, 0.7, 0.3]} c="#7A0E1A" />
    <B p={[0, 3.08, -2.14]} s={[10, 0.06, 0.04]} c="#E0B33A" />
    {Array.from({ length: 50 }, (_, i) => <Cone key={i} p={[-5 + i * 0.2, 2.98, -2.13]} r={0.03} h={0.16} c="#E0B33A" rx={Math.PI} seg={4} />)}
    {/* Seitenvorhänge, gerafft, mit Kordel */}
    {[-1, 1].map((sd) => (
      <group key={sd} position={[sd * 2.35, 0, -1.7]}>
        {Array.from({ length: 4 }, (_, i) => <Cyl key={i} p={[sd * i * 0.14, 2.0, i * 0.05]} r={0.12} r2={0.2} h={4.2} c={i % 2 ? "#8E1020" : "#B51B30"} seg={8} />)}
        <mesh position={[sd * 0.2, 1.3, 0.15]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.32, 0.035, 6, 16]} /><Mat c="#E0B33A" /></mesh>
        <Cone p={[sd * 0.45, 1.05, 0.2]} r={0.06} h={0.3} c="#E0B33A" rx={Math.PI} seg={6} />
      </group>
    ))}
    {/* Absperrpfosten mit Samtseil */}
    {[-1, 1].map((sd) => (
      <group key={sd} position={[sd * 1.75, 0, -0.6]}>
        <Cyl p={[0, 0.05, 0]} r={0.16} h={0.06} c="#C9A227" seg={12} />
        <Cyl p={[0, 0.5, 0]} r={0.035} h={0.9} c="#E0B33A" seg={10} />
        <Ball p={[0, 0.97, 0]} r={0.07} c="#E0B33A" />
      </group>
    ))}
    {/* Spotlicht von oben: Kreis auf Boden und Vorhang, harte Figurenschatten */}
    <spotLight position={[0.6, 5.2, 2.8]} angle={0.42} penumbra={0.45} intensity={80} distance={14} decay={1.3} color="#FFF1D6" />

    <pointLight position={[-2.6, 2.6, -1.2]} intensity={7} distance={6} color="#FF6A7A" />
    <pointLight position={[2.6, 2.6, -1.2]} intensity={7} distance={6} color="#FF8A5A" />
    <pointLight position={[0, 0.4, 1.8]} intensity={4} distance={5} color="#FFD9A0" />
  </>
);

/* ---------- Filmset (Halle mit Kulisse, Scheinwerfern, Kamera, Regiestuhl) ---------- */
const Tripod: React.FC<{ h: number; c?: string }> = ({ h, c = "#1E1E26" }) => (
  <>{[0, 2.1, 4.2].map((a) => <Cyl key={a} p={[Math.sin(a) * 0.22, h / 2, Math.cos(a) * 0.22]} r={0.018} h={h * 1.04} c={c} rx={Math.cos(a) * 0.22} rz={-Math.sin(a) * 0.22} seg={5} />)}</>
);
const FilmSet: React.FC<{ f: number }> = ({ f }) => (
  <>
    <color attach="background" args={["#120d1c"]} />
    <fog attach="fog" args={["#1a1228", 7, 17]} />
    <hemisphereLight args={["#c9b8ff", "#2a1a24", 1.0]} />
    <Key c="#FFE9D0" i={2.0} />
    <Spot p={[-1.5, 3.1, -1.4]} to={[-0.6, 0, 0.3]} a={0.55} i={30} c="#FFE7B8" />
    <Spot p={[1.5, 3.1, -1.4]} to={[0.6, 0, 0.3]} a={0.55} i={24} c="#D8C8FF" />
    <Spot p={[0, 3.2, -1.6]} to={[-0.3, 1.4, -3.0]} a={0.7} i={18} c="#FFD0E8" />
    <Planks cs={["#3B2C2A", "#43322E", "#382A28"]} w={0.6} />
    {/* Klebeband-Markierungen */}
    {[[-0.6, 0.5], [0.7, 0.4], [0, 1.0]].map(([x, z], i) => (
      <group key={i} position={[x, 0.005, z]}>
        <B p={[0, 0, 0]} s={[0.3, 0.01, 0.05]} c="#F2C230" ry={0.78} floor={1} />
        <B p={[0, 0, 0]} s={[0.3, 0.01, 0.05]} c="#F2C230" ry={-0.78} floor={1} />
      </group>
    ))}
    {/* Hallenwand hinten */}
    <B p={[0, 2.5, -4.2]} s={[12, 5, 0.2]} c="#2A2036" />
    {/* Kulissenwand (Wohnzimmer-Kulisse) mit Tapete, Fenster, Bild und Stützen */}
    <group position={[-0.3, 0, -3.0]}>
      <B p={[0, 1.4, 0]} s={[4.2, 2.8, 0.08]} c="#3E2850" />
      {Array.from({ length: 12 }, (_, i) => <B key={i} p={[-1.95 + i * 0.355, 1.55, 0.045]} s={[0.06, 2.5, 0.01]} c="#4B3262" shadow={false} />)}
      <B p={[0, 0.08, 0.06]} s={[4.2, 0.16, 0.04]} c="#22162E" />
      <B p={[-1.0, 1.65, 0.06]} s={[0.9, 1.1, 0.04]} c="#E3D3B5" />
      <B p={[-1.0, 1.65, 0.08]} s={[0.78, 0.98, 0.02]} c="#6E86B8" e="#6E86B8" ei={0.4} shadow={false} />
      <B p={[-1.0, 1.65, 0.1]} s={[0.04, 0.98, 0.02]} c="#E3D3B5" shadow={false} />
      <B p={[1.0, 1.75, 0.06]} s={[0.7, 0.5, 0.04]} c="#B08D57" />
      <B p={[1.0, 1.75, 0.085]} s={[0.6, 0.4, 0.01]} c="#7A3B3B" shadow={false} />
      <B p={[2.15, 1.4, -0.3]} s={[0.08, 2.8, 0.6]} c="#8A6A44" ry={0.4} />
      <B p={[-2.15, 1.4, -0.3]} s={[0.08, 2.8, 0.6]} c="#8A6A44" ry={-0.4} />
    </group>
    {/* Licht-Traverse mit Scheinwerfern und Strahlen */}
    <B p={[0, 3.6, -1.6]} s={[7, 0.08, 0.08]} c="#888" />
    <B p={[0, 3.3, -1.6]} s={[7, 0.08, 0.08]} c="#888" />
    {Array.from({ length: 14 }, (_, i) => <B key={i} p={[-3.25 + i * 0.5, 3.45, -1.6]} s={[0.03, 0.36, 0.03]} c="#888" rz={i % 2 ? 0.8 : -0.8} shadow={false} />)}
    {[-2.2, -0.8, 0.8, 2.2].map((x, i) => (
      <group key={i} position={[x, 3.1, -1.6]} rotation={[0.5, 0, x * -0.08]}>
        <Cyl p={[0, 0, 0]} r={0.14} h={0.36} c="#1E1E26" />
        <Cyl p={[0, -0.19, 0]} r={0.12} h={0.02} c="#FFF2C8" e="#FFE7A0" ei={3} />
      </group>
    ))}

    {/* Lichtstativ links mit Flügeltoren */}
    <group position={[-2.0, 0, -0.9]} rotation={[0, 0.6, 0]}>
      <Tripod h={0.7} />
      <Cyl p={[0, 1.2, 0]} r={0.025} h={1.1} c="#1E1E26" seg={6} />
      <B p={[0, 1.85, 0]} s={[0.42, 0.36, 0.3]} c="#22222A" />
      <B p={[0, 1.85, 0.16]} s={[0.36, 0.3, 0.02]} c="#FFF6DA" e="#FFF0C0" ei={2.5} shadow={false} />
      <B p={[0, 2.07, 0.24]} s={[0.4, 0.02, 0.16]} c="#22222A" rz={0} ry={0} />
      <pointLight position={[0, 1.85, 0.5]} intensity={2.5} distance={4} color="#FFEFD0" />
    </group>
    {/* Regiestuhl rechts */}
    <group position={[1.95, 0, -1.0]} rotation={[0, -0.5, 0]}>
      {[-1, 1].map((sd) => <group key={sd}>
        <B p={[sd * 0.25, 0.25, 0]} s={[0.04, 0.6, 0.04]} c="#6B4A2B" rz={0.5} />
        <B p={[sd * 0.25, 0.25, 0]} s={[0.04, 0.6, 0.04]} c="#6B4A2B" rz={-0.5} />
        <B p={[sd * 0.25, 0.75, -0.2]} s={[0.04, 0.6, 0.04]} c="#6B4A2B" />
      </group>)}
      <B p={[0, 0.5, 0]} s={[0.5, 0.03, 0.4]} c="#7A1E2A" />
      <B p={[0, 0.88, -0.2]} s={[0.52, 0.22, 0.02]} c="#7A1E2A" />
      <B p={[0, 0.88, -0.19]} s={[0.36, 0.05, 0.01]} c="#F2E6C8" shadow={false} />
    </group>
    {/* Filmkamera auf Stativ */}
    <group position={[2.5, 0, -2.4]} rotation={[0, -0.8, 0]}>
      <Tripod h={1.1} />
      <B p={[0, 1.25, 0]} s={[0.3, 0.3, 0.5]} c="#2A2A30" />
      <Cyl p={[0, 1.25, 0.35]} r={0.09} r2={0.11} h={0.25} c="#111" rx={Math.PI / 2} />
      {[[-0.16, 0], [0.18, 0]].map(([z], i) => <Cyl key={i} p={[0, 1.55, z]} r={0.17} h={0.06} c="#3A3A42" rx={0} rz={Math.PI / 2} seg={14} />)}
      <B p={[0.08, 1.3, 0.1]} s={[0.04, 0.04, 0.04]} c="#FF3030" e="#FF2020" ei={Math.sin(f / 6) > 0 ? 3 : 0.3} />
    </group>
    {/* Kabel und Sandsäcke */}
    {Array.from({ length: 8 }, (_, i) => <Cyl key={i} p={[-1.6 + i * 0.3, 0.02, 0.9 + Math.sin(i) * 0.2]} r={0.015} h={0.34} c="#111" rz={Math.PI / 2} rx={0} seg={4} />)}
    {[[-1.9, -0.2], [2.4, -1.9]].map(([x, z], i) => <B key={i} p={[x, 0.06, z]} s={[0.3, 0.12, 0.18]} c="#6B5A3A" ry={i} />)}
    <B p={[1.4, 0.12, -1.8]} s={[0.5, 0.24, 0.3]} c="#9A7A4A" ry={0.3} />
  </>
);

/* ---------- Kino (Leinwand, Sitzreihen, Projektorstrahl) ---------- */
const Seat: React.FC<{ p: V3; c?: string }> = ({ p, c = "#A3182A" }) => (
  <group position={p}>
    <B p={[0, 0.42, 0]} s={[0.46, 0.1, 0.44]} c={c} />
    <B p={[0, 0.72, 0.22]} s={[0.46, 0.62, 0.1]} c={c} />
    <B p={[0, 1.04, 0.22]} s={[0.46, 0.04, 0.11]} c="#7A0E1A" />
    <B p={[-0.25, 0.5, 0.0]} s={[0.05, 0.22, 0.44]} c="#2A1A14" />
    <B p={[0, 0.18, 0.05]} s={[0.1, 0.36, 0.1]} c="#1A1210" />
  </group>
);
const Cinema: React.FC<{ f: number }> = ({ f }) => {
  const flick = 0.85 + 0.15 * Math.sin(f * 0.7) * Math.sin(f * 0.31);
  return (
    <>
      <color attach="background" args={["#0d0507"]} />
      <fog attach="fog" args={["#1a0a0c", 8, 20]} />
      <hemisphereLight args={["#ffb0b0", "#200808", 0.25]} />
      <Key c="#FFD9B8" i={1.3} />
      <B p={[0, -0.05, -5]} s={[12, 0.1, 18]} c="#4A2A22" floor={0} />
      <B p={[0, 0.005, -5]} s={[1.3, 0.02, 18]} c="#C9A227" floor={1} />
      <B p={[0, 0.01, -5]} s={[1.1, 0.02, 18]} c="#9E1B2C" floor={2} />
      {/* Sitzreihen links und rechts vom Gang, Rücken zur Kamera */}
      {Array.from({ length: 6 }, (_, r) => Array.from({ length: 12 }, (_, k) => {
        const x = (k < 6 ? -1 : 1) * (0.9 + (k % 6) * 0.5);
        return <Seat key={`${r}-${k}`} p={[x, r * 0.12, -1.4 - r * 1.0]} />;
      }))}
      {/* Stufen unter den Reihen */}
      {Array.from({ length: 6 }, (_, r) => <B key={r} p={[0, r * 0.12 - 0.06, -1.4 - r * 1.0]} s={[7, 0.12, 1.0]} c="#3A1E18" />)}
      {/* Zwei einsame Zuschauer */}
      {[[-1.4, 2], [1.9, 4]].map(([x, r], i) => (
        <group key={i} position={[x, r * 0.12, -1.4 - r * 1.0]}>
          <B p={[0, 0.85, 0.05]} s={[0.36, 0.45, 0.22]} c="#120A0A" />
          <Ball p={[0, 1.2, 0.05]} r={0.13} c="#120A0A" />
        </group>
      ))}
      {/* Leinwand mit Flackern, Rahmen, Vorhänge, Bühne */}
      <mesh position={[0, 2.9, -9]}><planeGeometry args={[6.4, 3.3]} /><meshBasicMaterial color={new THREE.Color("#C9CEDC").multiplyScalar(flick)} /></mesh>
      <B p={[0, 2.9, -9.08]} s={[6.8, 3.7, 0.1]} c="#0A0A0A" />
      {[-1, 1].map((sd) => Array.from({ length: 5 }, (_, i) => <Cyl key={`${sd}${i}`} p={[sd * (3.4 + i * 0.22), 2.7, -8.9]} r={0.13} h={5} c={i % 2 ? "#8E1020" : "#A8162A"} seg={8} />))}
      <B p={[0, 0.5, -8.6]} s={[9, 1.0, 1.0]} c="#2A1410" />
      <pointLight position={[0, 2.8, -7.5]} intensity={6 * flick} distance={14} decay={1.2} color="#BFD0FF" />
      {/* Projektorstrahl über die Köpfe */}
      <Beam from={[0, 3.6, 4]} to={[0, 2.9, -9]} r={2.2} c="#CFE0FF" o={0.022 * flick} />
      {/* Wandlampen und Notausgang */}
      {[-1, 1].map((sd) => [-1, -4, -7].map((z, i) => (
        <group key={`${sd}${i}`} position={[sd * 4.4, 2.2, z]}>
          <B p={[0, 0, 0]} s={[0.1, 0.3, 0.3]} c="#C9A227" />
          <Cone p={[-sd * 0.08, 0.15, 0]} r={0.14} h={0.2} c="#FFE0A8" e="#FFC870" ei={2} seg={6} />
          <pointLight position={[-sd * 0.4, 0.2, 0]} intensity={1.2} distance={3} color="#FFB070" />
        </group>
      )))}
      <B p={[-4.4, 0, -6]} s={[0.2, 6, 20]} c="#3A1418" />
      <B p={[4.4, 0, -6]} s={[0.2, 6, 20]} c="#3A1418" />
      <B p={[-4.25, 2.6, -2.5]} s={[0.05, 0.2, 0.5]} c="#1E8C4A" e="#2EE07A" ei={1.5} />
    </>
  );
};

/* ---------- Büro (Fenster mit Stadt, Jalousie, Uhr, Schreibtisch) ---------- */
const Office: React.FC<{ f: number }> = ({ f }) => (
  <>
    <color attach="background" args={["#BFD6EE"]} />
    <fog attach="fog" args={["#D8D0C0", 10, 30]} />
    <hemisphereLight args={["#FFF6E6", "#6A7A8E", 0.7]} />
    <Key c="#FFF0DA" i={1.4} />
    <B p={[0, -0.05, -2]} s={[12, 0.1, 14]} c="#7B8FA6" floor={0} />
    {Array.from({ length: 14 }, (_, i) => <B key={i} p={[-5 + i * 0.8, 0.0, -2]} s={[0.01, 0.01, 14]} c="#6E8299" shadow={false} floor={1} />)}
    {/* Wände: Rückwand bei z −4,4, damit die Gegenschuss-Kamera (z ≈ −3,3) im Raum steht; Schreibtisch außerhalb des Kameragangs */}
    <B p={[0, 1.6, -4.4]} s={[10, 3.2, 0.2]} c="#E4D9C6" />
    {Array.from({ length: 20 }, (_, i) => <B key={i} p={[-4.75 + i * 0.5, 1.7, -4.29]} s={[0.22, 2.9, 0.01]} c="#DDD0B8" shadow={false} />)}
    <B p={[0, 0.07, -4.27]} s={[10, 0.14, 0.04]} c="#8A7A62" />
    <B p={[-4.3, 1.6, -3.4]} s={[0.2, 3.2, 2.0]} c="#D6C8B0" /> {/* kurz, sonst steht sie im Gegenschuss im Bild */}
    <B p={[0, 3.2, -1.1]} s={[10, 0.1, 6.6]} c="#EFE8DA" />
    {[-1.6, 1.4].map((x) => <B key={x} p={[x, 3.14, -1.2]} s={[1.2, 0.04, 0.5]} c="#FFFFFF" e="#FFFFFF" ei={1.2} shadow={false} />)}
    {/* Fenster mit Stadt und Jalousie */}
    <group position={[-0.6, 0, -4.3]}>
      <mesh position={[0, 1.85, -0.05]}><planeGeometry args={[1.8, 1.5]} /><meshBasicMaterial color="#A9CBEA" /></mesh>
      {Array.from({ length: 9 }, (_, i) => {
        const h = 0.4 + rnd(i + 2) * 0.9, x = -0.85 + i * 0.21;
        return <group key={i}>
          <B p={[x, 1.1 + h / 2, -0.04]} s={[0.18, h, 0.01]} c={["#7E8FA8", "#93A3BA", "#6E7F99"][i % 3]} shadow={false} />
          {Array.from({ length: 4 }, (_, k) => <B key={k} p={[x + (k % 2 ? 0.04 : -0.04), 1.2 + (k >> 1) * 0.15 + rnd(i * 4 + k) * h * 0.4, -0.03]} s={[0.03, 0.04, 0.01]} c="#E8F0FA" shadow={false} />)}
        </group>;
      })}
      {Array.from({ length: 10 }, (_, i) => <B key={`j${i}`} p={[0, 2.55 - i * 0.075, 0.02]} s={[1.8, 0.035, 0.02]} c="#F4EEDF" ry={0} rz={0} />)}
      <B p={[0, 2.62, 0.04]} s={[1.95, 0.08, 0.08]} c="#CFC4AE" />
      <B p={[0, 1.1, 0.06]} s={[1.95, 0.06, 0.16]} c="#CFC4AE" />
      <B p={[-0.94, 1.85, 0.03]} s={[0.06, 1.55, 0.08]} c="#CFC4AE" />
      <B p={[0.94, 1.85, 0.03]} s={[0.06, 1.55, 0.08]} c="#CFC4AE" />
      <B p={[0, 1.85, 0.03]} s={[0.04, 1.5, 0.05]} c="#CFC4AE" />
    </group>
    <directionalLight position={[-3, 4, -9]} intensity={0.6} color="#FFF4DC" />
    {/* Wanduhr */}
    <group position={[1.15, 2.45, -4.27]}>
      <Cyl p={[0, 0, 0]} r={0.26} h={0.06} c="#2A2A2A" rx={Math.PI / 2} seg={24} />
      <Cyl p={[0, 0, 0.035]} r={0.22} h={0.01} c="#FFFDF6" rx={Math.PI / 2} seg={24} />
      <B p={[0, 0, 0.05]} s={[0.025, 0.16, 0.01]} c="#111" rz={-f * 0.02} shadow={false} />
      <B p={[0, 0, 0.055]} s={[0.02, 0.11, 0.01]} c="#111" rz={-f * 0.002} shadow={false} />
    </group>
    {/* Filmplakat */}
    <group position={[2.2, 1.85, -4.27]}>
      <B p={[0, 0, 0]} s={[0.75, 1.05, 0.04]} c="#1A1A1A" />
      <B p={[0, 0, 0.025]} s={[0.66, 0.96, 0.01]} c="#E0B33A" shadow={false} />
      <B p={[0, 0.1, 0.032]} s={[0.4, 0.4, 0.01]} c="#7A1E2A" shadow={false} />
      <B p={[0, -0.32, 0.032]} s={[0.5, 0.08, 0.01]} c="#1A1A1A" shadow={false} />
    </group>
    {/* Aktenschrank rechts mit Pflanze, Pflanze links */}
    <group position={[3.0, 0, -3.9]}>
      <B p={[0, 0.7, 0]} s={[0.55, 1.4, 0.6]} c="#8C96A3" />
      {[0, 1, 2, 3].map((i) => <group key={i}><B p={[0, 0.2 + i * 0.33, 0.305]} s={[0.5, 0.29, 0.01]} c="#9AA4B0" shadow={false} /><B p={[0, 0.27 + i * 0.33, 0.32]} s={[0.14, 0.03, 0.03]} c="#444" /></group>)}
      <Cyl p={[0, 1.5, 0]} r={0.12} r2={0.15} h={0.2} c="#B5562E" />
      {Array.from({ length: 7 }, (_, i) => <Cone key={i} p={[Math.sin(i * 0.9) * 0.08, 1.75, Math.cos(i * 0.9) * 0.08]} r={0.05} h={0.4} c="#3E8E4A" rx={Math.cos(i * 0.9) * 0.4} rz={-Math.sin(i * 0.9) * 0.4} seg={5} />)}
    </group>
    <group position={[-2.6, 0, -3.7]}>
      <Cyl p={[0, 0.25, 0]} r={0.22} r2={0.28} h={0.5} c="#C96F3E" seg={10} />
      {Array.from({ length: 11 }, (_, i) => { const a = i * 0.57, t = 0.3 + (i % 3) * 0.25; return <Cone key={i} p={[Math.sin(a) * t * 0.5, 0.95 + (i % 3) * 0.12, Math.cos(a) * t * 0.5]} r={0.08} h={0.9} c={["#2E7D3A", "#3B9447", "#276B33"][i % 3]} rx={Math.cos(a) * t} rz={-Math.sin(a) * t} seg={4} />; })}
    </group>
    {/* Schreibtisch hinter den Figuren mit Röhrenmonitor, Papier, Telefon, Lampe */}
    <group position={[1.9, 0, -2.0]}>
      <B p={[0, 0.74, 0]} s={[2.2, 0.06, 0.85]} c="#8A5A33" />
      <B p={[-0.98, 0.37, 0]} s={[0.12, 0.74, 0.8]} c="#7A4E2C" />
      <B p={[0.98, 0.37, 0]} s={[0.12, 0.74, 0.8]} c="#7A4E2C" />
      <B p={[0, 0.45, -0.38]} s={[1.9, 0.5, 0.04]} c="#7A4E2C" />
      <B p={[-0.3, 1.02, -0.15]} s={[0.5, 0.42, 0.45]} c="#D8D2C2" />
      <B p={[-0.3, 1.03, 0.08]} s={[0.4, 0.32, 0.01]} c="#2D4F6E" e="#4A7FAE" ei={0.6 + 0.1 * Math.sin(f / 5)} shadow={false} />
      <B p={[-0.3, 0.78, 0.25]} s={[0.45, 0.03, 0.16]} c="#E8E2D2" />
      {[0, 1, 2, 3, 4].map((i) => <B key={i} p={[0.45, 0.78 + i * 0.012, 0.05]} s={[0.3, 0.01, 0.4]} c="#FFFFFF" ry={i * 0.08} />)}
      <B p={[0.85, 0.82, 0.15]} s={[0.2, 0.08, 0.14]} c="#1A1A1A" />
      <Cyl p={[0.65, 0.82, 0.25]} r={0.04} h={0.1} c="#C62828" />
      <Cyl p={[-0.85, 0.95, -0.1]} r={0.015} h={0.4} c="#2A2A2A" rz={0.3} />
      <Cone p={[-0.78, 1.15, -0.1]} r={0.1} h={0.14} c="#2E6B4A" rx={Math.PI} e="#FFE7A0" ei={0.3} />
      <pointLight position={[-0.75, 1.0, 0]} intensity={0.8} distance={1.8} color="#FFE2A8" />
      {/* Bürostuhl */}
      <group position={[0, 0, -0.75]}>
        <Cyl p={[0, 0.25, 0]} r={0.03} h={0.4} c="#222" />
        <B p={[0, 0.48, 0]} s={[0.5, 0.08, 0.48]} c="#2A2A2A" />
        <B p={[0, 0.85, -0.22]} s={[0.48, 0.6, 0.07]} c="#2A2A2A" />
      </group>
    </group>
  </>
);

// lean: Neigung des Bodenschattens (negativ = nach links), passend zur Hauptlichtrichtung des Sets
const RAW_SETS: Partial<Record<Scene["setting"], { C: React.FC<{ f: number }>; swing: number; lean: number }>> = {
  living_room_xmas: { C: LivingRoom, swing: 0.1, lean: -1.6 },
  snowy_street: { C: SnowyStreet, swing: 0.08, lean: -1.4 },
  studio: { C: StudioStage, swing: 0.06, lean: -0.9 },
  film_set: { C: FilmSet, swing: 0.1, lean: -1.4 },
  cinema: { C: Cinema, swing: 0.08, lean: -1.4 },
  office: { C: Office, swing: 0.1, lean: -1.4 },
  ...MORE_SETS, // alle übrigen Orte (Sets3Db.tsx)
};
/** Jedes Set zeichnet zusätzlich die Statisten der Szene (scene.extras über ExtrasCtx), ältere Sets dazu eine Rückseite (Backside3D) */
const SETS = Object.fromEntries(Object.entries(RAW_SETS).map(([k, v]) => {
  const Set = v!.C, back = BACKS[k];
  const C: React.FC<{ f: number }> = ({ f }) => <><Set f={f} />{back && <Backside back={back} f={f} />}<SceneExtras f={f} /></>;
  return [k, { ...v!, C }];
})) as typeof RAW_SETS;
export const has3D = (setting: Scene["setting"]) => !!SETS[setting];

/** Kamera: schaut auf den Stage-Punkt look (px) mit Zoom wie die 2D-Kamera, kreist dabei langsam um diesen Punkt */
/** Kamera (Schnitt): yaw = seitlich um den Blickpunkt (Grad, + = von rechts), pitch = Höhe (Grad, − = von unten, + = von oben) */
const CameraRig: React.FC<{ f: number; swing: number; look: [number, number]; zoom: number; roll: number; yaw?: number; pitch?: number }> = ({ f, swing, look, zoom, roll, yaw = 0, pitch = 0 }) => {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const t = Math.min(1, f / 240), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const a = (-0.5 + e) * swing + (yaw * Math.PI) / 180, d = DIST / zoom;
    const X = (look[0] - SW / 2) / K, Y = (FEET - look[1]) / K + LIFT;
    const p = camera as THREE.PerspectiveCamera;
    p.fov = FOV; p.aspect = size.width / size.height; p.near = 0.05; p.far = 200;
    const up = d * Math.tan(Math.max(-0.5, Math.min(1.1, TILT + (pitch * Math.PI) / 180))); // Standard leicht von oben (wie im TikTok)
    p.position.set(X + Math.sin(a) * d, Math.max(0.04, Math.max(0.12, Y) + up), Math.cos(a) * d);
    p.lookAt(X, Math.max(0.12, Y), 0);
    p.rotateZ((roll * Math.PI) / 180);
    p.updateProjectionMatrix();
  }, [camera, f, size, swing, look, zoom, roll, yaw, pitch]);
  return null;
};

/** Spielebene im Raum: Textur aus der 2D-Ebene, wirft Schatten in Form der Figuren */
const PlayPlane: React.FC<{ tex: THREE.CanvasTexture; rotY?: number; px?: number }> = ({ tex, rotY = 0, px = 0 }) => {
  const m = useMemo(() => ({
    mat: new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.02, depthTest: false /* Figuren nie von Kulisse verdeckt (Gegenschuss) */, side: THREE.DoubleSide, roughness: 1, emissive: new THREE.Color("#ffffff"), emissiveMap: tex, emissiveIntensity: 0.5 }),
  }), [tex]);
  return (
    // dreht sich zur Kamera (Pappaufsteller-Prinzip): Figuren bleiben lesbar, die 3D-Kulisse dahinter zeigt den neuen Winkel
    // Drehpunkt = Blickpunkt, damit die Kamera ihr Ziel trifft; Gegenschuss (|yaw|>90): Vorderseite bleibt zur Kamera (nicht gespiegelt)
    <group position={[px, 0, 0]} rotation={[0, Math.abs(rotY) > Math.PI / 2 ? rotY - Math.sign(rotY) * Math.PI : rotY, 0]}>
      <mesh position={[-px, (FEET - SH / 2) / K + LIFT, 0]} material={m.mat} renderOrder={10}>
        <planeGeometry args={[SW / K, SH / K]} />
      </mesh>
    </group>
  );
};

/** Bodenschatten in Figurenform (wie im TikTok): Silhouette der Spielebene flach auf dem Boden, nach hinten gekippt und zur Seite geneigt */
const DropShadow: React.FC<{ tex: THREE.Texture; lean: number }> = ({ tex, lean }) => {
  const g = useMemo(() => {
    const geo = new THREE.PlaneGeometry(SW / K, SH / K, 1, 1);
    geo.translate(0, (FEET - SH / 2) / K, 0); // Fußlinie auf y=0
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + lean * y); p.setY(i, y * 0.4); }
    geo.rotateX(-Math.PI / 2); // Kopf zeigt nach hinten (-z)
    return geo;
  }, [lean]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, color: "#000", transparent: true, opacity: 0.55, depthWrite: false }), [tex]);
  return <mesh geometry={g} material={mat} position={[0, 0.036, 0]} renderOrder={1} />;
};

/** Nach dem Laden der neuen Textur noch einmal rendern, dann erst das Bild freigeben */
const Refresh: React.FC<{ ver: number; onDone: () => void }> = ({ ver, onDone }) => {
  const { advance } = useThree();
  useEffect(() => { if (ver) { advance(performance.now()); onDone(); } }, [ver, advance, onDone]);
  return null;
};

/** Ganze Einstellung in 3D: Set + Spielebene (play = Requisiten und Figuren in Stage-Koordinaten) */
export const Stage3D: React.FC<{ setting: Scene["setting"]; look: [number, number]; zoom: number; roll: number; play: React.ReactNode; yaw?: number; pitch?: number }> = ({ setting, look, zoom, roll, play, yaw = 0, pitch = 0 }) => {
  const f = useCurrentFrame();
  const set = SETS[setting]!;
  const cap = useRef<HTMLDivElement>(null);
  const { delayRender, continueRender } = useDelayRender();
  const [tex] = useState(() => {
    const c = document.createElement("canvas"); c.width = SW * S; c.height = SH * S;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  });
  const [shadow] = useState(() => {
    const c = document.createElement("canvas"); c.width = SW / 2; c.height = SH / 2;
    return new THREE.CanvasTexture(c);
  });
  const [ver, setVer] = useState(0);
  const pending = useRef<number | null>(null);
  useLayoutEffect(() => {
    const h = delayRender("2D-Spielebene als Textur");
    let open = true;
    const done = () => { if (open) { open = false; continueRender(h); } };
    const xml = new XMLSerializer().serializeToString(cap.current!);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SW * S}" height="${SH * S}" viewBox="0 0 ${SW} ${SH}"><foreignObject x="0" y="0" width="${SW}" height="${SH}">${xml}</foreignObject></svg>`;
    const img = new Image();
    img.onload = () => {
      if (!open) return;
      const c = tex.image as HTMLCanvasElement, g = c.getContext("2d")!;
      g.clearRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      tex.needsUpdate = true;
      const sc = shadow.image as HTMLCanvasElement, sg = sc.getContext("2d")!;
      sg.clearRect(0, 0, sc.width, sc.height); sg.filter = "brightness(0) blur(5px)"; sg.drawImage(img, 0, 0, sc.width, sc.height); sg.filter = "none";
      shadow.needsUpdate = true;
      pending.current = h; open = false;
      setVer((v) => v + 1);
    };
    img.onerror = () => { console.error("Spielebene konnte nicht gezeichnet werden"); done(); };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    return done;
  }, [f, tex, delayRender, continueRender]);
  const onDone = React.useCallback(() => { if (pending.current !== null) { continueRender(pending.current); pending.current = null; } }, [continueRender]);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, opacity: 0, pointerEvents: "none" }}>
        <div ref={cap} style={{ position: "relative", width: SW, height: SH, overflow: "hidden" }}>{play}</div>
      </div>
      <ThreeCanvas width={SW} height={SH} shadows gl={{ antialias: true }}>
        <CameraRig f={f} swing={set.swing} look={look} zoom={zoom} roll={roll} yaw={yaw} pitch={pitch} />
        <set.C f={f} />
        <PlayPlane tex={tex} rotY={(yaw * Math.PI) / 180} px={(look[0] - SW / 2) / K} />
        <DropShadow tex={shadow} lean={set.lean} />
        <Refresh ver={ver} onDone={onDone} />
      </ThreeCanvas>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 48%, transparent 50%, rgba(0,0,0,0.45) 100%)" }} />
    </div>
  );
};
