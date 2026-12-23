// Drehort city_night (Szenerie, 23.12.2026): Großstadtstraße bei Nacht, rundum gebaut, eigene generische Gestaltung.
//   vorne (−z): nasse Fahrbahn mit Lichtspiegelungen, Taxi, gegenüber Läden mit Leuchtschrift, Diner, Feuertreppen, Hochhäuser
//   eigener Gehsteig (z 0): Laternen, Hydrant, Zeitungskasten, Telefonzelle, Passanten am Rand
//   hinten (+z, Gegenschuss): eigene Ladenzeile mit Kino-Vordach, Bushaltestelle, Imbisswagen, Passanten
// Bewegung: blinkende Leuchtschrift, Ampel, fahrendes Taxi, Dampf, Passanten. Gang |x| < 1,2 bleibt frei.
import React from "react";
import { B, Ball, Cyl, Key, Spot, rnd, type V3 } from "./Sets3D";
import { Orb, Seg } from "./Dioramas";
import { Static } from "./Merge3D";
import { LOCALS, Extra, type ExtraKind } from "./Extras2D";

const NEON = ["#FF5FA0", "#5FE0FF", "#FFD24A", "#7AFF8A", "#FF8A3A"];

/** Haus mit beleuchteten Fenstern, Laden im Erdgeschoss (Schaufenster leuchtet), Markise, Feuertreppe */
const Block: React.FC<{ p: V3; w: number; h: number; face: 1 | -1; seed: number; c: string }> = ({ p, w, h, face, seed, c }) => {
  const cols = Math.max(2, Math.floor(w / 0.9)), rows = Math.max(2, Math.floor((h - 2.4) / 1.1));
  const fz = face * 1.0;
  return (
    <group position={p}>
      <B p={[0, h / 2, 0]} s={[w, h, 2]} c={c} />
      <B p={[0, h + 0.1, 0]} s={[w + 0.1, 0.2, 2.1]} c="#1E1E26" />
      {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, k) => {
        const lit = rnd(seed * 31 + r * 7 + k) > 0.35;
        return <B key={`${r}${k}`} p={[-w / 2 + (k + 0.5) * (w / cols), 2.9 + r * 1.1, fz]} s={[0.42, 0.62, 0.04]} c={lit ? "#FFD98A" : "#2A3448"} e={lit ? "#FFC860" : undefined} ei={lit ? 0.9 : undefined} shadow={false} />;
      }))}
      {/* Laden */}
      <B p={[0, 1.0, fz]} s={[w * 0.8, 1.3, 0.05]} c="#FFE8B0" e="#FFD890" ei={1.1} shadow={false} />
      <B p={[w * 0.33, 0.8, fz * 1.01]} s={[0.5, 1.6, 0.04]} c="#3A2A20" shadow={false} />
      <B p={[0, 1.95, fz + face * 0.35]} s={[w * 0.85, 0.08, 0.7]} c={["#8E2A2A", "#2E4E8C", "#2E6B4A", "#5E3A6E"][seed % 4]} />
      {/* Feuertreppe */}
      {seed % 2 === 0 && [0, 1, 2].map((r) => <group key={`ft${r}`}>
        <B p={[-w * 0.2, 3.4 + r * 1.1, fz + face * 0.4]} s={[1.2, 0.04, 0.7]} c="#1E1E26" />
        <B p={[-w * 0.2, 3.7 + r * 1.1, fz + face * 0.74]} s={[1.2, 0.04, 0.03]} c="#1E1E26" />
      </group>)}
    </group>
  );
};

/** Laterne mit warmem Lichtkopf und Lichtfleck am Boden (nur Leuchtflächen) */
const Lamp: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl p={[0, 1.6, 0]} r={0.05} h={3.2} c="#22242C" seg={8} />
    <Seg a={[0, 3.15, 0]} b={[0, 3.3, -0.5]} r={0.03} c="#22242C" />
    <B p={[0, 3.25, -0.55]} s={[0.36, 0.14, 0.24]} c="#22242C" />
    <B p={[0, 3.17, -0.55]} s={[0.3, 0.02, 0.18]} c="#FFF0C0" e="#FFE6A0" ei={3} shadow={false} />
    <mesh position={[0, 0.006, -0.55]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}><circleGeometry args={[1.1, 20]} /><meshStandardMaterial color="#8A7A5A" emissive="#6A5A3A" emissiveIntensity={0.5} depthWrite={false} /></mesh>
  </group>
);

const CityFixed: React.FC = () => (
  <>
    {/* Boden: eigener Gehsteig, Bordstein, Fahrbahn, Gehsteig gegenüber, Gehsteig hinten */}
    <B p={[0, -0.05, 0]} s={[80, 0.1, 80]} c="#6A6C7A" floor={0} />
    <B p={[0, -0.04, -4.0]} s={[80, 0.1, 4.6]} c="#30323E" floor={1} />
    {[-1.65, -6.35].map((z) => <B key={z} p={[0, 0.06, z]} s={[80, 0.12, 0.2]} c="#7A7C88" />)}
    {Array.from({ length: 16 }, (_, i) => <B key={i} p={[-24 + i * 3.2, 0.003, -4.0]} s={[1.6, 0.01, 0.12]} c="#E8D27A" floor={2} shadow={false} />)}
    {Array.from({ length: 30 }, (_, i) => <B key={`gx${i}`} p={[-21 + i * 1.45, 0.003, 0.9]} s={[0.025, 0.01, 4.8]} c="#585A66" floor={2} shadow={false} />)}
    {/* nasse Fahrbahn: Spiegelungen der Leuchtschrift und Laternen */}
    {[[-2.4, -3.2, "#FF5FA0"], [1.6, -4.6, "#5FE0FF"], [-0.4, -5.4, "#FFD24A"], [3.4, -3.0, "#FFE6A0"], [-3.8, -4.8, "#FFE6A0"]].map(([x, z, c], i) => (
      <B key={`sp${i}`} p={[x as number, 0.004, z as number]} s={[0.35, 0.006, 1.6]} c={c as string} e={c as string} ei={0.35} floor={3} shadow={false} />
    ))}
    {/* Häuser gegenüber */}
    {Array.from({ length: 9 }, (_, i) => {
      const w = 2.6 + rnd(i + 2) * 1.2, h = 5 + rnd(i + 5) * 5;
      return <Block key={`f${i}`} p={[-14 + i * 3.6, 0, -8.0]} w={w} h={h} face={1} seed={i} c={["#3A3444", "#2E3A48", "#44363A", "#383E3A"][i % 4]} />;
    })}
    {Array.from({ length: 7 }, (_, i) => <B key={`hh${i}`} p={[-15 + i * 5, 7 + rnd(i + 30) * 6, -16]} s={[3.4, 14 + rnd(i + 31) * 12, 3]} c="#1E2234" />)}
    {Array.from({ length: 60 }, (_, i) => <B key={`hw${i}`} p={[-16.4 + (i % 7) * 5 + rnd(i) * 2.2, 3 + rnd(i + 3) * 18, -14.45]} s={[0.4, 0.5, 0.02]} c="#FFD98A" e="#FFC860" ei={0.7} shadow={false} />)}
    {/* Leuchtschrift-Träger (Bewegung kommt aus den Live-Teilen) */}
    {/* eigener Gehsteig: Hydrant, Zeitungskasten, Telefonzelle, Mülleimer, Poller */}
    <group position={[2.0, 0, -1.2]}><Cyl p={[0, 0.28, 0]} r={0.11} h={0.56} c="#C62828" seg={10} /><Ball p={[0, 0.58, 0]} r={0.11} c="#C62828" /><Cyl p={[0, 0.36, 0]} r={0.05} h={0.34} c="#A01E1E" rz={Math.PI / 2} seg={6} /></group>
    <group position={[-2.1, 0, -1.1]}><B p={[0, 0.55, 0]} s={[0.5, 0.8, 0.45]} c="#2E6DB4" /><B p={[0, 0.75, -0.23]} s={[0.36, 0.3, 0.02]} c="#E8E2D4" /></group>
    <group position={[-3.2, 0, -0.6]}>
      <B p={[0, 1.15, 0]} s={[0.9, 2.3, 0.9]} c="#8E2A2A" />
      <B p={[0, 1.2, -0.46]} s={[0.7, 1.6, 0.02]} c="#BFD8F0" e="#BFD8F0" ei={0.5} shadow={false} />
      <B p={[0, 2.2, -0.46]} s={[0.7, 0.18, 0.02]} c="#FFF6DA" e="#FFF0C0" ei={1.4} shadow={false} />
    </group>
    <Cyl p={[3.3, 0.42, -0.9]} r={0.26} r2={0.22} h={0.84} c="#3A4A3A" seg={12} />
    {[-5.2, 5.4].map((x) => <Cyl key={x} p={[x, 0.45, -1.4]} r={0.07} h={0.9} c="#2A2A30" seg={8} />)}
    {/* hinten (Gegenschuss): Ladenzeile, Kino-Vordach, Bushaltestelle, Imbisswagen */}
    {Array.from({ length: 7 }, (_, i) => {
      const w = 2.8 + rnd(i + 12) * 1.0, h = 4.6 + rnd(i + 15) * 4;
      return <Block key={`b${i}`} p={[-11 + i * 3.7, 0, 7.2]} w={w} h={h} face={-1} seed={i + 4} c={["#3A3444", "#2E3A48", "#44363A"][i % 3]} />;
    })}
    <group position={[-0.4, 0, 6.0]}>
      <B p={[0, 2.5, 0]} s={[3.6, 0.5, 1.4]} c="#C9A227" e="#C9A227" ei={0.3} />
      {Array.from({ length: 16 }, (_, i) => <Ball key={i} p={[-1.7 + i * 0.227, 2.22, -0.71]} r={0.05} c="#FFF2C8" e="#FFE7A0" ei={2} d={0} />)}
      <B p={[0, 2.5, -0.71]} s={[3.0, 0.3, 0.02]} c="#FAF4E0" e="#FAF4E0" ei={0.8} shadow={false} />
      {[-0.8, 0.2, 1.0].map((x) => <B key={x} p={[x, 2.5, -0.73]} s={[0.4, 0.16, 0.01]} c="#1E1E22" shadow={false} />)}
    </group>
    <group position={[2.6, 0, 4.4]}>
      {[-0.9, 0.9].map((x) => <B key={x} p={[x, 1.1, 0]} s={[0.06, 2.2, 0.06]} c="#5A5A62" />)}
      <B p={[0, 2.25, 0.1]} s={[2.0, 0.08, 0.9]} c="#5A5A62" />
      <B p={[0, 1.2, 0.35]} s={[1.9, 1.6, 0.03]} c="#9EC4E8" e="#5A7A98" ei={0.3} shadow={false} />
      <B p={[0, 0.45, 0.1]} s={[1.6, 0.06, 0.35]} c="#6B4A30" />
      <B p={[0.95, 1.8, -0.1]} s={[0.05, 0.6, 0.45]} c="#2E6DB4" />
    </group>
    <group position={[-2.6, 0, 4.2]} rotation={[0, 0.1, 0]}>
      <B p={[0, 1.0, 0]} s={[2.0, 1.5, 1.2]} c="#E8E2D4" />
      <B p={[0, 1.2, -0.61]} s={[1.4, 0.6, 0.02]} c="#FFE8B0" e="#FFD890" ei={1.2} shadow={false} />
      <B p={[0, 1.85, -0.65]} s={[1.9, 0.12, 0.5]} c="#C0392B" />
      {[-0.7, 0.7].map((x) => <Cyl key={x} p={[x, 0.22, 0]} r={0.22} h={1.25} c="#1E1E22" rx={Math.PI / 2} seg={12} />)}
    </group>
    <Lamp p={[-4.6, 0, -1.6]} />
    <Lamp p={[4.4, 0, -1.6]} />
    <group position={[0.4, 0, 4.0]} rotation={[0, Math.PI, 0]}><Lamp p={[-3.4, 0, 0]} /></group>
  </>
);

const FOLK = [LOCALS[0], LOCALS[1], LOCALS[2], LOCALS[3], LOCALS[4], LOCALS[1]];

export const CityNight: React.FC<{ f: number }> = ({ f }) => {
  const taxi = ((f * 0.04) % 12) - 4.5;
  return (
    <>
      <color attach="background" args={["#141A3A"]} />
      <fog attach="fog" args={["#1E2048", 14, 48]} />
      <Orb p={[8, 18, -60]} r={1.8} c="#FFF6E0" e="#FFF0C8" ei={1.2} />
      <hemisphereLight args={["#9AA4E8", "#3A3448", 1.35]} />
      <Key c="#B8C4FF" i={1.2} />
      <Spot p={[-4.6, 3.3, -2.0]} to={[-1.5, 0, -0.6]} a={0.7} i={22} c="#FFE0A0" />
      <Spot p={[4.4, 3.3, -2.0]} to={[1.5, 0, -0.6]} a={0.7} i={22} c="#FFE0A0" />
      <Static><CityFixed /></Static>
      {/* Leuchtschriften (blinken) */}
      {[[-3.0, 2.6, -6.9, 0], [0.6, 3.4, -6.9, 1], [3.6, 2.5, -6.9, 2], [-1.4, 2.9, 6.1, 3], [2.0, 3.2, 6.1, 4]].map(([x, y, z, k], i) => {
        const on = Math.floor(f / (8 + k * 3) + k) % 7 !== 0;
        return <B key={`n${i}`} p={[x, y, z]} s={[1.4, 0.38, 0.06]} c={NEON[k]} e={NEON[k]} ei={on ? 2.4 : 0.2} shadow={false} />;
      })}
      {/* Ampel */}
      <group position={[-1.6, 0, -1.4]}>
        <Cyl p={[0, 1.5, 0]} r={0.05} h={3} c="#1E2A22" seg={8} />
        <B p={[0, 2.8, -0.12]} s={[0.26, 0.7, 0.2]} c="#1E2A22" />
        {[["#FF4A3A", 3.02], ["#FFC23A", 2.8], ["#4AE07A", 2.58]].map(([c, y], i) => <B key={i} p={[0, y as number, -0.23]} s={[0.14, 0.14, 0.02]} c={c as string} e={c as string} ei={Math.floor(f / 70) % 3 === i ? 2.6 : 0.12} shadow={false} />)}
      </group>
      {/* fahrendes Taxi */}
      <group position={[taxi, 0, -3.1]}>
        <B p={[0, 0.35, 0]} s={[1.9, 0.42, 0.85]} c="#F2C230" />
        <B p={[-0.1, 0.72, 0]} s={[1.05, 0.34, 0.78]} c="#E8B820" />
        <B p={[-0.1, 0.94, 0]} s={[0.34, 0.1, 0.2]} c="#FFF6DA" e="#FFF0C0" ei={1.5} shadow={false} />
        {[[-0.62, 0.42], [0.62, 0.42], [-0.62, -0.42], [0.62, -0.42]].map(([x, z], i) => <Cyl key={i} p={[x, 0.17, z]} r={0.17} h={0.1} c="#111" rx={Math.PI / 2} seg={12} />)}
        <B p={[0.96, 0.38, 0.27]} s={[0.02, 0.08, 0.14]} c="#FFF6D0" e="#FFF0B0" ei={2.5} shadow={false} />
        <B p={[0.96, 0.38, -0.27]} s={[0.02, 0.08, 0.14]} c="#FFF6D0" e="#FFF0B0" ei={2.5} shadow={false} />
      </group>
      {/* Dampf aus dem Gully */}
      {Array.from({ length: 4 }, (_, i) => {
        const k = (f / 70 + i / 4) % 1;
        return <mesh key={`st${i}`} position={[1.0 + Math.sin(i + f / 40) * 0.15, 0.2 + k * 1.6, -4.9]} scale={0.25 + k * 0.7}><sphereGeometry args={[0.5, 8, 6]} /><meshBasicMaterial color="#C8CCE0" transparent opacity={0.28 * (1 - k)} depthWrite={false} /></mesh>;
      })}
      {/* Passanten: gegenüber, am Rand, hinten an der Haltestelle und am Imbiss */}
      {([[-2.4, -6.9, "watch"], [-0.8, -7.0, "point"], [1.6, -6.9, "watch"], [3.0, -7.0, "amazed"], [-1.8, -1.9, "watch"], [1.85, -2.1, "point"], [2.2, 4.0, "watch"], [-2.3, 3.6, "point"], [-0.6, 4.6, "amazed"]] as [number, number, ExtraKind][]).map(([x, z, k], i) => (
        <Extra key={`p${i}`} p={[x, 0, z]} kind={k} l={FOLK[i % FOLK.length]} f={f} i={20 + i} h={1.25} />
      ))}
    </>
  );
};
