// Innenräume Büro, Kino, Animationsstudio (Szenerie, ofix 23.12.2026: „mehr Perspektiven und mehr Detail“).
// Feste Teile in <Static> (Merge3D). Rückwände hinter z −3,6 (Gegenschuss-Kamera bei z ≈ −3,3), Kameragang |x| < 1,2 frei.
import React, { useMemo } from "react";
import * as THREE from "three";
import { B, Ball, Cone, Cyl, Key, Mat, rnd, type V3 } from "./Sets3D";
import { Seg } from "./Dioramas";
import { Static } from "./Merge3D";
import { CREW, LOCALS, Extra } from "./Extras2D";

const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

/** Bürostuhl auf Rollen */
const Chair: React.FC<{ p: V3; ry: number; c?: string }> = ({ p, ry, c = "#2A2A2A" }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0, 1.26, 2.51, 3.77, 5.03].map((a) => <group key={a}><Seg a={[0, 0.1, 0]} b={[Math.sin(a) * 0.28, 0.05, Math.cos(a) * 0.28]} r={0.018} c="#222" /><Ball p={[Math.sin(a) * 0.28, 0.03, Math.cos(a) * 0.28]} r={0.03} c="#111" d={0} /></group>)}
    <Cyl p={[0, 0.27, 0]} r={0.03} h={0.36} c="#333" />
    <B p={[0, 0.48, 0]} s={[0.48, 0.08, 0.46]} c={c} />
    <B p={[0, 0.85, -0.22]} s={[0.46, 0.58, 0.07]} c={c} />
  </group>
);
/** Zerknüllte Papierkugeln */
const Crumples: React.FC<{ pts: [number, number][] }> = ({ pts }) => <>{pts.map(([x, z], i) => <Ball key={i} p={[x, 0.05, z]} r={0.05} c="#F4F1EA" d={0} />)}</>;
/** Kaffeebecher */
const Mug: React.FC<{ p: V3; c?: string }> = ({ p, c = "#C0392B" }) => (
  <group position={p}>
    <Cyl p={[0, 0.05, 0]} r={0.04} h={0.1} c={c} seg={10} />
    <Cyl p={[0, 0.098, 0]} r={0.034} h={0.005} c="#3A2014" seg={10} />
  </group>
);

/* ============ Büro ============ */
const OfficeFixed: React.FC = () => (
  <>
    {/* Teppichfliesen im Schachbrett, Laufspur zur Tür */}
    <B p={[0, -0.05, -2]} s={[12, 0.1, 14]} c="#7B8FA6" floor={0} />
    {Array.from({ length: 12 * 10 }, (_, i) => {
      const x = (i % 12) - 5.5, z = Math.floor(i / 12) * 0.9 - 4.2;
      return (x + Math.floor(i / 12)) % 2 ? <B key={i} p={[x * 0.9, 0.001, z]} s={[0.89, 0.01, 0.89]} c="#677A92" shadow={false} floor={1} /> : null;
    })}
    <B p={[-0.2, 0.004, 0.2]} s={[1.6, 0.01, 1.1]} c="#6C5E52" floor={2} />
    <B p={[-0.2, 0.006, 0.2]} s={[1.45, 0.01, 0.95]} c="#8A7462" floor={3} />
    {/* Wände: Rückwand bei z −4,4 */}
    <B p={[0, 1.6, -4.4]} s={[10, 3.2, 0.2]} c="#E4D9C6" />
    {Array.from({ length: 20 }, (_, i) => <B key={i} p={[-4.75 + i * 0.5, 1.7, -4.29]} s={[0.22, 2.9, 0.01]} c="#DDD0B8" shadow={false} />)}
    <B p={[0, 0.07, -4.27]} s={[10, 0.14, 0.04]} c="#8A7A62" />
    <B p={[-4.3, 1.6, -3.4]} s={[0.2, 3.2, 2.0]} c="#D6C8B0" />
    <B p={[0, 3.2, -1.1]} s={[10, 0.1, 6.6]} c="#EFE8DA" />
    {[-1.6, 1.4].map((x) => <B key={x} p={[x, 3.14, -1.2]} s={[1.2, 0.04, 0.5]} c="#FFFFFF" e="#FFFFFF" ei={1.2} shadow={false} />)}
    {/* Fenster mit Jalousie (Stadt dahinter ist ein Bild, siehe OfficeLive) */}
    <group position={[-0.6, 0, -4.3]}>
      {Array.from({ length: 10 }, (_, i) => <B key={`j${i}`} p={[0, 2.55 - i * 0.075, 0.02]} s={[1.8, 0.035, 0.02]} c="#F4EEDF" />)}
      <B p={[0, 2.62, 0.04]} s={[1.95, 0.08, 0.08]} c="#CFC4AE" />
      <B p={[0, 1.1, 0.06]} s={[1.95, 0.06, 0.16]} c="#CFC4AE" />
      <B p={[-0.94, 1.85, 0.03]} s={[0.06, 1.55, 0.08]} c="#CFC4AE" />
      <B p={[0.94, 1.85, 0.03]} s={[0.06, 1.55, 0.08]} c="#CFC4AE" />
      <B p={[0, 1.85, 0.03]} s={[0.04, 1.5, 0.05]} c="#CFC4AE" />
      {/* Pflanze und Ordner auf der Fensterbank */}
      <Cyl p={[0.6, 1.22, 0.08]} r={0.07} h={0.14} c="#B5562E" />
      {Array.from({ length: 5 }, (_, i) => <Cone key={i} p={[0.6 + Math.sin(i) * 0.04, 1.4, 0.08 + Math.cos(i) * 0.04]} r={0.03} h={0.24} c="#3E8E4A" rx={Math.cos(i) * 0.5} rz={-Math.sin(i) * 0.5} seg={4} />)}
      {[0, 1, 2].map((i) => <B key={`o${i}`} p={[-0.6 + i * 0.09, 1.28, 0.08]} s={[0.07, 0.3, 0.24]} c={["#2E6DB4", "#C0392B", "#E8C547"][i]} />)}
    </group>
    {/* Wanduhr-Gehäuse, Filmplakat, Pinnwand mit Zetteln */}
    <Cyl p={[1.15, 2.45, -4.27]} r={0.26} h={0.06} c="#2A2A2A" rx={Math.PI / 2} seg={24} />
    <Cyl p={[1.15, 2.45, -4.235]} r={0.22} h={0.01} c="#FFFDF6" rx={Math.PI / 2} seg={24} />
    <group position={[2.2, 1.85, -4.27]}>
      <B p={[0, 0, 0]} s={[0.75, 1.05, 0.04]} c="#1A1A1A" />
      <B p={[0, 0, 0.025]} s={[0.66, 0.96, 0.01]} c="#E0B33A" shadow={false} />
      <B p={[0, 0.1, 0.032]} s={[0.4, 0.4, 0.01]} c="#7A1E2A" shadow={false} />
      <B p={[0, -0.32, 0.032]} s={[0.5, 0.08, 0.01]} c="#1A1A1A" shadow={false} />
    </group>
    <group position={[-2.6, 1.7, -4.27]}>
      <B p={[0, 0, 0]} s={[1.1, 0.8, 0.04]} c="#B08D57" />
      {Array.from({ length: 9 }, (_, i) => <B key={i} p={[-0.38 + (i % 3) * 0.38, 0.25 - Math.floor(i / 3) * 0.25, 0.025]} s={[0.2, 0.17, 0.01]} c={["#FFF27A", "#FFFFFF", "#9AE0FF", "#FFB0C8"][i % 4]} ry={0} rz={(rnd(i) - 0.5) * 0.3} shadow={false} />)}
    </group>
    {/* Aktenschrank rechts mit Pflanze, Pflanze links */}
    <group position={[3.0, 0, -3.9]}>
      <B p={[0, 0.7, 0]} s={[0.55, 1.4, 0.6]} c="#8C96A3" />
      {[0, 1, 2, 3].map((i) => <group key={i}><B p={[0, 0.2 + i * 0.33, 0.305]} s={[0.5, 0.29, 0.01]} c="#9AA4B0" shadow={false} /><B p={[0, 0.27 + i * 0.33, 0.32]} s={[0.14, 0.03, 0.03]} c="#444" /></group>)}
      <Cyl p={[0, 1.5, 0]} r={0.12} r2={0.15} h={0.2} c="#B5562E" />
      {Array.from({ length: 7 }, (_, i) => <Cone key={i} p={[Math.sin(i * 0.9) * 0.08, 1.75, Math.cos(i * 0.9) * 0.08]} r={0.05} h={0.4} c="#3E8E4A" rx={Math.cos(i * 0.9) * 0.4} rz={-Math.sin(i * 0.9) * 0.4} seg={5} />)}
    </group>
    <group position={[-2.6, 0, -3.7]}>
      <Cyl p={[0, 0.25, 0]} r={0.22} r2={0.28} h={0.5} c="#C96F3E" seg={10} />
      {Array.from({ length: 11 }, (_, i) => { const a = i * 0.57, t = 0.3 + (i % 3) * 0.25; return <Cone key={i} p={[Math.sin(a) * t * 0.5, 0.95 + (i % 3) * 0.12, Math.cos(a) * t * 0.5]} r={0.08} h={0.9} c={["#2E7D3A", "#3B9447", "#276B33"][i % 3]} rx={Math.cos(a) * t} rz={-Math.sin(a) * t} seg={4} />; })}
    </group>
    {/* Schreibtisch rechts mit Röhrenmonitor, Papier, Telefon, Lampe */}
    <group position={[1.9, 0, -2.0]}>
      <B p={[0, 0.74, 0]} s={[2.2, 0.06, 0.85]} c="#8A5A33" />
      <B p={[-0.98, 0.37, 0]} s={[0.12, 0.74, 0.8]} c="#7A4E2C" />
      <B p={[0.98, 0.37, 0]} s={[0.12, 0.74, 0.8]} c="#7A4E2C" />
      <B p={[0, 0.45, -0.38]} s={[1.9, 0.5, 0.04]} c="#7A4E2C" />
      <B p={[-0.3, 1.02, -0.15]} s={[0.5, 0.42, 0.45]} c="#D8D2C2" />
      <B p={[-0.3, 0.78, 0.25]} s={[0.45, 0.03, 0.16]} c="#E8E2D2" />
      {[0, 1, 2, 3, 4].map((i) => <B key={i} p={[0.45, 0.78 + i * 0.012, 0.05]} s={[0.3, 0.01, 0.4]} c="#FFFFFF" ry={i * 0.08} />)}
      <B p={[0.85, 0.82, 0.15]} s={[0.2, 0.08, 0.14]} c="#C0392B" />
      <B p={[0.85, 0.88, 0.15]} s={[0.22, 0.04, 0.05]} c="#A02A20" />
      <Mug p={[0.65, 0.77, 0.25]} />
      <Cyl p={[-0.85, 0.95, -0.1]} r={0.015} h={0.4} c="#2A2A2A" rz={0.3} />
      <Cone p={[-0.78, 1.15, -0.1]} r={0.1} h={0.14} c="#2E6B4A" rx={Math.PI} e="#FFE7A0" ei={0.3} />
      <Chair p={[0, 0, -0.75]} ry={0.2} />
      {/* Papierkorb mit Knüllpapier daneben */}
      <Cyl p={[-1.3, 0.18, 0.2]} r={0.15} r2={0.12} h={0.36} c="#5A6470" seg={10} />
      <Crumples pts={[[-1.28, 0.2], [-1.12, 0.45], [-1.45, 0.5], [-0.9, 0.7]]} />
    </group>
    {/* zweiter Schreibtisch links hinten mit Kollegin */}
    <group position={[-1.85, 0, -3.15]} rotation={[0, 0.25, 0]}>
      <B p={[0, 0.74, 0]} s={[1.6, 0.06, 0.75]} c="#8A5A33" />
      {[-0.72, 0.72].map((x) => <B key={x} p={[x, 0.37, 0]} s={[0.1, 0.74, 0.7]} c="#7A4E2C" />)}
      <B p={[0.1, 1.0, -0.15]} s={[0.46, 0.38, 0.4]} c="#D8D2C2" />
      <B p={[0.1, 1.01, 0.06]} s={[0.36, 0.28, 0.01]} c="#2D4F6E" e="#4A7FAE" ei={0.6} shadow={false} />
      {[0, 1, 2].map((i) => <B key={i} p={[-0.5, 0.8 + i * 0.05, 0.05]} s={[0.3, 0.05, 0.4]} c={["#E8E2D2", "#C9D6EA", "#F4E6B0"][i]} ry={i * 0.2} />)}
      <Mug p={[0.55, 0.77, 0.2]} c="#2E6DB4" />
      <Chair p={[0, 0, 0.6]} ry={Math.PI + 0.3} c="#3A4A6A" />
    </group>
    {/* Aktenregal links an der Rückwand, Wandregal mit Pokalen rechts, Hängelampen, Lichtstreifen der Jalousie */}
    <group position={[-3.0, 0, -4.05]}>
      <B p={[0, 1.1, 0]} s={[1.3, 2.2, 0.4]} c="#6A7484" />
      {[0.45, 1.05, 1.65].map((y) => <B key={y} p={[0, y - 0.22, 0.05]} s={[1.25, 0.04, 0.35]} c="#8A94A4" />)}
      {[0.45, 1.05, 1.65].map((y, r) => Array.from({ length: 8 }, (_, i) => <B key={`${r}${i}`} p={[-0.52 + i * 0.15, y, 0.12]} s={[0.11, 0.38, 0.26]} c={["#C0392B", "#2E6DB4", "#E8C547", "#3A8A5A", "#E8E2D4", "#8E5AA8"][(i + r * 2) % 6]} shadow={false} />))}
    </group>
    <group position={[1.75, 2.0, -4.22]}>
      <B p={[0, 0, 0]} s={[0.9, 0.04, 0.22]} c="#8A5A33" />
      <Cyl p={[-0.28, 0.12, 0]} r={0.05} r2={0.03} h={0.2} c="#E0B33A" seg={8} />
      <Ball p={[-0.28, 0.27, 0]} r={0.06} c="#E0B33A" />
      {[0, 1, 2].map((i) => <B key={i} p={[0.05 + i * 0.1, 0.12, 0]} s={[0.07, 0.22, 0.16]} c={["#2E4E8C", "#7A2E2E", "#2E6B4A"][i]} />)}
    </group>
    {[-1.4, 1.5].map((x) => <group key={x} position={[x, 0, -2.8]}>
      <Cyl p={[0, 2.9, 0]} r={0.006} h={0.6} c="#333" seg={4} />
      <Cone p={[0, 2.55, 0]} r={0.2} h={0.18} c="#2E4E3A" seg={10} />
      <Cyl p={[0, 2.46, 0]} r={0.12} h={0.01} c="#FFF2C8" e="#FFE7A0" ei={1.6} seg={10} />
    </group>)}
    {Array.from({ length: 6 }, (_, i) => <B key={`ls${i}`} p={[-0.7 + i * 0.08, 0.008, -3.5 + i * 0.32]} s={[1.5, 0.006, 0.09]} c="#9DB0C6" ry={-0.15} shadow={false} floor={5} />)}
    {/* Wasserspender, Garderobe, Umzugskartons, Kabelkanal */}
    <group position={[3.3, 0, -1.4]}>
      <B p={[0, 0.5, 0]} s={[0.4, 1.0, 0.4]} c="#E8ECF0" />
      <Cyl p={[0, 1.25, 0]} r={0.17} h={0.5} c="#9AD0F0" seg={12} />
      <B p={[0, 0.75, 0.21]} s={[0.12, 0.06, 0.04]} c="#3A8FD8" />
    </group>
    <group position={[-3.2, 0, -1.0]}>
      <Cyl p={[0, 0.9, 0]} r={0.03} h={1.8} c="#5A3A20" seg={6} />
      {[0, 2.1, 4.2].map((a) => <Seg key={a} a={[0, 0.05, 0]} b={[Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3]} r={0.02} c="#5A3A20" />)}
      <B p={[0.12, 1.4, 0]} s={[0.35, 0.8, 0.2]} c="#7A2E2E" />
      <Ball p={[-0.08, 1.8, 0.05]} r={0.12} c="#2E4E8C" />
    </group>
    {[[1.55, -0.6, 0.2, 0.55], [1.75, -0.95, -0.3, 0.45], [1.65, -0.8, 0.1, 0.35]].map(([x, z, r, s], i) => (
      <group key={i} position={[x, i === 2 ? 0.45 : 0, z]} rotation={[0, r, 0]}>
        <B p={[0, s / 2, 0]} s={[s, s * 0.8, s * 0.8]} c={i % 2 ? "#B8935E" : "#C9A470"} />
        <B p={[0, s * 0.8 + 0.001, 0]} s={[s * 1.01, 0.01, 0.08]} c="#D8C8A0" />
      </group>
    ))}
    <B p={[0, 0.03, -4.2]} s={[10, 0.06, 0.08]} c="#C8C0B0" />
    {[[0.4, -2.9]].map(([x, z], i) => <B key={`pp${i}`} p={[x, 0.008, z]} s={[0.21, 0.01, 0.3]} ry={rnd(i + 30) * 2} c="#FFFFFF" shadow={false} floor={4} />)}
    {/* Vordergrund an den unteren Bildecken: Tischecke mit Becher und Notizblock links, Pflanze rechts */}
    <group position={[-1.25, 0, 0.9]}>
      <B p={[0, 0.72, 0]} s={[0.9, 0.06, 0.6]} c="#8A5A33" />
      <B p={[0.35, 0.36, 0.2]} s={[0.08, 0.72, 0.08]} c="#7A4E2C" />
      <Mug p={[0.25, 0.75, -0.1]} c="#E8C547" />
      <B p={[0.05, 0.76, 0.05]} s={[0.3, 0.02, 0.22]} c="#F4E6B0" ry={0.3} />
    </group>
    <group position={[1.3, 0, 1.0]}>
      <Cyl p={[0, 0.2, 0]} r={0.18} r2={0.22} h={0.4} c="#3A3A42" seg={10} />
      {Array.from({ length: 9 }, (_, i) => { const a = i * 0.7; return <Cone key={i} p={[Math.sin(a) * 0.12, 0.75, Math.cos(a) * 0.12]} r={0.07} h={0.8} c={["#2E7D3A", "#3B9447"][i % 2]} rx={Math.cos(a) * 0.5} rz={-Math.sin(a) * 0.5} seg={4} />; })}
    </group>
  </>
);

const OFFICE_FOLK = [{ ...LOCALS[3] }, { ...LOCALS[1], cloth: undefined }, { ...CREW[4], crew: false, cap: undefined, shirt: "#E8E2D4" }];

export const Office: React.FC<{ f: number }> = ({ f }) => {
  const fan = f * 0.25;
  return (
    <>
      <color attach="background" args={["#BFD6EE"]} />
      <fog attach="fog" args={["#D8D0C0", 10, 30]} />
      <hemisphereLight args={["#FFF6E6", "#6A7A8E", 0.7]} />
      <Key c="#FFF0DA" i={1.4} />
      <directionalLight position={[-3, 4, -9]} intensity={0.6} color="#FFF4DC" />
      <Static><OfficeFixed /></Static>
      {/* Stadt im Fenster (Bildebene) */}
      <group position={[-0.6, 0, -4.3]}>
        <mesh position={[0, 1.85, -0.05]}><planeGeometry args={[1.8, 1.5]} /><meshBasicMaterial color="#A9CBEA" /></mesh>
        <Static>
          {Array.from({ length: 9 }, (_, i) => {
            const h = 0.4 + rnd(i + 2) * 0.9, x = -0.85 + i * 0.21;
            return <B key={i} p={[x, 1.1 + h / 2, -0.04]} s={[0.18, h, 0.01]} c={["#7E8FA8", "#93A3BA", "#6E7F99"][i % 3]} shadow={false} />;
          })}
        </Static>
      </group>
      {/* Bewegung: Uhrzeiger, Deckenventilator, Bildschirm flimmert, Blasen im Wasserspender, Kollegen */}
      <group position={[1.15, 2.45, -4.22]}>
        <B p={[0, 0, 0]} s={[0.025, 0.16, 0.01]} c="#111" rz={-f * 0.02} shadow={false} />
        <B p={[0, 0, 0.005]} s={[0.02, 0.11, 0.01]} c="#111" rz={-f * 0.002} shadow={false} />
      </group>
      <group position={[0.2, 3.0, -1.6]}>
        <Cyl p={[0, 0.08, 0]} r={0.02} h={0.16} c="#5A5A62" seg={6} />
        <Cyl p={[0, 0, 0]} r={0.09} h={0.08} c="#E8E2D2" seg={10} />
        {[0, 1, 2, 3].map((k) => <B key={k} p={[Math.cos(fan + k * 1.571) * 0.35, -0.02, Math.sin(fan + k * 1.571) * 0.35]} s={[0.55, 0.012, 0.13]} ry={-(fan + k * 1.571)} c="#8A5A33" />)}
      </group>
      <B p={[1.6, 1.03, -1.92]} s={[0.4, 0.32, 0.01]} c="#2D4F6E" e="#4A7FAE" ei={0.6 + 0.1 * Math.sin(f / 5)} shadow={false} />
      {[0, 1, 2].map((i) => { const k = (f / 50 + i / 3) % 1; return <Ball key={i} p={[3.3 + Math.sin(i * 2) * 0.05, 1.02 + k * 0.45, -1.4]} r={0.025} c="#E8F6FF" d={0} />; })}
      <pointLight position={[1.15, 1.0, -2.0]} intensity={0.8} distance={1.8} color="#FFE2A8" />
      <Extra p={[-1.35, 0, -3.55]} kind="watch" l={OFFICE_FOLK[1]} f={f} i={30} h={1.2} />
      <Extra p={[1.3, 0, -3.2]} kind="point" l={OFFICE_FOLK[2]} f={f} i={32} h={1.25} />
      <Extra p={[2.9, 0, -3.1]} kind="point" l={OFFICE_FOLK[0]} f={f} i={31} h={1.3} />
    </>
  );
};

/* ============ Kino ============ */
const Seat: React.FC<{ p: V3; c?: string; ry?: number }> = ({ p, c = "#A3182A", ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 0.42, 0]} s={[0.46, 0.1, 0.44]} c={c} />
    <B p={[0, 0.72, 0.22]} s={[0.46, 0.62, 0.1]} c={c} />
    <B p={[0, 1.04, 0.22]} s={[0.46, 0.04, 0.11]} c="#7A0E1A" />
    <B p={[-0.25, 0.5, 0.0]} s={[0.05, 0.22, 0.44]} c="#2A1A14" />
    <B p={[0, 0.18, 0.05]} s={[0.1, 0.36, 0.1]} c="#1A1210" />
  </group>
);
const CinemaFixed: React.FC = () => (
  <>
    <B p={[0, -0.05, -3]} s={[12, 0.1, 22]} c="#4A2A22" floor={0} />
    <B p={[0, 0.005, -3]} s={[1.3, 0.02, 22]} c="#C9A227" floor={1} />
    <B p={[0, 0.01, -3]} s={[1.1, 0.02, 22]} c="#9E1B2C" floor={2} />
    {/* Teppichmuster im Gang */}
    {Array.from({ length: 22 }, (_, i) => <B key={`d${i}`} p={[0, 0.016, 3.5 - i * 0.6]} s={[0.18, 0.01, 0.18]} ry={0.785} c="#C9A227" shadow={false} floor={3} />)}
    {/* Popcorn verschüttet, Becher, Eintrittskarten */}
    {Array.from({ length: 12 }, (_, i) => <Ball key={`pc${i}`} p={[-0.55 + rnd(i + 3) * 0.5 + (i > 16 ? 0.9 : 0), 0.025, 0.6 - rnd(i + 9) * 0.9 - (i > 16 ? 1.6 : 0)]} r={0.022} c={i % 4 ? "#FFF2C8" : "#F2D27A"} d={0} />)}
    <group position={[-0.35, 0, 0.75]} rotation={[0, 0, 1.4]}>
      <Cyl p={[0.1, 0.1, 0]} r={0.09} r2={0.07} h={0.24} c="#F4F1EA" seg={10} />
      {[0, 1, 2].map((i) => <B key={i} p={[0.1, 0.1 - 0.06 + i * 0.06, 0.08]} s={[0.24, 0.025, 0.01]} c="#C0392B" />)}
    </group>
    <group position={[0.55, 0, -1.9]}>
      <Cyl p={[0, 0.1, 0]} r={0.05} r2={0.04} h={0.2} c="#2E6DB4" seg={10} />
      <Seg a={[0.01, 0.2, 0]} b={[0.03, 0.32, 0]} r={0.006} c="#F4F1EA" />
    </group>
    {[[0.3, 0.35, 0.4], [-0.15, -1.3, -0.8]].map(([x, z, r], i) => <B key={`t${i}`} p={[x, 0.02, z]} s={[0.16, 0.01, 0.07]} ry={r} c="#E8C547" shadow={false} />)}
    {/* Stufenlichter am Gang */}
    {Array.from({ length: 12 }, (_, i) => [-0.62, 0.62].map((x) => <B key={`sl${i}${x}`} p={[x, 0.03 + Math.max(0, i - 2) * 0.12, 3.0 - i * 1.0]} s={[0.06, 0.03, 0.06]} c="#FFD27A" e="#FFC04A" ei={1.8} shadow={false} />))}
    {/* Sitzreihen hinter den Figuren (Rücken zur Kamera) und vor ihnen (Blick zur Leinwand) */}
    {Array.from({ length: 6 }, (_, r) => Array.from({ length: 12 }, (_, k) => {
      const x = (k < 6 ? -1 : 1) * (0.9 + (k % 6) * 0.5);
      return <Seat key={`${r}-${k}`} p={[x, r * 0.12, -1.4 - r * 1.0]} />;
    }))}
    {Array.from({ length: 6 }, (_, r) => <B key={r} p={[0, r * 0.12 - 0.06, -1.4 - r * 1.0]} s={[7, 0.12, 1.0]} c="#3A1E18" />)}
    {[1.4, 2.5, 3.6].map((z, r) => Array.from({ length: 10 }, (_, k) => {
      const x = (k < 5 ? -1 : 1) * (1.35 + (k % 5) * 0.5);
      return <Seat key={`v${r}-${k}`} p={[x, 0, z]} c={r === 1 ? "#8E1424" : "#A3182A"} />;
    }))}
    {/* Zuschauer-Silhouetten */}
    {[[-1.4, 2], [1.9, 4], [-2.4, 3], [2.4, 1], [-0.9, 5]].map(([x, r], i) => (
      <group key={i} position={[x, r * 0.12, -1.4 - r * 1.0]}>
        <B p={[0, 0.85, 0.05]} s={[0.36, 0.45, 0.22]} c="#120A0A" />
        <Ball p={[0, 1.2, 0.05]} r={0.13} c="#120A0A" />
        {i % 2 === 0 && [-1, 1].map((d) => <Cone key={d} p={[d * 0.08, 1.35, 0.05]} r={0.04} h={0.12} c="#120A0A" seg={4} />)}
      </group>
    ))}
    {/* Leinwand-Rahmen, Vorhänge, Bühne */}
    <B p={[0, 2.9, -9.08]} s={[6.8, 3.7, 0.1]} c="#0A0A0A" />
    {[-1, 1].map((sd) => Array.from({ length: 5 }, (_, i) => <Cyl key={`${sd}${i}`} p={[sd * (3.4 + i * 0.22), 2.7, -8.9]} r={0.13} h={5} c={i % 2 ? "#8E1020" : "#A8162A"} seg={8} />))}
    <B p={[0, 0.5, -8.6]} s={[9, 1.0, 1.0]} c="#2A1410" />
    {/* Wandlampen-Gehäuse, Wände, Notausgänge, Rückwand mit Vorführkabine */}
    {[-1, 1].map((sd) => [-1, -4, -7, 2].map((z, i) => (
      <group key={`${sd}${i}`} position={[sd * 4.4, 2.2, z]}>
        <B p={[0, 0, 0]} s={[0.1, 0.3, 0.3]} c="#C9A227" />
        <Cone p={[-sd * 0.08, 0.15, 0]} r={0.14} h={0.2} c="#FFE0A8" e="#FFC870" ei={2} seg={6} />
      </group>
    )))}
    <B p={[-4.4, 0, -3]} s={[0.2, 6, 24]} c="#3A1418" />
    <B p={[4.4, 0, -3]} s={[0.2, 6, 24]} c="#3A1418" />
    {/* Wandbespannung in Bahnen */}
    {[-1, 1].map((sd) => Array.from({ length: 14 }, (_, i) => <B key={`wb${sd}${i}`} p={[sd * 4.28, 1.6, 4 - i * 1.0]} s={[0.04, 2.6, 0.08]} c="#4A1A20" shadow={false} />))}
    <B p={[-4.25, 2.6, -2.5]} s={[0.05, 0.2, 0.5]} c="#1E8C4A" e="#2EE07A" ei={1.5} />
    <B p={[4.25, 2.6, 3.0]} s={[0.05, 0.2, 0.5]} c="#1E8C4A" e="#2EE07A" ei={1.5} />
    <B p={[0, 2.5, 4.8]} s={[9, 5, 0.2]} c="#2A1014" />
    <B p={[0, 3.6, 4.68]} s={[1.2, 0.7, 0.04]} c="#BFD0FF" e="#E0ECFF" ei={2.6} shadow={false} />
    <B p={[0, 3.6, 4.7]} s={[1.4, 0.9, 0.04]} c="#1A1A1A" />
    {[[-1.6, "#2E4E8C", "#E8C547"], [1.6, "#7A1E2A", "#F4F1EA"], [3.0, "#2E6B4A", "#E85A5A"]].map(([x, c1, c2], i) => (
      <group key={`pl${i}`} position={[x as number, 1.8, 4.68]}>
        <B p={[0, 0, 0]} s={[0.8, 1.15, 0.04]} c="#C9A227" e="#C9A227" ei={0.3} />
        <B p={[0, 0, -0.025]} s={[0.7, 1.05, 0.01]} c={c1 as string} e={c1 as string} ei={0.5} shadow={false} />
        <Ball p={[0, 0.15, -0.03]} r={0.16} c={c2 as string} e={c2 as string} ei={0.5} d={1} />
        <B p={[0, -0.35, -0.03]} s={[0.5, 0.08, 0.01]} c={c2 as string} e={c2 as string} ei={0.5} shadow={false} />
      </group>
    ))}
    <B p={[-2.6, 1.05, 4.68]} s={[1.0, 2.1, 0.05]} c="#5A1A20" />
    <B p={[-2.6, 2.25, 4.66]} s={[0.6, 0.18, 0.03]} c="#1E8C4A" e="#2EE07A" ei={1.5} />
    <B p={[0, 5.1, -2]} s={[9, 0.1, 14]} c="#120608" />
  </>
);

export const Cinema: React.FC<{ f: number }> = ({ f }) => {
  const flick = 0.85 + 0.15 * Math.sin(f * 0.7) * Math.sin(f * 0.31);
  return (
    <>
      <color attach="background" args={["#0d0507"]} />
      <fog attach="fog" args={["#1a0a0c", 8, 20]} />
      <hemisphereLight args={["#d0c8ff", "#301010", 0.6]} />
      <Key c="#FFD9B8" i={1.3} />
      <Static><CinemaFixed /></Static>
      {/* Bewegung: Leinwand flackert und wechselt die Farbe, Projektorstrahl, Staub darin */}
      <mesh position={[0, 2.9, -9]}><planeGeometry args={[6.4, 3.3]} /><meshBasicMaterial color={new THREE.Color().setHSL(0.6 + 0.08 * Math.sin(f / 40), 0.25, 0.75 * flick).getStyle()} /></mesh>
      <pointLight position={[0, 2.8, -7.5]} intensity={6 * flick} distance={14} decay={1.2} color="#BFD0FF" />
      <mesh position={[0, 3.25, -2.5]} rotation={[Math.PI / 2 - 0.05, 0, 0]}>
        <cylinderGeometry args={[2.2, 0.1, 13.6, 16, 1, true]} />
        <meshBasicMaterial color="#CFE0FF" transparent opacity={0.022 * flick} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {Array.from({ length: 14 }, (_, i) => {
        const t = ((f / 400 + rnd(i)) % 1), z = 4 - t * 13;
        return <Ball key={i} p={[(rnd(i + 3) - 0.5) * (0.3 + t * 3), 3.55 - t * 0.7 + Math.sin(f / 30 + i) * 0.1, z]} r={0.012} c="#E8F0FF" e="#E8F0FF" ei={1.5} d={0} />;
      })}
      {[[-2.85, 1.22, "amazed"], [-2.35, 3.42, "watch"], [-1.85, 3.42, "point"], [-2.35, 2.32, "watch"]].map(([x, z, k], i) => (
        <Extra key={`z${i}`} p={[x as number, 0.45, z as number]} kind={k as "watch"} l={LOCALS[i % LOCALS.length]} f={f} i={90 + i} h={1.05} />
      ))}
      {[-1, 1].map((sd) => [-1, -4, -7].map((z, i) => <pointLight key={`${sd}${i}`} position={[sd * 4.0, 2.4, z]} intensity={1.2} distance={3} color="#FFB070" />))}
    </>
  );
};

/* ============ Animationsstudio ============ */
const AnimFixed: React.FC<{ curve: THREE.Texture }> = ({ curve }) => (
  <>
    <B p={[0, -0.05, -2]} s={[14, 0.1, 14]} c="#8A7A68" floor={0} />
    {/* Teppichinsel mit Kreisen, Papier, Kabel */}
    <B p={[0, 0.004, -0.9]} s={[3.2, 0.01, 2.4]} c="#E8C547" floor={1} />
    <B p={[0, 0.006, -0.9]} s={[3.0, 0.01, 2.2]} c="#4A5A7A" floor={2} />
    {Array.from({ length: 6 }, (_, i) => <B key={`ci${i}`} p={[-1.2 + i * 0.48, 0.009, -0.9 + (i % 2 ? 0.7 : -0.7)]} s={[0.22, 0.01, 0.22]} ry={0.785} c={["#FF6A6A", "#6AFF9A", "#6AB8FF"][i % 3]} shadow={false} floor={3} />)}
    {[[-0.9, 0.3, 0.3], [0.8, -0.2, -0.4], [-0.3, -1.9, 0.9], [1.3, -1.4, 0.1], [0.2, 0.7, -0.2]].map(([x, z, r], i) => (
      <group key={`sh${i}`} position={[x, 0.012, z]} rotation={[0, r, 0]}>
        <B p={[0, 0, 0]} s={[0.21, 0.004, 0.3]} c="#FAFAF4" shadow={false} floor={4} />
        <B p={[0.02, 0.003, 0.02]} s={[0.1, 0.004, 0.1]} c="#5A6A8A" shadow={false} floor={5} />
      </group>
    ))}
    <Crumples pts={[[1.45, -0.7], [-1.5, -0.3], [1.6, -0.2]]} />
    {/* Wände: Rückwand bei z −4,4 */}
    <B p={[0, 1.7, -4.4]} s={[12, 3.4, 0.2]} c="#E6D6BC" />
    {["#E85A5A", "#E8C547", "#5AC8A0", "#5A9AE8", "#B05AE8"].map((c, i) => <B key={`ws${i}`} p={[-4 + i * 2, 0.55, -4.28]} s={[2, 0.5, 0.02]} c={c} shadow={false} />)}
    <B p={[0, 3.4, -1]} s={[12, 0.1, 7]} c="#2A3448" />
    {[-1.6, 1.6].map((x) => <B key={x} p={[x, 3.34, -1.4]} s={[1.4, 0.04, 0.4]} c="#FFFFFF" e="#E8F0FF" ei={1.4} shadow={false} />)}
    {[-5.2, 5.2].map((x) => <B key={x} p={[x, 1.7, -2.2]} s={[0.2, 3.4, 4.6]} c="#D8C6A8" />)}
    {/* Storyboard-Wand */}
    <group position={[-2.0, 1.9, -4.28]}>
      <B p={[0, 0, 0]} s={[2.4, 1.4, 0.04]} c="#C8A878" />
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i} position={[-0.85 + (i % 4) * 0.57, 0.33 - Math.floor(i / 4) * 0.66, 0.03]} rotation={[0, 0, (rnd(i) - 0.5) * 0.12]}>
          <B p={[0, 0, 0]} s={[0.48, 0.5, 0.01]} c="#FAFAF4" shadow={false} />
          <B p={[0, 0.23, 0.008]} s={[0.12, 0.05, 0.004]} c="#E8E0A0" shadow={false} />
          <Cyl p={[(rnd(i + 3) - 0.5) * 0.2, -0.02, 0.008]} r={0.08 + rnd(i) * 0.05} h={0.002} c="#5A6A8A" rx={Math.PI / 2} seg={14} />
        </group>
      ))}
    </group>
    {/* Fenster-Rahmen, Regal mit Figuren-Modellen */}
    <B p={[1.4, 2.0, -4.28]} s={[1.5, 1.2, 0.04]} c="#1A2450" e="#2A3A7A" ei={0.5} shadow={false} />
    <B p={[1.4, 2.0, -4.24]} s={[0.05, 1.2, 0.04]} c="#C8C8D2" />
    <group position={[3.4, 0, -4.1]}>
      <B p={[0, 1.0, 0]} s={[1.3, 2.0, 0.35]} c="#3A4462" />
      {[0.5, 1.1, 1.7].map((y) => <B key={y} p={[0, y, 0.05]} s={[1.25, 0.04, 0.3]} c="#C8C8D2" />)}
      {Array.from({ length: 9 }, (_, i) => {
        const x = -0.45 + (i % 3) * 0.45, y = 0.52 + Math.floor(i / 3) * 0.6, c = ["#E8C547", "#C0392B", "#3A8FD8", "#6AFF9A", "#C9A27A"][i % 5];
        return <group key={i} position={[x, y, 0.08]}><Ball p={[0, 0.09, 0]} r={0.07} c={c} /><Ball p={[0, 0.2, 0]} r={0.05} c={c} />{i % 2 === 0 && [-1, 1].map((d) => <Cone key={d} p={[d * 0.03, 0.27, 0]} r={0.015} h={0.05} c={c} seg={4} />)}</group>;
      })}
    </group>
    {/* Schreibtische außerhalb des Kameragangs: Bildschirm, Zeichentablett, Stiftebecher, Becher */}
    {[-1.75, 1.75].map((x, k) => (
      <group key={x} position={[x, 0, -3.1]} rotation={[0, x < 0 ? 0.3 : -0.3, 0]}>
        <B p={[0, 0.74, 0]} s={[1.6, 0.05, 0.7]} c="#D8D2C8" />
        {[-0.7, 0.7].map((dx) => <B key={dx} p={[dx, 0.37, 0]} s={[0.05, 0.74, 0.6]} c="#9A9AA6" />)}
        <B p={[0, 1.15, -0.15]} s={[0.9, 0.55, 0.04]} c="#1A1A22" />
        <mesh position={[0, 1.15, -0.125]}><planeGeometry args={[0.84, 0.5]} /><meshStandardMaterial map={curve} emissiveMap={curve} emissive="#FFFFFF" emissiveIntensity={0.9} /></mesh>
        <B p={[0, 0.85, -0.15]} s={[0.06, 0.2, 0.06]} c="#2A2A30" />
        <B p={[-0.1, 0.78, 0.15]} s={[0.4, 0.015, 0.28]} c="#2A2A30" ry={k * 0.2} />
        <B p={[-0.1, 0.79, 0.15]} s={[0.32, 0.005, 0.2]} c="#3A4A6A" ry={k * 0.2} />
        <Cyl p={[0.55, 0.82, 0.1]} r={0.05} h={0.12} c="#C0392B" seg={8} />
        {[0, 1, 2].map((i) => <Cyl key={i} p={[0.54 + i * 0.015, 0.92, 0.1]} r={0.006} h={0.14} c={["#E8C547", "#3A8FD8", "#111"][i]} rz={(i - 1) * 0.15} seg={4} />)}
        <Mug p={[-0.6, 0.77, 0.18]} c="#F4F1EA" />
        <Seg a={[0.7, 0.77, -0.2]} b={[0.6, 1.25, -0.05]} r={0.012} c="#2A2A30" />
        <Seg a={[0.6, 1.25, -0.05]} b={[0.4, 1.3, 0.1]} r={0.012} c="#2A2A30" />
        <Cone p={[0.38, 1.24, 0.12]} r={0.09} h={0.12} c="#E8A040" e="#FFC870" ei={0.6} seg={8} />
        <Cyl p={[0.38, 1.18, 0.12]} r={0.07} h={0.01} c="#FFF2C8" e="#FFE7A0" ei={2.5} seg={8} />
        {[0, 1, 2].map((i) => <B key={`n${i}`} p={[-0.3 + i * 0.12, 1.45, -0.13]} s={[0.08, 0.08, 0.005]} c={["#FFF27A", "#FFB0C8", "#9AE0FF"][i]} rz={(rnd(i + k) - 0.5) * 0.4} shadow={false} />)}
        <Chair p={[0, 0, 0.6]} ry={Math.PI + (k ? -0.3 : 0.3)} c="#2A3A5A" />
      </group>
    ))}
    {/* Leuchttisch (Animationspult) rechts vorne, Sitzsack links, Serverschrank, Pflanze */}
    <group position={[2.4, 0, -0.6]} rotation={[0, -0.6, 0]}>
      {[-0.35, 0.35].map((x) => <B key={x} p={[x, 0.4, 0]} s={[0.06, 0.8, 0.5]} c="#9A9AA6" />)}
      <B p={[0, 0.88, 0]} s={[0.9, 0.08, 0.65]} c="#D8D2C8" rz={0} />
      <Cyl p={[0, 0.93, 0]} r={0.24} h={0.02} c="#FFFFFF" e="#F4F8FF" ei={1.6} seg={20} />
      <B p={[0, 0.95, 0]} s={[0.21, 0.004, 0.3]} c="#FAFAF4" shadow={false} />
    </group>
    <Ball p={[-2.6, 0.28, -0.4]} r={0.42} c="#C0392B" />
    <group position={[3.4, 0, -2.0]}>
      <B p={[0, 1.0, 0]} s={[0.7, 2.0, 0.6]} c="#1E2230" />
    </group>
    <Cyl p={[-3.6, 0.25, -3.6]} r={0.22} r2={0.28} h={0.5} c="#C96F3E" seg={10} />
    {Array.from({ length: 8 }, (_, i) => <Cone key={i} p={[-3.6 + Math.sin(i * 0.8) * 0.12, 0.85, -3.6 + Math.cos(i * 0.8) * 0.12]} r={0.07} h={0.7} c="#3B9447" rx={Math.cos(i * 0.8) * 0.4} rz={-Math.sin(i * 0.8) * 0.4} seg={4} />)}
    {/* Vordergrund: Skizzenblock mit Stiften links unten, Papierstapel rechts */}
    <group position={[-1.1, 0, 0.85]} rotation={[0, 0.4, 0]}>
      <B p={[0, 0.03, 0]} s={[0.42, 0.03, 0.3]} c="#2A2A30" />
      <B p={[0, 0.05, 0]} s={[0.38, 0.01, 0.26]} c="#FAFAF4" />
      {[0, 1, 2].map((i) => <Cyl key={i} p={[0.26, 0.02, -0.1 + i * 0.06]} r={0.01} h={0.2} c={["#E8C547", "#C0392B", "#3A8FD8"][i]} rx={Math.PI / 2} rz={0.3} seg={5} />)}
    </group>
    {[0, 1, 2, 3, 4, 5].map((i) => <B key={`ps${i}`} p={[1.15, 0.015 + i * 0.02, 0.9]} s={[0.3, 0.02, 0.4]} ry={i * 0.1 - 0.2} c={i % 2 ? "#FAFAF4" : "#EDE6D6"} />)}
    {/* Rückseite: Kaffeeküche mit Tür und Pinnwand (für Gegenschuss) */}
    <B p={[0, 1.7, 4.8]} s={[12, 3.4, 0.2]} c="#D8C6A8" />
    {[[-0.9, "#E85A5A"], [0.9, "#5A9AE8"], [-3.6, "#E8C547"]].map(([x, c], i) => <group key={`ap${i}`} position={[x as number, 2.0, 4.68]}>
      <B p={[0, 0, 0]} s={[0.7, 0.95, 0.03]} c={c as string} />
      <Ball p={[0, 0.1, -0.03]} r={0.15} c="#FAFAF4" d={1} />
      <Ball p={[0, 0.32, -0.03]} r={0.09} c="#FAFAF4" d={1} />
    </group>)}
    <B p={[-2.9, 0.9, 4.4]} s={[0.7, 1.8, 0.6]} c="#E8ECF0" />
    <B p={[-2.6, 1.2, 4.09]} s={[0.04, 0.4, 0.02]} c="#9A9AA6" />
    <Cyl p={[-3.6, 0.25, 4.3]} r={0.22} r2={0.28} h={0.5} c="#C96F3E" seg={10} />
    {Array.from({ length: 7 }, (_, i) => <Cone key={`kp${i}`} p={[-3.6 + Math.sin(i) * 0.1, 0.85, 4.3 + Math.cos(i) * 0.1]} r={0.07} h={0.7} c="#3B9447" rx={Math.cos(i) * 0.4} rz={-Math.sin(i) * 0.4} seg={4} />)}
    <B p={[1.2, 1.05, 4.68]} s={[1.0, 2.1, 0.05]} c="#6A4A30" />
    <group position={[-1.2, 0, 4.4]}>
      <B p={[0, 0.45, 0]} s={[2.0, 0.9, 0.6]} c="#D8D2C8" />
      <B p={[0, 0.92, 0]} s={[2.05, 0.04, 0.65]} c="#9A9AA6" />
      <B p={[-0.5, 1.15, 0]} s={[0.3, 0.4, 0.3]} c="#2A2A30" />
      <B p={[0.5, 1.05, 0]} s={[0.4, 0.22, 0.3]} c="#E8E2D4" />
      <B p={[0, 2.0, 0.25]} s={[1.6, 0.6, 0.3]} c="#D8D2C8" />
    </group>
    <group position={[0, 1.9, 4.68]}>
      <B p={[0, 0, 0]} s={[1.6, 1.0, 0.04]} c="#C8A878" />
      {Array.from({ length: 6 }, (_, i) => <B key={i} p={[-0.55 + (i % 3) * 0.55, 0.22 - Math.floor(i / 3) * 0.45, -0.03]} s={[0.4, 0.35, 0.01]} c="#FAFAF4" rz={(rnd(i + 7) - 0.5) * 0.15} shadow={false} />)}
    </group>
  </>
);

const ANIMATORS = [{ ...CREW[3] }, { ...LOCALS[4], cloth: undefined }, { ...LOCALS[0], cloth: undefined }];

export const AnimStudio: React.FC<{ f: number }> = ({ f }) => {
  const curve = useMemo(() => tex(256, 160, (g) => {
    g.fillStyle = "#FFF4D8"; g.fillRect(0, 0, 256, 160); [["#E85A5A", 40, 70], ["#5AC8A0", 120, 60], ["#5A9AE8", 200, 90]].forEach(([c, x, y]) => { g.fillStyle = c as string; g.beginPath(); g.arc(x as number, y as number, 26, 0, 7); g.fill(); g.beginPath(); g.arc(x as number, (y as number) - 34, 16, 0, 7); g.fill(); });
    g.strokeStyle = "#E8D8B0"; g.lineWidth = 1; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, 160); g.stroke(); g.beginPath(); g.moveTo(0, i * 10); g.lineTo(256, i * 10); g.stroke(); }
    g.lineWidth = 4; [["#FF6A6A", 0], ["#6AFF9A", 1], ["#6AB8FF", 2]].forEach(([c, k]) => { g.strokeStyle = c as string; g.beginPath(); for (let x = 0; x <= 256; x += 4) g.lineTo(x, 80 + Math.sin(x / 30 + (k as number) * 2) * 40 * (1 - x / 400)); g.stroke(); });
  }), []);
  // springender Ball auf dem großen Bildschirm (klassische Animationsübung)
  const t = (f % 40) / 40, bx = -0.6 + ((f % 160) / 160) * 1.2, by = Math.abs(Math.sin(t * Math.PI)) * 0.45;
  const squash = t < 0.08 || t > 0.92 ? 0.7 : 1;
  return (
    <>
      <color attach="background" args={["#3A3028"]} />
      <fog attach="fog" args={["#4A4036", 9, 24]} />
      <hemisphereLight args={["#FFF0DC", "#6A5A48", 1.45]} />
      <Key c="#E8F0FF" i={1.8} />
      <pointLight position={[0, 2.8, 0.5]} intensity={5} distance={7} color="#F0F4FF" />
      <Static><AnimFixed curve={curve} /></Static>
      {/* großer Bildschirm an der Rückwand mit springendem Ball */}
      <group position={[0.1, 2.0, -4.27]}>
        <B p={[0, 0, 0]} s={[1.5, 0.9, 0.05]} c="#111118" />
        <B p={[0, 0, 0.03]} s={[1.4, 0.8, 0.01]} c="#F4F1EA" e="#F4F1EA" ei={0.5} shadow={false} />
        <B p={[0, -0.33, 0.04]} s={[1.3, 0.01, 0.01]} c="#5A6A8A" shadow={false} />
        <mesh position={[bx, -0.28 + by, 0.05]} scale={[1 / squash, squash, 1]}><circleGeometry args={[0.06, 16]} /><Mat c="#C0392B" e="#C0392B" ei={0.4} /></mesh>
      </group>
      {/* Server-Lämpchen, Leuchttisch-Blatt wird umgeblättert */}
      {Array.from({ length: 6 }, (_, i) => <B key={i} p={[3.2 + (i % 3) * 0.2, 0.5 + Math.floor(i / 3) * 0.6, -1.69]} s={[0.04, 0.04, 0.01]} c="#5AFF8A" e={i % 4 ? "#2AFF6A" : "#FF6A2A"} ei={(f + i * 7) % 20 < 10 ? 2.5 : 0.3} shadow={false} />)}
      <group position={[2.4, 0, -0.6]} rotation={[0, -0.6, 0]}>
        <group position={[0, 0.955, -0.15]} rotation={[-Math.min(Math.PI, Math.max(0, ((f % 90) - 60) / 20) * Math.PI), 0, 0]}>
          <B p={[0, 0, 0.15]} s={[0.21, 0.004, 0.3]} c="#EDE6D6" shadow={false} />
        </group>
      </group>
      <Extra p={[-1.55, 0, -3.65]} kind="watch" l={ANIMATORS[0]} f={f} i={20} h={1.2} />
      <Extra p={[1.6, 0, -3.7]} kind="point" l={ANIMATORS[1]} f={f} i={21} h={1.2} />
      <Extra p={[-2.3, 0, 3.9]} kind="watch" l={ANIMATORS[2]} f={f} i={22} h={1.25} />
      <Extra p={[-0.6, 0, 3.8]} kind="cheer" l={ANIMATORS[0]} f={f} i={23} h={1.2} />
    </>
  );
};
