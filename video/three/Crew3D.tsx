// Gemeinsame Teile für alle 360-Grad-Drehorte (Szenerie): Filmteam-Ausrüstung, Himmel, Staub.
// Maßstab wie Sets3D.tsx: Boden y = 0, Spielebene z = 0, Figur ≈ 1,5 m.
import React, { useMemo } from "react";
import * as THREE from "three";
import { B, Cyl, rnd, type V3 } from "./Sets3D";
import { Seg } from "./Dioramas";

/** Filmscheinwerfer auf Stativ, zur Spielfläche gedreht */
export const FilmLight: React.FC<{ p: V3; ry: number; h?: number }> = ({ p, ry, h = 2 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0, 2.1, 4.2].map((a) => <Seg key={a} a={[Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3]} b={[0, 0.8, 0]} r={0.02} c="#1E1E26" />)}
    <Cyl p={[0, h / 2 + 0.4, 0]} r={0.025} h={h - 0.8} c="#1E1E26" seg={6} />
    <B p={[0, h, 0]} s={[0.5, 0.4, 0.32]} c="#2A2A30" />
    <B p={[0, h, -0.17]} s={[0.42, 0.32, 0.02]} c="#FFF6DA" e="#FFF0C0" ei={2.2} shadow={false} />
    {[-1, 1].map((sd) => <B key={sd} p={[sd * 0.32, h, -0.2]} s={[0.02, 0.36, 0.2]} c="#2A2A30" ry={sd * 0.5} />)}
  </group>
);

/** Reflektor (silberne Tafel auf Ständer) */
export const Reflector: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cyl p={[0, 0.5, 0]} r={0.02} h={1} c="#1E1E26" seg={6} />
    <B p={[0, 1.3, 0]} s={[1, 0.9, 0.03]} c="#E8ECF0" e="#CFD8E0" ei={0.35} />
  </group>
);

/** Wasserkanister (Jerrycan) */
export const Jerry: React.FC<{ p: V3; ry: number; c: string }> = ({ p, ry, c }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 0.22, 0]} s={[0.3, 0.44, 0.16]} c={c} />
    <B p={[0, 0.47, 0]} s={[0.14, 0.06, 0.08]} c={c} />
    <B p={[0, 0.22, 0.085]} s={[0.22, 0.02, 0.01]} c="#000" shadow={false} />
  </group>
);

/** Ausrüstungskiste mit Beschlägen */
export const Crate: React.FC<{ p: V3; ry: number; s?: number }> = ({ p, ry, s = 1 }) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    <B p={[0, 0.25, 0]} s={[0.7, 0.5, 0.45]} c="#3A3A42" />
    {[-0.3, 0.3].map((x) => <B key={x} p={[x, 0.25, 0]} s={[0.04, 0.52, 0.47]} c="#9AA0A8" />)}
    <B p={[0, 0.25, 0.23]} s={[0.3, 0.12, 0.01]} c="#E8C547" shadow={false} />
  </group>
);

/** Filmkamera auf Dolly mit Schienen (Blick in −z der Gruppe; ry dreht) */
export const DollyCamera: React.FC<{ p: V3; ry: number; f: number; rails?: number }> = ({ p, ry, f, rails = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {rails > 0 && [-0.25, 0.25].map((dz) => <B key={dz} p={[0, 0.04, dz]} s={[rails, 0.05, 0.05]} c="#9AA0A8" />)}
    {rails > 0 && Array.from({ length: Math.round(rails / 0.47) }, (_, i) => <B key={i} p={[-rails / 2 + 0.2 + i * 0.47, 0.02, 0]} s={[0.08, 0.04, 0.7]} c="#6B4422" />)}
    <B p={[0, 0.25, 0]} s={[0.8, 0.2, 0.6]} c="#2A2A30" />
    <Cyl p={[0, 0.75, 0]} r={0.06} h={0.8} c="#1E1E26" seg={8} />
    <B p={[0, 1.25, 0]} s={[0.32, 0.32, 0.55]} c="#2A2A30" />
    <Cyl p={[0, 1.25, 0.38]} r={0.1} r2={0.12} h={0.25} c="#111" rx={Math.PI / 2} />
    {[-0.18, 0.18].map((z, i) => <Cyl key={i} p={[0, 1.58, z]} r={0.18} h={0.07} c="#3A3A42" rz={Math.PI / 2} seg={14} />)}
    <B p={[0.1, 1.3, 0.1]} s={[0.04, 0.04, 0.04]} c="#FF3030" e="#FF2020" ei={Math.sin(f / 6) > 0 ? 3 : 0.3} />
    <B p={[-0.3, 1.6, -0.1]} s={[0.9, 0.04, 0.9]} c="#1E1E26" />
    <Cyl p={[-0.3, 1.1, -0.1]} r={0.02} h={1} c="#1E1E26" seg={6} />
  </group>
);

/** Regiestuhl (Klappstuhl mit Stoffbespannung) */
export const DirectorChair: React.FC<{ p: V3; ry: number; c?: string }> = ({ p, ry, c = "#2A2A30" }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-1, 1].map((sd) => <group key={sd}>
      <B p={[sd * 0.25, 0.25, 0]} s={[0.04, 0.6, 0.04]} c="#6B4A2B" rz={0.5} />
      <B p={[sd * 0.25, 0.25, 0]} s={[0.04, 0.6, 0.04]} c="#6B4A2B" rz={-0.5} />
      <B p={[sd * 0.25, 0.75, -0.2]} s={[0.04, 0.6, 0.04]} c="#6B4A2B" />
    </group>)}
    <B p={[0, 0.5, 0]} s={[0.5, 0.03, 0.4]} c={c} />
    <B p={[0, 0.88, -0.2]} s={[0.52, 0.22, 0.02]} c={c} />
    <B p={[0, 0.88, -0.19]} s={[0.36, 0.05, 0.01]} c="#F2E6C8" shadow={false} />
  </group>
);

/** Schwebender Staub im Gegenlicht */
export const Dust: React.FC<{ f: number; c?: string; spread?: number }> = ({ f, c = "#FFF0D0", spread = 12 }) => {
  const g = useMemo(() => {
    const a = new Float32Array(120 * 3);
    for (let i = 0; i < 120; i++) { a[i * 3] = (rnd(i) - 0.5) * spread; a[i * 3 + 1] = rnd(i + 7) * 3; a[i * 3 + 2] = (rnd(i + 13) - 0.5) * spread; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(a, 3)); return geo;
  }, [spread]);
  return <points geometry={g} position={[Math.sin(f / 80) * 0.3, Math.sin(f / 50) * 0.05, 0]} rotation={[0, f * 0.0008, 0]}><pointsMaterial color={c} size={0.03} transparent opacity={0.7} /></points>;
};

/** Himmel rundum (Kuppel), damit jede Blickrichtung Himmel hat */
export const SkyDome: React.FC<{ stops: [string, string, string] }> = ({ stops }) => {
  const t = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 4; c.height = 256;
    const g = c.getContext("2d")!, gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, stops[0]); gr.addColorStop(0.55, stops[1]); gr.addColorStop(1, stops[2]);
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  }, [stops]);
  return <mesh><sphereGeometry args={[95, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshBasicMaterial map={t} side={THREE.BackSide} fog={false} /></mesh>;
};

