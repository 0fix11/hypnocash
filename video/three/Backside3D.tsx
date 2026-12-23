// Rückseite für ältere Sets, die nur nach vorne gebaut waren (Gegenschuss und Seite zeigten ins Leere).
// Hinter der Kamera (z > +3,5): Filmteam mit Kamera, Lichtern und Stuhl, dazu ein passender Abschluss:
//   room = Zimmer (Rückwand mit Tür, Fenster, Regal, Bildern, Seitenwände), street = Häuserzeile mit Laternen,
//   forest = Baumreihe, beach = Strand mit Dünen, Palmen und Hütte, stage = Studiohalle mit Gerüst und Kulissen.
// Kameragang (|x| < 1,6 bei z bis +3,5) bleibt frei. Nur Grundformen, keine neuen Lichtquellen.
import React from "react";
import { B, Cyl, rnd } from "./Sets3D";
import { Blob, Glow, House, Palm, Pine } from "./Dioramas";
import { Crate, DirectorChair, DollyCamera, FilmLight, Reflector } from "./Crew3D";
import { CREW, Extra } from "./Extras2D";
import { Static } from "./Merge3D";

export type Back =
  | { kind: "room"; floor: string; wall: string; trim: string; cold?: boolean }
  | { kind: "street"; floor: string; night?: boolean; snow?: boolean }
  | { kind: "forest"; floor: string; tropical?: boolean }
  | { kind: "beach"; floor: string }
  | { kind: "stage"; floor: string };

const CREW_COAT = [{ ...CREW[1], coat: true }, { ...CREW[0], coat: true, scarf: "#C0392B" }, { ...CREW[2], coat: true }];

/** Filmteam hinter der Kamera, für alle Varianten gleich. Feste Teile verschmolzen (Merge3D), nur Bildschirme, Licht und Leute einzeln. */
const TeamFixed: React.FC = () => (
  <>
    <DollyCamera p={[0.9, 0, 4.7]} ry={Math.PI - 0.15} f={0} rails={3} />
    <FilmLight p={[3.2, 0, 5.0]} ry={Math.PI + 0.5} h={2.4} />
    <FilmLight p={[-2.9, 0, 4.8]} ry={Math.PI - 0.5} h={2.1} />
    <Reflector p={[2.6, 0, 3.9]} ry={Math.PI + 0.7} />
    <DirectorChair p={[-1.9, 0, 4.3]} ry={Math.PI - 0.3} />
    <Crate p={[2.4, 0, 5.9]} ry={0.2} />
    <Crate p={[2.6, 0.5, 6.0]} ry={-0.1} s={0.7} />
    {/* nah am Gegenschuss (z > 3,6, hinter den Seitenkameras): Monitorwagen, Flächenleuchte, Kabel */}
    <group position={[0.45, 0, 3.9]} rotation={[0, 0.2, 0]}>
      <B p={[0, 0.45, 0]} s={[0.8, 0.06, 0.5]} c="#2A2A30" />
      <B p={[0, 0.12, 0]} s={[0.8, 0.06, 0.5]} c="#2A2A30" />
      {[[-0.37, -0.22], [0.37, -0.22], [-0.37, 0.22], [0.37, 0.22]].map(([x, z], i) => <B key={i} p={[x, 0.3, z]} s={[0.04, 0.6, 0.04]} c="#4A4A52" />)}
      {[-0.2, 0.2].map((x) => <B key={x} p={[x, 0.75, -0.1]} s={[0.38, 0.26, 0.05]} c="#111116" ry={x * 0.6} />)}
      <B p={[0.25, 0.5, 0.1]} s={[0.2, 0.05, 0.15]} c="#3A3A42" />
    </group>
    <group position={[-1.7, 0, 4.0]} rotation={[0, -0.5, 0]}>
      {[0, 2.1, 4.2].map((a) => <B key={a} p={[Math.sin(a) * 0.2, 0.3, Math.cos(a) * 0.2]} s={[0.03, 0.62, 0.03]} c="#1E1E26" rz={Math.sin(a) * 0.3} />)}
      <B p={[0, 1.2, 0]} s={[0.03, 1.2, 0.03]} c="#1E1E26" />
      <B p={[0, 1.9, 0]} s={[0.8, 0.6, 0.08]} c="#22222A" />
      <B p={[0, 1.9, -0.045]} s={[0.72, 0.52, 0.01]} c="#FFF4E0" e="#FFF0D8" ei={1.8} shadow={false} />
    </group>
    {[[1.4, 3.6, 2.0, 5.2], [-1.4, 3.8, -0.4, 5.0]].map(([x0, z0, x1, z1], i) => <B key={`k${i}`} p={[(x0 + x1) / 2, 0.012, (z0 + z1) / 2]} s={[0.03, 0.012, Math.hypot(x1 - x0, z1 - z0)]} ry={Math.atan2(x1 - x0, z1 - z0)} c="#111" shadow={false} />)}
  </>
);
const Team: React.FC<{ f: number; cold?: boolean }> = ({ f, cold }) => {
  const look = cold ? CREW_COAT : CREW;
  return (
    <>
      <Static><TeamFixed /></Static>
      <group position={[0.45, 0, 3.9]} rotation={[0, 0.2, 0]}>
        {[-0.2, 0.2].map((x, i) => <B key={x} p={[x, 0.75, -0.13]} s={[0.33, 0.21, 0.01]} ry={x * 0.6} c={i ? "#3A8FD8" : "#E8A040"} e={i ? "#5AAFFF" : "#FFB45A"} ei={1.2 + 0.3 * Math.sin(f / 7 + i)} shadow={false} />)}
      </group>
      <Extra p={[-0.3, 0, 5.5]} kind="point" l={look[0]} f={f} i={70} />
      <Extra p={[1.9, 0, 5.8]} kind="watch" l={look[1]} f={f} i={71} />
      <Extra p={[-2.4, 0, 5.6]} kind="amazed" l={look[2]} f={f} i={72} />
      <Extra p={[1.3, 0, 4.35]} kind="watch" l={look[1]} f={f} i={73} h={1.25} />
      {/* kein eigenes Licht: kostet in jedem Bild jedes Sets */}
    </>
  );
};

const Room: React.FC<{ floor: string; wall: string; trim: string }> = ({ floor, wall, trim }) => (
  <>
    <B p={[0, -0.04, 6]} s={[12, 0.08, 8]} c={floor} floor={0} />
    <B p={[0, 1.7, 8.2]} s={[11, 3.4, 0.2]} c={wall} />
    {[-5.4, 5.4].map((x) => <B key={x} p={[x, 1.7, 5.7]} s={[0.2, 3.4, 5.2]} c={wall} />)}
    <B p={[0, 0.07, 8.08]} s={[11, 0.14, 0.04]} c={trim} />
    {/* Tür mit Rahmen und Klinke */}
    <B p={[-2.6, 1.05, 8.08]} s={[1.0, 2.1, 0.05]} c={trim} />
    <B p={[-2.6, 1.05, 8.05]} s={[0.86, 1.98, 0.04]} c="#6B4A2E" />
    <B p={[-2.25, 1.0, 8.02]} s={[0.08, 0.08, 0.04]} c="#D4B060" />
    {/* Fenster mit Licht von draußen */}
    <B p={[1.0, 1.8, 8.08]} s={[1.6, 1.3, 0.05]} c={trim} />
    <B p={[1.0, 1.8, 8.05]} s={[1.44, 1.14, 0.03]} c="#BFD8F0" e="#BFD8F0" ei={0.6} shadow={false} />
    <B p={[1.0, 1.8, 8.03]} s={[0.05, 1.14, 0.02]} c={trim} shadow={false} />
    {/* Regal mit Ordnern und Kisten */}
    <group position={[3.6, 0, 7.8]}>
      <B p={[0, 1.0, 0]} s={[1.5, 2.0, 0.4]} c="#6B4A2E" />
      {[0.45, 1.05, 1.65].map((y, r) => Array.from({ length: 6 }, (_, i) => <B key={`${r}${i}`} p={[-0.6 + i * 0.24, y, -0.22]} s={[0.18, 0.4 - (i % 3) * 0.06, 0.05]} c={["#C0392B", "#2E6DB4", "#E8C547", "#3A8A5A", "#8E5AA8", "#E8E2D4"][(i + r) % 6]} shadow={false} />))}
    </group>
    {/* Bilder, Uhr, Pflanze, Kommode */}
    {[[-0.8, 2.3], [2.6, 2.4]].map(([x, y], i) => <B key={i} p={[x, y, 8.07]} s={[0.6, 0.45, 0.04]} c={["#E8C547", "#7AAFD8"][i]} />)}
    <Cyl p={[-4.3, 2.5, 8.05]} r={0.2} h={0.05} c="#F4F1EA" rx={Math.PI / 2} seg={16} />
    <group position={[-4.4, 0, 7.4]}>
      <Cyl p={[0, 0.25, 0]} r={0.25} r2={0.2} h={0.5} c="#8E5A3A" />
      {Array.from({ length: 5 }, (_, i) => <Blob key={i} p={[Math.sin(i * 1.3) * 0.2, 0.75 + i * 0.12, Math.cos(i * 1.3) * 0.2]} s={[0.25, 0.18, 0.25]} c="#3A7A3A" />)}
    </group>
    <B p={[4.6, 0.45, 4.6]} s={[0.6, 0.9, 1.4]} c="#7A5A3A" />
    <B p={[4.6, 0.95, 4.6]} s={[0.4, 0.1, 0.4]} c="#D8D0C0" />
    {/* Kabel am Boden */}
    {[0, 1].map((i) => <B key={i} p={[1.6 + i * 0.6, 0.01, 6.6]} s={[0.03, 0.01, 2.6]} ry={0.3 - i * 0.5} c="#111" shadow={false} />)}
  </>
);

const Street: React.FC<{ floor: string; night?: boolean; snow?: boolean }> = ({ floor, night, snow }) => (
  <>
    <B p={[0, -0.04, 8]} s={[60, 0.08, 12]} c={floor} floor={0} />
    <B p={[0, 0.06, 7.2]} s={[60, 0.12, 0.2]} c="#9A9EA6" />
    {Array.from({ length: 8 }, (_, i) => {
      const x = -14 + i * 4, h = 4 + rnd(i + 21) * 4;
      return <House key={i} p={[x, 0, 11]} w={3.6} h={h} d={3} c={["#B5654A", "#8E5A4A", "#C9A27A", "#6E7A8E", "#A85A3E"][i % 5]} ry={Math.PI} seed={i + 30} rows={Math.max(1, Math.floor(h / 1.6))} cols={3} />;
    })}
    {[-6, 0.0, 6].map((x) => (
      <group key={x} position={[x === 0 ? 4.2 : x, 0, 7.6]}>
        <Cyl p={[0, 1.8, 0]} r={0.05} h={3.6} c="#1E2A22" seg={8} />
        <B p={[0, 3.6, 0]} s={[0.28, 0.28, 0.28]} c="#FFE7A8" e="#FFD27A" ei={night ? 2.4 : 0.8} shadow={false} />
        {night && <Glow p={[0, 3.6, 0]} r={0.9} c="#FFD27A" o={0.2} />}
      </group>
    ))}
    {snow && Array.from({ length: 10 }, (_, i) => <Blob key={i} p={[-12 + i * 2.6 + rnd(i) * 0.6, 0, 7.0]} s={[0.7, 0.25, 0.35]} c="#EEF3F9" />)}
    <B p={[-4.5, 0.5, 6.2]} s={[2.4, 1.0, 1.2]} c="#2E4E8C" />
    <B p={[-4.5, 1.1, 6.2]} s={[1.4, 0.5, 1.1]} c="#2C3A52" />
  </>
);

const Forest: React.FC<{ floor: string; tropical?: boolean }> = ({ floor, tropical }) => (
  <>
    <B p={[0, -0.04, 8]} s={[60, 0.08, 12]} c={floor} floor={0} />
    {Array.from({ length: 22 }, (_, i) => {
      const x = -14 + (i % 11) * 2.8 + rnd(i) * 1.2, z = 8.5 + Math.floor(i / 11) * 2.6 + rnd(i + 7);
      return tropical ? <Palm key={i} p={[x, 0, z]} h={3 + rnd(i + 3) * 2} lean={(rnd(i + 5) - 0.5) * 0.4} /> : <Pine key={i} p={[x, 0, z]} h={2.6 + rnd(i + 3) * 2} />;
    })}
    {Array.from({ length: 16 }, (_, i) => <Blob key={`b${i}`} p={[-12 + i * 1.6 + rnd(i) * 0.5, 0.2, 7.2 + rnd(i + 2) * 0.8]} s={[0.7, 0.5 + rnd(i) * 0.3, 0.5]} c={tropical ? ["#2E7A3A", "#3E8E3A", "#256A30"][i % 3] : ["#3A6A3A", "#4A7A3A"][i % 2]} />)}
    {Array.from({ length: 4 }, (_, i) => <Blob key={`r${i}`} p={[(i % 2 ? 1 : -1) * (4 + i), 0.2, 6 + i * 0.4]} s={[0.5, 0.35, 0.45]} c="#7A7A72" />)}
  </>
);

const Beach: React.FC<{ floor: string }> = ({ floor }) => (
  <>
    <B p={[0, -0.04, 9]} s={[60, 0.08, 14]} c={floor} floor={0} />
    {Array.from({ length: 6 }, (_, i) => <Blob key={i} p={[-15 + i * 6, 0, 13 + rnd(i) * 2]} s={[4, 1.2 + rnd(i + 2), 2]} c="#E2C88E" />)}
    {Array.from({ length: 9 }, (_, i) => <Palm key={`p${i}`} p={[-12 + i * 3 + rnd(i) * 1.2, 0, 10 + rnd(i + 4) * 2]} h={3 + rnd(i + 6) * 2} lean={(rnd(i + 8) - 0.5) * 0.5} />)}
    <group position={[-4.6, 0, 7.4]}>
      {[[-0.9, -0.6], [0.9, -0.6], [-0.9, 0.6], [0.9, 0.6]].map(([x, z], i) => <Cyl key={i} p={[x, 1.0, z]} r={0.06} h={2} c="#8E6B3A" seg={6} />)}
      <B p={[0, 2.05, 0]} s={[2.3, 0.12, 1.7]} c="#C9A050" />
      <B p={[0, 0.5, 0]} s={[1.8, 1.0, 0.1]} c="#B5854A" />
    </group>
    <group position={[4.2, 0, 6.6]}>
      <Cyl p={[0, 1.1, 0]} r={0.04} h={2.2} c="#EEE" seg={6} />
      <mesh position={[0, 2.1, 0]}><coneGeometry args={[1.2, 0.5, 8]} /><meshStandardMaterial color="#E8584A" flatShading /></mesh>
      <B p={[0.8, 0.2, 0.6]} s={[0.5, 0.06, 1.3]} c="#3A8AC8" />
    </group>
  </>
);

const Stage: React.FC<{ floor: string }> = ({ floor }) => (
  <>
    <B p={[0, -0.04, 7]} s={[24, 0.08, 10]} c={floor} floor={0} />
    <B p={[0, 3, 11]} s={[24, 6, 0.3]} c="#1E1A26" />
    {[-11, 11].map((x) => <B key={x} p={[x, 3, 5]} s={[0.3, 6, 14]} c="#1E1A26" />)}
    {/* Gerüst mit Scheinwerfern */}
    <B p={[0, 4.6, 7]} s={[16, 0.12, 0.12]} c="#3A3A42" />
    {Array.from({ length: 6 }, (_, i) => <group key={i} position={[-6 + i * 2.4, 4.4, 7]}><B p={[0, 0, 0]} s={[0.3, 0.3, 0.4]} c="#222" /><B p={[0, 0, -0.21]} s={[0.22, 0.22, 0.02]} c="#FFF0C8" e="#FFF0C8" ei={1.5} shadow={false} /></group>)}
    {/* Kulissenwände von hinten (Holzlatten), Leiter, Kisten */}
    {[-5.5, 5.2].map((x, i) => (
      <group key={x} position={[x, 0, 8.6]} rotation={[0, i ? -0.3 : 0.3, 0]}>
        <B p={[0, 1.4, 0]} s={[3, 2.8, 0.06]} c="#C9A878" />
        {[0.4, 1.4, 2.4].map((y) => <B key={y} p={[0, y, 0.06]} s={[3, 0.1, 0.06]} c="#8E6B3A" />)}
      </group>
    ))}
    <group position={[-3.6, 0, 6.6]} rotation={[0, 0.4, 0]}>
      {[-0.25, 0.25].map((x) => <B key={x} p={[x, 1.2, 0]} s={[0.05, 2.4, 0.05]} c="#C0C4CC" rz={x > 0 ? -0.06 : 0.06} />)}
      {Array.from({ length: 6 }, (_, i) => <B key={i} p={[0, 0.3 + i * 0.38, 0]} s={[0.5, 0.04, 0.05]} c="#C0C4CC" />)}
    </group>
    <Crate p={[4.6, 0, 6.6]} ry={0.4} />
    <Crate p={[5.3, 0, 7.2]} ry={-0.2} s={0.8} />
  </>
);

/** Rückseite eines Sets: Abschluss + Filmteam */
export const Backside: React.FC<{ back: Back; f: number }> = ({ back, f }) => {
  const cold = (back.kind === "street" && back.snow) || (back.kind === "room" && back.cold);
  return (
    <>
      <Static>
        {back.kind === "room" && <Room {...back} />}
        {back.kind === "street" && <Street {...back} />}
        {back.kind === "forest" && <Forest {...back} />}
        {back.kind === "beach" && <Beach {...back} />}
        {back.kind === "stage" && <Stage {...back} />}
      </Static>
      <Team f={f} cold={cold} />
    </>
  );
};

/** Welche Sets eine Rückseite bekommen (die übrigen sind schon rundum gebaut) */
export const BACKS: Record<string, Back> = {
  film_set: { kind: "stage", floor: "#4A3E48" },
  studio: { kind: "stage", floor: "#1E1A1C" },
  office: { kind: "room", floor: "#7B8FA6", wall: "#E4D9C6", trim: "#8A7A62" },
  living_room_xmas: { kind: "room", floor: "#5E3B22", wall: "#6E2A26", trim: "#3A2014", cold: true },
  snowy_street: { kind: "street", floor: "#E8EDF3", night: true, snow: true },
  city_night: { kind: "street", floor: "#2A2E3E", night: true },
  jungle: { kind: "forest", floor: "#4E7A3A", tropical: true },
  ocean: { kind: "beach", floor: "#EED9A4" },
};
