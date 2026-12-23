// Filmset in einer Studiohalle (Szenerie, ofix 23.12.2026: „mehr Perspektiven und mehr Detail“).
// Hinten eine Wohnzimmer-Kulisse (z −3,8) vor der Hallenwand (z −4,8) mit Laufsteg, Tür und Hallennummer.
// Rechts und links auf Augenhöhe: Kamera auf Dolly mit Kameramann, Lampen auf Stativen, Fahnen, Monitor, Tonfrau mit Angel.
// Bewegung: Nebelmaschine, Lämpchen, flatternde Fahne am Ventilator, Statisten. Kameragang |x| < 1,2 bleibt frei.
import React from "react";
import * as THREE from "three";
import { B, Ball, Cyl, Key, Mat, Spot, type V3 } from "./Sets3D";
import { Seg } from "./Dioramas";
import { Crate, DollyCamera, FilmLight, Reflector, DirectorChair } from "./Crew3D";
import { Static } from "./Merge3D";
import { CREW, Extra } from "./Extras2D";

/** C-Stativ mit schwarzer Fahne */
const CStand: React.FC<{ p: V3; ry: number; h?: number }> = ({ p, ry, h = 1.9 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0, 2.1, 4.2].map((a) => <Seg key={a} a={[Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3]} b={[0, 0.35, 0]} r={0.012} c="#9AA0A8" />)}
    <Cyl p={[0, h / 2, 0]} r={0.016} h={h} c="#9AA0A8" seg={6} />
    <Seg a={[0, h, 0]} b={[0.55, h + 0.05, 0]} r={0.012} c="#9AA0A8" />
    <B p={[0.75, h + 0.05, 0]} s={[0.5, 0.6, 0.02]} c="#141418" />
    <B p={[0.08, 0.25, 0]} s={[0.25, 0.12, 0.16]} c="#6B5A3A" />
  </group>
);
/** Apfelkisten (Holzkisten, gestapelt) */
const Apple: React.FC<{ p: V3; ry: number; n?: number }> = ({ p, ry, n = 2 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {Array.from({ length: n }, (_, i) => <group key={i} rotation={[0, i * 0.3, 0]}>
      <B p={[0, 0.1 + i * 0.2, 0]} s={[0.5, 0.2, 0.3]} c={i % 2 ? "#B08550" : "#C49A60"} />
      <B p={[0, 0.1 + i * 0.2, 0.151]} s={[0.12, 0.05, 0.005]} c="#3A2A18" shadow={false} />
    </group>)}
  </group>
);

const FilmFixed: React.FC = () => (
  <>
    {/* Hallenboden: Beton mit Fugen, wenige Klebemarken, Kabel, Dollyschiene quer */}
    <B p={[0, -0.05, -1]} s={[14, 0.1, 16]} c="#4A3E48" floor={0} />
    {Array.from({ length: 7 }, (_, i) => <B key={i} p={[-6 + i * 2, 0.001, -1]} s={[0.02, 0.01, 16]} c="#4A4852" shadow={false} floor={1} />)}
    {Array.from({ length: 8 }, (_, i) => <B key={`h${i}`} p={[0, 0.001, 4 - i * 2]} s={[14, 0.01, 0.02]} c="#4A4852" shadow={false} floor={1} />)}
    {[[-0.6, 0.5], [0.7, 0.4]].map(([x, z], i) => (
      <group key={i} position={[x, 0.005, z]}>
        <B p={[0, 0, 0]} s={[0.26, 0.01, 0.045]} c="#F2C230" ry={0.78} floor={2} />
        <B p={[0, 0, 0]} s={[0.26, 0.01, 0.045]} c="#F2C230" ry={-0.78} floor={2} />
      </group>
    ))}
    {/* Kulisse: Wohnzimmerwand mit Tapete, Fenster, Bild, Stützen; davor Sofa, Stehlampe, Teppich */}
    <group position={[0, 0, -3.8]}>
      <B p={[0, 1.4, 0]} s={[5.2, 2.8, 0.08]} c="#7A5A86" />
      {Array.from({ length: 15 }, (_, i) => <B key={i} p={[-2.45 + i * 0.35, 1.55, 0.045]} s={[0.06, 2.5, 0.01]} c="#8A6A96" shadow={false} />)}
      <B p={[0, 0.08, 0.06]} s={[5.2, 0.16, 0.04]} c="#3A2840" />
      <B p={[0, 2.75, 0.06]} s={[5.2, 0.1, 0.06]} c="#3A2840" />
      <B p={[-1.3, 1.65, 0.06]} s={[1.0, 1.15, 0.04]} c="#E3D3B5" />
      <B p={[-1.3, 1.65, 0.08]} s={[0.86, 1.0, 0.02]} c="#8EB0D8" e="#8EB0D8" ei={0.5} shadow={false} />
      <B p={[-1.3, 1.65, 0.1]} s={[0.04, 1.0, 0.02]} c="#E3D3B5" shadow={false} />
      <B p={[-1.3, 1.65, 0.1]} s={[0.86, 0.04, 0.02]} c="#E3D3B5" shadow={false} />
      <B p={[1.2, 1.8, 0.06]} s={[0.8, 0.6, 0.04]} c="#B08D57" />
      <B p={[1.2, 1.8, 0.085]} s={[0.7, 0.5, 0.01]} c="#3E6E5A" shadow={false} />
      <Ball p={[1.35, 1.9, 0.09]} r={0.08} c="#E8C547" d={0} />
      {[-2.7, 2.7].map((x, i) => <B key={x} p={[x, 1.4, -0.35]} s={[0.08, 2.8, 0.7]} c="#9A7A54" ry={i ? -0.5 : 0.5} />)}
      {[-2.6, 2.6].map((x) => <B key={`sb${x}`} p={[x, 0.07, -0.5]} s={[0.35, 0.14, 0.22]} c="#6B5A3A" />)}
    </group>
    <B p={[0, 0.006, -3.0]} s={[3.0, 0.01, 1.2]} c="#8E3A3A" floor={3} />
    <B p={[0, 0.008, -3.0]} s={[2.7, 0.01, 0.95]} c="#B85A4A" floor={4} />
    <group position={[-1.55, 0, -3.25]}>
      <B p={[0, 0.25, 0]} s={[1.3, 0.3, 0.6]} c="#3E6E8E" />
      <B p={[0, 0.6, -0.25]} s={[1.3, 0.45, 0.14]} c="#36607C" />
      {[-0.6, 0.6].map((x) => <B key={x} p={[x, 0.45, 0]} s={[0.12, 0.25, 0.6]} c="#36607C" />)}
      <B p={[-0.3, 0.48, 0.02]} s={[0.3, 0.22, 0.12]} c="#E8C547" ry={0.3} />
    </group>
    <group position={[1.6, 0, -3.35]}>
      <Cyl p={[0, 0.02, 0]} r={0.16} h={0.04} c="#2A2A30" seg={10} />
      <Cyl p={[0, 0.8, 0]} r={0.015} h={1.6} c="#2A2A30" seg={6} />
      <Cyl p={[0, 1.65, 0]} r={0.14} r2={0.22} h={0.25} c="#F3DDB0" e="#FFC86A" ei={0.9} seg={10} />
    </group>
    {/* Hallenwand mit Laufsteg, Geländer, Tür, Hallennummer, Kabelpritsche */}
    <B p={[0, 3, -4.8]} s={[14, 6, 0.2]} c="#3A3A48" />
    {Array.from({ length: 9 }, (_, i) => <B key={`wp${i}`} p={[-6 + i * 1.5, 3, -4.68]} s={[0.12, 6, 0.06]} c="#32323E" shadow={false} />)}
    <B p={[0, 3.3, -4.4]} s={[14, 0.08, 0.7]} c="#55555F" />
    <B p={[0, 3.85, -4.08]} s={[14, 0.04, 0.04]} c="#E8C547" />
    {Array.from({ length: 20 }, (_, i) => <B key={`gl${i}`} p={[-6.5 + i * 0.7, 3.58, -4.08]} s={[0.03, 0.55, 0.03]} c="#9AA0A8" shadow={false} />)}
    <B p={[3.4, 1.15, -4.68]} s={[1.2, 2.3, 0.05]} c="#6A6A74" />
    <B p={[3.4, 2.45, -4.66]} s={[0.6, 0.18, 0.03]} c="#1E8C4A" e="#2EE07A" ei={1.5} />
    <B p={[-3.4, 2.2, -4.67]} s={[1.6, 0.9, 0.02]} c="#E8C547" />
    <B p={[-3.4, 2.2, -4.65]} s={[1.1, 0.6, 0.01]} c="#2A2A34" shadow={false} />
    <B p={[0, 4.4, -4.6]} s={[14, 0.12, 0.3]} c="#2A2A30" />
    {/* Licht-Traverse mit Scheinwerfern */}
    <B p={[0, 3.6, -1.6]} s={[7, 0.08, 0.08]} c="#888" />
    <B p={[0, 3.3, -1.6]} s={[7, 0.08, 0.08]} c="#888" />
    {Array.from({ length: 14 }, (_, i) => <B key={`tr${i}`} p={[-3.25 + i * 0.5, 3.45, -1.6]} s={[0.03, 0.36, 0.03]} c="#888" rz={i % 2 ? 0.8 : -0.8} shadow={false} />)}
    {[-2.2, -0.8, 0.8, 2.2].map((x) => (
      <group key={x} position={[x, 3.1, -1.6]} rotation={[0.5, 0, x * -0.08]}>
        <Cyl p={[0, 0, 0]} r={0.14} h={0.36} c="#1E1E26" />
        <Cyl p={[0, -0.19, 0]} r={0.12} h={0.02} c="#FFF2C8" e="#FFE7A0" ei={3} />
      </group>
    ))}
    {/* links: Lampe, Fahne, Monitor auf Wagen mit Regiestuhl; rechts: Dolly mit Kamera, Reflektor, Fahne */}
    <FilmLight p={[-1.55, 0, -2.9]} ry={0.5} h={2.2} />
    <CStand p={[-2.3, 0, -1.2]} ry={0.4} />
    <group position={[-1.5, 0, -1.75]} rotation={[0, 0.5, 0]}>
      <B p={[0, 0.45, 0]} s={[0.7, 0.06, 0.45]} c="#2A2A30" />
      {[[-0.32, -0.2], [0.32, -0.2], [-0.32, 0.2], [0.32, 0.2]].map(([x, z], i) => <B key={i} p={[x, 0.22, z]} s={[0.04, 0.45, 0.04]} c="#4A4A52" />)}
      <B p={[0, 0.72, -0.05]} s={[0.5, 0.32, 0.05]} c="#111116" />
    </group>
    <DirectorChair p={[-2.4, 0, -0.2]} ry={0.8} c="#7A1E2A" />
    <group position={[1.55, 0, -2.4]}>
      {[-0.25, 0.25].map((dz) => <B key={dz} p={[0, 0.04, dz]} s={[0.06, 0.05, 2.4]} c="#9AA0A8" />)}
      {Array.from({ length: 5 }, (_, i) => <B key={i} p={[0, 0.02, -1.0 + i * 0.5]} s={[0.7, 0.04, 0.08]} c="#6B4422" />)}
    </group>
    <DollyCamera p={[1.55, 0, -2.6]} ry={Math.PI + 0.45} f={0} />
    <Reflector p={[2.4, 0, -2.6]} ry={-0.7} />
    <CStand p={[1.75, 0, -1.2]} ry={Math.PI - 0.3} h={1.7} />
    <FilmLight p={[3.1, 0, -1.9]} ry={-1.9} h={2.5} />
    {/* Vordergrund an den Bildecken: Apfelkisten, Sandsäcke, Kabelrolle */}
    <Apple p={[-1.1, 0, 0.9]} ry={0.3} n={3} />
    <group position={[1.15, 0, 0.95]}>
      <Cyl p={[0, 0.18, 0]} r={0.2} h={0.1} c="#111" rx={Math.PI / 2} seg={14} />
      <Cyl p={[0, 0.18, 0]} r={0.12} h={0.12} c="#C0392B" rx={Math.PI / 2} seg={10} />
    </group>
    {[[-1.3, 0.3], [1.35, 0.25], [2.2, -2.1], [-2.0, -2.5]].map(([x, z], i) => <B key={`sa${i}`} p={[x, 0.06, z]} s={[0.32, 0.12, 0.18]} c="#6B5A3A" ry={i} />)}
    {[[-3.2, -1.4, 0.2], [-1.5, -1.0, 0.6], [1.4, -0.4, -0.3], [3.0, 0.2, 0.5]].reduce<React.ReactNode[]>((acc, [x, z, r], i, arr) => {
      if (i) acc.push(<B key={`c${i}`} p={[(x + arr[i - 1][0]) / 2, 0.012, (z + arr[i - 1][1]) / 2]} s={[Math.hypot(x - arr[i - 1][0], z - arr[i - 1][1]), 0.014, 0.025]} ry={-Math.atan2(z - arr[i - 1][1], x - arr[i - 1][0])} c="#111" shadow={false} />);
      return acc;
    }, [])}
    <Crate p={[3.3, 0, -3.3]} ry={0.2} />
    <Crate p={[3.4, 0.5, -3.2]} ry={-0.1} s={0.7} />
    <Crate p={[-3.3, 0, -3.0]} ry={-0.3} />
  </>
);

const FILM_CREW = [{ ...CREW[2] }, { ...CREW[1] }, { ...CREW[0] }, { ...CREW[4] }];

export const FilmSet: React.FC<{ f: number }> = ({ f }) => (
  <>
    <color attach="background" args={["#14121c"]} />
    <fog attach="fog" args={["#1c1a28", 8, 18]} />
    <hemisphereLight args={["#E0D8FF", "#2A2430", 1.0]} />
    <Key c="#FFE9D0" i={2.0} />
    <Spot p={[-1.5, 3.1, -1.4]} to={[-0.6, 0, 0.3]} a={0.55} i={30} c="#FFE7B8" />
    <Spot p={[1.5, 3.1, -1.4]} to={[0.6, 0, 0.3]} a={0.55} i={24} c="#D8C8FF" />
    <Spot p={[0, 3.2, -1.6]} to={[-0.3, 1.4, -3.8]} a={0.7} i={18} c="#FFD0E8" />
    <Static><FilmFixed /></Static>
    {/* Bewegung: Monitorbild, Kamera-Lämpchen, Nebelmaschine, Fahne am Ventilator */}
    <group position={[-1.5, 0, -1.75]} rotation={[0, 0.5, 0]}>
      <B p={[0, 0.72, -0.02]} s={[0.44, 0.26, 0.01]} c="#3A6A9A" e={new THREE.Color().setHSL(0.58 + 0.05 * Math.sin(f / 20), 0.5, 0.45).getStyle()} ei={1.1} shadow={false} />
    </group>
    <group position={[1.55, 0, -2.6]} rotation={[0, Math.PI + 0.45, 0]}>
      <B p={[0.1, 1.3, 0.1]} s={[0.04, 0.04, 0.04]} c="#FF3030" e="#FF2020" ei={Math.sin(f / 6) > 0 ? 3 : 0.3} shadow={false} />
    </group>
    <group position={[-2.8, 0, -2.6]}>
      <B p={[0, 0.12, 0]} s={[0.4, 0.24, 0.3]} c="#2A2A30" />
      <Cyl p={[0.22, 0.14, 0]} r={0.04} h={0.1} c="#111" rz={Math.PI / 2} seg={8} />
      {Array.from({ length: 4 }, (_, i) => {
        const k = (f / 80 + i / 4) % 1;
        return <mesh key={i} position={[0.3 + k * 1.4, 0.15 + k * 0.5, Math.sin(i * 2.3 + f / 50) * 0.2 * k]} scale={0.15 + k * 0.6}><sphereGeometry args={[0.5, 8, 6]} /><meshBasicMaterial color="#D8D4E8" transparent opacity={0.3 * (1 - k)} depthWrite={false} /></mesh>;
      })}
    </group>
    <group position={[1.75, 0, -1.2]} rotation={[0, Math.PI - 0.3, 0]}>
      <group position={[0.75, 1.75, 0]} rotation={[0, Math.sin(f / 4) * 0.25, 0]}><B p={[0, 0, 0]} s={[0.5, 0.6, 0.02]} c="#141418" /></group>
    </group>
    {/* Team auf Augenhöhe am Bildrand */}
    <Extra p={[1.95, 0, -1.9]} kind="watch" l={FILM_CREW[0]} f={f} i={10} h={1.3} />
    <Extra p={[-2.05, 0, -0.95]} kind="watch" l={FILM_CREW[1]} f={f} i={11} h={1.3} />
    <Extra p={[-1.45, 0, -2.7]} kind="point" l={FILM_CREW[2]} f={f} i={12} h={1.25} />
    <Extra p={[1.3, 0, -3.25]} kind="watch" l={FILM_CREW[3]} f={f} i={13} h={1.25} />
    {/* Tonfrau mit Angel rechts, Mikro schwingt über der Szene */}
    <Seg a={[1.95, 1.5, -1.9]} b={[0.5, 2.75, -1.2]} r={0.016} c="#9A9AA2" />
    <group position={[0.45, 2.7, -1.2]} rotation={[0, 0, 0.3 + Math.sin(f / 45) * 0.06]}>
      <Cyl p={[0, 0, 0]} r={0.06} h={0.42} c="#5A5A62" rz={Math.PI / 2} seg={10} />
    </group>
    <mesh position={[0, 0, 0]} visible={false}><boxGeometry args={[0.01, 0.01, 0.01]} /><Mat c="#000" /></mesh>
  </>
);
