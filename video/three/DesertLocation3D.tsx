// Drehort in einer Wüstenstadt (Szenerie, Raiders-Prototyp 21.12.2026): rundum gebaut, damit die 3D-Kamera
// aus jeder Richtung filmen kann (Schnitt: yaw/pitch). Maßstab wie Sets3D.tsx: Boden y = 0, Spielebene z = 0, Figur ≈ 1,5 m.
//   vorne (−z, Standardblick): Marktgasse mit Lehmhäusern, Bögen, Sonnensegeln, Marktständen, Tor, Palmen, Berge
//   hinten (+z, Gegenschuss yaw ≈ 180): Filmteam: Kamera auf Schienen, Scheinwerfer, Reflektoren, Regiestuhl,
//     Sonnensegel mit kranker Crew im Schatten (Eimer), Kisten, Wasserkanister
//   seitlich (±x): weitere Häuser, Lkw mit Generator und Kabeln
//   oben: Flachdächer mit Brüstung, Wäscheleinen, Teppichen, Wassertanks
// Alles eigene, generische Gestaltung.
import React, { useMemo } from "react";
import * as THREE from "three";
import { B, Ball, Cyl, Key, rnd, type V3 } from "./Sets3D";
import { Blob, Glow, Orb, Palm, Seg, Tube } from "./Dioramas";
import { CREW, Extra, LOCALS, type ExtraKind } from "./Extras2D";

const MUD = ["#D9A66B", "#CF9A5E", "#E2B47C", "#C98F55"];
const CLOTH = ["#C0392B", "#2E6DB4", "#E8C547", "#7A3E8C", "#E07B39"];

/** Lehmhaus mit Flachdach, Brüstung, Fenstern, Tür (blau wie in Nordafrika) und optional Bogen */
const MudHouse: React.FC<{ p: V3; w: number; h: number; d: number; seed: number; face: 1 | -1 }> = ({ p, w, h, d, seed, face }) => {
  const c = MUD[seed % MUD.length];
  const door = rnd(seed) > 0.5 ? "#2E6DB4" : "#6B3E1E";
  return (
    <group position={p}>
      <B p={[0, h / 2, 0]} s={[w, h, d]} c={c} />
      {/* Brüstung mit Zinnen */}
      {[-1, 1].map((sd) => <B key={sd} p={[0, h + 0.12, sd * (d / 2 - 0.05)]} s={[w, 0.24, 0.1]} c={c} />)}
      {[-1, 1].map((sd) => <B key={`x${sd}`} p={[sd * (w / 2 - 0.05), h + 0.12, 0]} s={[0.1, 0.24, d]} c={c} />)}
      {Array.from({ length: Math.floor(w / 0.5) }, (_, i) => <B key={`z${i}`} p={[-w / 2 + 0.25 + i * 0.5, h + 0.3, face * (d / 2 - 0.05)]} s={[0.2, 0.14, 0.1]} c={c} />)}
      {/* Tür und Fenster zur Gasse */}
      <group position={[0, 0, face * (d / 2 + 0.01)]} rotation={[0, face === 1 ? 0 : Math.PI, 0]}>
        <B p={[-w * 0.2, 0.55, 0]} s={[0.55, 1.1, 0.04]} c={door} />
        <B p={[-w * 0.2, 1.12, 0]} s={[0.65, 0.08, 0.06]} c="#8A5A30" />
        {Array.from({ length: Math.max(1, Math.floor(h / 1.2)) }, (_, r) => (
          <group key={r}>
            <B p={[w * 0.22, 1.5 + r * 1.1, 0]} s={[0.36, 0.42, 0.04]} c="#3A2A1E" />
            <B p={[w * 0.22, 1.27 + r * 1.1, 0.02]} s={[0.46, 0.05, 0.08]} c={door} />
          </group>
        ))}
        {rnd(seed + 3) > 0.4 && <B p={[w * 0.22, 1.5, 0.05]} s={[0.4, 0.46, 0.02]} c={door} shadow={false} />}
      </group>
      {/* Risse und Ausbesserungen im Lehm */}
      {[0, 1, 2].map((i) => <B key={`r${i}`} p={[-w / 2 + rnd(seed + i) * w, 0.4 + rnd(seed + i + 5) * (h - 0.6), face * (d / 2 + 0.005)]} s={[0.3 + rnd(i) * 0.3, 0.18, 0.01]} c="#B8844E" shadow={false} />)}
    </group>
  );
};

/** Sonnensegel aus Stoff zwischen zwei Häusern (gestreift), leicht wehend */
const Awning: React.FC<{ p: V3; w: number; d: number; c: string; f: number; i: number }> = ({ p, w, d, c, f, i }) => (
  <group position={p} rotation={[0.18 + Math.sin(f / 30 + i) * 0.03, 0, 0]}>
    <B p={[0, 0, 0]} s={[w, 0.03, d]} c={c} />
    {Array.from({ length: 3 }, (_, k) => <B key={k} p={[-w / 3 + (k * w) / 3, 0.02, 0]} s={[w / 9, 0.01, d]} c="#F4EAD5" shadow={false} />)}
  </group>
);

/** Marktstand: Tisch mit Körben, Töpfen, Gewürzhaufen; Teppich hängt daneben */
const Stall: React.FC<{ p: V3; ry: number; seed: number }> = ({ p, ry, seed }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 0.7, 0]} s={[1.2, 0.06, 0.6]} c="#8A5A30" />
    {[[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]].map(([x, z], k) => <B key={k} p={[x, 0.35, z]} s={[0.05, 0.7, 0.05]} c="#6B4422" />)}
    {[-0.4, 0, 0.4].map((x, k) => (
      <group key={k}>
        <Cyl p={[x, 0.8, 0]} r={0.16} r2={0.2} h={0.14} c="#B8843E" seg={10} />
        <Blob p={[x, 0.88, 0]} s={[0.15, 0.08, 0.15]} c={["#C0392B", "#E8C547", "#7A4A1E"][(k + seed) % 3]} d={1} />
      </group>
    ))}
    {[-0.7, 0.75].map((x, k) => <Cyl key={`t${k}`} p={[x, 0.18, 0.35]} r={0.16} r2={0.1} h={0.36} c={k ? "#A0522D" : "#C96B3A"} seg={10} />)}
    <B p={[0.75, 1.1, -0.3]} s={[0.04, 2.2, 0.04]} c="#6B4422" />
    <B p={[0.75, 1.3, -0.28]} s={[0.02, 1.2, 0.8]} c={CLOTH[seed % CLOTH.length]} ry={Math.PI / 2} />
    {Array.from({ length: 4 }, (_, k) => <B key={`s${k}`} p={[0.76, 0.85 + k * 0.28, -0.28]} s={[0.025, 0.06, 0.8]} c="#F4EAD5" shadow={false} />)}
  </group>
);

/** Dachdetails für die Vogelsicht: Wäscheleine, Teppich, Wassertank */
const RoofLife: React.FC<{ p: V3; seed: number; f: number }> = ({ p, seed, f }) => (
  <group position={p}>
    <Seg a={[-0.7, 0.5, 0]} b={[0.7, 0.5, 0]} r={0.008} c="#333" />
    {Array.from({ length: 4 }, (_, k) => <B key={k} p={[-0.5 + k * 0.33, 0.36 + Math.sin(f / 12 + k + seed) * 0.02, 0]} s={[0.22, 0.26, 0.01]} c={CLOTH[(k + seed) % CLOTH.length]} shadow={false} />)}
    {rnd(seed) > 0.4 && <B p={[0.3, 0.02, 0.5]} s={[0.9, 0.02, 0.6]} c={CLOTH[(seed + 2) % CLOTH.length]} />}
    {rnd(seed + 1) > 0.5 && <Cyl p={[-0.4, 0.3, 0.5]} r={0.22} h={0.5} c="#E8E2D4" seg={10} />}
  </group>
);


/** Filmscheinwerfer auf Stativ, zur Spielfläche gedreht */
const FilmLight: React.FC<{ p: V3; ry: number; h?: number }> = ({ p, ry, h = 2 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0, 2.1, 4.2].map((a) => <Seg key={a} a={[Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3]} b={[0, 0.8, 0]} r={0.02} c="#1E1E26" />)}
    <Cyl p={[0, h / 2 + 0.4, 0]} r={0.025} h={h - 0.8} c="#1E1E26" seg={6} />
    <B p={[0, h, 0]} s={[0.5, 0.4, 0.32]} c="#2A2A30" />
    <B p={[0, h, -0.17]} s={[0.42, 0.32, 0.02]} c="#FFF6DA" e="#FFF0C0" ei={2.2} shadow={false} />
    {[-1, 1].map((sd) => <B key={sd} p={[sd * 0.32, h, -0.2]} s={[0.02, 0.36, 0.2]} c="#2A2A30" ry={sd * 0.5} />)}
  </group>
);

/** Reflektor (silberne Tafel auf Ständer) */
const Reflector: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cyl p={[0, 0.5, 0]} r={0.02} h={1} c="#1E1E26" seg={6} />
    <B p={[0, 1.3, 0]} s={[1, 0.9, 0.03]} c="#E8ECF0" e="#CFD8E0" ei={0.35} />
  </group>
);

/** Wasserkanister (Jerrycan) */
const Jerry: React.FC<{ p: V3; ry: number; c: string }> = ({ p, ry, c }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 0.22, 0]} s={[0.3, 0.44, 0.16]} c={c} />
    <B p={[0, 0.47, 0]} s={[0.14, 0.06, 0.08]} c={c} />
    <B p={[0, 0.22, 0.085]} s={[0.22, 0.02, 0.01]} c="#000" shadow={false} />
  </group>
);

/** Ausrüstungskiste mit Beschlägen */
const Crate: React.FC<{ p: V3; ry: number; s?: number }> = ({ p, ry, s = 1 }) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    <B p={[0, 0.25, 0]} s={[0.7, 0.5, 0.45]} c="#3A3A42" />
    {[-0.3, 0.3].map((x) => <B key={x} p={[x, 0.25, 0]} s={[0.04, 0.52, 0.47]} c="#9AA0A8" />)}
    <B p={[0, 0.25, 0.23]} s={[0.3, 0.12, 0.01]} c="#E8C547" shadow={false} />
  </group>
);

/** Hitzeflimmern: halbdurchsichtige, wabernde Bänder über dem Boden in der Ferne (beide Richtungen) */
const Haze: React.FC<{ f: number }> = ({ f }) => (
  <>
    {[-16, -24, 16, 22].map((z, i) => (
      <mesh key={i} position={[0, 0.4 + Math.sin(f / 9 + i) * 0.08, z]} rotation={[0, z > 0 ? Math.PI : 0, 0]}>
        <planeGeometry args={[60, 0.9]} />
        <meshBasicMaterial color="#FFF3D6" transparent opacity={0.16 + 0.06 * Math.sin(f / 5 + i * 2)} depthWrite={false} fog={false} />
      </mesh>
    ))}
  </>
);

/** Schwebender Staub im Gegenlicht */
const Dust: React.FC<{ f: number }> = ({ f }) => {
  const g = useMemo(() => {
    const a = new Float32Array(120 * 3);
    for (let i = 0; i < 120; i++) { a[i * 3] = (rnd(i) - 0.5) * 12; a[i * 3 + 1] = rnd(i + 7) * 3; a[i * 3 + 2] = (rnd(i + 13) - 0.5) * 12; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(a, 3)); return geo;
  }, []);
  return <points geometry={g} position={[Math.sin(f / 80) * 0.3, Math.sin(f / 50) * 0.05, 0]} rotation={[0, f * 0.0008, 0]}><pointsMaterial color="#FFF0D0" size={0.03} transparent opacity={0.7} /></points>;
};

/** Himmel rundum (Kuppel), damit jede Blickrichtung Himmel hat */
const SkyDome: React.FC = () => {
  const t = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 4; c.height = 256;
    const g = c.getContext("2d")!, gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#7FB8E8"); gr.addColorStop(0.55, "#F2D6A8"); gr.addColorStop(1, "#F6C48A");
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  }, []);
  return <mesh><sphereGeometry args={[95, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshBasicMaterial map={t} side={THREE.BackSide} fog={false} /></mesh>;
};

export const DesertLocation: React.FC<{ f: number }> = ({ f }) => (
  <>
    <color attach="background" args={["#F2D6A8"]} />
    <fog attach="fog" args={["#F4D2A0", 14, 70]} />
    <SkyDome />
    <hemisphereLight args={["#FFE8C4", "#B07848", 1.0]} />
    <Key c="#FFE4B8" i={2.4} />
    <Orb p={[18, 22, -60]} r={4} c="#FFF6D0" e="#FFE7A0" ei={1.6} />
    <Glow p={[18, 22, -59]} r={10} c="#FFD27A" o={0.2} />

    {/* Boden: festgetretene Gasse, Sand drumherum, Reifen- und Fußspuren, Stroh */}
    <B p={[0, -0.05, 0]} s={[120, 0.1, 120]} c="#E3B070" floor={0} />
    <B p={[0, -0.04, -6]} s={[4.2, 0.1, 30]} c="#D29E62" floor={1} />
    {Array.from({ length: 14 }, (_, i) => <B key={i} p={[(rnd(i) - 0.5) * 3.6, 0.002, -1 - i * 1.6]} s={[0.25 + rnd(i + 1) * 0.3, 0.01, 0.05]} c="#E8C890" ry={rnd(i + 2) * 3} floor={2} shadow={false} />)}
    {[-0.5, 0.5].map((x) => <B key={x} p={[x + 1.8, 0.001, 6]} s={[0.22, 0.01, 10]} c="#C28A50" floor={2} shadow={false} />)}

    {/* ---------- vorne: Marktgasse ---------- */}
    {Array.from({ length: 6 }, (_, i) => (
      <group key={i}>
        <MudHouse p={[(i === 0 ? -3.5 : -2.6) - rnd(i) * 0.2, 0, -1.8 - i * 3.1]} w={2.4} h={2.6 + rnd(i + 1) * 1.6} d={2.9} seed={i} face={1} />
        <MudHouse p={[2.6 + rnd(i + 9) * 0.2, 0, -1.5 - i * 3.1]} w={2.4} h={2.4 + rnd(i + 4) * 1.9} d={2.9} seed={i + 5} face={1} />
        <RoofLife p={[-2.6, 2.75 + rnd(i + 1) * 1.6, -1.8 - i * 3.1]} seed={i} f={f} />
        {i % 2 === 0 && <RoofLife p={[2.6, 2.55 + rnd(i + 4) * 1.9, -1.5 - i * 3.1]} seed={i + 3} f={f} />}
        {i < 4 && <Awning p={[0, 2.5 + (i % 2) * 0.3, -2.4 - i * 3.1]} w={2.9} d={1.4} c={CLOTH[i % CLOTH.length]} f={f} i={i} />}
      </group>
    ))}
    <Stall p={[0.85, 0, -3.4]} ry={-0.15} seed={0} />
    <Stall p={[0.8, 0, -6.6]} ry={-0.3} seed={2} />
    <Stall p={[-0.8, 0, -9.6]} ry={0.2} seed={4} />
    {/* Marktleute in der Gasse: an den Hauswänden, die Mitte bleibt frei (Kampf, Kamerafahrt) */}
    {([[-1.25, -4.2, "recoil"], [-1.2, -5.4, "watch"], [-1.3, -6.6, "amazed"], [-0.95, -7.6, "point"], [1.25, -4.6, "watch"], [1.2, -5.8, "recoil"], [1.3, -7.0, "amazed"], [0.9, -8.2, "watch"]] as [number, number, ExtraKind][]).map(([x, z, k], i) => (
      <Extra key={`m${i}`} p={[x, 0, z]} kind={k} l={LOCALS[i % LOCALS.length]} f={f} i={20 + i} />
    ))}
    {/* kranke Crew vorne im Schatten der linken Hauswand: aus der Totale sichtbar ("150 crew are sick") */}
    <B p={[-1.75, 2.1, -1.9]} s={[1.1, 0.03, 2.2]} c="#E8C547" rz={-0.2} />
    {[[-1.25, -0.9], [-1.25, -2.9]].map(([x, z], i) => <Cyl key={i} p={[x, 1.05, z]} r={0.03} h={2.1} c="#8A6B4A" seg={6} />)}
    <Extra p={[-1.75, 0, -2.1]} kind="lying" l={CREW[2]} f={f} i={5} />
    {/* Nische links (S3-Totale yaw 22); Gang |x| < 1,2 bei z 0 bis −2,8 bleibt frei für die Gegenschuss-Kamera */}
    <Extra p={[-1.7, 0, -0.9]} kind="lying" l={CREW[0]} f={f} i={11} h={0.85} />
    <Extra p={[-1.8, 0, -3.1]} kind="lying" l={CREW[1]} f={f} i={6} />
    <Extra p={[-1.3, 0, -1.55]} kind="bucket" l={CREW[4]} f={f} i={7} />
    <Extra p={[-2.2, 0, -1.5]} kind="sit" l={CREW[3]} f={f} i={8} />
    {/* Tor am Ende der Gasse, dahinter Palmen und Berge */}
    <group position={[0, 0, -20]}>
      {[-1.3, 1.3].map((x) => <B key={x} p={[x, 2, 0]} s={[0.8, 4, 1]} c="#C98F55" />)}
      <B p={[0, 4.3, 0]} s={[3.4, 0.8, 1]} c="#C98F55" />
      <mesh position={[0, 3.6, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.9, 0.18, 6, 16, Math.PI]} /><meshStandardMaterial color="#B8844E" flatShading /></mesh>
    </group>
    {[[-5, -24, 5.5], [4.5, -26, 6.2], [-1.5, -30, 5], [7, -22, 4.6]].map(([x, z, h], i) => <Palm key={i} p={[x, 0, z]} h={h} lean={0.1 + (i % 2) * 0.08} />)}
    {[[-30, -55, 14, 8], [5, -62, 22, 12], [32, -52, 12, 7]].map(([x, z, w, h], i) => <Blob key={i} p={[x, 0, z]} s={[w, h, 6]} c={i % 2 ? "#C28860" : "#B8785A"} d={1} />)}

    {/* ---------- seitlich: weitere Häuser links, Lkw mit Generator rechts ---------- */}
    {Array.from({ length: 3 }, (_, i) => <MudHouse key={`l${i}`} p={[-6.5, 0, 2 + i * 3]} w={2.6} h={2.8 + rnd(i + 20) * 1.2} d={2.6} seed={i + 11} face={1} />)}
    <group position={[6.4, 0, 3.5]} rotation={[0, -Math.PI / 2, 0]}>
      <B p={[0, 1.1, 0]} s={[4.2, 1.8, 2.0]} c="#E8E2D4" />
      <B p={[2.6, 0.9, 0]} s={[1.2, 1.4, 1.9]} c="#C0392B" />
      <B p={[3.0, 1.2, 0]} s={[0.04, 0.6, 1.6]} c="#9FC4D8" e="#9FC4D8" ei={0.2} />
      {[-1.4, 0.4, 2.6].map((x) => [-1, 1].map((sd) => <mesh key={`${x}${sd}`} position={[x, 0.36, sd * 0.95]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.36, 0.36, 0.25, 14]} /><meshStandardMaterial color="#1E1E22" flatShading /></mesh>))}
      <B p={[-1, 1.3, 1.01]} s={[2.4, 0.3, 0.01]} c="#2E6DB4" shadow={false} />
    </group>
    <group position={[4.6, 0, 6.8]}>
      <B p={[0, 0.4, 0]} s={[1.2, 0.8, 0.7]} c="#E8C547" />
      <B p={[0, 0.85, 0]} s={[1.0, 0.1, 0.5]} c="#3A3A42" />
      <Cyl p={[0.4, 1.1, 0]} r={0.05} h={0.4} c="#3A3A42" seg={6} />
    </group>
    <Tube pts={[[4.6, 0.02, 6.4], [3.2, 0.02, 5.2], [1.6, 0.02, 4.6], [0.2, 0.02, 3.6], [-1.2, 0.02, 3.2]]} r={0.025} c="#111" />
    <Tube pts={[[4.4, 0.02, 6.5], [3.6, 0.02, 4.0], [2.6, 0.02, 2.6]]} r={0.025} c="#111" />

    {/* ---------- hinten (Gegenschuss): Filmteam ---------- */}
    {/* Kameraschienen und Kamera auf Dolly, Blick zur Spielfläche (−z) */}
    {[-0.25, 0.25].map((dz) => <B key={dz} p={[0.3, 0.04, 3.6 + dz]} s={[4.5, 0.05, 0.05]} c="#9AA0A8" />)}
    {Array.from({ length: 10 }, (_, i) => <B key={i} p={[-1.8 + i * 0.47, 0.02, 3.6]} s={[0.08, 0.04, 0.7]} c="#6B4422" />)}
    <group position={[0.6, 0, 3.6]} rotation={[0, Math.PI, 0]}>
      <B p={[0, 0.25, 0]} s={[0.8, 0.2, 0.6]} c="#2A2A30" />
      <Cyl p={[0, 0.75, 0]} r={0.06} h={0.8} c="#1E1E26" seg={8} />
      <B p={[0, 1.25, 0]} s={[0.32, 0.32, 0.55]} c="#2A2A30" />
      <Cyl p={[0, 1.25, 0.38]} r={0.1} r2={0.12} h={0.25} c="#111" rx={Math.PI / 2} />
      {[-0.18, 0.18].map((z, i) => <Cyl key={i} p={[0, 1.58, z]} r={0.18} h={0.07} c="#3A3A42" rz={Math.PI / 2} seg={14} />)}
      <B p={[0.1, 1.3, 0.1]} s={[0.04, 0.04, 0.04]} c="#FF3030" e="#FF2020" ei={Math.sin(f / 6) > 0 ? 3 : 0.3} />
      <B p={[-0.3, 1.6, -0.1]} s={[0.9, 0.04, 0.9]} c="#1E1E26" />
      <Cyl p={[-0.3, 1.1, -0.1]} r={0.02} h={1} c="#1E1E26" seg={6} />
    </group>
    <FilmLight p={[2.2, 0, 2.2]} ry={Math.PI - 0.6} h={2.2} />
    <FilmLight p={[3.4, 0, 0.4]} ry={Math.PI - 1.1} h={2.0} />
    <Reflector p={[2.8, 0, 3.0]} ry={Math.PI + 0.5} />
    {/* Regiestuhl */}
    <group position={[1.6, 0, 2.6]} rotation={[0, Math.PI + 0.4, 0]}>
      {[-1, 1].map((sd) => <group key={sd}>
        <B p={[sd * 0.25, 0.25, 0]} s={[0.04, 0.6, 0.04]} c="#6B4A2B" rz={0.5} />
        <B p={[sd * 0.25, 0.25, 0]} s={[0.04, 0.6, 0.04]} c="#6B4A2B" rz={-0.5} />
        <B p={[sd * 0.25, 0.75, -0.2]} s={[0.04, 0.6, 0.04]} c="#6B4A2B" />
      </group>)}
      <B p={[0, 0.5, 0]} s={[0.5, 0.03, 0.4]} c="#2A2A30" />
      <B p={[0, 0.88, -0.2]} s={[0.52, 0.22, 0.02]} c="#2A2A30" />
      <B p={[0, 0.88, -0.19]} s={[0.36, 0.05, 0.01]} c="#F2E6C8" shadow={false} />
    </group>
    {/* Sonnensegel-Zelt mit kranker Crew im Schatten */}
    <group position={[-2.6, 0, 2.7]} rotation={[0, Math.PI / 2, 0]}>
      {[[-1.0, -1.1], [1.0, -1.1], [-1.0, 1.1], [1.0, 1.1]].map(([x, z], i) => <Cyl key={i} p={[x, 1.1, z]} r={0.04} h={2.2} c="#8A6B4A" seg={6} />)}
      <group rotation={[0.08, 0, Math.sin(f / 40) * 0.01]}><B p={[0, 2.2, 0]} s={[2.2, 0.03, 2.4]} c="#F1E7D0" /></group>
      {Array.from({ length: 4 }, (_, k) => <B key={k} p={[-0.8 + k * 0.53, 2.18, 0]} s={[0.22, 0.01, 2.4]} c="#E0A458" shadow={false} />)}
      <Extra p={[-0.35, 0, 0]} kind="lying" l={CREW[3]} f={f} i={0} />
      <Extra p={[0.55, 0, 0.3]} kind="lying" l={CREW[1]} f={f} i={1} />
      <Extra p={[-0.7, 0, -1.0]} kind="bucket" l={CREW[2]} f={f} i={2} />
      
      {/* Kühlbox und Wasser */}
      <B p={[1.4, 0.2, 1.0]} s={[0.5, 0.4, 0.35]} c="#2E6DB4" />
      <B p={[1.4, 0.42, 1.0]} s={[0.52, 0.05, 0.37]} c="#F4F1EA" />
    </group>
    <Extra p={[-5.0, 0, 3.0]} kind="lying" l={CREW[4]} f={f} i={3} />
    {/* im Gegenschuss links neben der Figur: an die Kanister gelehnt, dahinter ein Feldbett */}
    <Extra p={[-0.1, 0, 4.1]} kind="sit" l={CREW[0]} f={f} i={9} h={1.4} />
    <Extra p={[0.5, 0, 4.9]} kind="lying" l={CREW[2]} f={f} i={10} h={0.9} />
    {/* Kisten, Kanister, Sandsäcke, Klappe */}
    <Crate p={[2.6, 0, 5.0]} ry={0.3} />
    <Crate p={[3.2, 0, 5.5]} ry={-0.2} s={0.8} />
    <Crate p={[2.9, 0.5, 5.2]} ry={0.1} s={0.7} />
    {[[-1.2, 4.3, "#4E7A3E"], [-0.85, 4.4, "#4E7A3E"], [-0.5, 4.2, "#E8C547"], [-1.0, 4.8, "#4E7A3E"]].map(([x, z, c], i) => <Jerry key={i} p={[x as number, 0, z as number]} ry={i * 0.4} c={c as string} />)}
    {[[-2.4, 2.0], [2.6, 1.3], [-1.6, -0.4]].map(([x, z], i) => <B key={i} p={[x, 0.07, z]} s={[0.32, 0.14, 0.2]} c="#8A7A5A" ry={i} />)}
    <group position={[0.2, 0.32, 4.5]} rotation={[0, 0.4, 0]}>
      <B p={[0, 0, 0]} s={[0.36, 0.26, 0.03]} c="#1E1E22" />
      <B p={[0, 0.16, 0]} s={[0.36, 0.06, 0.03]} c="#F4F1EA" rz={-0.25} />
    </group>
    {/* Häuserzeile hinter dem Team, damit der Gegenschuss nicht ins Leere geht */}
    {Array.from({ length: 5 }, (_, i) => <MudHouse key={`b${i}`} p={[-5 + i * 2.6, 0, 9.5 + rnd(i + 30) * 0.8]} w={2.5} h={2.4 + rnd(i + 31) * 1.8} d={2.6} seed={i + 21} face={-1} />)}
    {[[-7, 12, 5], [6, 13, 5.8]].map(([x, z, h], i) => <Palm key={`bp${i}`} p={[x, 0, z]} h={h} />)}

    <Haze f={f} />
    <Dust f={f} />
  </>
);
