// Drehort construction_site (Szenerie, Nightmare 24.12.2026): Baustelle neben der Trickfilm-Bühne, am Abend.
// Groß in der Bildmitte hinter den Figuren: Pfahlramme (gelber Mast, Fallhammer mit Warnstreifen), die bei thud
// einschlägt (QuakeCtx wie stop_motion_stage): Staub spritzt, der Boden bebt. Eine zweite Ramme steht im Gegenschuss.
// Dazu halb fertiges Stahlgerüst, Kran, Erdhaufen, Bauzaun, Arbeiter mit Helm, Abendhimmel. Gang |x| < 1,2 bleibt frei.
import React, { useContext } from "react";
import { B, Ball, Cyl, Key, Spot, rnd, type V3 } from "./Sets3D";
import { Blob, Seg } from "./Dioramas";
import { SkyDome } from "./Crew3D";
import { Static } from "./Merge3D";
import { CREW, Extra } from "./Extras2D";
import { QuakeCtx } from "./StopMotion3D";

const RAM = 36; // Takt in Bildern, wie das Fenster der Trickfilm-Bühne
const TOP = 3.4, LOW = 1.05; // Hammer-Unterkante oben / beim Einschlag (Pfahlkopf)

/** Feste Teile der Ramme: Raupe, Führerhaus, Mast mit Streben, Pfahl */
const RigFixed: React.FC = () => (
  <>
    {[-0.75, 0.75].map((z) => <B key={z} p={[0.4, 0.3, z]} s={[3.2, 0.6, 0.55]} c="#2A2A30" />)}
    {[-0.75, 0.75].map((z) => Array.from({ length: 7 }, (_, i) => <B key={`${z}${i}`} p={[-1.0 + i * 0.47, 0.3, z * 1.37]} s={[0.12, 0.5, 0.02]} c="#4A4A52" shadow={false} />))}
    <B p={[0.6, 0.85, 0]} s={[2.4, 0.5, 1.7]} c="#E8A020" />
    <B p={[1.3, 1.55, 0]} s={[1.0, 0.9, 1.3]} c="#F2B830" />
    <B p={[0.82, 1.6, 0]} s={[0.04, 0.6, 1.0]} c="#9EC4E8" e="#BFD8F0" ei={0.4} shadow={false} />
    <B p={[1.9, 1.2, 0]} s={[0.5, 0.6, 1.4]} c="#3A3A42" />
    {/* Mast vorn: zwei Führungsschienen, Querstreben, Kopf mit Rolle */}
    {[-0.28, 0.28].map((z) => <B key={`m${z}`} p={[-0.95, 2.6, z]} s={[0.22, 4.4, 0.16]} c="#FFD030" e="#FFC020" ei={0.25} />)}
    {Array.from({ length: 9 }, (_, i) => <B key={`q${i}`} p={[-1.03, 0.9 + i * 0.5, 0]} s={[0.05, 0.05, 0.62]} c="#C89820" shadow={false} />)}
    <B p={[-0.95, 4.9, 0]} s={[0.6, 0.3, 0.85]} c="#E8A020" />
    <Cyl p={[-0.95, 5.1, 0]} r={0.16} h={0.2} c="#3A3A42" rx={Math.PI / 2} seg={12} />
    {/* Stützen vom Führerhaus zum Mast */}
    <Seg a={[0.9, 1.1, 0.5]} b={[-0.9, 3.6, 0.2]} r={0.06} c="#E8A020" />
    <Seg a={[0.9, 1.1, -0.5]} b={[-0.9, 3.6, -0.2]} r={0.06} c="#E8A020" />
    {/* Pfahl (Stahlträger) im Boden, daneben gestapelte Träger */}
    <B p={[-0.95, 0.5, 0]} s={[0.32, 1.0, 0.32]} c="#8A8E96" />
    <B p={[-0.95, 0.5, 0]} s={[0.06, 1.0, 0.36]} c="#6A6E76" />
    {[0, 1, 2].map((i) => <B key={`t${i}`} p={[0.6, 0.1 + i * 0.2, 1.8 + (i % 2) * 0.1]} s={[3.2, 0.18, 0.3]} c="#9A5A3A" />)}
    {/* Seilzug vom Kopf zur Winde */}
    <Seg a={[-0.85, 5.0, 0]} b={[1.6, 1.6, 0]} r={0.015} c="#222" />
  </>
);

/** Ramme mit Hammer. ph: Takt-Phase 0 … RAM−1 (Einschlag bei 0) */
const PileDriver: React.FC<{ p: V3; ry: number; ph: number }> = ({ p, ry, ph }) => {
  const hy = ph < 30 ? LOW + (ph / 30) * (TOP - LOW) : TOP - ((ph - 30) / 6) * (TOP - LOW);
  const hit = ph < 10 ? ph : -1;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Static><RigFixed /></Static>
      {/* Fallhammer: groß, orange mit schwarzen Warnstreifen, gut erkennbar */}
      <group position={[-0.95, hy, 0]}>
        <B p={[0, 0.65, 0]} s={[0.8, 1.3, 0.7]} c="#FF5A1E" e="#FF4A10" ei={0.3} />
        {[0.25, 0.65, 1.05].map((y) => <B key={y} p={[0, y, 0.355]} s={[0.82, 0.14, 0.01]} c="#1E1E22" shadow={false} />)}
        {[0.25, 0.65, 1.05].map((y) => <B key={`b${y}`} p={[0, y, -0.355]} s={[0.82, 0.14, 0.01]} c="#1E1E22" shadow={false} />)}
        <B p={[0, 1.36, 0]} s={[0.5, 0.12, 0.5]} c="#3A3A42" />
        <Seg a={[0, 1.42, 0]} b={[0, 5.0 - hy, 0]} r={0.015} c="#222" />
      </group>
      {/* Staub spritzt beim Einschlag */}
      {hit >= 0 && Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2, d = 0.2 + hit * 0.09;
        return <Ball key={i} p={[-0.95 + Math.cos(a) * d, 1.0 + hit * 0.03 + (i % 2) * 0.1, Math.sin(a) * d]} r={0.14 + hit * 0.035} c="#D8C8A8" d={0} />;
      })}
    </group>
  );
};

/** Halb fertiges Stahlgerüst: Stützen, Träger, oben noch offen */
const Frame: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0, 1, 2, 3].map((i) => [0, 1, 2].map((k) => {
      const h = i === 3 && k === 2 ? 4.2 : 7.6 - (i === 3 ? 2.2 : 0);
      return <B key={`${i}${k}`} p={[i * 1.6, h / 2, -k * 1.6]} s={[0.16, h, 0.16]} c="#C0482A" />;
    }))}
    {[1.4, 2.9, 4.4, 5.9].map((y, r) => [0, 1, 2].map((k) => <B key={`x${r}${k}`} p={[r === 3 ? 1.6 : 2.4, y, -k * 1.6]} s={[r === 3 ? 3.3 : 4.9, 0.14, 0.12]} c="#A83A20" />))}
    {[1.4, 2.9, 4.4].map((y) => [0, 1, 2, 3].map((i) => <B key={`z${y}${i}`} p={[i * 1.6, y, -1.6]} s={[0.12, 0.14, 3.3]} c="#A83A20" />))}
    {[1.4, 2.9].map((y) => <B key={`d${y}`} p={[2.4, y + 0.08, -1.6]} s={[4.9, 0.04, 3.3]} c="#9A9EA6" />)}
    {/* Diagonalen */}
    <Seg a={[0, 0, 0.02]} b={[1.6, 1.4, 0.02]} r={0.04} c="#A83A20" />
    <Seg a={[3.2, 1.4, 0.02]} b={[4.8, 2.9, 0.02]} r={0.04} c="#A83A20" />
  </group>
);

/** Turmdrehkran mit Ausleger, Gegengewicht und hängendem Träger */
const Crane: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].map(([x, z], i) => <B key={i} p={[x, 5.5, z]} s={[0.08, 11, 0.08]} c="#F2C230" />)}
    {Array.from({ length: 14 }, (_, i) => <B key={`s${i}`} p={[0, 0.6 + i * 0.75, 0.3]} s={[0.6, 0.05, 0.05]} c="#C89820" rz={i % 2 ? 0.8 : -0.8} shadow={false} />)}
    <B p={[-2.5, 11.1, 0]} s={[9, 0.3, 0.4]} c="#F2C230" />
    <B p={[2.6, 10.8, 0]} s={[1.2, 0.8, 0.8]} c="#5A5A62" />
    <B p={[0.3, 11.6, 0]} s={[0.1, 1.0, 0.1]} c="#F2C230" />
    <Seg a={[0.3, 12.1, 0]} b={[-6.5, 11.2, 0]} r={0.02} c="#333" />
    <Seg a={[-4.5, 11.0, 0]} b={[-4.5, 7.6, 0]} r={0.015} c="#222" />
    <B p={[-4.5, 7.5, 0]} s={[2.4, 0.16, 0.2]} c="#C0482A" />
    <B p={[0.4, 10.6, 0.3]} s={[0.6, 0.5, 0.5]} c="#E8E8EC" />
  </group>
);

/** Arbeiter mit Helm (feste Looks) */
const WORKERS = [{ ...CREW[1], cap: "#F2C230", shirt: "#E8892E" }, { ...CREW[4], cap: "#F2F2F2", shirt: "#3A5A8A" }, { ...CREW[0], cap: "#F2C230", shirt: "#E85A1E" }];

const SiteFixed: React.FC = () => (
  <>
    {/* Boden: festgefahrene Erde, Reifenspuren, Pfützen, Bretter */}
    <B p={[0, -0.05, 0]} s={[60, 0.1, 60]} c="#B0906A" floor={0} />
    {[[-1.6, -1.2, 3.2, 0.5, 0.3], [1.8, 1.6, 2.6, 0.4, -0.4], [0.5, -3.3, 4, 0.5, 0.1], [-2.5, 2.6, 2.4, 0.4, 0.6]].map(([x, z, w, d, r], i) => (
      <B key={`r${i}`} p={[x, 0.002, z]} s={[w, 0.006, d]} c="#9A7A56" ry={r} floor={1} shadow={false} />
    ))}
    {[[1.6, -1.4, 0.9], [-2.1, 1.2, 0.7]].map(([x, z, s], i) => <B key={`p${i}`} p={[x, 0.004, z]} s={[s, 0.006, s * 0.6]} c="#9EB4CC" ry={i} floor={2} shadow={false} />)}
    {[[-1.5, 0.6, 0.4], [1.7, 0.3, -0.3]].map(([x, z, r], i) => <B key={`bt${i}`} p={[x, 0.03, z]} s={[1.4, 0.05, 0.22]} c="#B08550" ry={r} />)}
    {/* Erdhaufen */}
    <Blob p={[-3.4, 0, -3.2]} s={[1.8, 0.9, 1.4]} c="#7A5638" />
    <Blob p={[3.6, 0, -2.6]} s={[1.4, 0.7, 1.2]} c="#86603E" />
    <Blob p={[-3.2, 0, 3.6]} s={[1.6, 0.8, 1.2]} c="#7A5638" />
    {/* Bauzaun an den Seiten (Mitte frei für den Blick auf die Ramme) */}
    {[[-6.5, -1.7, -3.4], [1.9, 6.5, -3.4], [-6.5, -1.5, 4.0], [2.2, 6.5, 4.0]].map(([x0, x1, z], j) =>
      Array.from({ length: Math.floor((x1 - x0) / 1.2) }, (_, i) => (
        <group key={`f${j}${i}`} position={[x0 + 0.6 + i * 1.2, 0, z]}>
          <B p={[0, 0.6, 0]} s={[1.15, 1.0, 0.03]} c={(i + j) % 2 ? "#C0392B" : "#F2F2F2"} />
          <B p={[-0.55, 0.06, 0]} s={[0.2, 0.12, 0.4]} c="#3A3A42" />
        </group>
      )))}
    {/* Warnbaken, Schubkarre, Werkzeugkiste, Bauwagen */}
    {[[-1.7, -2.4], [1.75, -2.2], [-1.6, 2.4], [1.5, 2.8]].map(([x, z], i) => <group key={`k${i}`} position={[x, 0, z]}>
      <Cyl p={[0, 0.35, 0]} r={0.08} r2={0.16} h={0.7} c="#E85A1E" seg={8} />
      <Cyl p={[0, 0.45, 0]} r={0.12} h={0.1} c="#F2F2F2" seg={8} />
    </group>)}
    <group position={[-2.6, 0, -1.2]} rotation={[0, 0.5, 0]}>
      <B p={[0, 0.45, 0]} s={[0.6, 0.25, 0.9]} c="#3A6A8A" />
      <Cyl p={[0, 0.18, 0.5]} r={0.16} h={0.08} c="#1E1E22" rz={Math.PI / 2} seg={10} />
      <Seg a={[-0.2, 0.5, -0.4]} b={[-0.25, 0.4, -0.95]} r={0.02} c="#6B4A2B" />
      <Seg a={[0.2, 0.5, -0.4]} b={[0.25, 0.4, -0.95]} r={0.02} c="#6B4A2B" />
      <Blob p={[0, 0.6, 0]} s={[0.25, 0.12, 0.35]} c="#7A5638" />
    </group>
    <B p={[2.7, 0.2, -1.4]} s={[0.6, 0.4, 0.35]} c="#C0392B" ry={-0.4} />
    <group position={[-4.8, 0, -6.5]} rotation={[0, 0.3, 0]}>
      <B p={[0, 1.3, 0]} s={[3.6, 2.2, 2.2]} c="#E8E2D4" />
      <B p={[0, 2.45, 0]} s={[3.7, 0.1, 2.3]} c="#5A5A62" />
      {[-1, 0, 1].map((x) => <B key={x} p={[x, 1.5, 1.11]} s={[0.6, 0.5, 0.02]} c="#FFD27A" e="#FFC060" ei={1.2} shadow={false} />)}
      {[-1.2, 1.2].map((x) => <Cyl key={x} p={[x, 0.3, 1.1]} r={0.3} h={0.2} c="#1E1E22" rx={Math.PI / 2} seg={12} />)}
    </group>
    {/* Strahler auf Masten (Leuchtfläche, kein eigenes Licht) */}
    {[[-2.6, -4.8], [3.2, -5.2], [2.8, 5.0], [-2.8, 5.4]].map(([x, z], i) => <group key={`l${i}`} position={[x, 0, z]}>
      <Cyl p={[0, 2.2, 0]} r={0.05} h={4.4} c="#5A5A62" seg={6} />
      <B p={[0, 4.45, 0]} s={[0.7, 0.4, 0.2]} c="#2A2A30" />
      <B p={[0, 4.45, z < 0 ? 0.11 : -0.11]} s={[0.6, 0.3, 0.01]} c="#FFF6DA" e="#FFF0C0" ei={2.5} shadow={false} />
    </group>)}
    {/* hinten: Gerüst, Kran, Häuser der Stadt; Gegenschuss: Gerüst und Studio-Halle */}
    <Frame p={[2.2, 0, -8.5]} ry={0} />
    <Crane p={[-3.0, 0, -12]} ry={0.3} />
    {Array.from({ length: 6 }, (_, i) => <B key={`h${i}`} p={[-14 + i * 5.5, 3 + rnd(i) * 2, -18]} s={[4.6, 6 + rnd(i) * 4, 3]} c={["#6A5A6A", "#7A6A5A", "#5A5A6A"][i % 3]} />)}
    <Frame p={[-5.5, 0, 9.5]} ry={Math.PI} />
    <B p={[3.5, 3, 11]} s={[9, 6, 3]} c="#7A6A62" />
    {Array.from({ length: 4 }, (_, i) => <B key={`sw${i}`} p={[0.5 + i * 2, 3.2, 9.45]} s={[1.0, 0.8, 0.02]} c="#FFD27A" e="#FFC060" ei={1.3} shadow={false} />)}
  </>
);

export const ConstructionSite: React.FC<{ f: number }> = ({ f }) => {
  const thuds = useContext(QuakeCtx);
  const q = thuds.reduce((a, t) => { const d = f - t; return d >= 0 && d < 30 ? a + Math.exp(-d / 6) : a; }, 0);
  const ph = ((f - (thuds[0] ?? 0)) % RAM + RAM) % RAM;
  const jolt: V3 = [Math.sin(f * 2.9) * 0.02 * q, Math.abs(Math.sin(f * 4.1)) * 0.015 * q, Math.cos(f * 2.3) * 0.01 * q];
  return (
    <>
      <color attach="background" args={["#E8A47A"]} />
      <fog attach="fog" args={["#F0C8A8", 22, 60]} />
      <SkyDome stops={["#5A6AA8", "#E89A7A", "#F6D2A0"]} />
      <hemisphereLight args={["#FFF0E4", "#A08060", 2.3]} />
      <Key c="#FFE0B8" i={2.2} />
      <Spot p={[0.5, 6, 2]} to={[0, 2.5, -5.2]} a={0.6} i={30} c="#FFF0D8" />
      <group position={jolt}>
        <Static><SiteFixed /></Static>
        {/* Hauptramme: Mast genau hinter der Bildmitte, Hammer über und neben den Figuren sichtbar */}
        <PileDriver p={[1.25, 0, -5.4]} ry={0} ph={ph} />
        {/* zweite Ramme für den Gegenschuss, eine halbe Takt-Länge versetzt */}
        <PileDriver p={[-0.4, 0, 6.6]} ry={Math.PI} ph={(ph + 18) % RAM} />
        <Extra p={[-1.75, 0, -3.9]} kind="point" l={WORKERS[0]} f={f} i={50} h={1.3} />
        <Extra p={[2.3, 0, -4.4]} kind="watch" l={WORKERS[1]} f={f} i={51} h={1.3} />
        <Extra p={[1.6, 0, 4.6]} kind="watch" l={WORKERS[2]} f={f} i={52} h={1.3} />
      </group>
    </>
  );
};
