// Drehort makeup_trailer (Schnitt, für den Grinch-Prototyp): enger Maskenwagen am Filmstudio, rundum gebaut.
// Eigene, allgemeine Gestaltung (kein Nachbau aus einem Film): Spiegel mit Glühbirnen, Schminktisch voller Pinsel,
// Töpfe, Kleber, Perückenköpfe, grüne Fellstücke an Haken, Wanduhr, Kassettenrekorder, offene Tür aufs verschneite Set,
// zwei Maskenbildner. Gang |x| < 1,2 bei z 0 bis −2,8 bleibt frei (Gegenschuss-Kamera bei z ≈ −3,3), Rückwand bei z −4,4.
// Stimmung (MoodCtx, setzt der Schnitt je Szene): tight = Steigerung (Licht enger, dunkler, kühler, Uhr rast),
// warm = nach dem Trainer (wärmer, heller).
import React, { createContext, useContext } from "react";
import { B, Ball, Cone, Cyl, Snow, rnd, type V3 } from "./Sets3D";
import { Static } from "./Merge3D";
import { Blob } from "./Dioramas";
import { CREW, Extra } from "./Extras2D";

export const MoodCtx = createContext<{ tight: number; warm: number }>({ tight: 0, warm: 0 });

const WALL = "#B98E6A", WALL_D = "#8E6A4E", TRIM = "#5A3E2E", FLOOR_A = "#6E5A4C", FLOOR_B = "#5C4A3E";
const FUR_G = ["#6E9A34", "#5E8A2C", "#7FAE3E"];
const mix = (a: string, b: string, t: number) => {
  const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
};

/** Spiegel mit Glühbirnen-Rahmen (eine Birne flackert) */
const Mirror: React.FC<{ p: V3; w: number; h: number; f: number; flick: number }> = ({ p, w, h, f, flick }) => {
  const bulbs: V3[] = [];
  for (let i = 0; i <= 7; i++) bulbs.push([-w / 2 + (i / 7) * w, h / 2 + 0.07, 0.06]);
  for (let i = 1; i <= 3; i++) { bulbs.push([-w / 2 - 0.07, h / 2 - (i / 4) * h, 0.06]); bulbs.push([w / 2 + 0.07, h / 2 - (i / 4) * h, 0.06]); }
  return (
    <group position={p}>
      <B p={[0, 0, -0.02]} s={[w + 0.3, h + 0.3, 0.05]} c="#E8D9B0" />
      <B p={[0, 0, 0.01]} s={[w, h, 0.02]} c="#8FA6B4" e="#B8CCD8" ei={0.15} />
      <B p={[-w * 0.2, h * 0.1, 0.025]} s={[w * 0.08, h * 0.9, 0.005]} c="#D8E6EE" e="#D8E6EE" ei={0.3} shadow={false} rz={-0.5} />
      {bulbs.map((b, i) => {
        const on = i === 5 ? (Math.sin(f * 1.7) * Math.sin(f * 0.43) > -0.2 ? flick : 0.05) : 1;
        return <Ball key={i} p={b} r={0.055} c="#FFF1C8" e="#FFD88A" ei={1.6 * on} />;
      })}
    </group>
  );
};

/** Barber-/Maskenstuhl */
const Chair: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cyl p={[0, 0.05, 0]} r={0.32} h={0.08} c="#B8B8C0" seg={16} />
    <Cyl p={[0, 0.3, 0]} r={0.07} h={0.45} c="#C8C8D0" />
    <B p={[0, 0.58, 0]} s={[0.62, 0.14, 0.58]} c="#7A1E2A" />
    <B p={[0, 1.0, -0.27]} s={[0.6, 0.78, 0.12]} c="#7A1E2A" />
    <B p={[0, 1.5, -0.25]} s={[0.3, 0.2, 0.1]} c="#7A1E2A" />
    {[-0.34, 0.34].map((x) => <B key={x} p={[x, 0.76, 0.02]} s={[0.08, 0.06, 0.5]} c="#C8C8D0" />)}
    <B p={[0, 0.3, 0.38]} s={[0.4, 0.05, 0.18]} c="#C8C8D0" />
  </group>
);

/** Perückenkopf auf Ständer (mit Haar) */
const WigHead: React.FC<{ p: V3; hair: string }> = ({ p, hair }) => (
  <group position={p}>
    <Cyl p={[0, 0.08, 0]} r={0.05} h={0.16} c="#3A3A40" />
    <Ball p={[0, 0.27, 0]} r={0.13} c="#E8DCCB" />
    <Blob p={[0, 0.32, -0.02]} s={[0.15, 0.11, 0.15]} c={hair} />
  </group>
);

/** Pinselbecher, Töpfe, Kleber, Puderquasten auf einem Tisch (y = Tischplatte) */
const TableClutter: React.FC<{ x0: number; x1: number; y: number; z: number; seed: number }> = ({ x0, x1, y, z, seed }) => (
  <>
    {Array.from({ length: 16 }, (_, i) => {
      const x = x0 + ((i + 0.5) / 16) * (x1 - x0) + (rnd(seed + i) - 0.5) * 0.08, zz = z + (rnd(seed + i * 3) - 0.5) * 0.3, k = i % 5;
      if (k === 0) return <group key={i} position={[x, y, zz]}>{/* Pinselbecher */}
        <Cyl p={[0, 0.07, 0]} r={0.045} h={0.14} c="#2E3A4A" />
        {[-0.02, 0, 0.02].map((d, j) => <group key={j}><Cyl p={[d, 0.19, d * 0.5]} r={0.006} h={0.16} c="#C8A060" rz={d * 4} /><Cone p={[d * 1.6, 0.29, d * 0.5]} r={0.012} h={0.04} c="#3A2A20" rx={Math.PI} /></group>)}
      </group>;
      if (k === 1) return <Cyl key={i} p={[x, y + 0.03, zz]} r={0.05} h={0.06} c={["#6E9A34", "#C9B08A", "#D8C0A8", "#8A3A3A"][i % 4]} seg={12} />;
      if (k === 2) return <group key={i} position={[x, y, zz]}>{/* Kleber */}
        <Cyl p={[0, 0.07, 0]} r={0.03} h={0.14} c="#F2EEE6" /><Cone p={[0, 0.16, 0]} r={0.02} h={0.05} c="#D7263D" />
      </group>;
      if (k === 3) return <Blob key={i} p={[x, y + 0.03, zz]} s={[0.07, 0.035, 0.07]} c="#F4E8DC" />;
      return <Blob key={i} p={[x, y + 0.04, zz]} s={[0.1, 0.05, 0.08]} c={FUR_G[i % 3]} />; // Fellstück
    })}
  </>
);

/** Wanduhr: Zeiger laufen, in der Steigerung rasen sie */
const Clock: React.FC<{ p: V3; ry: number; f: number; speed: number }> = ({ p, ry, f, speed }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cyl p={[0, 0, 0]} r={0.34} h={0.06} c="#2A2A2A" rx={Math.PI / 2} seg={28} />
    <Cyl p={[0, 0, 0.035]} r={0.29} h={0.01} c="#FFFDF2" rx={Math.PI / 2} seg={28} />
    {Array.from({ length: 12 }, (_, i) => <B key={i} p={[Math.sin((i / 12) * Math.PI * 2) * 0.24, Math.cos((i / 12) * Math.PI * 2) * 0.24, 0.045]} s={[0.02, 0.05, 0.005]} c="#222" rz={-(i / 12) * Math.PI * 2} shadow={false} />)}
    <group position={[0, 0, 0.05]} rotation={[0, 0, -f * 0.03 * speed]}><B p={[0, 0.1, 0]} s={[0.022, 0.21, 0.01]} c="#111" shadow={false} /></group>
    <group position={[0, 0, 0.055]} rotation={[0, 0, -f * 0.0025 * speed - 1.2]}><B p={[0, 0.065, 0]} s={[0.03, 0.14, 0.01]} c="#111" shadow={false} /></group>
    <Cyl p={[0, 0, 0.06]} r={0.02} h={0.01} c="#C0392B" rx={Math.PI / 2} />
  </group>
);

/** Kassettenrekorder */
const Tape: React.FC<{ p: V3; ry: number; f: number }> = ({ p, ry, f }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 0.11, 0]} s={[0.46, 0.22, 0.14]} c="#2B2B33" />
    {[-0.13, 0.13].map((x) => <Cyl key={x} p={[x, 0.11, 0.075]} r={0.07} h={0.01} c="#55555E" rx={Math.PI / 2} seg={16} />)}
    <B p={[0, 0.15, 0.072]} s={[0.12, 0.06, 0.01]} c="#1A1A1E" shadow={false} />
    {[-0.04, 0.04].map((x) => <group key={x} position={[x, 0.15, 0.08]} rotation={[0, 0, f * 0.2]}><B p={[0, 0, 0]} s={[0.02, 0.005, 0.004]} c="#DDD" shadow={false} /></group>)}
    <Cyl p={[0.12, 0.25, 0]} r={0.008} h={0.12} c="#888" rz={0.3} />
  </group>
);

const Room: React.FC = () => (
  <>
    {/* Boden: Linoleum-Karo, Teppich vor dem Spiegel, Kabel, Kisten */}
    <B p={[0, -0.05, 0]} s={[8, 0.1, 10]} c={FLOOR_A} floor={0} />
    {Array.from({ length: 16 * 20 }, (_, i) => (i + Math.floor(i / 16)) % 2 ? null : <B key={i} p={[-3.75 + (i % 16) * 0.5, 0.002, -4.75 + Math.floor(i / 16) * 0.5]} s={[0.5, 0.01, 0.5]} c={FLOOR_B} floor={1} shadow={false} />)}
    <B p={[0, 0.008, -2.6]} s={[3.4, 0.012, 2.6]} c="#7A3040" floor={2} shadow={false} />
    <B p={[0, 0.012, -2.6]} s={[3.1, 0.012, 2.3]} c="#923A4C" floor={3} shadow={false} />
    {/* Rückwand (Spiegelseite) */}
    <B p={[0, 1.35, -4.4]} s={[7, 2.7, 0.15]} c={WALL} />
    {Array.from({ length: 13 }, (_, i) => <B key={i} p={[-3.0 + i * 0.5, 1.35, -4.31]} s={[0.03, 2.7, 0.01]} c={WALL_D} shadow={false} />)}
    <B p={[0, 0.06, -4.3]} s={[7, 0.12, 0.05]} c={TRIM} />
    {/* Schminktisch über die ganze Breite */}
    <B p={[0, 0.82, -3.95]} s={[5.6, 0.06, 0.7]} c="#E8E0D0" />
    <B p={[0, 0.42, -4.05]} s={[5.6, 0.78, 0.5]} c="#8E6A4E" />
    {Array.from({ length: 7 }, (_, i) => <B key={i} p={[-2.4 + i * 0.8, 0.5, -3.79]} s={[0.7, 0.3, 0.01]} c="#7A5A42" shadow={false} />)}
    <TableClutter x0={-2.7} x1={2.7} y={0.85} z={-3.85} seed={3} />
    <WigHead p={[-2.5, 0.85, -4.0]} hair="#3A2A20" />
    <WigHead p={[2.55, 0.85, -4.0]} hair="#C9B08A" />
    {/* Seitenwände: links Haken mit Fellstücken, Regal mit Perückenköpfen; rechts Kostümstange */}
    <B p={[-3.5, 1.35, -0.2]} s={[0.15, 2.7, 8.6]} c={WALL} />
    <B p={[3.5, 1.35, -0.2]} s={[0.15, 2.7, 8.6]} c={WALL} />
    {[-3.43, 3.43].map((x) => Array.from({ length: 17 }, (_, i) => <B key={`${x}${i}`} p={[x, 1.35, -4.2 + i * 0.5]} s={[0.01, 2.7, 0.03]} c={WALL_D} shadow={false} />))}
    <B p={[-3.38, 1.75, 0.6]} s={[0.06, 0.06, 3.2]} c={TRIM} />
    {Array.from({ length: 7 }, (_, i) => (
      <group key={i} position={[-3.3, 1.66, -0.7 + i * 0.45]}>
        <Cyl p={[0, 0.05, 0]} r={0.015} h={0.1} c="#C8A040" rz={Math.PI / 2} />
        <Blob p={[0.06, -0.12 - rnd(i) * 0.06, 0]} s={[0.06, 0.16 + rnd(i + 4) * 0.08, 0.12]} c={FUR_G[i % 3]} />
      </group>
    ))}
    <B p={[-3.25, 2.2, -2.4]} s={[0.4, 0.04, 1.6]} c={TRIM} />
    {[-3.0, -2.5, -1.95].map((z, i) => <WigHead key={z} p={[-3.22, 2.22, z]} hair={["#6E9A34", "#2A2A2A", "#E8D8B0"][i]} />)}
    <group position={[3.15, 0, 0.4]}>{/* Kostümstange */}
      {[-1.0, 1.0].map((z) => <Cyl key={z} p={[0, 0.9, z]} r={0.02} h={1.8} c="#888" />)}
      <Cyl p={[0, 1.78, 0]} r={0.02} h={2.0} c="#888" rx={Math.PI / 2} />
      {Array.from({ length: 6 }, (_, i) => <B key={i} p={[0, 1.25, -0.8 + i * 0.32]} s={[0.36, 1.0, 0.08]} c={["#2E4E9C", "#C0392B", "#5F6B3C", "#E8E2D4", "#3A3F4B", "#7A3E8C"][i]} />)}
    </group>
    <group position={[3.0, 0, -2.6]}>{/* kleiner Kühlschrank mit Kaffeemaschine */}
      <B p={[0, 0.45, 0]} s={[0.6, 0.9, 0.6]} c="#E6E6EC" />
      <B p={[-0.31, 0.6, 0]} s={[0.02, 0.3, 0.04]} c="#999" />
      <B p={[0, 1.05, 0]} s={[0.3, 0.3, 0.26]} c="#2A2A30" />
      <Cyl p={[0, 0.95, 0.06]} r={0.06} h={0.12} c="#3A4A5A" />
    </group>
    {/* Vorderwand mit offener Tür (Blick aufs verschneite Set) */}
    <B p={[-1.6, 1.35, 4.3]} s={[3.8, 2.7, 0.15]} c={WALL} />
    <B p={[2.85, 1.35, 4.3]} s={[1.3, 2.7, 0.15]} c={WALL} />
    <B p={[1.7, 2.45, 4.3]} s={[1.0, 0.5, 0.15]} c={WALL} />
    <B p={[1.7, 1.1, 4.32]} s={[1.08, 2.2, 0.04]} c={TRIM} />
    <B p={[2.15, 1.0, 3.85]} s={[0.06, 2.0, 0.9]} c="#C9B8A0" ry={0.2} />{/* Türblatt offen */}
    <group position={[1.7, 0, 6.5]}>{/* draußen: Schnee, Studiohallen, Scheinwerfer */}
      <B p={[0, -0.04, 0]} s={[12, 0.1, 8]} c="#EEF2F8" />
      <B p={[0, 2.5, 3.5]} s={[12, 5, 0.2]} c="#8E9AAE" />
      <B p={[-2.5, 1.5, 2.0]} s={[2.4, 3, 2.4]} c="#A8B2C4" />
      {[[-1, 1.5], [0.8, 2.2], [2.4, 1.2]].map(([x, z], i) => <group key={i}><Cone p={[x, 0.9, z]} r={0.5} h={1.6} c="#2F5A3A" /><Cone p={[x, 1.6, z]} r={0.35} h={1.0} c="#3A6B46" /><Cone p={[x, 1.75, z]} r={0.3} h={0.5} c="#F4F8FC" /></group>)}
      <Blob p={[0.4, 0, -0.5]} s={[1.2, 0.3, 0.8]} c="#F4F8FC" />
    </group>
    {/* Mantelhaken, Heizkörper, Mülleimer, Kiste */}
    <group position={[-2.8, 0, 4.1]}>
      <B p={[0, 0.35, 0]} s={[0.9, 0.5, 0.12]} c="#D8D8DC" />
      {Array.from({ length: 8 }, (_, i) => <B key={i} p={[-0.4 + i * 0.115, 0.35, 0.07]} s={[0.04, 0.48, 0.02]} c="#C4C4CA" shadow={false} />)}
      <B p={[0.6, 1.8, 0.05]} s={[0.7, 0.05, 0.05]} c={TRIM} />
      <B p={[0.45, 1.45, 0.12]} s={[0.36, 0.7, 0.12]} c="#3A3F4B" />
    </group>
    <Cyl p={[-2.6, 0.2, 1.4]} r={0.16} h={0.4} c="#5A5A62" seg={12} />
    <B p={[2.6, 0.2, 2.6]} s={[0.6, 0.4, 0.45]} c="#B08A5A" ry={0.4} />
    <B p={[2.6, 0.45, 2.6]} s={[0.4, 0.1, 0.3]} c="#7FAE3E" ry={0.4} />
    {/* Vorne (Kamera-Seite), damit kein leerer Boden: großer Läufer, Haarbüschel und Fellreste, Kabel, Rollwagen, Hocker mit Handtuch */}
    <B p={[0, 0.006, 0.4]} s={[3.0, 0.012, 3.4]} c="#6A2E3A" floor={2} shadow={false} />
    <B p={[0, 0.01, 0.4]} s={[2.7, 0.012, 3.1]} c="#80384A" floor={3} shadow={false} />
    {Array.from({ length: 9 }, (_, i) => <B key={`st${i}`} p={[-1.2 + i * 0.3, 0.014, 0.4]} s={[0.04, 0.01, 3.0]} c="#6A2E3A" floor={4} shadow={false} />)}
    {Array.from({ length: 18 }, (_, i) => <B key={`fz${i}`} p={[(rnd(i + 40) - 0.5) * 4.6, 0.02, -2.6 + rnd(i + 60) * 3.4]} s={[0.07 + rnd(i) * 0.05, 0.015, 0.04 + rnd(i + 5) * 0.03]} c={FUR_G[i % 3]} ry={i} shadow={false} />)}
    {Array.from({ length: 10 }, (_, i) => <B key={`kb${i}`} p={[1.9 - i * 0.02, 0.015, -3.3 + i * 0.55]} s={[0.025, 0.02, 0.58]} c="#1E1E22" ry={Math.sin(i) * 0.4} shadow={false} />)}
    <group position={[-1.75, 0, 1.3]} rotation={[0, 0.3, 0]}>{/* Rollwagen mit Schubladen */}
      <B p={[0, 0.5, 0]} s={[0.55, 0.8, 0.45]} c="#2E3A4A" />
      {[0.25, 0.5, 0.75].map((y) => <B key={y} p={[0, y, 0.23]} s={[0.5, 0.2, 0.01]} c="#3E4C5E" shadow={false} />)}
      {[[-0.22, -0.18], [0.22, -0.18], [-0.22, 0.18], [0.22, 0.18]].map(([x, z], i) => <Ball key={i} p={[x, 0.05, z]} r={0.05} c="#222" />)}
      <TableClutter x0={-0.25} x1={0.25} y={0.9} z={0} seed={20} />
    </group>
    <group position={[1.8, 0, 1.1]}>{/* Hocker mit Handtuch und Föhn */}
      <Cyl p={[0, 0.55, 0]} r={0.22} h={0.06} c="#C0392B" seg={16} />
      {[0, 2.1, 4.2].map((a) => <Cyl key={a} p={[Math.cos(a) * 0.14, 0.27, Math.sin(a) * 0.14]} r={0.02} h={0.55} c="#999" />)}
      <B p={[0.02, 0.6, 0]} s={[0.36, 0.05, 0.3]} c="#F2EEE6" ry={0.4} />
      <B p={[-0.05, 0.66, 0.02]} s={[0.22, 0.08, 0.08]} c="#E8C547" ry={-0.6} />
    </group>
    <B p={[-1.5, 0.02, 2.4]} s={[0.5, 0.04, 0.4]} c="#F2EEE6" ry={0.7} />
    <B p={[1.4, 0.15, 2.6]} s={[0.4, 0.3, 0.3]} c="#B08A5A" ry={-0.3} />
    {/* Decke mit Lichtleisten */}
    <B p={[0, 2.72, -0.2]} s={[7, 0.08, 8.6]} c="#D8CCB8" />
  </>
);

export const MakeupTrailer: React.FC<{ f: number }> = ({ f }) => {
  const { tight, warm } = useContext(MoodCtx);
  const amb = (0.75 - 0.45 * tight + 0.2 * warm);
  const tint = mix(mix("#FFE8CC", "#BFD0E8", tight), "#FFD7A0", warm);
  const flick = 0.55 + 0.45 * Math.abs(Math.sin(f * 2.3));
  return (
    <>
      <color attach="background" args={[mix("#3A2A24", "#1A1A22", tight)]} />
      <fog attach="fog" args={[mix("#3A2A24", "#14141C", tight), 7 - 2 * tight, 16]} />
      <hemisphereLight args={[tint, "#4A3A30", amb]} />
      <directionalLight position={[2.5, 4, 3]} intensity={0.9 - 0.5 * tight + 0.2 * warm} color={tint} castShadow shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-far={16} />
      {/* Deckenspot auf den Platz vor dem Spiegel: in der Steigerung enger und härter */}
      <spotLight position={[0, 2.65, 0.6]} angle={0.75 - 0.4 * tight} penumbra={0.6 - 0.3 * tight} intensity={14 + 8 * tight + 4 * warm} distance={7} decay={1.4} color={tint} />
      <pointLight position={[0, 1.6, -3.4]} intensity={4 * (0.6 + 0.4 * flick)} distance={5} decay={1.6} color="#FFD88A" />
      <Static>
        <Room />
        <Chair p={[-1.9, 0, -1.7]} ry={0.5} />
      </Static>
      <Mirror p={[0, 1.65, -4.3]} w={2.6} h={1.1} f={f} flick={flick} />
      <Mirror p={[-2.4, 1.65, -4.3]} w={0.9} h={1.0} f={f + 30} flick={1} />
      <Mirror p={[2.4, 1.65, -4.3]} w={0.9} h={1.0} f={f + 60} flick={1} />
      <Clock p={[-3.4, 2.05, 2.0]} ry={Math.PI / 2} f={f} speed={1 + 5 * tight} />
      <Tape p={[1.9, 0.85, -3.75]} ry={-0.2} f={f} />
      <Snow f={f} n={70} box={[0.9, 2.6, 0.1, 2.6, 4.4, 8]} />
      {/* zwei Maskenbildner bei der Arbeit: am Perückenkopf und mit Pinsel am Stuhl */}
      <Extra p={[1.75, 0, -3.1]} kind="watch" l={CREW[0]} f={f} i={71} />
      <Extra p={[-1.6, 0, -2.5]} kind="point" l={CREW[2]} f={f} i={72} />
    </>
  );
};
