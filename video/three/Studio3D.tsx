// Tims Studio (ofix 23.12.2026: „mehr Perspektiven und mehr Detail“): Fernseh- und Tonstudio rundum.
// Vorne die rote Vorhangbühne (Wiedererkennung), davor Bodenmonitore, Kabel, Klebemarken; am Rand Mikrofone, Galgen,
// Mischpult mit Tontechniker, Studiokamera, Leute vom Team; oben Traverse mit wandernden Lichtkegeln und ON-AIR-Schild.
// Vorhang bei z −3,9, damit die Gegenschuss-Kamera (z ≈ −3,3) davor steht. Kameragang |x| < 1,2 bleibt frei.
// Neue Lichtquellen sparsam (Software-GL auf GitHub): Leuchten sind meist nur selbstleuchtend.
import React from "react";
import * as THREE from "three";
import { B, Ball, Cone, Cyl, Key, Planks, Mat, rnd, type V3 } from "./Sets3D";
import { Seg } from "./Dioramas";
import { FilmLight, Crate } from "./Crew3D";
import { CREW, Extra } from "./Extras2D";
import { Static } from "./Merge3D";

const CZ = -3.9; // Vorhang

/** Kabel als Polylinie am Boden */
const Cable: React.FC<{ pts: [number, number][]; c?: string }> = ({ pts, c = "#141414" }) => (
  <>{pts.slice(1).map((q, i) => <Seg key={i} a={[pts[i][0], 0.015, pts[i][1]]} b={[q[0], 0.015, q[1]]} r={0.014} c={c} />)}</>
);

/** Runde Bodenfläche wie B mit floor: ohne Tiefe, damit nichts aus der 2D-Ebene darin versinkt */
const Disc: React.FC<{ p: V3; r: number; c: string; o: number }> = ({ p, r, c, o }) => (
  <mesh position={p} rotation={[-Math.PI / 2, 0, 0]} receiveShadow renderOrder={-10 + o}><circleGeometry args={[r, 40]} /><Mat c={c} dw={false} /></mesh>
);

/** Mikrofon auf Stativ mit Galgenarm */
const MicStand: React.FC<{ p: V3; ry: number; h?: number }> = ({ p, ry, h = 1.45 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0, 2.1, 4.2].map((a) => <Seg key={a} a={[Math.sin(a) * 0.22, 0, Math.cos(a) * 0.22]} b={[0, 0.25, 0]} r={0.012} c="#1A1A1E" />)}
    <Cyl p={[0, h / 2, 0]} r={0.014} h={h} c="#2A2A30" seg={6} />
    <Seg a={[0, h, 0]} b={[0, h + 0.15, 0.45]} r={0.012} c="#2A2A30" />
    <Cyl p={[0, h + 0.15, 0.52]} r={0.035} h={0.16} c="#3A3A40" rx={Math.PI / 2} seg={8} />
    <Ball p={[0, h + 0.15, 0.62]} r={0.045} c="#8A8A92" />
  </group>
);

/** Bodenmonitor (Keil), schaut zur Bühne */
const Wedge: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 0.17, 0]} s={[0.55, 0.34, 0.36]} c="#1C1C20" rz={0} />
    <B p={[0, 0.2, -0.17]} s={[0.46, 0.26, 0.02]} c="#2E2E34" />
    <Cyl p={[0, 0.2, -0.185]} r={0.09} h={0.01} c="#45454C" rx={Math.PI / 2} seg={12} />
  </group>
);

/** Mischpult auf Tisch mit Fadern, Lautsprechern, Bildschirm, Geräteregal (fest) */
const Desk: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 0.72, 0]} s={[1.6, 0.06, 0.8]} c="#3A2E28" />
    {[-0.72, 0.72].map((x) => <B key={x} p={[x, 0.36, 0]} s={[0.08, 0.72, 0.72]} c="#2A2420" />)}
    <B p={[0, 0.82, 0.05]} s={[1.3, 0.12, 0.55]} c="#26262C" />
    {Array.from({ length: 12 }, (_, i) => (
      <group key={i} position={[-0.58 + i * 0.105, 0.885, 0.05]}>
        <B p={[0, 0, 0.12]} s={[0.02, 0.01, 0.22]} c="#111" shadow={false} />
        <B p={[0, 0.012, 0.05 + rnd(i) * 0.14]} s={[0.05, 0.02, 0.03]} c="#D8D8DC" shadow={false} />
        {[0, 1, 2].map((k) => <Ball key={k} p={[0, 0.012, -0.08 - k * 0.05]} r={0.012} c={["#E8C547", "#C0392B", "#3A8FD8"][k]} d={0} />)}
      </group>
    ))}
    <B p={[0, 1.15, -0.28]} s={[0.7, 0.42, 0.04]} c="#18181C" />
    <B p={[0, 1.15, -0.255]} s={[0.62, 0.34, 0.01]} c="#10243A" e="#2A6AAE" ei={0.9} shadow={false} />
    {[-0.62, 0.62].map((x) => (
      <group key={x} position={[x, 0.75, -0.2]}>
        <B p={[0, 0.2, 0]} s={[0.24, 0.38, 0.24]} c="#1C1C20" />
        <Cyl p={[0, 0.12, 0.125]} r={0.07} h={0.01} c="#3A3A40" rx={Math.PI / 2} seg={12} />
        <Cyl p={[0, 0.3, 0.125]} r={0.03} h={0.01} c="#3A3A40" rx={Math.PI / 2} seg={8} />
      </group>
    ))}
    <group position={[-1.15, 0, -0.1]}>
      <B p={[0, 0.6, 0]} s={[0.55, 1.2, 0.55]} c="#1E1E22" />
      {Array.from({ length: 5 }, (_, i) => <B key={i} p={[0, 0.2 + i * 0.22, 0.28]} s={[0.5, 0.17, 0.01]} c="#2C2C32" shadow={false} />)}
    </group>
  </group>
);
/** Was sich am Mischpult bewegt: Pegel, Tonspur auf dem Bildschirm (wenige Teile, jedes kostet pro Bild) */
const DeskLive: React.FC<{ p: V3; ry: number; f: number }> = ({ p, ry, f }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {Array.from({ length: 6 }, (_, i) => {
      const lv = 0.5 + 0.5 * Math.sin(f / 4 + i * 1.3) * Math.sin(f / 9 + i);
      return <B key={i} p={[-0.58 + i * 0.21, 0.9, -0.19]} s={[0.05, 0.01, 0.1 * lv + 0.01]} c={lv > 0.8 ? "#FF5A3A" : "#5AFF7A"} e={lv > 0.8 ? "#FF5A3A" : "#5AFF7A"} ei={2} shadow={false} />;
    })}
    {Array.from({ length: 8 }, (_, i) => <B key={`w${i}`} p={[-0.26 + i * 0.075, 1.15, -0.248]} s={[0.045, 0.02 + 0.2 * Math.abs(Math.sin(f / 5 + i * 0.9)), 0.005]} c="#7AE0FF" e="#7AE0FF" ei={1.5} shadow={false} />)}
  </group>
);

/** Studiokamera auf Pedestal (Blick in −z der Gruppe) */
const PedestalCam: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0, 2.1, 4.2].map((a) => <group key={a}><Seg a={[0, 0.15, 0]} b={[Math.sin(a) * 0.4, 0.08, Math.cos(a) * 0.4]} r={0.03} c="#3A3A42" /><Ball p={[Math.sin(a) * 0.4, 0.05, Math.cos(a) * 0.4]} r={0.05} c="#111" d={0} /></group>)}
    <Cyl p={[0, 0.7, 0]} r={0.08} h={1.1} c="#4A4A52" seg={10} />
    <mesh position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.28, 0.02, 6, 20]} /><Mat c="#2A2A30" /></mesh>
    <B p={[0, 1.38, 0]} s={[0.34, 0.36, 0.7]} c="#2E3036" />
    <B p={[0, 1.38, -0.42]} s={[0.3, 0.3, 0.16]} c="#1A1A1E" />
    <Cyl p={[0, 1.38, -0.52]} r={0.11} h={0.06} c="#0A0A0E" rx={Math.PI / 2} seg={14} />
    <B p={[0, 1.45, 0.42]} s={[0.36, 0.28, 0.12]} c="#1A1A1E" />
    <B p={[0, 1.45, 0.485]} s={[0.3, 0.22, 0.01]} c="#2A4A6A" e="#5A9AD8" ei={0.8} shadow={false} />
    {[-1, 1].map((sd) => <Seg key={sd} a={[sd * 0.18, 1.3, 0.3]} b={[sd * 0.32, 1.15, 0.7]} r={0.015} c="#3A3A42" />)}
  </group>
);

/** Sichtbarer Lichtkegel, additiv (schmal halten: große Flächen kosten auf GitHub Zeit) */
const Beam: React.FC<{ from: V3; to: V3; r: number; c: string; o?: number }> = ({ from, to, r, c, o = 0.1 }) => {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), len = a.distanceTo(b);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.clone().sub(a).normalize());
  return (
    <mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q}>
      <cylinderGeometry args={[0.06, r, len, 12, 1, true]} />
      <meshBasicMaterial color={c} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Akustikwand (Schaumstoffplatten im Schachbrett) */
const Foam: React.FC<{ p: V3; ry: number; w: number; h: number }> = ({ p, ry, w, h }) => {
  const nx = Math.round(w / 0.5), ny = Math.round(h / 0.5);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B p={[0, h / 2, 0]} s={[w, h, 0.1]} c="#1E1C22" />
      {Array.from({ length: nx * ny }, (_, i) => {
        const x = i % nx, y = Math.floor(i / nx);
        return <B key={i} p={[-w / 2 + 0.25 + x * 0.5, 0.25 + y * 0.5, 0.08]} s={(x + y) % 2 ? [0.44, 0.08, 0.06] : [0.08, 0.44, 0.06]} c={(x + y) % 2 ? "#3A2E44" : "#332A3C"} shadow={false} />;
      })}
    </group>
  );
};

const SOUND = { ...CREW[1] }, CAMOP = { ...CREW[2] }, BOOM = { ...CREW[0] }, PA = { ...CREW[4] }, FLOOR = { ...CREW[3] };

/** Alles Feste des Studios (wird einmal zu wenigen Meshes verschmolzen) */
const StudioFixed: React.FC = () => (
  <>
    {/* Boden: Bühnendielen vorn, dunkler Studioboden rundum */}
    <B p={[0, -0.05, 0]} s={[12, 0.1, 16]} c="#1E1A1C" floor={0} />
    <group position={[0, 0, -0.6]}><Planks cs={["#4A3226", "#553A2C", "#44301F", "#4E3628"]} /></group>
    {/* Runder Showteppich unter den Figuren mit Goldring */}
    <Disc p={[0, 0.004, -0.4]} r={1.75} c="#2A1420" o={1} />
    <Disc p={[0, 0.006, -0.4]} r={1.62} c="#C9A227" o={2} />
    <Disc p={[0, 0.008, -0.4]} r={1.56} c="#3A1A2A" o={3} />
    {/* Positionsmarken aus Klebeband */}
    {[[-0.75, 0.45, "#5AC8FA"], [0.8, 0.35, "#FF6B8A"], [0.1, -1.4, "#E8C547"], [-1.0, -1.9, "#5AC8FA"], [0.05, 0.9, "#E8C547"], [-0.2, 0.3, "#FFFFFF"]].map(([x, z, c], i) => (
      <group key={i} position={[x as number, 0.006, z as number]} rotation={[0, i * 0.4, 0]}>
        <B p={[0, 0, 0]} s={[0.24, 0.01, 0.045]} c={c as string} ry={0.78} floor={5} />
        <B p={[0, 0, 0]} s={[0.24, 0.01, 0.045]} c={c as string} ry={-0.78} floor={5} />
      </group>
    ))}
    {/* Kabel quer über den Boden, mit Klebeband fixiert */}
    <Cable pts={[[-3.2, -1.0], [-1.6, -1.2], [-0.6, -0.9], [0.5, -1.25], [1.6, -1.0], [3.0, -1.3]]} />
    <Cable pts={[[-2.8, 1.6], [-1.4, 1.2], [-0.4, 1.45], [0.6, 1.1], [1.4, 1.35], [2.6, 0.9]]} c="#1E1A28" />
    <Cable pts={[[-1.55, -2.0], [-1.9, -1.0], [-2.4, 0.2], [-2.7, 1.2]]} />
    <Cable pts={[[1.55, -2.2], [1.95, -1.1], [2.3, 0.3]]} c="#2A2018" />
    {[[-0.6, -0.92], [0.55, -1.22], [-0.4, 1.43], [0.6, 1.12]].map(([x, z], i) => <B key={i} p={[x, 0.02, z]} s={[0.12, 0.012, 0.07]} c="#9A9AA0" ry={i} shadow={false} />)}
    {/* Bühnenkante mit Rampenlichtern */}
    <B p={[0, -0.2, 1.75]} s={[10, 0.4, 0.12]} c="#2A160E" />
    <B p={[0, 0.0, 1.75]} s={[10, 0.04, 0.16]} c="#C9A227" />
    {Array.from({ length: 13 }, (_, i) => <Ball key={i} p={[-3 + i * 0.5, 0.04, 1.66]} r={0.03} c="#FFE7A0" e="#FFD27A" ei={2} d={0} />)}
    {/* Vordergrund: Bodenmonitore an den unteren Bildecken */}
    <Wedge p={[-1.0, 0, 0.55]} ry={0.45} />
    <Wedge p={[1.05, 0, 0.6]} ry={-0.5} />
    {/* Hauptvorhang hinten: Falten */}
    {Array.from({ length: 34 }, (_, i) => (
      <Cyl key={i} p={[-5 + i * 0.3, 2.1, CZ + Math.sin(i * 1.3) * 0.06]} r={0.17} h={4.4} c={i % 2 ? "#8E1020" : "#A8162A"} seg={8} />
    ))}
    {/* Volant oben mit Goldkante und Fransen */}
    <B p={[0, 3.45, CZ + 0.3]} s={[10, 0.7, 0.3]} c="#7A0E1A" />
    <B p={[0, 3.08, CZ + 0.46]} s={[10, 0.06, 0.04]} c="#E0B33A" />
    {Array.from({ length: 50 }, (_, i) => <Cone key={i} p={[-5 + i * 0.2, 2.98, CZ + 0.47]} r={0.03} h={0.16} c="#E0B33A" rx={Math.PI} seg={4} />)}
    {/* Seitenvorhänge, gerafft, mit Kordel */}
    {[-1, 1].map((sd) => (
      <group key={sd} position={[sd * 2.35, 0, CZ + 0.8]}>
        {Array.from({ length: 4 }, (_, i) => <Cyl key={i} p={[sd * i * 0.14, 2.0, i * 0.05]} r={0.12} r2={0.2} h={4.2} c={i % 2 ? "#8E1020" : "#B51B30"} seg={8} />)}
        <mesh position={[sd * 0.2, 1.3, 0.15]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.32, 0.035, 6, 16]} /><Mat c="#E0B33A" /></mesh>
        <Cone p={[sd * 0.45, 1.05, 0.2]} r={0.06} h={0.3} c="#E0B33A" rx={Math.PI} seg={6} />
      </group>
    ))}
    {/* Bühnenpodest vor dem Vorhang mit Bodenstrahlern */}
    <B p={[0, 0.1, CZ + 0.75]} s={[4.2, 0.2, 0.9]} c="#2A1A14" />
    <B p={[0, 0.205, CZ + 0.75]} s={[4.2, 0.01, 0.9]} c="#3A2418" />
    {[-1.5, -0.5, 0.5, 1.5].map((x) => <Cyl key={x} p={[x, 0.28, CZ + 0.55]} r={0.08} h={0.16} c="#1A1A1E" rx={-0.6} seg={8} />)}
    {/* ON-AIR-Schild: Kasten und Aufhängung */}
    <group position={[1.35, 2.62, CZ + 0.6]}>
      <B p={[0, 0, 0]} s={[0.78, 0.26, 0.08]} c="#1A0A0A" />
      <Seg a={[-0.3, 0.13, 0]} b={[-0.3, 0.8, 0]} r={0.008} c="#222" />
      <Seg a={[0.3, 0.13, 0]} b={[0.3, 0.8, 0]} r={0.008} c="#222" />
    </group>
    {/* Mikrofone links und rechts der Figuren */}
    <MicStand p={[-1.45, 0, -1.7]} ry={0.7} />
    <MicStand p={[1.3, 0, -1.4]} ry={-0.6} h={1.3} />
    {/* Studio-Lautsprecher auf Ständern hinten */}
    {[-1, 1].map((sd) => (
      <group key={sd} position={[sd * 2.3, 0, -3.4]} rotation={[0, -sd * 0.35, 0]}>
        <Cyl p={[0, 0.6, 0]} r={0.025} h={1.2} c="#1A1A1E" seg={6} />
        {[0, 2.1, 4.2].map((a) => <Seg key={a} a={[Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3]} b={[0, 0.3, 0]} r={0.015} c="#1A1A1E" />)}
        <B p={[0, 1.55, 0]} s={[0.45, 0.75, 0.38]} c="#18181C" />
        <Cyl p={[0, 1.42, 0.195]} r={0.15} h={0.01} c="#34343A" rx={Math.PI / 2} seg={14} />
        <Cyl p={[0, 1.42, 0.2]} r={0.05} h={0.01} c="#55555C" rx={Math.PI / 2} seg={10} />
        <Cyl p={[0, 1.78, 0.195]} r={0.05} h={0.01} c="#34343A" rx={Math.PI / 2} seg={10} />
      </group>
    ))}
    {/* Programm-Monitor auf Ständer mit Farbbalken */}
    <group position={[-1.25, 0, -2.4]} rotation={[0, 0.3, 0]}>
      <Cyl p={[0, 0.65, 0]} r={0.025} h={1.3} c="#1A1A1E" seg={6} />
      {[0, 2.1, 4.2].map((a) => <Seg key={a} a={[Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25]} b={[0, 0.25, 0]} r={0.015} c="#1A1A1E" />)}
      <B p={[0, 1.55, 0]} s={[0.7, 0.45, 0.08]} c="#111116" />
      {["#E8E8E8", "#E8C547", "#5AC8E8", "#5AE87A", "#E85AC8", "#E85A5A", "#3A5AE8"].map((c, i) => <B key={i} p={[-0.27 + i * 0.09, 1.58, 0.045]} s={[0.09, 0.3, 0.01]} c={c} e={c} ei={0.9} shadow={false} />)}
      <B p={[0, 1.38, 0.045]} s={[0.63, 0.06, 0.01]} c="#222" shadow={false} />
    </group>
    {/* Galgenmikrofon: Stange (das Mikro am Ende schwingt) */}
    <Seg a={[1.85, 1.55, -1.9]} b={[0.6, 2.7, -1.4]} r={0.016} c="#9A9AA2" />
    <Desk p={[-1.75, 0, -3.1]} ry={0.35} />
    <PedestalCam p={[1.65, 0, -2.7]} ry={Math.PI - 0.4} />
    {/* Scheinwerfer auf Stativen, Kisten am Rand */}
    <FilmLight p={[-2.2, 0, -1.6]} ry={-1.2} h={2.2} />
    <FilmLight p={[2.35, 0, -2.0]} ry={2.0} h={2.4} />
    <Crate p={[-3.4, 0, -2.4]} ry={0.3} />
    <Crate p={[-3.5, 0.5, -2.3]} ry={0.1} s={0.7} />
    <Crate p={[3.5, 0, -0.2]} ry={-0.4} s={0.9} />
    {/* Seitenwände mit Akustikplatten, Decke mit Traverse und Scheinwerfern */}
    <Foam p={[-4.4, 0, -0.5]} ry={Math.PI / 2} w={7} h={4} />
    <Foam p={[4.4, 0, -0.5]} ry={-Math.PI / 2} w={7} h={4} />
    <B p={[0, 4.3, -0.5]} s={[9, 0.1, 9]} c="#141016" />
    {[-1.2, 0.6].map((z) => (
      <group key={z} position={[0, 3.6, z]}>
        <B p={[0, 0.15, 0]} s={[8, 0.06, 0.06]} c="#5A5A62" />
        <B p={[0, -0.15, 0]} s={[8, 0.06, 0.06]} c="#5A5A62" />
        {Array.from({ length: 16 }, (_, i) => <B key={i} p={[-3.75 + i * 0.5, 0, 0]} s={[0.025, 0.32, 0.025]} c="#5A5A62" rz={i % 2 ? 0.75 : -0.75} shadow={false} />)}
      </group>
    ))}
    {[-2.4, -1.2, 1.2, 2.4].map((x, i) => (
      <group key={x} position={[x, 3.35, -1.2]} rotation={[0.6, 0, -x * 0.12]}>
        <Cyl p={[0, 0, 0]} r={0.13} h={0.32} c="#1E1E26" />
        {i % 2 === 0 && <Cyl p={[0, -0.17, 0]} r={0.11} h={0.02} c="#FFF2C8" e="#FFE7A0" ei={2.5} />}
      </group>
    ))}
    {[-1, 1].map((sd) => <Ball key={sd} p={[sd * 0.6, 3.35, 0.6]} r={0.12} c="#1E1E26" />)}
  </>
);

export const StudioStage: React.FC<{ f: number }> = ({ f }) => {
  const onAir = Math.sin(f / 18) > -0.6;
  return (
    <>
      <color attach="background" args={["#100308"]} />
      <fog attach="fog" args={["#120409", 8, 18]} />
      <hemisphereLight args={["#ffe4dc", "#4a2a24", 1.0]} />
      <Key c="#FFE6C8" i={1.6} />
      <Static><StudioFixed /></Static>
      {/* Was sich bewegt: Bodenstrahler wechseln die Farbe, ON AIR blinkt, Pegel, Kameralämpchen, Galgenmikro, zwei wandernde Lichtkegel */}
      {[-1.5, -0.5, 0.5, 1.5].map((x, i) => {
        const hue = new THREE.Color().setHSL(((f / 240) + i * 0.25) % 1, 0.8, 0.6).getStyle();
        return <Cyl key={x} p={[x, 0.33, CZ + 0.5]} r={0.065} h={0.01} c={hue} e={hue} ei={2.5} rx={-0.6} seg={8} />;
      })}
      <B p={[1.35, 2.62, CZ + 0.645]} s={[0.7, 0.19, 0.01]} c={onAir ? "#FF3A3A" : "#4A1414"} e={onAir ? "#FF2A2A" : undefined} ei={2.2} shadow={false} />
      <DeskLive p={[-1.75, 0, -3.1]} ry={0.35} f={f} />
      <group position={[1.65, 0, -2.7]} rotation={[0, Math.PI - 0.4, 0]}><B p={[0.12, 1.6, -0.2]} s={[0.05, 0.03, 0.05]} c="#FF2A2A" e="#FF2A2A" ei={Math.sin(f / 8) > -0.4 ? 3 : 0.3} shadow={false} /></group>
      <group position={[0.55, 2.66, -1.4]} rotation={[0, 0, 0.3 + Math.sin(f / 50) * 0.05]}>
        <Cyl p={[0, 0, 0]} r={0.06} h={0.42} c="#5A5A62" rz={Math.PI / 2} seg={10} />
      </group>
      {[-1, 1].map((sd, k) => {
        const tx = sd * 1.3 + Math.sin(f / 45 + k * 2.2) * 0.9, tz = -2.8 + Math.cos(f / 60 + k) * 0.5;
        return <group key={sd}>
          <Ball p={[sd * 0.6, 3.25, 0.6]} r={0.07} c="#E0F0FF" e="#BFE0FF" ei={3} d={0} />
          <Beam from={[sd * 0.6, 3.25, 0.6]} to={[tx, 0, tz]} r={0.4} c={k ? "#BFD8FF" : "#FFD8B0"} o={0.035} />
        </group>;
      })}
      {/* Team am Rand: Tonmann mit Angel, Tontechniker am Pult, Kameramann, Aufnahmeleiterin, Bühnenhelfer */}
      <Extra p={[1.95, 0, -1.95]} kind="watch" l={BOOM} f={f} i={60} />
      <Extra p={[-2.35, 0, -2.55]} kind="watch" l={SOUND} f={f} i={61} />
      <Extra p={[2.1, 0, -3.25]} kind="watch" l={CAMOP} f={f} i={62} />
      <Extra p={[-2.9, 0, -3.1]} kind="point" l={PA} f={f} i={63} />
      <Extra p={[2.9, 0, -3.2]} kind="watch" l={FLOOR} f={f} i={64} />
      {/* Spotlicht von oben: Kreis auf Boden und Vorhang, harte Figurenschatten */}
      <spotLight position={[0.6, 5.2, 2.8]} angle={0.42} penumbra={0.45} intensity={80} distance={14} decay={1.3} color="#FFF1D6" />
      <pointLight position={[-2.0, 2.4, -2.2]} intensity={10} distance={6} color="#FF5AB0" />
      <pointLight position={[2.0, 2.4, -2.2]} intensity={10} distance={6} color="#5AC8FF" />
      <pointLight position={[0, 0.4, 1.8]} intensity={4} distance={5} color="#FFD9A0" />
    </>
  );
};
