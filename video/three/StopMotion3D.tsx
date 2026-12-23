// Drehort stop_motion_stage (Szenerie, für The Nightmare Before Christmas, 24.12.2026): dunkle Trickfilm-Bühne Anfang der 90er.
// Rundum gebaut. Vorn (hinter den Figuren): großer Tisch mit kleiner verschneiter Fantasie-Stadt (eigenes Design),
// Filmkamera auf Stativ, warme Lampen, schwarze Vorhänge, Regal mit Puppenköpfen, Fenster zur Baustelle mit Ramme.
// Gegenschuss (z > 2): Werkbank mit Puppenteilen, Regal mit Köpfen, Bildtafeln, Animator. Keine modernen Bildschirme.
// Beben: Sätze mit Geräusch thud (QuakeCtx, Bildnummern in der Szene) lassen Lampen, Regale und Tisch zittern, Staub rieselt.
import React, { createContext, useContext } from "react";
import { B, Ball, Cone, Cyl, Key, Spot, rnd, type V3 } from "./Sets3D";
import { Seg } from "./Dioramas";
import { Static } from "./Merge3D";
import { CREW, Extra } from "./Extras2D";

/** Bildnummern (in der Szene), an denen die Ramme einschlägt. StoryVideo setzt sie aus scene.sounds (thud). */
export const QuakeCtx = createContext<number[]>([]);
const RAM = 36; // Takt der Ramme in Bildern

/* ---------- Mini-Stadt auf dem Tisch (Maßstab etwa 1:20) ---------- */
const Mini: React.FC<{ p: V3; w: number; h: number; c: string; ry?: number; tilt?: number }> = ({ p, w, h, c, ry = 0, tilt = 0 }) => (
  <group position={p} rotation={[0, ry, tilt]}>
    <B p={[0, h / 2, 0]} s={[w, h, w * 0.8]} c={c} />
    <B p={[-w * 0.26, h + w * 0.18, 0]} s={[w * 0.62, 0.025, w * 0.9]} c="#F4F6FA" rz={0.62} />
    <B p={[w * 0.26, h + w * 0.18, 0]} s={[w * 0.62, 0.025, w * 0.9]} c="#F4F6FA" rz={-0.62} />
    <B p={[0, h * 0.55, w * 0.41]} s={[w * 0.3, w * 0.3, 0.01]} c="#FFD27A" e="#FFC060" ei={1.6} shadow={false} />
  </group>
);
const TownFixed: React.FC = () => (
  <>
    {/* Schneedecke, Hügel mit Spiralweg, Zaun, Bäume */}
    <B p={[0, 0.02, 0]} s={[1.8, 0.04, 0.82]} c="#E8ECF4" />
    <Cyl p={[0.55, 0.1, -0.12]} r={0.22} r2={0.3} h={0.16} c="#E0E6F0" seg={12} />
    <Cyl p={[0.55, 0.24, -0.12]} r={0.13} r2={0.2} h={0.14} c="#D8E0EC" seg={12} />
    <Cone p={[0.55, 0.38, -0.12]} r={0.13} h={0.16} c="#E8ECF4" seg={12} />
    <Seg a={[0.55, 0.45, -0.12]} b={[0.6, 0.62, -0.1]} r={0.008} c="#3A2A30" />
    <Seg a={[0.6, 0.62, -0.1]} b={[0.66, 0.66, -0.1]} r={0.006} c="#3A2A30" />
    <Mini p={[-0.65, 0.04, -0.2]} w={0.16} h={0.2} c="#6A5A8A" ry={0.2} tilt={0.08} />
    <Mini p={[-0.42, 0.04, -0.24]} w={0.13} h={0.3} c="#8A4A4A" ry={-0.15} tilt={-0.06} />
    <Mini p={[-0.2, 0.04, -0.22]} w={0.15} h={0.16} c="#4A6A7A" ry={0.1} />
    <Mini p={[0.12, 0.04, -0.25]} w={0.12} h={0.24} c="#7A6A40" ry={-0.25} tilt={0.1} />
    <Mini p={[-0.55, 0.04, 0.18]} w={0.12} h={0.14} c="#5A7A5A" ry={0.4} />
    <Mini p={[0.2, 0.04, 0.2]} w={0.14} h={0.18} c="#6A4A6A" ry={-0.3} tilt={-0.05} />
    {/* schiefer Turm mit Uhr */}
    <group position={[-0.05, 0.04, -0.05]} rotation={[0, 0.3, 0.12]}>
      <B p={[0, 0.2, 0]} s={[0.09, 0.4, 0.09]} c="#5A4A6A" />
      <B p={[0.01, 0.46, 0]} s={[0.07, 0.14, 0.07]} c="#4A3A5A" rz={-0.15} />
      <Cone p={[0.02, 0.6, 0]} r={0.06} h={0.16} c="#F4F6FA" seg={6} />
      <Cyl p={[0, 0.3, 0.046]} r={0.025} h={0.006} c="#FFE7A0" e="#FFD870" ei={1.4} rx={Math.PI / 2} seg={10} />
    </group>
    {Array.from({ length: 9 }, (_, i) => <Cone key={i} p={[-0.85 + i * 0.2 + rnd(i) * 0.06, 0.1, i % 2 ? 0.33 : -0.36]} r={0.035} h={0.13 + rnd(i + 4) * 0.06} c={i % 3 ? "#3E5A4A" : "#E8ECF4"} seg={6} />)}
    {Array.from({ length: 12 }, (_, i) => <B key={`z${i}`} p={[-0.8 + i * 0.12, 0.07, 0.38]} s={[0.008, 0.06, 0.008]} c="#2A2030" shadow={false} />)}
    <B p={[-0.14, 0.09, 0.38]} s={[1.34, 0.008, 0.008]} c="#2A2030" shadow={false} />
    {[[-0.3, 0.05], [0.32, -0.02], [-0.8, 0.0]].map(([x, z], i) => <group key={`l${i}`}>
      <Cyl p={[x, 0.1, z]} r={0.005} h={0.12} c="#2A2030" seg={4} />
      <Ball p={[x, 0.17, z]} r={0.014} c="#FFE7A0" e="#FFD870" ei={2} d={0} />
    </group>)}
  </>
);

/** Arbeitstisch mit Stadt: steht hinter den Figuren, links der Mitte (Gegenschuss-Kamera bei x 0,7, z −3,3 bleibt frei) */
const TableFixed: React.FC = () => (
  <>
    <B p={[0, 0.82, 0]} s={[2.0, 0.06, 0.95]} c="#6B4A30" />
    <B p={[0, 0.76, 0]} s={[1.9, 0.06, 0.85]} c="#4E3422" />
    {[[-0.92, -0.4], [0.92, -0.4], [-0.92, 0.4], [0.92, 0.4]].map(([x, z], i) => <B key={i} p={[x, 0.38, z]} s={[0.08, 0.76, 0.08]} c="#4E3422" />)}
    {/* Schwarzer Stoff am Tischrand, Werkzeug, Draht, Ersatzköpfe in einer Schachtel */}
    <B p={[0, 0.55, 0.47]} s={[2.0, 0.45, 0.01]} c="#1A1418" />
    <group position={[0, 0.85, 0]}><TownFixed /></group>
    <B p={[0.82, 0.88, 0.32]} s={[0.22, 0.06, 0.16]} c="#8A6A44" />
    {[0, 1, 2].map((i) => <Ball key={i} p={[0.76 + i * 0.06, 0.94, 0.32]} r={0.026} c={["#F2EEE4", "#E8D8C0", "#F2EEE4"][i]} />)}
    <Seg a={[-0.88, 0.86, 0.3]} b={[-0.7, 0.86, 0.38]} r={0.006} c="#9AA0A8" />
  </>
);

/** Regal mit Puppenköpfen, Armen und Gläsern */
const Shelf: React.FC<{ p: V3; ry: number; seed: number }> = ({ p, ry, seed }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-0.6, 0.6].map((x) => <B key={x} p={[x, 1.0, 0]} s={[0.05, 2.0, 0.35]} c="#5A4030" />)}
    {[0.35, 0.85, 1.35, 1.85].map((y, r) => <group key={y}>
      <B p={[0, y - 0.05, 0]} s={[1.25, 0.04, 0.35]} c="#6B4A30" />
      {Array.from({ length: 5 }, (_, i) => {
        const k = (seed + r * 5 + i) % 4, x = -0.48 + i * 0.24;
        if (k === 0) return <group key={i}><Ball p={[x, y + 0.08, 0.02]} r={0.08} c={["#F2EEE4", "#D8E0C8", "#E8D0D8"][(i + r) % 3]} />
          <Ball p={[x - 0.03, y + 0.1, 0.09]} r={0.016} c="#111" d={0} /><Ball p={[x + 0.03, y + 0.1, 0.09]} r={0.016} c="#111" d={0} /></group>;
        if (k === 1) return <Cyl key={i} p={[x, y + 0.08, 0]} r={0.06} h={0.16} c="#8EB0B8" seg={8} />;
        if (k === 2) return <group key={i}><Seg a={[x - 0.08, y + 0.02, 0]} b={[x + 0.06, y + 0.12, 0]} r={0.012} c="#9AA0A8" /><Ball p={[x + 0.07, y + 0.13, 0]} r={0.02} c="#E8D8C0" d={0} /></group>;
        return <B key={i} p={[x, y + 0.07, 0]} s={[0.16, 0.14, 0.2]} c={["#8A3A3A", "#3A5A8A", "#C9A050"][(i + r) % 3]} />;
      })}
    </group>)}
  </group>
);

/** Filmkamera der frühen 90er auf Holzstativ */
const OldCam: React.FC<{ p: V3; ry: number; h?: number }> = ({ p, ry, h = 1.05 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0, 2.1, 4.2].map((a) => <Seg key={a} a={[Math.sin(a) * 0.32, 0, Math.cos(a) * 0.32]} b={[0, h, 0]} r={0.018} c="#7A5A3A" />)}
    <B p={[0, h + 0.12, 0]} s={[0.22, 0.24, 0.36]} c="#2A2A30" />
    <Cyl p={[0, h + 0.12, 0.24]} r={0.06} r2={0.075} h={0.14} c="#111" rx={Math.PI / 2} seg={10} />
    <Cyl p={[0, h + 0.34, -0.05]} r={0.12} h={0.05} c="#3A3A42" rz={Math.PI / 2} seg={12} />
    <Seg a={[0, h, -0.1]} b={[0, h - 0.2, -0.5]} r={0.012} c="#1E1E26" />
  </group>
);

/** Lampe auf Stativ mit warmem Licht (nur Leuchtfläche, kein eigenes Licht) */
const Lamp: React.FC<{ p: V3; ry: number; h?: number }> = ({ p, ry, h = 1.9 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0, 2.1, 4.2].map((a) => <Seg key={a} a={[Math.sin(a) * 0.28, 0, Math.cos(a) * 0.28]} b={[0, 0.5, 0]} r={0.014} c="#1E1E26" />)}
    <Cyl p={[0, h / 2, 0]} r={0.018} h={h} c="#1E1E26" seg={6} />
    <Cyl p={[0, h + 0.05, 0.05]} r={0.13} r2={0.16} h={0.26} c="#2A2A30" rx={1.3} seg={10} />
    <Cyl p={[0, h + 0.03, 0.18]} r={0.12} h={0.01} c="#FFE2B0" e="#FFD490" ei={3} rx={1.3} seg={10} />
  </group>
);

const RoomFixed: React.FC = () => (
  <>
    {/* Boden: dunkle Dielen mit Fugen und Klebemarke am Tisch */}
    <B p={[0, -0.05, 0.3]} s={[9, 0.1, 10.6]} c="#7A5A42" floor={0} />
    {Array.from({ length: 16 }, (_, i) => <B key={i} p={[-4.2 + i * 0.55, 0.001, 0.3]} s={[0.015, 0.01, 10.6]} c="#664A36" shadow={false} floor={1} />)}
    {/* Rückwand mit schwarzen Vorhängen links, Fenster rechts, Bildtafeln dazwischen */}
    {/* Rückwand mit Fensteröffnung (x 0,95 … 2,25, y 1,3 … 2,5) */}
    <B p={[-1.775, 1.8, -4.6]} s={[5.45, 3.6, 0.2]} c="#8A6A58" />
    <B p={[3.375, 1.8, -4.6]} s={[2.25, 3.6, 0.2]} c="#8A6A58" />
    <B p={[1.6, 0.65, -4.6]} s={[1.3, 1.3, 0.2]} c="#8A6A58" />
    <B p={[1.6, 3.05, -4.6]} s={[1.3, 1.1, 0.2]} c="#8A6A58" />
    {Array.from({ length: 10 }, (_, i) => <B key={`v${i}`} p={[-4.0 + i * 0.42, 1.7, -4.42 + (i % 2) * 0.06]} s={[0.4, 3.3, 0.08]} c={i % 2 ? "#3A2A32" : "#4A3640"} />)}
    {[[0.05, 2.15, "#C9A050"], [0.6, 2.2, "#8A4A6A"], [0.05, 1.45, "#4A6A8A"], [0.6, 1.5, "#E8E0D0"]].map(([x, y, c], i) => (
      <group key={`t${i}`} position={[x as number, y as number, -4.48]}>
        <B p={[0, 0, 0]} s={[0.5, 0.38, 0.02]} c="#F2EEE4" />
        <B p={[0, 0.02, 0.012]} s={[0.4, 0.26, 0.005]} c={c as string} shadow={false} />
        <Ball p={[-0.08, 0.04, 0.02]} r={0.05} c="#F2EEE4" d={1} />
        <B p={[0.1, -0.03, 0.016]} s={[0.12, 0.12, 0.004]} c="#2A2030" shadow={false} />
      </group>
    ))}
    {/* Fenster: Rahmen, Sprossen, Fensterbank */}
    <group position={[1.6, 1.9, -4.5]}>
      <B p={[0, 0.62, 0]} s={[1.4, 0.1, 0.12]} c="#8A7A62" />
      <B p={[0, -0.62, 0.05]} s={[1.5, 0.08, 0.25]} c="#8A7A62" />
      {[-0.66, 0, 0.66].map((x) => <B key={x} p={[x, 0, 0]} s={[0.08, 1.25, 0.1]} c="#8A7A62" />)}
      <B p={[0, 0, 0]} s={[1.32, 0.05, 0.08]} c="#8A7A62" />
    </group>
    {/* Seitenwände, Decke mit Lichtgitter */}
    {[-4.5, 4.5].map((x) => <B key={x} p={[x, 1.8, 0.3]} s={[0.2, 3.6, 10.6]} c="#3E302E" />)}
    <B p={[0, 3.65, 0.3]} s={[9, 0.1, 10.6]} c="#1E1818" />
    {[-1.5, 0, 1.5].map((x) => <B key={`g${x}`} p={[x, 3.3, 0]} s={[0.05, 0.05, 9]} c="#6A6A72" />)}
    {[-2.5, 0, 2.5].map((z) => <B key={`h${z}`} p={[0, 3.3, z]} s={[4, 0.05, 0.05]} c="#6A6A72" />)}
    {/* Vorn rechts: Werkbank mit Schraubstock, Drahtgerippen, Leimtopf, Lampe; Stuhl */}
    <group position={[2.6, 0, -3.3]} rotation={[0, -0.25, 0]}>
      <B p={[0, 0.85, 0]} s={[1.5, 0.08, 0.7]} c="#8A6A44" />
      {[[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]].map(([x, z], i) => <B key={i} p={[x, 0.42, z]} s={[0.07, 0.84, 0.07]} c="#5A4030" />)}
      <B p={[-0.5, 0.95, 0.2]} s={[0.12, 0.12, 0.2]} c="#3A4A5A" />
      {[0, 1, 2].map((i) => <group key={`a${i}`}>
        <Seg a={[-0.1 + i * 0.22, 0.89, -0.1]} b={[-0.1 + i * 0.22, 1.15, -0.1]} r={0.008} c="#9AA0A8" />
        <Seg a={[-0.16 + i * 0.22, 1.08, -0.1]} b={[-0.04 + i * 0.22, 1.08, -0.1]} r={0.006} c="#9AA0A8" />
        <Ball p={[-0.1 + i * 0.22, 1.19, -0.1]} r={0.035} c="#E8D8C0" d={0} />
      </group>)}
      <Cyl p={[0.55, 0.95, 0.15]} r={0.06} h={0.12} c="#C9A050" seg={8} />
      <Seg a={[0.6, 0.89, -0.25]} b={[0.5, 1.4, -0.2]} r={0.012} c="#2A2A30" />
      <Cone p={[0.42, 1.38, -0.12]} r={0.1} h={0.12} c="#2E4E3A" e="#FFC870" ei={0.3} seg={8} />
      <Cyl p={[0.42, 1.32, -0.12]} r={0.08} h={0.01} c="#FFF2C8" e="#FFE7A0" ei={2.5} seg={8} />
    </group>
    {/* Boden: Klebeband-Marken, verstreute Skizzen, Kabelrolle */}
    {[[-0.55, 0.35], [0.6, 0.3], [-1.5, -1.1], [0.9, -1.3]].map(([x, z], i) => <group key={`m${i}`} position={[x, 0.004, z]}>
      <B p={[0, 0, 0]} s={[0.26, 0.008, 0.045]} c="#F2C230" ry={0.78} floor={2} shadow={false} />
      <B p={[0, 0, 0]} s={[0.26, 0.008, 0.045]} c="#F2C230" ry={-0.78} floor={2} shadow={false} />
    </group>)}
    {[[-1.4, -0.5, 0.4], [-0.95, -1.6, -0.3], [1.45, -0.8, 0.9], [2.5, -0.4, -0.5], [-2.9, -1.8, 0.2], [1.6, 2.6, 0.3], [-1.9, 3.0, -0.6], [0.3, 0.9, 0.7]].map(([x, z, r], i) => <group key={`sk${i}`} position={[x, 0.006, z]} rotation={[0, r, 0]}>
      <B p={[0, 0, 0]} s={[0.3, 0.006, 0.22]} c="#F4F0E4" floor={3} shadow={false} />
      <B p={[0, 0.002, 0]} s={[0.12, 0.004, 0.1]} c={["#3A2A4A", "#8A4A4A", "#4A6A8A"][i % 3]} floor={4} shadow={false} />
    </group>)}
    <group position={[2.3, 0, 0.6]}>
      <Cyl p={[0, 0.16, 0]} r={0.18} h={0.1} c="#111" rx={Math.PI / 2} seg={12} />
      <Cyl p={[0, 0.16, 0]} r={0.1} h={0.12} c="#C0392B" rx={Math.PI / 2} seg={10} />
    </group>
    {[[2.3, 0.6, 0.9, -1.6], [-2.1, -2.4, -2.6, 1.4], [-0.9, 3.8, 1.0, 3.4]].map(([x0, z0, x1, z1], i) => <B key={`kb${i}`} p={[(x0 + x1) / 2, 0.012, (z0 + z1) / 2]} s={[0.025, 0.012, Math.hypot(x1 - x0, z1 - z0)]} ry={Math.atan2(x1 - x0, z1 - z0)} c="#1A1A1A" shadow={false} />)}
    {/* Kabel am Boden */}
    {[[-1.9, -3.4, -0.8, -1.9], [1.3, -2.0, 2.6, -2.8]].map(([x0, z0, x1, z1], i) => <B key={`k${i}`} p={[(x0 + x1) / 2, 0.012, (z0 + z1) / 2]} s={[0.025, 0.012, Math.hypot(x1 - x0, z1 - z0)]} ry={Math.atan2(x1 - x0, z1 - z0)} c="#111" shadow={false} />)}
    <OldCam p={[1.2, 0, -2.0]} ry={-2.3} />
    <Lamp p={[-2.1, 0, -2.4]} ry={2.2} h={2.0} />
    {/* Gegenschuss: Wand bei z 5,2, Werkbank mit Puppenteilen, Bildtafeln, Regal, Vorhang, zweite Kamera */}
    <B p={[0, 1.8, 5.2]} s={[9, 3.6, 0.2]} c="#8A6A58" />
    {Array.from({ length: 5 }, (_, i) => <B key={`w${i}`} p={[2.0 + i * 0.42, 1.7, 5.02 - (i % 2) * 0.06]} s={[0.4, 3.3, 0.08]} c={i % 2 ? "#3A2A32" : "#4A3640"} />)}
    {Array.from({ length: 6 }, (_, i) => (
      <group key={`bt${i}`} position={[-1.3 + (i % 3) * 0.62, 2.2 - Math.floor(i / 3) * 0.5, 5.08]}>
        <B p={[0, 0, 0]} s={[0.52, 0.4, 0.02]} c="#F2EEE4" />
        <B p={[0, 0, -0.012]} s={[0.42, 0.3, 0.005]} c={["#6A8AAA", "#C9A050", "#8A4A6A", "#4A7A5A", "#E8C0A0", "#5A5A8A"][i]} shadow={false} />
        <Ball p={[0.05 * (i % 2 ? 1 : -1), 0.02, -0.02]} r={0.06} c="#F2EEE4" d={1} />
      </group>
    ))}
    <group position={[-0.9, 0, 4.4]} rotation={[0, Math.PI, 0]}>
      <B p={[0, 0.85, 0]} s={[1.8, 0.08, 0.75]} c="#8A6A44" />
      {[[-0.85, -0.3], [0.85, -0.3], [-0.85, 0.3], [0.85, 0.3]].map(([x, z], i) => <B key={i} p={[x, 0.42, z]} s={[0.07, 0.84, 0.07]} c="#5A4030" />)}
      {Array.from({ length: 6 }, (_, i) => <Ball key={i} p={[-0.7 + i * 0.26, 0.96, 0.15 - (i % 2) * 0.2]} r={0.07} c={["#F2EEE4", "#E8D0D8", "#D8E0C8"][i % 3]} />)}
      {Array.from({ length: 4 }, (_, i) => <Seg key={`s${i}`} a={[-0.6 + i * 0.4, 0.89, -0.25]} b={[-0.45 + i * 0.4, 0.89, 0.1]} r={0.01} c="#9AA0A8" />)}
      <B p={[0.6, 0.93, 0.2]} s={[0.3, 0.08, 0.2]} c="#3A2A4A" />
    </group>
    <OldCam p={[1.0, 0, 3.5]} ry={Math.PI + 0.5} h={0.95} />
    <Lamp p={[1.9, 0, 4.4]} ry={-2.6} h={1.8} />
  </>
);

/** Blick durchs Fenster: Baustelle mit Ramme (Turm, Fallgewicht), Abendhimmel */
const SiteFixed: React.FC = () => (
  <>
    <B p={[1.9, 2.6, -7.6]} s={[6, 3.4, 0.1]} c="#E89A6A" e="#E8946A" ei={0.9} shadow={false} />
    <B p={[1.9, 1.5, -7.4]} s={[6, 0.7, 0.1]} c="#7A5A6A" e="#5A4050" ei={0.5} shadow={false} />
    <B p={[1.9, 1.15, -6.2]} s={[5, 0.1, 2.4]} c="#6A5040" />
    {/* Ramme: zwei Holme, Querstreben, Führerhaus */}
    {[-0.2, 0.2].map((dx) => <B key={dx} p={[1.9 + dx, 2.3, -6.0]} s={[0.08, 2.3, 0.08]} c="#E8B830" />)}
    {Array.from({ length: 5 }, (_, i) => <B key={i} p={[1.9, 1.4 + i * 0.4, -6.04]} s={[0.4, 0.04, 0.04]} c="#C89820" rz={i % 2 ? 0.5 : -0.5} shadow={false} />)}
    <B p={[1.9, 3.45, -6.0]} s={[0.55, 0.1, 0.2]} c="#E8B830" />
    <B p={[2.55, 1.5, -5.9]} s={[0.6, 0.55, 0.55]} c="#E8B830" />
    <B p={[2.4, 1.6, -5.62]} s={[0.22, 0.2, 0.02]} c="#8EB0D8" e="#8EB0D8" ei={0.5} shadow={false} />
    <Cyl p={[1.9, 1.3, -6.0]} r={0.09} h={0.3} c="#6A6A72" seg={8} />
    {/* Bauzaun, Kran dahinter */}
    {Array.from({ length: 6 }, (_, i) => <B key={`f${i}`} p={[0.7 + i * 0.5, 1.4, -5.3]} s={[0.47, 0.35, 0.02]} c={i % 2 ? "#C0392B" : "#F2F2F2"} shadow={false} />)}
    <B p={[3.1, 2.7, -7.2]} s={[0.1, 2.8, 0.1]} c="#D8A020" />
    <B p={[2.5, 4.0, -7.2]} s={[2.2, 0.08, 0.08]} c="#D8A020" />
  </>
);

const ANIMATORS = [{ ...CREW[3] }, { ...CREW[1] }];

export const StopMotionStage: React.FC<{ f: number }> = ({ f }) => {
  const thuds = useContext(QuakeCtx);
  // Stärke des Bebens: klingt nach jedem Einschlag in ~0,4 s ab
  const q = thuds.reduce((a, t) => { const d = f - t; return d >= 0 && d < 30 ? a + Math.exp(-d / 6) : a; }, 0);
  const shake = (k: number, s = 1): V3 => [Math.sin(f * 2.7 + k) * 0.012 * q * s, Math.abs(Math.sin(f * 3.9 + k)) * 0.006 * q * s, Math.cos(f * 2.3 + k) * 0.008 * q * s];
  // Ramme im Takt; landet genau auf den Einschlägen der Szene
  const ph = ((f - (thuds[0] ?? 0)) % RAM + RAM) % RAM;
  const hy = ph < 30 ? 1.6 + (ph / 30) * 1.4 : 3.0 - ((ph - 30) / 6) * 1.4;
  const last = thuds.filter((t) => t <= f).pop();
  const dust = last !== undefined && f - last < 45 ? f - last : -1;
  return (
    <>
      <color attach="background" args={["#1A1414"]} />
      <fog attach="fog" args={["#3A2C28", 11, 26]} />
      <hemisphereLight args={["#FFE4C4", "#7A5A44", 2.2]} />
      <Key c="#FFE2C0" i={2.2} />
      <Spot p={[1.6, 2.4, -5.2]} to={[0.6, 0.4, -1.8]} a={0.5} i={14} c="#9EC4FF" />
      <Spot p={[-1.9, 2.3, -2.2]} to={[-0.4, 0.8, -2.4]} a={0.6} i={26} c="#FFD8A0" />
      <Spot p={[1.6, 3.2, 1.6]} to={[0, 0.6, 0]} a={0.55} i={20} c="#FFE8C8" />
      <Static><RoomFixed /></Static>
      <Static><SiteFixed /></Static>
      {/* Tisch mit Stadt, zittert beim Einschlag */}
      <group position={[-0.65, 0, -2.6]}>
        <group position={shake(1, 0.6)}><Static><TableFixed /></Static></group>
      </group>
      {/* Regale wackeln */}
      <group position={[-3.2, 0, -4.1]}>
        <group position={shake(2)} rotation={[0, 0, Math.sin(f * 2.1) * 0.006 * q]}><Static><Shelf p={[0, 0, 0]} ry={0.25} seed={0} /></Static></group>
      </group>
      <group position={[1.5, 0, 4.9]}>
        <group position={shake(3)} rotation={[0, 0, Math.sin(f * 2.4) * 0.006 * q]}><Static><Shelf p={[0, 0, 0]} ry={Math.PI} seed={2} /></Static></group>
      </group>
      {/* Hängelampen über dem Tisch schwingen */}
      {[[-1.15, -2.6], [-0.15, -2.6], [-0.6, 3.6]].map(([x, z], i) => {
        const sw = Math.sin(f / 9 + i) * (0.02 + 0.12 * Math.min(1, q));
        return (
          <group key={i} position={[x, 3.3, z]} rotation={[sw, 0, sw * 0.6]}>
            <Cyl p={[0, -0.4, 0]} r={0.006} h={0.8} c="#222" seg={4} />
            <Cone p={[0, -0.86, 0]} r={0.2} h={0.16} c="#2A3A30" seg={10} />
            <Cyl p={[0, -0.94, 0]} r={0.15} h={0.01} c="#FFF2C8" e="#FFE7A0" ei={2.2 - 0.8 * Math.min(1, q) * (Math.sin(f * 1.7) > 0 ? 1 : 0)} seg={10} />
          </group>
        );
      })}
      {/* Ramme: Fallgewicht und Staubwolke unten */}
      <B p={[1.9, hy, -6.0]} s={[0.3, 0.32, 0.22]} c="#3A3A42" />
      {ph >= 34 || ph < 6 ? <Ball p={[1.9, 1.35, -5.85]} r={0.16 + (ph < 6 ? ph * 0.04 : 0)} c="#C8B8A0" d={0} /> : null}
      {/* Staub rieselt von der Decke */}
      {dust >= 0 && Array.from({ length: 14 }, (_, i) => {
        const y = 3.5 - ((dust + rnd(i) * 12) / 45) * 3.6;
        return y > 0.05 ? <B key={`d${i}`} p={[-2.0 + rnd(i + 3) * 4.2, y, -3.6 + rnd(i + 7) * 3.0]} s={[0.025, 0.025, 0.025]} c="#D8CCB8" shadow={false} /> : null;
      })}
      {/* Animatoren: einer beugt sich hinten über die Stadt, einer im Gegenschuss an der Werkbank */}
      <Extra p={[0.55, 0, -3.75]} kind="watch" l={ANIMATORS[0]} f={f} i={40} h={1.25} />
      <Extra p={[-1.3, 0, 3.7]} kind="watch" l={ANIMATORS[1]} f={f} i={41} h={1.25} />
    </>
  );
};
