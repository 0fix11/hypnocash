// Drehort ocean (Szenerie, 23.12.2026): Strand am offenen Meer, eigene Gestaltung. Gegenschuss: Filmteam am Strand (Backside3D).
//   Mitte: Brandung mit rollenden Schaumlinien, offenes Meer, Fischerboot schaukelt, Rückenflosse zieht Kreise, Möwen
//   Bildränder auf Augenhöhe: Rettungsturm links, Holzsteg mit Pfählen rechts, Sonnenschirme, Felsen
//   Vordergrund: Sandburg, Eimer, Handtuch, Muscheln, Seestern. Gang |x| < 1,2 bleibt frei.
import React from "react";
import { B, Ball, Cone, Cyl, Key, rnd, type V3 } from "./Sets3D";
import { Blob, Orb, Palm, Seg } from "./Dioramas";
import { SkyDome } from "./Crew3D";
import { Static } from "./Merge3D";

const Umbrella: React.FC<{ p: V3; c: string; tilt?: number }> = ({ p, c, tilt = 0.15 }) => (
  <group position={p} rotation={[tilt, 0, tilt * 0.5]}>
    <Cyl p={[0, 0.9, 0]} r={0.025} h={1.8} c="#E8E2D4" seg={6} />
    <Cone p={[0, 1.85, 0]} r={0.85} h={0.35} c={c} seg={8} />
    <Cone p={[0, 1.86, 0]} r={0.86} h={0.34} c="#F2F2F2" seg={4} />
  </group>
);

const BeachFixed: React.FC = () => (
  <>
    {/* Sand, nasser Streifen, Meer */}
    <B p={[0, -0.05, 2]} s={[60, 0.1, 8]} c="#EED9A4" floor={0} />
    <B p={[0, -0.045, -1.6]} s={[60, 0.1, 1.6]} c="#D6BE86" floor={1} />
    <mesh position={[0, -0.035, -34]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 60]} /><meshStandardMaterial color="#2A7AC0" roughness={0.5} /></mesh>
    <mesh position={[0, -0.03, -4.4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 4]} /><meshStandardMaterial color="#4AA8D8" roughness={0.4} /></mesh>
    {/* Rettungsturm links */}
    <group position={[-2.6, 0, -2.2]} rotation={[0, 0.4, 0]}>
      {[[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].map(([x, z], i) => <B key={i} p={[x, 1.0, z]} s={[0.1, 2.0, 0.1]} c="#E8E2D4" />)}
      <B p={[0, 2.05, 0]} s={[1.4, 0.1, 1.4]} c="#C0392B" />
      <B p={[0, 2.6, -0.62]} s={[1.3, 1.0, 0.06]} c="#F2F2F2" />
      {[-0.62, 0.62].map((x) => <B key={x} p={[x, 2.6, 0]} s={[0.06, 1.0, 1.3]} c="#F2F2F2" />)}
      <B p={[0, 3.2, 0]} s={[1.6, 0.1, 1.6]} c="#C0392B" />
      <B p={[0, 2.6, 0.66]} s={[0.8, 0.3, 0.02]} c="#C0392B" />
      {Array.from({ length: 6 }, (_, i) => <B key={`l${i}`} p={[0, 0.2 + i * 0.3, 0.95 + i * 0.0]} s={[0.6, 0.04, 0.08]} c="#E8E2D4" />)}
      {[-0.3, 0.3].map((x) => <B key={`ls${x}`} p={[x, 0.9, 0.95]} s={[0.05, 1.9, 0.05]} c="#E8E2D4" />)}
      <Cyl p={[0.8, 1.5, 0.5]} r={0.22} h={0.08} c="#FF6A2A" rx={Math.PI / 2} seg={12} />
    </group>
    {/* Holzsteg rechts ins Meer */}
    <group position={[2.4, 0, -2.0]}>
      {Array.from({ length: 14 }, (_, i) => <B key={i} p={[0, 0.55, -i * 0.8]} s={[1.4, 0.08, 0.75]} c={i % 2 ? "#9A7A50" : "#8A6A44"} />)}
      {Array.from({ length: 8 }, (_, i) => [-0.65, 0.65].map((x) => <Cyl key={`${i}${x}`} p={[x, 0.3, -i * 1.6]} r={0.07} h={0.9} c="#6B4A2B" seg={6} />))}
      {Array.from({ length: 8 }, (_, i) => <Cyl key={`g${i}`} p={[-0.65, 1.0, -i * 1.6]} r={0.035} h={0.9} c="#6B4A2B" seg={6} />)}
      <B p={[-0.65, 1.42, -5.6]} s={[0.05, 0.05, 11.4]} c="#6B4A2B" />
      <B p={[0.2, 0.75, -1.2]} s={[0.5, 0.35, 0.4]} c="#3A6A8A" />
      <Seg a={[0.4, 0.6, -2.4]} b={[0.45, 1.9, -2.6]} r={0.012} c="#6B4A2B" />
    </group>
    {/* Felsen links am Wasser, Palme rechts */}
    <Blob p={[-4.0, 0.3, -3.6]} s={[1.0, 0.6, 0.8]} c="#7C7C8C" d={0} />
    <Blob p={[-3.3, 0.18, -3.9]} s={[0.55, 0.35, 0.45]} c="#8A8A9A" d={0} />
    <Palm p={[4.4, 0, -0.8]} h={3.4} lean={-0.15} />
    <Palm p={[-4.8, 0, 0.4]} h={3.0} lean={0.18} />
    {/* Strand: Schirme, Handtücher, Sandburg, Eimer, Muscheln, Seestern */}
    <Umbrella p={[-1.85, 0, -0.6]} c="#E85A5A" />
    <Umbrella p={[1.9, 0, 0.2]} c="#2E6DB4" tilt={-0.12} />
    <B p={[-1.6, 0.006, -0.2]} s={[0.6, 0.01, 1.2]} c="#FFD23F" ry={0.2} floor={2} shadow={false} />
    {[0, 1, 2, 3].map((i) => <B key={`ts${i}`} p={[-1.6 + Math.sin(0.2) * (i * 0.3 - 0.45), 0.008, -0.2 + Math.cos(0.2) * (i * 0.3 - 0.45)]} s={[0.6, 0.01, 0.1]} c="#E85A5A" ry={0.2} floor={3} shadow={false} />)}
    <group position={[1.3, 0, -0.9]}>
      <Cyl p={[0, 0.15, 0]} r={0.28} r2={0.32} h={0.3} c="#E8C890" seg={8} />
      <Cyl p={[0, 0.38, 0]} r={0.18} r2={0.22} h={0.16} c="#E8C890" seg={8} />
      {[0, 1, 2, 3].map((k) => <B key={k} p={[Math.cos(k * 1.57) * 0.25, 0.36, Math.sin(k * 1.57) * 0.25]} s={[0.1, 0.12, 0.1]} c="#E0C088" />)}
      <Seg a={[0, 0.46, 0]} b={[0, 0.7, 0]} r={0.006} c="#6B4A2B" />
      <B p={[0.05, 0.66, 0]} s={[0.1, 0.06, 0.005]} c="#C0392B" shadow={false} />
      <Cyl p={[0.5, 0.12, 0.2]} r={0.1} r2={0.08} h={0.24} c="#FF6A2A" seg={8} />
    </group>
    {Array.from({ length: 10 }, (_, i) => <Ball key={`mu${i}`} p={[(rnd(i) - 0.5) * 5, 0.02, -1.3 + rnd(i + 3) * 2.4]} r={0.03} c={["#F2E6D4", "#F2C8B0", "#E8D8C0"][i % 3]} d={0} />)}
    <group position={[-1.0, 0.02, 1.0]} rotation={[-Math.PI / 2, 0, 0.4]}>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} rotation={[0, 0, (i / 5) * Math.PI * 2]} position={[Math.cos((i / 5) * Math.PI * 2 + Math.PI / 2) * 0.07, Math.sin((i / 5) * Math.PI * 2 + Math.PI / 2) * 0.07, 0]}><coneGeometry args={[0.04, 0.16, 4]} /><meshStandardMaterial color="#F28C5A" /></mesh>)}
    </group>
    {/* Horizont: Leuchtturm auf Landzunge, Frachter */}
    <Blob p={[-14, 0.6, -26]} s={[8, 1.6, 3]} c="#6A8A5A" d={1} />
    <group position={[-12, 1.8, -26]}>
      <Cyl p={[0, 1.6, 0]} r={0.35} r2={0.5} h={3.2} c="#F2F2F2" seg={10} />
      {[0.8, 2.0].map((y) => <Cyl key={y} p={[0, y, 0]} r={0.47} h={0.4} c="#C0392B" seg={10} />)}
      <Cyl p={[0, 3.4, 0]} r={0.3} h={0.4} c="#FFF2B0" e="#FFE27A" ei={1.2} seg={8} />
    </group>
    <group position={[10, 0, -45]}><B p={[0, 0.6, 0]} s={[6, 1.2, 1.4]} c="#555A70" /><B p={[1.5, 1.6, 0]} s={[1.6, 1.0, 1.0]} c="#E8E2D4" /><Cyl p={[2, 2.6, 0]} r={0.2} h={1} c="#C0392B" /></group>
  </>
);

export const Ocean: React.FC<{ f: number }> = ({ f }) => {
  const fa = f / 90;
  return (
    <>
      <color attach="background" args={["#A8DCF8"]} />
      <fog attach="fog" args={["#B8E0F8", 40, 160]} />
      <SkyDome stops={["#5AB0F0", "#A8DCF8", "#E8F6FF"]} />
      <Orb p={[18, 12, -70]} r={3.2} c="#FFF2B0" e="#FFE27A" ei={1.4} />
      <hemisphereLight args={["#E8F6FF", "#C8A870", 1.25]} />
      <Key c="#FFF4DA" i={2.2} />
      <Static><BeachFixed /></Static>
      {/* rollende Schaumlinien der Brandung */}
      {[0, 1, 2].map((k) => {
        const t = (f / 80 + k / 3) % 1, z = -5.2 + t * 3.4;
        return Array.from({ length: 8 }, (_, i) => <Blob key={`w${k}${i}`} p={[-7 + i * 2 + Math.sin(i + k) * 0.4, 0.01, z + Math.sin(i * 1.7) * 0.15]} s={[1.0, 0.03, 0.1 + 0.08 * t]} c="#FFFFFF" d={0} />);
      })}
      {/* Glitzern auf dem Wasser */}
      {Array.from({ length: 16 }, (_, i) => <B key={`gl${i}`} p={[(rnd(i) - 0.5) * 20, 0.0, -6 - rnd(i + 5) * 18]} s={[0.4 + rnd(i) * 0.5, 0.01, 0.06]} c="#F4FAFF" e="#FFFFFF" ei={Math.sin(f / 6 + i) > 0.3 ? 0.8 : 0} shadow={false} />)}
      {/* Fischerboot schaukelt */}
      <group position={[0.4, 0, -9]} rotation={[0.05 * Math.sin(f / 14), 0.3, 0.07 * Math.sin(f / 11)]}>
        <B p={[0, 0.25, 0]} s={[2.4, 0.5, 0.9]} c="#F2F2F2" />
        <B p={[0, 0.48, 0]} s={[2.45, 0.06, 0.95]} c="#2E6DB4" />
        <B p={[-0.4, 0.8, 0]} s={[0.8, 0.6, 0.7]} c="#E8E2D4" />
        <B p={[-0.4, 0.85, 0.36]} s={[0.5, 0.25, 0.02]} c="#9EC4E8" shadow={false} />
        <Cyl p={[0.5, 1.3, 0]} r={0.03} h={1.6} c="#6B4A2B" seg={6} />
        <B p={[0.5, 2.15, 0]} s={[0.3, 0.2, 0.02]} c="#C0392B" />
      </group>
      {/* Rückenflosse zieht Kreise */}
      <group position={[-1.6 + Math.cos(fa) * 2.2, -0.02, -11 + Math.sin(fa) * 1.4]} rotation={[0, -fa, 0]}>
        <B p={[0, 0.25, 0]} s={[0.06, 0.5, 0.4]} c="#5A6A7A" rz={0} />
        <B p={[0, 0.02, -0.25]} s={[0.3, 0.02, 0.6]} c="#E8F4FF" shadow={false} />
      </group>
      {/* Möwen */}
      {[0, 1, 2].map((i) => {
        const x = -3 + i * 2.6 + Math.sin(f / 50 + i) * 1.2, y = 3.4 + i * 0.4 + Math.sin(f / 20 + i) * 0.2, fl = Math.sin(f / 4 + i * 2) * 0.5;
        return <group key={`m${i}`} position={[x, y, -5 - i * 2]}>{[-1, 1].map((sd) => <B key={sd} p={[sd * 0.14, 0, 0]} s={[0.26, 0.02, 0.07]} c="#F4F4F4" rz={sd * (0.3 + fl)} shadow={false} />)}<Ball p={[0, 0, 0]} r={0.04} c="#F4F4F4" d={0} /></group>;
      })}
      {/* Flagge am Rettungsturm weht */}
      <group position={[-2.6, 3.25, -2.2]}>
        <Cyl p={[0, 0.5, 0]} r={0.02} h={1.0} c="#E8E2D4" seg={6} />
        <B p={[0.25, 0.85, 0]} s={[0.5, 0.3, 0.01]} c="#C0392B" ry={Math.sin(f / 5) * 0.3} shadow={false} />
      </group>
    </>
  );
};
