// Weitere 3D-Sets (ofix 18.12.2026: „es soll schon alles im 3D-Raum sein“): jeder Ort aus SETTINGS hat jetzt ein 3D-Set.
// Gleicher Maßstab wie Sets3D.tsx: Boden y = 0 (Fußlinie der 2D-Ebene), Spielebene bei z = 0, Kamera bei z ≈ 3,4.
// Licht: Grundlicht (hemisphereLight) + Key-Licht mit Schatten + sichtbare Lichtquellen als Leuchtkörper. Keine Lichtsäulen.
import React, { useMemo } from "react";
import * as THREE from "three";
import { B, Ball, Cone, Cyl, Key, Planks, Roof, Snow, Spot, rnd, type V3 } from "./Sets3D";
import { Blob, Glow, House, Orb, Palm, Pine, Seg, Tube } from "./Dioramas";
import { DesertLocation } from "./DesertLocation3D";
import { NycStreetWinter } from "./NycStreetWinter3D";
import { GEN_SETS } from "./gen";
import { genSetC } from "./GenFrame";

type SetC = React.FC<{ f: number }>;

/* ---------- Bausteine ---------- */
const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
/** Himmel als Verlauf weit hinten (ohne Nebel) */
const Sky: React.FC<{ stops: [number, string][] }> = ({ stops }) => {
  const t = useMemo(() => tex(4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }), [stops]);
  return <mesh position={[0, 28, -90]}><planeGeometry args={[260, 120]} /><meshBasicMaterial map={t} fog={false} /></mesh>;
};
/** Fensterraster als Textur (beleuchtete Fenster zufällig) */
const useWindows = (seed: number, lit = 0.45, base = "#1C2733", on = "#FFD27A") => useMemo(() => tex(64, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 64, 256);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 8; x++) { g.fillStyle = rnd(seed * 97 + x * 40 + y) < lit ? on : "#33465A"; g.fillRect(x * 8 + 1.5, y * 8 + 1.5, 5, 5); }
}), [seed, lit, base, on]);
const Tower: React.FC<{ p: V3; s: V3; seed: number; c?: string; lit?: number }> = ({ p, s, seed, c = "#2A3644", lit }) => {
  const w = useWindows(seed, lit);
  return <mesh position={[p[0], p[1] + s[1] / 2, p[2]]} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} map={w} emissive="#FFFFFF" emissiveMap={w} emissiveIntensity={0.8} roughness={0.4} metalness={0.3} /></mesh>;
};
const Stars: React.FC<{ n: number; seed?: number }> = ({ n, seed = 1 }) => {
  const g = useMemo(() => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = (rnd(i + seed) - 0.5) * 140; a[i * 3 + 1] = 4 + rnd(i * 2 + seed) * 50; a[i * 3 + 2] = -60 - rnd(i * 3 + seed) * 20; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(a, 3)); return geo;
  }, [n, seed]);
  return <points geometry={g}><pointsMaterial color="#FFFFFF" size={0.35} sizeAttenuation fog={false} /></points>;
};
/** Straßenlaterne mit Leuchtkugel und Lichthof */
const Lamp: React.FC<{ p: V3; h?: number; c?: string; light?: boolean }> = ({ p, h = 3, c = "#FFD9A0", light }) => (
  <group position={p}>
    <Cyl p={[0, h / 2, 0]} r={0.05} h={h} c="#2A2A30" seg={8} />
    <Seg a={[0, h, 0]} b={[0.4, h + 0.1, 0]} r={0.035} c="#2A2A30" />
    <Ball p={[0.42, h - 0.02, 0]} r={0.12} c="#FFF6E0" e={c} ei={2.6} />
    <Glow p={[0.42, h - 0.02, 0]} r={0.5} c={c} o={0.16} />
    {light && <pointLight position={[0.42, h - 0.3, 0.3]} intensity={6} distance={7} decay={1.4} color={c} />}
  </group>
);

/* ---------- Wüste ---------- */
const Desert: SetC = ({ f }) => (
  <>
    <color attach="background" args={["#FFB06A"]} />
    <fog attach="fog" args={["#F6B47A", 12, 60]} />
    <Sky stops={[[0, "#FFCF80"], [0.7, "#FFB06A"], [1, "#FF9F5E"]]} />
    <hemisphereLight args={["#FFE2B8", "#B07040", 0.9]} />
    <Key c="#FFE0B0" i={2.2} />
    <B p={[0, -0.05, -10]} s={[60, 0.1, 50]} c="#E8B25E" floor={0} />
    {Array.from({ length: 9 }, (_, i) => <Blob key={i} p={[-14 + i * 3.6 + rnd(i) * 2, 0, -9 - rnd(i + 4) * 8]} s={[3 + rnd(i + 1) * 2, 0.7 + rnd(i + 2) * 0.8, 2.2]} r={[0, rnd(i) * 3, 0]} c={i % 2 ? "#E0A452" : "#EDB868"} d={2} />)}
    {/* Tafelberge */}
    {[[-9, -30, 6, 5], [6, -34, 9, 6], [16, -28, 4, 4]].map(([x, z, w, h], i) => (
      <group key={i}>
        <B p={[x, h / 2, z]} s={[w, h, w * 0.6]} c="#B85A36" />
        <B p={[x, h + 0.2, z]} s={[w * 0.85, 0.4, w * 0.5]} c="#A04A2C" />
        <Blob p={[x - w * 0.5, 0.6, z + 1]} s={[1.5, 1.2, 1]} c="#C2643E" d={0} />
      </group>
    ))}
    <Orb p={[-6, 9, -70]} r={5} c="#FFF0B0" e="#FFD070" ei={1.4} />
    <Glow p={[-6, 9, -69]} r={12} c="#FFC060" o={0.18} />
    {/* Kakteen */}
    {[[-2.6, -2.2, 1.6], [2.4, -3.2, 2.1], [-4.6, -6, 2.6], [4.2, -7.5, 1.8]].map(([x, z, h], i) => (
      <group key={i} position={[x, 0, z]}>
        <Cyl p={[0, h / 2, 0]} r={0.16} h={h} c="#4E8A3E" seg={10} />
        <Ball p={[0, h, 0]} r={0.16} c="#4E8A3E" />
        <Cyl p={[0.32, h * 0.55, 0]} r={0.1} h={h * 0.35} c="#4E8A3E" seg={8} />
        <Seg a={[0.1, h * 0.4, 0]} b={[0.32, h * 0.4, 0]} r={0.1} c="#4E8A3E" />
        <Cyl p={[-0.3, h * 0.65, 0]} r={0.09} h={h * 0.3} c="#4E8A3E" seg={8} />
        <Seg a={[-0.1, h * 0.52, 0]} b={[-0.3, h * 0.52, 0]} r={0.09} c="#4E8A3E" />
      </group>
    ))}
    {[[-1.8, -1.2], [1.6, -0.9], [3.2, -1.8], [-3.4, -1.5]].map(([x, z], i) => <Blob key={i} p={[x, 0.08, z]} s={[0.25, 0.16, 0.2]} r={[i, i, 0]} c="#9A6A3C" d={0} />)}
    <group position={[(f * 0.02) % 10 - 5, 0.25, -1.6]} rotation={[0, 0, -f * 0.05]}><mesh castShadow><icosahedronGeometry args={[0.25, 1]} /><meshStandardMaterial color="#9A7A4A" wireframe /></mesh></group>
  </>
);

/* ---------- Stadt bei Nacht ---------- */
const CityNight: SetC = ({ f }) => (
  <>
    <color attach="background" args={["#141A3A"]} />
    <fog attach="fog" args={["#1E2048", 10, 45]} />
    <Sky stops={[[0, "#0E1330"], [1, "#2E2A5C"]]} />
    <Stars n={160} />
    <Orb p={[10, 20, -75]} r={2.2} c="#FFF6E0" e="#FFF0C8" ei={1.2} />
    <hemisphereLight args={["#7A84C8", "#20202A", 0.6]} />
    <Key c="#A8B8FF" i={0.9} />
    <B p={[0, -0.05, -10]} s={[40, 0.1, 50]} c="#2A2A35" floor={0} />
    <B p={[0, -0.04, -2.6]} s={[40, 0.1, 1.4]} c="#4A4A55" floor={1} />
    {Array.from({ length: 12 }, (_, i) => <B key={i} p={[-11 + i * 2, 0.002, 1.2]} s={[1, 0.01, 0.12]} c="#E8D27A" floor={2} shadow={false} />)}
    {/* Häuserzeile hinten */}
    {Array.from({ length: 9 }, (_, i) => <Tower key={i} p={[-8 + i * 2, 0, -7 - rnd(i) * 1.5]} s={[1.8, 2.5 + rnd(i + 3) * 3, 1.6]} seed={i + 3} c={["#2A3644", "#32303E", "#283A48"][i % 3]} />)}
    {Array.from({ length: 6 }, (_, i) => <Tower key={`f${i}`} p={[-12 + i * 5, 0, -16]} s={[3, 6 + rnd(i + 9) * 8, 2.5]} seed={i + 20} lit={0.35} />)}
    {/* Leuchtreklame und Laternen */}
    <B p={[-2.2, 2.6, -4.1]} s={[1.2, 0.35, 0.08]} c="#FF5FA0" e="#FF3A8A" ei={f % 50 < 3 ? 0.4 : 2.4} />
    <B p={[2.6, 3.2, -4.6]} s={[0.3, 1.2, 0.08]} c="#5FE0FF" e="#2AC8FF" ei={2.2} />
    <Lamp p={[-3.2, 0, -1.6]} light />
    <Lamp p={[3.6, 0, -2.2]} light />
    {/* geparktes Auto, Hydrant */}
    <group position={[2.4, 0, -3.0]} rotation={[0, -0.1, 0]}>
      <B p={[0, 0.35, 0]} s={[1.8, 0.4, 0.8]} c="#7A2A3A" />
      <B p={[-0.1, 0.7, 0]} s={[1.0, 0.35, 0.74]} c="#6A2232" />
      <B p={[0.42, 0.7, 0]} s={[0.02, 0.28, 0.66]} c="#9FC4E8" shadow={false} />
      {[[-0.6, 0.4], [0.6, 0.4], [-0.6, -0.4], [0.6, -0.4]].map(([x, z], i) => <Cyl key={i} p={[x, 0.17, z]} r={0.17} h={0.1} c="#111" rx={Math.PI / 2} seg={12} />)}
      <B p={[0.91, 0.38, 0.25]} s={[0.02, 0.08, 0.14]} c="#FFF6D0" e="#FFF0B0" ei={2} />
      <B p={[0.91, 0.38, -0.25]} s={[0.02, 0.08, 0.14]} c="#FFF6D0" e="#FFF0B0" ei={2} />
    </group>
    <group position={[-1.6, 0, -2.4]}><Cyl p={[0, 0.25, 0]} r={0.1} h={0.5} c="#C62828" seg={10} /><Ball p={[0, 0.52, 0]} r={0.1} c="#C62828" /></group>
  </>
);

/* ---------- Weltraum (Mondoberfläche) ---------- */
const Space: SetC = ({ f }) => (
  <>
    <color attach="background" args={["#070720"]} />
    <fog attach="fog" args={["#0E0E2A", 18, 70]} />
    <Sky stops={[[0, "#070720"], [1, "#1E1546"]]} />
    <Stars n={400} seed={7} />
    <hemisphereLight args={["#8A8AC8", "#1A1A2A", 0.55]} />
    <Key c="#FFFFFF" i={2.2} />
    <B p={[0, -0.05, -10]} s={[60, 0.1, 50]} c="#8C8C9E" floor={0} />
    {[[-2.8, -2.5, 1.2], [2.2, -4, 1.6], [-0.6, -7, 2.2], [4.5, -9, 2.6], [-5, -10, 3]].map(([x, z, r], i) => (
      <group key={i} position={[x, 0, z]}>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[r * 0.8, 24]} /><meshStandardMaterial color="#76768A" /></mesh>
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, 0.4]} castShadow receiveShadow><torusGeometry args={[r * 0.85, r * 0.12, 6, 24]} /><meshStandardMaterial color="#9A9AAE" flatShading /></mesh>
      </group>
    ))}
    {Array.from({ length: 10 }, (_, i) => <Blob key={i} p={[(rnd(i) - 0.5) * 12, 0.1, -1.5 - rnd(i + 3) * 10]} s={[0.25 + rnd(i) * 0.4, 0.2 + rnd(i + 1) * 0.3, 0.3]} r={[i, i * 2, 0]} c="#A8A8BA" d={0} />)}
    {/* Planet mit Ring, Erde */}
    <group position={[-12, 18, -70]} rotation={[0.3, 0, 0.4]}>
      <Orb p={[0, 0, 0]} r={7} c="#D89A6A" e="#7A4A2A" ei={0.4} />
      <mesh rotation={[Math.PI / 2.4, 0, 0]}><torusGeometry args={[11, 1.2, 2, 64]} /><meshBasicMaterial color="#E8C8A0" transparent opacity={0.7} fog={false} /></mesh>
    </group>
    <Orb p={[14, 12, -60]} r={2.5} c="#5A9AE8" e="#2A6AC8" ei={0.8} />
    {/* Landefähre */}
    <group position={[3.2, 0, -5]} rotation={[0, -0.5, 0]}>
      {[[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].map(([x, z], i) => <Seg key={i} a={[x * 0.5, 1, z * 0.5]} b={[x, 0.05, z]} r={0.04} c="#C9C9D2" />)}
      <B p={[0, 1.2, 0]} s={[1.2, 0.6, 1.2]} c="#D8B04A" />
      <B p={[0, 1.8, 0]} s={[0.9, 0.6, 0.9]} c="#E4E4EC" />
      <B p={[0, 1.85, 0.46]} s={[0.3, 0.25, 0.02]} c="#2A3A5A" e="#5A7AAA" ei={0.6} shadow={false} />
      <Cyl p={[0, 2.25, 0]} r={0.02} h={0.4} c="#888" seg={4} />
      <Ball p={[0, 2.46, 0]} r={0.05} c="#FF5050" e="#FF2020" ei={f % 30 < 15 ? 3 : 0.3} />
    </group>
  </>
);

/* ---------- Meer (Strand vorn, Wasser dahinter) ---------- */
const Ocean: SetC = ({ f }) => (
  <>
    <color attach="background" args={["#A8DCF8"]} />
    <fog attach="fog" args={["#A8D8F4", 40, 160]} />
    <Sky stops={[[0, "#7CC8F8"], [1, "#D2F0FF"]]} />
    <hemisphereLight args={["#E8F6FF", "#C8A870", 1.0]} />
    <Key c="#FFF4DA" i={2.2} />
    <B p={[0, -0.05, 2]} s={[60, 0.1, 6]} c="#EED9A4" floor={0} />
    <mesh position={[0, -0.02, -1.0]} rotation={[-Math.PI / 2 + 0.06, 0, 0]} renderOrder={-9}><planeGeometry args={[60, 1.2]} /><meshStandardMaterial color="#F6F2E6" depthWrite={false} /></mesh>
    <mesh position={[0, -0.04, -30]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 58]} /><meshStandardMaterial color="#2A6FB0" roughness={0.6} /></mesh>
    {Array.from({ length: 40 }, (_, i) => {
      const x = (rnd(i) - 0.5) * 24, z = -2 - rnd(i + 5) * 22;
      return <Blob key={i} p={[x + Math.sin(f / 20 + i) * 0.2, 0.0, z]} s={[0.5 + rnd(i) * 0.6, 0.03, 0.12]} c={i % 3 ? "#5A9AD0" : "#F4FAFF"} d={0} />;
    })}
    {Array.from({ length: 14 }, (_, i) => <Blob key={`w${i}`} p={[-8 + i * 1.2, 0.01, -1.55 + Math.sin(f / 15 + i) * 0.08]} s={[0.7, 0.03, 0.12]} c="#FFFFFF" d={0} />)}
    <Orb p={[18, 10, -70]} r={3.2} c="#FFF2B0" e="#FFE27A" ei={1.4} />
    {/* Schiff am Horizont, Boje, Felsen, Seestern */}
    <group position={[-8, 0, -40]}><B p={[0, 0.5, 0]} s={[4, 1, 1]} c="#555A70" /><B p={[0.5, 1.4, 0]} s={[1.4, 0.8, 0.8]} c="#555A70" /><Cyl p={[1, 2.2, 0]} r={0.15} h={1} c="#555A70" /></group>
    <group position={[3.2, 0, -5]} rotation={[0.1 * Math.sin(f / 12), 0, 0.1 * Math.cos(f / 15)]}>
      <Cyl p={[0, 0.3, 0]} r={0.28} r2={0.22} h={0.6} c="#C0392B" seg={10} />
      <B p={[0, 0.35, 0]} s={[0.5, 0.1, 0.5]} c="#FFFFFF" />
      <Ball p={[0, 0.72, 0]} r={0.08} c="#FFD23F" e="#FFC400" ei={f % 30 < 15 ? 2.5 : 0.3} />
    </group>
    <Blob p={[-3.4, 0.25, -3.2]} s={[0.9, 0.55, 0.7]} c="#7C7C8C" d={0} />
    <Blob p={[-2.7, 0.15, -3.4]} s={[0.5, 0.3, 0.4]} c="#8A8A9A" d={0} />
    <group position={[-1.6, 0.02, 1.4]} rotation={[-Math.PI / 2, 0, 0.4]}>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} rotation={[0, 0, (i / 5) * Math.PI * 2]} position={[Math.cos((i / 5) * Math.PI * 2 + Math.PI / 2) * 0.07, Math.sin((i / 5) * Math.PI * 2 + Math.PI / 2) * 0.07, 0]}><coneGeometry args={[0.04, 0.16, 4]} /><meshStandardMaterial color="#F28C5A" /></mesh>)}
    </group>
    <Palm p={[4.6, 0, -1.2]} h={3.2} lean={-0.15} />
  </>
);

/* ---------- Gerichtssaal ---------- */
const Courtroom: SetC = ({ f }) => (
  <>
    <color attach="background" args={["#3A2418"]} />
    <fog attach="fog" args={["#4A3020", 9, 24]} />
    <hemisphereLight args={["#FFE2C0", "#3A2418", 0.8]} />
    <Key c="#FFE6C8" i={1.6} />
    <Planks cs={["#4A3226", "#553A2C", "#44301F"]} />
    {/* Wandvertäfelung */}
    <B p={[0, 1.8, -3.6]} s={[12, 3.6, 0.2]} c="#6E4630" />
    {Array.from({ length: 12 }, (_, i) => <B key={i} p={[-5.5 + i, 1.0, -3.48]} s={[0.8, 1.4, 0.04]} c="#5E3A26" />)}
    <B p={[0, 1.8, -3.47]} s={[12, 0.08, 0.04]} c="#8A5A3A" />
    <B p={[0, 3.6, -1]} s={[12, 0.1, 6]} c="#5A3A26" />
    {/* Fenster mit Licht */}
    {[-3.6, 3.6].map((x) => (
      <group key={x} position={[x, 2.2, -3.45]}>
        <B p={[0, 0, 0]} s={[1.0, 1.6, 0.06]} c="#E8D8B8" e="#FFE8C0" ei={0.9} shadow={false} />
        <B p={[0, 0, 0.04]} s={[0.06, 1.6, 0.04]} c="#5E3A26" />
        <B p={[0, 0, 0.04]} s={[1.0, 0.06, 0.04]} c="#5E3A26" />
      </group>
    ))}
    <Spot p={[0, 3.4, 1]} to={[0, 0, -0.5]} a={0.6} i={30} c="#FFF0D6" />
    {/* Richterbank mit Siegel (Waage) und Fahnen */}
    <group position={[0, 0, -2.6]}>
      <B p={[0, 0.65, 0]} s={[2.8, 1.3, 0.8]} c="#5A3A26" />
      <B p={[0, 1.33, 0.05]} s={[3.0, 0.06, 0.9]} c="#7A5236" />
      {[-1, 0, 1].map((k) => <B key={k} p={[k * 0.9, 0.65, 0.41]} s={[0.7, 1.0, 0.02]} c="#4E321F" />)}
      <B p={[0, 1.9, -0.45]} s={[0.9, 1.4, 0.15]} c="#2E1A10" />
      <Cyl p={[0, 2.6, -0.3]} r={0.42} h={0.05} c="#D8B04A" rx={Math.PI / 2} seg={28} />
      <Cyl p={[0, 2.6, -0.27]} r={0.34} h={0.02} c="#2A3A6A" rx={Math.PI / 2} seg={28} />
      <B p={[0, 2.62, -0.25]} s={[0.02, 0.36, 0.01]} c="#D8B04A" shadow={false} />
      <B p={[0, 2.75, -0.25]} s={[0.36, 0.02, 0.01]} c="#D8B04A" shadow={false} />
      {[-1, 1].map((s) => <Cone key={s} p={[s * 0.17, 2.6, -0.25]} r={0.06} h={0.06} c="#D8B04A" rx={Math.PI} seg={8} />)}
      <Cyl p={[0.6, 1.5, -0.1]} r={0.04} h={0.05} c="#2A1A10" seg={8} />
      <B p={[0.66, 1.42, 0.0]} s={[0.2, 0.05, 0.05]} c="#6A4A2A" ry={0.4} />
      {[-1.9, 1.9].map((x, i) => (
        <group key={x} position={[x, 0, -0.3]}>
          <Cyl p={[0, 1.2, 0]} r={0.03} h={2.4} c="#D8B04A" seg={8} />
          <Ball p={[0, 2.44, 0]} r={0.06} c="#D8B04A" />
          <B p={[x > 0 ? -0.3 : 0.3, 1.9, 0]} s={[0.55, 0.85, 0.02]} c={i ? "#2A4A8A" : "#8A1E2A"} rz={0.03 * Math.sin(f / 20 + i)} />
        </group>
      ))}
    </group>
    {/* Schranke und Bänke */}
    <B p={[0, 0.9, -1.5]} s={[6, 0.06, 0.08]} c="#7A5236" />
    {Array.from({ length: 13 }, (_, i) => <Cyl key={i} p={[-3 + i * 0.5, 0.45, -1.5]} r={0.03} h={0.9} c="#6A4A2A" seg={6} />)}
    {[-3.4, 3.4].map((x) => <group key={x}><B p={[x, 0.45, -0.6]} s={[1.6, 0.08, 0.5]} c="#5A3A26" /><B p={[x, 0.8, -0.85]} s={[1.6, 0.7, 0.06]} c="#5A3A26" /></group>)}
    {[-1.8, 1.8].map((x) => <group key={x}><Seg a={[x, 3.6, -1.5]} b={[x, 2.9, -1.5]} r={0.01} c="#222" /><Ball p={[x, 2.85, -1.5]} r={0.14} c="#FFF2D0" e="#FFD9A0" ei={2} /><Glow p={[x, 2.85, -1.5]} r={0.45} c="#FFC880" o={0.15} /></group>)}
  </>
);

/* ---------- Dschungel ---------- */
const Jungle: SetC = ({ f }) => (
  <>
    <color attach="background" args={["#8CCB90"]} />
    <fog attach="fog" args={["#7CB880", 6, 30]} />
    <Sky stops={[[0, "#BFEAB0"], [1, "#7CC98A"]]} />
    <hemisphereLight args={["#E0FFD0", "#2A4A20", 1.0]} />
    <Key c="#FFF4C8" i={1.8} />
    <B p={[0, -0.05, -10]} s={[50, 0.1, 50]} c="#4E7A3A" floor={0} />
    {/* Wasserfall hinten */}
    <B p={[-1.2, 2.4, -9]} s={[3, 4.8, 1.5]} c="#5E6A52" />
    <mesh position={[-1.0, 2.2, -8.2]}><planeGeometry args={[1.0, 4.4]} /><meshStandardMaterial color="#CFEFFF" emissive="#9FD8FF" emissiveIntensity={0.5} transparent opacity={0.85} /></mesh>
    {Array.from({ length: 6 }, (_, i) => <Blob key={i} p={[-1.0 + (rnd(i) - 0.5) * 0.8, 0.12, -8 + rnd(i + 2) * 0.4]} s={[0.3, 0.12 + 0.04 * Math.sin(f / 4 + i), 0.2]} c="#FFFFFF" d={0} />)}
    {/* Palmen, Farne, Lianen, Felsen */}
    {[[-3.4, -2.5, 3.6, 0.15], [3.2, -3.0, 4.2, -0.12], [-5.5, -6, 4.8, 0.1], [5.2, -7, 5, -0.1], [1.8, -9.5, 4.4, 0.05], [-3.6, -11, 4, 0.1]].map(([x, z, h, l], i) => <Palm key={i} p={[x, 0, z]} h={h} lean={l} />)}
    {Array.from({ length: 18 }, (_, i) => {
      const x = (rnd(i) - 0.5) * 12, z = -1.4 - rnd(i + 7) * 9, s = 0.5 + rnd(i + 3) * 0.6;
      return <group key={i} position={[x, 0, z]}>{[0, 1, 2, 3, 4].map((k) => <Cone key={k} p={[Math.cos(k * 1.26) * s * 0.3, s * 0.4, Math.sin(k * 1.26) * s * 0.3]} r={s * 0.12} h={s * 0.9} c={k % 2 ? "#2E7A2E" : "#3C9440"} rx={Math.sin(k * 1.26) * 0.6} rz={-Math.cos(k * 1.26) * 0.6} seg={4} />)}</group>;
    })}
    {[[-2.6, -1.8], [2.8, -2.2], [0.8, -5]].map(([x, z], i) => <Blob key={i} p={[x, 0.2, z]} s={[0.5, 0.35, 0.4]} c={i % 2 ? "#6A7A5A" : "#5A6E4A"} d={0} />)}
    <Tube pts={[[-3.4, 3.5, -2.5], [-2.6, 2.6, -2.2], [-1.8, 3.2, -2.4]]} r={0.025} c="#3A5A2A" />
    <Tube pts={[[3.2, 4.0, -3.0], [2.4, 2.8, -2.8], [1.6, 3.6, -3.2]]} r={0.025} c="#3A5A2A" />
    {[0, 1, 2].map((i) => <Ball key={i} p={[-2 + i * 2 + Math.sin(f / 15 + i) * 0.3, 1.8 + Math.sin(f / 7 + i) * 0.2, -2 - i]} r={0.04} c={["#FF5A5A", "#FFD23F", "#5AC8FF"][i]} />)}
  </>
);

/* ---------- Schneelandschaft mit Hütte ---------- */
const SnowField: SetC = ({ f }) => (
  <>
    <color attach="background" args={["#8A8FB8"]} />
    <fog attach="fog" args={["#B8B8D0", 10, 55]} />
    <Sky stops={[[0, "#27345F"], [0.6, "#7A7AA8"], [1, "#F0A988"]]} />
    <hemisphereLight args={["#C8D0F0", "#FFFFFF", 0.8]} />
    <Key c="#FFE0C8" i={1.6} />
    <B p={[0, -0.05, -10]} s={[60, 0.1, 50]} c="#EEF3F9" floor={0} />
    {Array.from({ length: 8 }, (_, i) => <Blob key={i} p={[-14 + i * 4, 0, -6 - rnd(i) * 6]} s={[2.5, 0.5 + rnd(i + 2) * 0.4, 1.8]} c="#F4F8FC" d={2} />)}
    {[[-14, -40, 9], [-2, -46, 13], [12, -42, 10], [22, -50, 12]].map(([x, z, h], i) => (
      <group key={i}><Cone p={[x, h / 2, z]} r={h * 0.7} h={h} c="#7A82A8" seg={6} /><Cone p={[x, h * 0.82, z]} r={h * 0.27} h={h * 0.38} c="#F4F8FC" seg={6} /></group>
    ))}
    <House p={[-2.6, 0, -5]} w={2.2} h={1.6} d={1.8} c="#7A4A2E" roof="#F4F8FC" ry={0.35} rows={1} seed={3} />
    {Array.from({ length: 6 }, (_, i) => { const k = ((f / 40 + i / 6) % 1); return <Blob key={i} p={[-2.2 + k * 0.4, 2.6 + k * 2.4, -5.2]} s={[0.15 + k * 0.4, 0.12 + k * 0.3, 0.15 + k * 0.3]} c="#D8DCE8" d={1} />; })}
    {[[-4.6, -3, 2.6], [3.6, -3.6, 3.2], [5.2, -7, 3.8], [-6, -8, 4], [1.4, -10, 3.4], [-0.8, -14, 4]].map(([x, z, h], i) => <Pine key={i} p={[x, 0, z]} h={h} snow />)}
    <Snow f={f} n={160} box={[-6, 6, 0, 6, -10, 2]} size={0.02} speed={0.02} />
  </>
);

/* ---------- Animationsstudio ---------- */
const AnimStudio: SetC = ({ f }) => {
  const curve = useMemo(() => tex(256, 160, (g) => {
    g.fillStyle = "#0E1A2A"; g.fillRect(0, 0, 256, 160);
    g.strokeStyle = "#2A4060"; g.lineWidth = 1; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, 160); g.stroke(); g.beginPath(); g.moveTo(0, i * 10); g.lineTo(256, i * 10); g.stroke(); }
    g.lineWidth = 4; [["#FF6A6A", 0], ["#6AFF9A", 1], ["#6AB8FF", 2]].forEach(([c, k]) => { g.strokeStyle = c as string; g.beginPath(); for (let x = 0; x <= 256; x += 4) g.lineTo(x, 80 + Math.sin(x / 30 + (k as number) * 2) * 40 * (1 - x / 400)); g.stroke(); });
  }), []);
  return (
    <>
      <color attach="background" args={["#2E3850"]} />
      <fog attach="fog" args={["#2E3850", 9, 24]} />
      <hemisphereLight args={["#D8E4FF", "#3A4256", 1.3]} />
      <Key c="#E8F0FF" i={1.8} />
      <pointLight position={[0, 2.8, 0.5]} intensity={5} distance={7} color="#F0F4FF" />
      <B p={[0, -0.05, -2]} s={[14, 0.1, 14]} c="#6A7894" floor={0} />
      <B p={[0, 1.7, -3.4]} s={[12, 3.4, 0.2]} c="#5A6A88" />
      <B p={[0, 3.4, -1]} s={[12, 0.1, 6]} c="#2A3448" />
      {[-1.6, 1.6].map((x) => <B key={x} p={[x, 3.34, -1.4]} s={[1.4, 0.04, 0.4]} c="#FFFFFF" e="#E8F0FF" ei={1.4} shadow={false} />)}
      {/* Storyboard-Wand */}
      <group position={[-2.2, 1.9, -3.28]}>
        <B p={[0, 0, 0]} s={[2.4, 1.4, 0.04]} c="#C8A878" />
        {Array.from({ length: 8 }, (_, i) => (
          <group key={i} position={[-0.85 + (i % 4) * 0.57, 0.33 - Math.floor(i / 4) * 0.66, 0.03]} rotation={[0, 0, (rnd(i) - 0.5) * 0.12]}>
            <B p={[0, 0, 0]} s={[0.48, 0.5, 0.01]} c="#FAFAF4" shadow={false} />
            <B p={[0, 0.23, 0.008]} s={[0.12, 0.05, 0.004]} c="#E8E0A0" shadow={false} />
            <Cyl p={[(rnd(i + 3) - 0.5) * 0.2, -0.02, 0.008]} r={0.08 + rnd(i) * 0.05} h={0.002} c="#5A6A8A" rx={Math.PI / 2} seg={14} />
          </group>
        ))}
      </group>
      {/* Fenster mit Nachthimmel */}
      <group position={[1.6, 2.0, -3.28]}>
        <B p={[0, 0, 0]} s={[1.5, 1.2, 0.04]} c="#1A2450" e="#2A3A7A" ei={0.5} shadow={false} />
        {Array.from({ length: 10 }, (_, i) => <B key={i} p={[(rnd(i) - 0.5) * 1.3, (rnd(i + 5) - 0.5) * 1.0, 0.03]} s={[0.02, 0.02, 0.01]} c="#FFFFFF" e="#FFFFFF" ei={2} shadow={false} />)}
        <B p={[0, 0, 0.04]} s={[0.05, 1.2, 0.04]} c="#C8C8D2" />
      </group>
      {/* Schreibtische mit Bildschirmen */}
      {[-1.3, 1.3].map((x, k) => (
        <group key={x} position={[x, 0, -2.2]}>
          <B p={[0, 0.74, 0]} s={[1.6, 0.05, 0.7]} c="#D8D2C8" />
          {[-0.7, 0.7].map((dx) => <B key={dx} p={[dx, 0.37, 0]} s={[0.05, 0.74, 0.6]} c="#9A9AA6" />)}
          <B p={[0, 1.15, -0.15]} s={[0.9, 0.55, 0.04]} c="#1A1A22" />
          <mesh position={[0, 1.15, -0.125]}><planeGeometry args={[0.84, 0.5]} /><meshStandardMaterial map={curve} emissiveMap={curve} emissive="#FFFFFF" emissiveIntensity={0.9} /></mesh>
          <B p={[0, 0.85, -0.15]} s={[0.06, 0.2, 0.06]} c="#2A2A30" />
          <B p={[0, 0.78, 0.15]} s={[0.5, 0.02, 0.16]} c="#2A2A30" />
          <B p={[0.4, 0.78, 0.15]} s={[0.25, 0.01, 0.2]} c="#4A4A55" ry={k * 0.3} />
        </group>
      ))}
      {/* Serverschrank */}
      <group position={[3.4, 0, -2.8]}>
        <B p={[0, 1.0, 0]} s={[0.7, 2.0, 0.6]} c="#1E2230" />
        {Array.from({ length: 12 }, (_, i) => <B key={i} p={[-0.2 + (i % 3) * 0.2, 0.4 + Math.floor(i / 3) * 0.4, 0.31]} s={[0.04, 0.04, 0.01]} c="#5AFF8A" e={i % 4 ? "#2AFF6A" : "#FF6A2A"} ei={(f + i * 7) % 20 < 10 ? 2.5 : 0.3} shadow={false} />)}
      </group>
      <Cyl p={[-3.6, 0.25, -2.6]} r={0.22} r2={0.28} h={0.5} c="#C96F3E" seg={10} />
      {Array.from({ length: 8 }, (_, i) => <Cone key={i} p={[-3.6 + Math.sin(i * 0.8) * 0.12, 0.85, -2.6 + Math.cos(i * 0.8) * 0.12]} r={0.07} h={0.7} c="#3B9447" rx={Math.cos(i * 0.8) * 0.4} rz={-Math.sin(i * 0.8) * 0.4} seg={4} />)}
    </>
  );
};

/* ---------- Arbeitszimmer zu Hause ---------- */
const HomeOffice: SetC = ({ f }) => (
  <>
    <color attach="background" args={["#D9B48A"]} />
    <fog attach="fog" args={["#C8A07A", 9, 24]} />
    <hemisphereLight args={["#FFF0D8", "#6A4A30", 0.9]} />
    <Key c="#FFE8C8" i={1.5} />
    <Planks cs={["#9C6B45", "#A87650", "#8E603C"]} />
    <B p={[0, 1.6, -3.3]} s={[12, 3.2, 0.2]} c="#E9C9A0" />
    <B p={[0, 0.08, -3.18]} s={[12, 0.16, 0.04]} c="#7A5236" />
    <B p={[0, 3.2, -1]} s={[12, 0.1, 6]} c="#F4E6D0" />
    {/* Fenster */}
    <group position={[0.4, 1.9, -3.18]}>
      <B p={[0, 0, 0]} s={[1.4, 1.2, 0.04]} c="#BFE0F8" e="#CFE8FF" ei={0.5} shadow={false} />
      <B p={[0, 0, 0.03]} s={[0.05, 1.2, 0.04]} c="#F4F0E6" />
      <B p={[0, 0, 0.03]} s={[1.4, 0.05, 0.04]} c="#F4F0E6" />
      <B p={[-0.85, 0, 0.06]} s={[0.3, 1.5, 0.04]} c="#C85A3A" />
      <B p={[0.85, 0, 0.06]} s={[0.3, 1.5, 0.04]} c="#C85A3A" />
    </group>
    {/* Bücherregal links */}
    <group position={[-2.6, 0, -2.95]}>
      <B p={[0, 1.1, 0]} s={[1.4, 2.2, 0.45]} c="#6A4428" />
      {[0, 1, 2, 3].map((r) => (
        <group key={r}>
          <B p={[0, 0.25 + r * 0.52, 0.05]} s={[1.3, 0.04, 0.4]} c="#7A5232" />
          {Array.from({ length: 11 }, (_, i) => { const h = 0.3 + rnd(r * 11 + i) * 0.14; return <B key={i} p={[-0.58 + i * 0.115, 0.27 + r * 0.52 + h / 2, 0.08]} s={[0.09, h, 0.28]} c={["#B5372C", "#2E5A8A", "#D8B04A", "#3E7A4A", "#7A3A6A", "#E8E0D0"][(r * 11 + i) % 6]} rz={i === 10 ? 0.25 : 0} />; })}
        </group>
      ))}
    </group>
    {/* Schreibtisch mit Laptop und Tasse */}
    <group position={[0.4, 0, -2.6]}>
      <B p={[0, 0.74, 0]} s={[1.8, 0.06, 0.75]} c="#8A5A33" />
      {[-0.8, 0.8].map((x) => <B key={x} p={[x, 0.37, 0]} s={[0.08, 0.74, 0.7]} c="#7A4E2C" />)}
      <B p={[0, 0.79, 0.05]} s={[0.5, 0.02, 0.34]} c="#B8BEC8" />
      <B p={[0, 0.95, -0.12]} s={[0.5, 0.32, 0.02]} c="#B8BEC8" rz={0} />
      <B p={[0, 0.95, -0.105]} s={[0.44, 0.27, 0.005]} c="#3A6AA8" e="#5A8AC8" ei={0.7} shadow={false} />
      <Cyl p={[0.6, 0.82, 0.1]} r={0.05} h={0.1} c="#F4F0E6" seg={12} />
      <Blob p={[0.6, 0.92 + ((f / 30) % 1) * 0.2, 0.1]} s={[0.03, 0.04, 0.03]} c="#FFFFFF" d={0} />
    </group>
    {/* Sessel und Stehlampe rechts, Katzenkorb */}
    <group position={[2.6, 0, -2.3]} rotation={[0, -0.5, 0]}>
      <B p={[0, 0.3, 0]} s={[0.9, 0.3, 0.8]} c="#4A6A8A" />
      <B p={[0, 0.75, -0.35]} s={[0.9, 0.7, 0.18]} c="#4A6A8A" />
      {[-1, 1].map((s) => <B key={s} p={[s * 0.45, 0.5, 0]} s={[0.16, 0.4, 0.8]} c="#3E5A78" />)}
    </group>
    <group position={[3.5, 0, -2.9]}>
      <Cyl p={[0, 0.8, 0]} r={0.02} h={1.6} c="#2A2A2A" seg={6} />
      <Cyl p={[0, 1.7, 0]} r={0.12} r2={0.25} h={0.3} c="#F4E0B8" e="#FFD9A0" ei={1.2} seg={14} />
      <pointLight position={[0, 1.55, 0.2]} intensity={4} distance={5} color="#FFD9A0" />
    </group>
    <group position={[-1.2, 0, -1.6]}>
      <Cyl p={[0, 0.1, 0]} r={0.35} r2={0.3} h={0.2} c="#C8A06A" seg={16} />
      <Blob p={[0, 0.22, 0]} s={[0.24, 0.1, 0.2]} c="#E08A3A" d={1} />
      <Blob p={[0.18, 0.28, 0.05]} s={[0.09, 0.08, 0.08]} c="#E08A3A" d={1} />
      <Cone p={[0.2, 0.36, 0.08]} r={0.025} h={0.06} c="#E08A3A" seg={4} />
      <Cone p={[0.2, 0.36, 0.0]} r={0.025} h={0.06} c="#E08A3A" seg={4} />
    </group>
    <mesh position={[0.2, 0.004, -0.5]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-8}><circleGeometry args={[1.6, 40]} /><meshStandardMaterial color="#B85A4A" depthWrite={false} /></mesh>
  </>
);

/* ---------- Landstraße bei Nacht ---------- */
const NightRoad: SetC = ({ f }) => (
  <>
    <color attach="background" args={["#141C40"]} />
    <fog attach="fog" args={["#1E2650", 8, 60]} />
    <Sky stops={[[0, "#0E1430"], [1, "#2B3566"]]} />
    <Stars n={220} seed={3} />
    <Orb p={[-14, 18, -75]} r={2.6} c="#FFF6E0" e="#FFF0C8" ei={1.2} />
    <hemisphereLight args={["#6A78C0", "#1A1A24", 0.55]} />
    <Key c="#9AA8E0" i={0.8} />
    <B p={[0, -0.05, -10]} s={[60, 0.1, 60]} c="#2A3A2E" floor={0} />
    <B p={[0, -0.03, -20]} s={[3.6, 0.1, 50]} c="#3A3D48" floor={1} />
    {Array.from({ length: 16 }, (_, i) => <B key={i} p={[0, 0.002, 2 - i * 3]} s={[0.12, 0.01, 1.4]} c="#E8E0B0" floor={2} shadow={false} />)}
    {[-1, 1].map((s) => (
      <group key={s}>
        <B p={[s * 1.9, 0.002, -20]} s={[0.08, 0.01, 50]} c="#E8E8E8" floor={2} shadow={false} />
        <B p={[s * 2.3, 0.45, -20]} s={[0.05, 0.12, 50]} c="#B8BEC8" />
        {Array.from({ length: 14 }, (_, i) => <B key={i} p={[s * 2.3, 0.22, 1 - i * 3.5]} s={[0.06, 0.45, 0.06]} c="#8A8F99" />)}
      </group>
    ))}
    {Array.from({ length: 6 }, (_, i) => <Lamp key={i} p={[(i % 2 ? 1 : -1) * 2.7, 0, -2 - i * 7]} h={3.4} c="#FFC870" light={i < 2} />)}
    {[[-14, -38, 6], [-4, -45, 8], [10, -40, 7], [20, -48, 9]].map(([x, z, h], i) => <Blob key={i} p={[x, 0, z]} s={[h * 1.6, h * 0.6, h]} c="#1E2A3A" d={1} />)}
    {[[-4, -6], [5, -9], [-6, -14], [7, -18]].map(([x, z], i) => <Pine key={i} p={[x, 0, z]} h={3 + rnd(i) * 1.5} />)}
    {/* Schild und entgegenkommendes Auto (Scheinwerfer) */}
    <group position={[3.0, 0, -4]}><Cyl p={[0, 1, 0]} r={0.04} h={2} c="#8A8F99" seg={6} /><B p={[0, 2.1, 0]} s={[0.8, 0.5, 0.04]} c="#2E7A4A" /><B p={[0, 2.1, 0.025]} s={[0.7, 0.4, 0.01]} c="#3E9A5A" shadow={false} /></group>
    {[-0.35, 0.35].map((x) => <group key={x}><Ball p={[-0.8 + x, 0.5, -30 + ((f * 0.08) % 20)]} r={0.08} c="#FFF6D0" e="#FFF0B0" ei={3} /><Glow p={[-0.8 + x, 0.5, -30 + ((f * 0.08) % 20)]} r={0.4} c="#FFF0B0" o={0.2} /></group>)}
  </>
);

/* ---------- Hochhaus mit Platz, Kranz und Baukran ---------- */
const Highrise: SetC = ({ f }) => (
  <>
    <color attach="background" args={["#1A1C44"]} />
    <fog attach="fog" args={["#24264E", 12, 60]} />
    <Sky stops={[[0, "#0C1230"], [1, "#3A2E5E"]]} />
    <Stars n={140} seed={5} />
    <hemisphereLight args={["#7A84C8", "#20202A", 0.65]} />
    <Key c="#B8C4FF" i={1.0} />
    <B p={[0, -0.05, -10]} s={[50, 0.1, 50]} c="#3A3D48" floor={0} />
    {Array.from({ length: 10 }, (_, i) => <B key={i} p={[-5 + i, 0.002, -2]} s={[0.02, 0.01, 6]} c="#4A4D58" floor={1} shadow={false} />)}
    {/* Turm mit Glasfassade und Landeplatz */}
    <Tower p={[0, 0, -7]} s={[4, 24, 3.4]} seed={42} c="#2A3A50" lit={0.55} />
    <B p={[0, 24.2, -7]} s={[3.6, 0.3, 3]} c="#3A4656" />
    <B p={[0, 1.4, -5.25]} s={[2.4, 2.8, 0.1]} c="#1A2230" e="#3A5A8A" ei={0.4} />
    <B p={[0, 2.95, -5.1]} s={[3, 0.2, 0.5]} c="#C8C8D2" />
    <mesh position={[0, 3.5, -5.15]}><torusGeometry args={[0.45, 0.12, 8, 24]} /><meshStandardMaterial color="#2E6A3A" flatShading /></mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2, c = ["#FF4D4D", "#FFD23F", "#4DA3FF"][i % 3]; return <Ball key={i} p={[Math.cos(a) * 0.45, 3.5 + Math.sin(a) * 0.45, -5.0]} r={0.05} c={c} e={c} ei={(i + Math.floor(f / 8)) % 2 ? 2.4 : 0.6} />; })}
    <B p={[0, 3.0, -5.0]} s={[0.25, 0.25, 0.05]} c="#C8102E" />
    {/* Nachbartürme */}
    {[[-7, -9, 3, 12], [6.5, -10, 3.4, 16], [-12, -16, 4, 18], [12, -18, 4, 20]].map(([x, z, w, h], i) => <Tower key={i} p={[x, 0, z]} s={[w, h, w * 0.8]} seed={i + 50} lit={0.35} />)}
    {/* Baukran rechts */}
    <group position={[4.2, 0, -5]}>
      {Array.from({ length: 12 }, (_, i) => <group key={i}><B p={[0, 0.5 + i, 0]} s={[0.5, 0.06, 0.06]} c="#E8B23A" /><B p={[0, 1 + i, 0]} s={[0.06, 1, 0.06]} c="#E8B23A" ry={0} rz={i % 2 ? 0.45 : -0.45} /></group>)}
      {[-0.22, 0.22].map((x) => <B key={x} p={[x, 6, 0]} s={[0.06, 12, 0.06]} c="#E8B23A" />)}
      <B p={[-2.5, 12.2, 0]} s={[8, 0.3, 0.3]} c="#E8B23A" />
      <Seg a={[-4.5, 12, 0]} b={[-4.5, 7, 0]} r={0.02} c="#333" />
      <B p={[-4.5, 6.8, 0]} s={[0.6, 0.4, 0.3]} c="#8A8F99" />
      <Ball p={[-6.4, 12.45, 0]} r={0.1} c="#FF4040" e="#FF2020" ei={f % 30 < 15 ? 3 : 0.4} />
    </group>
    <Lamp p={[-3.4, 0, -1.8]} light />
    <Lamp p={[-2.6, 0, -4.4]} />
    {[[-1.8, -3.6], [1.8, -3.6]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Cyl p={[0, 0.3, 0]} r={0.35} h={0.6} c="#8A8F99" seg={12} /><Ball p={[0, 0.8, 0]} r={0.35} c="#2E6A3A" d={1} /></group>)}
  </>
);

/* ---------- Werkstatt ---------- */
const Workshop: SetC = ({ f }) => (
  <>
    <color attach="background" args={["#3A3E4A"]} />
    <fog attach="fog" args={["#3A3E4A", 9, 24]} />
    <hemisphereLight args={["#E8ECF4", "#3A3A40", 0.85]} />
    <Key c="#FFF0DA" i={1.5} />
    <B p={[0, -0.05, -2]} s={[14, 0.1, 14]} c="#6A6D74" floor={0} />
    <mesh position={[1.2, 0.003, -1.4]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-8}><circleGeometry args={[0.5, 20]} /><meshStandardMaterial color="#3A3C42" transparent opacity={0.6} depthWrite={false} /></mesh>
    <B p={[0, 1.7, -3.4]} s={[12, 3.4, 0.2]} c="#5C5F66" />
    <B p={[0, 3.4, -1]} s={[12, 0.1, 6]} c="#3A3D44" />
    {/* Rolltor links */}
    <group position={[-2.6, 1.3, -3.28]}>
      <B p={[0, 0, 0]} s={[2.2, 2.6, 0.06]} c="#8A8F99" />
      {Array.from({ length: 13 }, (_, i) => <B key={i} p={[0, -1.2 + i * 0.2, 0.04]} s={[2.2, 0.03, 0.02]} c="#6E737D" shadow={false} />)}
      <B p={[0, 1.36, 0.05]} s={[2.4, 0.14, 0.12]} c="#4A4D55" />
    </group>
    {/* Werkzeugwand */}
    <group position={[1.2, 1.8, -3.28]}>
      <B p={[0, 0, 0]} s={[2.2, 1.2, 0.04]} c="#C8A878" />
      {Array.from({ length: 60 }, (_, i) => <B key={i} p={[-1.0 + (i % 12) * 0.18, -0.5 + Math.floor(i / 12) * 0.25, 0.022]} s={[0.02, 0.02, 0.005]} c="#8A6A44" shadow={false} />)}
      <B p={[-0.7, 0.1, 0.05]} s={[0.06, 0.45, 0.03]} c="#5A3A22" />
      <B p={[-0.7, 0.32, 0.05]} s={[0.2, 0.08, 0.04]} c="#8A8F99" />
      <B p={[-0.3, 0.05, 0.05]} s={[0.05, 0.5, 0.02]} c="#C62828" />
      <B p={[-0.3, 0.32, 0.05]} s={[0.12, 0.06, 0.02]} c="#B8BEC8" />
      <mesh position={[0.15, 0.1, 0.05]}><torusGeometry args={[0.12, 0.02, 6, 16]} /><meshStandardMaterial color="#E8B23A" /></mesh>
      {[0.5, 0.65, 0.8].map((x, i) => <B key={x} p={[x, -0.05 + i * 0.05, 0.05]} s={[0.04, 0.4 - i * 0.05, 0.02]} c="#B8BEC8" />)}
      <B p={[0.0, -0.4, 0.05]} s={[0.9, 0.05, 0.12]} c="#8A6A44" />
    </group>
    {/* Hängelampe */}
    <group position={[0.6, 0, -1.8]}>
      <Seg a={[0, 3.4, 0]} b={[0, 2.6, 0]} r={0.01} c="#222" />
      <Cone p={[0, 2.5, 0]} r={0.28} h={0.25} c="#2E6A4A" seg={14} />
      <Ball p={[0, 2.38, 0]} r={0.08} c="#FFF6E0" e="#FFE0A0" ei={2.6} />
      <Glow p={[0, 2.38, 0]} r={0.4} c="#FFD080" o={0.15} />
      <pointLight position={[0, 2.2, 0]} intensity={6} distance={6} color="#FFE0A8" />
    </group>
    {/* Werkbank mit Schraubstock und Funken */}
    <group position={[0.8, 0, -2.6]}>
      <B p={[0, 0.85, 0]} s={[2.4, 0.08, 0.8]} c="#8A6A44" />
      {[-1.1, 1.1].map((x) => <B key={x} p={[x, 0.42, 0]} s={[0.1, 0.84, 0.7]} c="#4A4D55" />)}
      <B p={[0, 0.3, 0]} s={[2.2, 0.04, 0.7]} c="#4A4D55" />
      <B p={[-0.7, 1.0, 0.2]} s={[0.2, 0.2, 0.25]} c="#2E5A8A" />
      <B p={[-0.7, 1.05, 0.38]} s={[0.04, 0.04, 0.2]} c="#8A8F99" />
      {Array.from({ length: 12 }, (_, i) => { const k = ((f * 0.07 + rnd(i)) % 1); return <Ball key={i} p={[0.4 + (rnd(i + 2) - 0.5) * 0.6 * k, 0.95 + k * 0.4 - k * k * 0.6, 0.1 + (rnd(i + 5) - 0.5) * 0.4 * k]} r={0.012} c="#FFE070" e="#FFB020" ei={3} d={0} />; })}
      <Glow p={[0.4, 0.95, 0.1]} r={0.25} c="#FFB040" o={0.25 + 0.15 * Math.sin(f)} />
    </group>
    {/* Werkzeugwagen und Reifenstapel */}
    <group position={[-3.4, 0, -2.2]}>
      <B p={[0, 0.5, 0]} s={[0.6, 0.8, 0.45]} c="#C62828" />
      {[0, 1, 2].map((i) => <B key={i} p={[0, 0.25 + i * 0.25, 0.23]} s={[0.5, 0.02, 0.01]} c="#8A1A1A" shadow={false} />)}
    </group>
    {[0, 1, 2, 3].map((i) => <mesh key={i} position={[3.4, 0.14 + i * 0.27, -2.4]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.32, 0.13, 8, 20]} /><meshStandardMaterial color="#1E1E22" flatShading /></mesh>)}
  </>
);

export const MORE_SETS: Record<string, { C: SetC; swing: number; lean: number }> = {
  desert: { C: Desert, swing: 0.1, lean: -1.4 },
  desert_location: { C: DesertLocation, swing: 0.1, lean: -1.4 }, // Drehort in Wüstenstadt, rundum bespielbar
  nyc_street_winter: { C: NycStreetWinter, swing: 0.1, lean: -1.4 }, // Elf: Winterstraße New York, rundum
  ...Object.fromEntries(Object.values(GEN_SETS).map((g) => [g.name, { C: genSetC(g), swing: 0.1, lean: -1.4 }])), // KI-Drehorte (pipeline/build-set.ts)
  city_night: { C: CityNight, swing: 0.08, lean: -1.4 },
  space: { C: Space, swing: 0.1, lean: -1.4 },
  ocean: { C: Ocean, swing: 0.06, lean: -1.4 },
  courtroom: { C: Courtroom, swing: 0.08, lean: -1.4 },
  jungle: { C: Jungle, swing: 0.1, lean: -1.4 },
  snow: { C: SnowField, swing: 0.08, lean: -1.4 },
  animation_studio: { C: AnimStudio, swing: 0.1, lean: -1.4 },
  home_office: { C: HomeOffice, swing: 0.1, lean: -1.4 },
  night_road: { C: NightRoad, swing: 0.06, lean: -1.4 },
  highrise: { C: Highrise, swing: 0.08, lean: -1.4 },
  workshop: { C: Workshop, swing: 0.1, lean: -1.4 },
};
