// Drehort jungle (Szenerie, 23.12.2026): dichter Regenwald, eigene Gestaltung. Gegenschuss: Filmteam im Wald (Backside3D).
//   Mitte: Schlammpfad, dahinter Teich mit Wasserfall und moosigen Felsen, Ruinenmauer mit Treppe
//   Bildränder auf Augenhöhe: dicke Urwaldbäume mit Brettwurzeln, Lianenvorhang, große Blätter im Vordergrund
//   Boden: Laub, umgestürzter Stamm, Pilze, Blüten. Bewegung: Wasserfall, Gischt, Schmetterlinge, Papagei, wehende Blätter.
import React from "react";
import { B, Ball, Cone, Cyl, Key, rnd, type V3 } from "./Sets3D";
import { Blob, Palm, Seg, Tube } from "./Dioramas";
import { Static } from "./Merge3D";

/** Urwaldriese: dicker Stamm, Brettwurzeln, Krone aus Blättermassen */
const Giant: React.FC<{ p: V3; h: number; r: number; seed: number }> = ({ p, h, r, seed }) => (
  <group position={p}>
    <Cyl p={[0, h / 2, 0]} r={r * 0.8} r2={r} h={h} c="#5A4632" seg={10} />
    {[0, 1, 2, 3, 4].map((k) => { const a = k * 1.26 + seed; return <B key={k} p={[Math.cos(a) * r * 1.2, 0.45, Math.sin(a) * r * 1.2]} s={[r * 1.6, 0.9, 0.08]} c="#4E3C2A" ry={-a} />; })}
    {[0, 1, 2, 3].map((k) => <Blob key={`c${k}`} p={[Math.cos(k * 1.6 + seed) * 1.2, h + 0.3 + (k % 2) * 0.5, Math.sin(k * 1.6 + seed) * 1.0]} s={[1.6, 0.9, 1.4]} c={["#2E6A2E", "#3A7E36", "#2A5E2A", "#448A3A"][k]} d={1} />)}
    {/* Moos und Kletterpflanze am Stamm */}
    {[0.6, 1.4, 2.2].map((y, k) => <Blob key={`m${k}`} p={[Math.cos(k * 2 + seed) * r * 0.85, y, Math.sin(k * 2 + seed) * r * 0.85]} s={[0.25, 0.18, 0.25]} c="#5A8A3A" d={0} />)}
  </group>
);

/** großes Blatt (Elefantenohr) auf Stiel */
const Leaf: React.FC<{ p: V3; ry: number; s: number; c?: string }> = ({ p, ry, s, c = "#3C9440" }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Seg a={[0, 0, 0]} b={[0, s * 0.7, s * 0.2]} r={0.015 * s} c="#2E6A2E" />
    <group position={[0, s * 0.75, s * 0.35]} rotation={[-0.9, 0, 0]}>
      <B p={[0, 0, 0]} s={[s * 0.55, s * 0.8, 0.02]} c={c} />
      <B p={[0, 0, 0.012]} s={[0.02, s * 0.75, 0.01]} c="#6AB04A" shadow={false} />
    </group>
  </group>
);

const JungleFixed: React.FC = () => (
  <>
    {/* Boden mit Laub, Schlammpfad in der Mitte */}
    <B p={[0, -0.05, -6]} s={[50, 0.1, 50]} c="#3E6A32" floor={0} />
    <B p={[0, 0.002, -3]} s={[1.8, 0.006, 8]} c="#6A5236" floor={1} shadow={false} />
    {Array.from({ length: 40 }, (_, i) => <B key={i} p={[(rnd(i) - 0.5) * 8, 0.004, 1.5 - rnd(i + 5) * 9]} s={[0.18, 0.006, 0.1]} c={["#8A6A2A", "#6A8A2A", "#A0782E", "#4E7A2E"][i % 4]} ry={rnd(i + 9) * 3} floor={2} shadow={false} />)}
    {/* Teich und Wasserfall hinten (Felswand mit Moos) */}
    <B p={[0.6, 0.003, -7.2]} s={[4.2, 0.008, 2.2]} c="#4A8AA8" e="#3A7A98" ei={0.25} floor={3} shadow={false} />
    <B p={[0.8, 2.6, -9.0]} s={[5.5, 5.2, 1.6]} c="#5E6A52" />
    {[[-1.4, 1.4], [2.8, 2.2], [0.2, 4.6], [2.0, 4.9], [-1.0, 3.6]].map(([x, y], i) => <Blob key={`fm${i}`} p={[x, y, -8.15]} s={[0.7, 0.4, 0.3]} c={i % 2 ? "#4E8A3A" : "#3E7A32"} d={0} />)}
    {[[-1.0, -7.0], [2.4, -6.6], [1.2, -6.3]].map(([x, z], i) => <Blob key={`fs${i}`} p={[x, 0.18, z]} s={[0.6, 0.35, 0.45]} c={i % 2 ? "#6A7A5A" : "#5A6E4A"} d={0} />)}
    {/* Ruinenmauer links hinten mit Treppe und Steinkopf (eigenes Motiv) */}
    <group position={[-3.4, 0, -5.4]} rotation={[0, 0.4, 0]}>
      {[0, 1, 2, 3].map((r) => Array.from({ length: 5 - (r > 2 ? 2 : 0) }, (_, k) => <B key={`${r}${k}`} p={[-1.0 + k * 0.52 + (r % 2) * 0.26, 0.25 + r * 0.5, 0]} s={[0.5, 0.48, 0.6]} c={(r + k) % 3 ? "#8A8A78" : "#7A7A68"} />))}
      {[0, 1, 2].map((i) => <B key={`tr${i}`} p={[0.4, 0.1 + i * 0.2, 0.6 + (2 - i) * 0.3]} s={[1.0, 0.2, 0.3]} c="#9A9A86" />)}
      <B p={[-0.3, 2.3, 0]} s={[0.7, 0.7, 0.6]} c="#9A9A86" />
      {[-0.15, 0.15].map((x) => <B key={x} p={[-0.3 + x, 2.4, 0.31]} s={[0.12, 0.08, 0.02]} c="#3A3A30" shadow={false} />)}
      <B p={[-0.3, 2.15, 0.31]} s={[0.3, 0.06, 0.02]} c="#3A3A30" shadow={false} />
      {[[-0.8, 2.0], [0.6, 1.6], [-0.2, 0.9]].map(([x, y], i) => <Blob key={`rm${i}`} p={[x, y, 0.25]} s={[0.35, 0.2, 0.2]} c="#4E8A3A" d={0} />)}
    </group>
    {/* Urwaldriesen an den Bildrändern auf Augenhöhe */}
    <Giant p={[-2.2, 0, -2.6]} h={5.5} r={0.42} seed={1} />
    <Giant p={[2.5, 0, -3.4]} h={6} r={0.5} seed={3} />
    <Giant p={[-4.6, 0, -8]} h={7} r={0.55} seed={5} />
    <Giant p={[4.6, 0, -8.6]} h={7.5} r={0.6} seed={7} />
    {[[-5.5, -3.5, 4.4, 0.1], [5.4, -5, 4.8, -0.1], [3.6, -11, 5, 0.06], [-2.6, -12, 4.6, 0.1]].map(([x, z, h, l], i) => <Palm key={`p${i}`} p={[x, 0, z]} h={h} lean={l} />)}
    {/* Lianen von Baum zu Baum */}
    <Tube pts={[[-2.2, 4.6, -2.6], [-0.8, 3.0, -2.9], [0.6, 3.4, -3.1], [2.5, 4.9, -3.4]]} r={0.03} c="#3A5A2A" />
    <Tube pts={[[-2.0, 4.2, -2.5], [-1.4, 2.4, -2.5], [-1.2, 1.4, -2.4]]} r={0.022} c="#3A5A2A" />
    <Tube pts={[[2.3, 4.4, -3.3], [1.9, 2.6, -3.1], [1.7, 1.6, -3.0]]} r={0.022} c="#3A5A2A" />
    {/* umgestürzter Stamm rechts, Pilze, Blüten, Farne */}
    <Cyl p={[2.2, 0.25, -1.6]} r={0.25} h={2.2} c="#6A5038" rx={0} rz={Math.PI / 2} seg={10} />
    <Blob p={[2.0, 0.48, -1.6]} s={[0.4, 0.1, 0.22]} c="#5A8A3A" d={0} />
    {[[1.7, -1.35, "#E85A3A"], [2.6, -1.35, "#F2E6C8"], [1.95, -1.4, "#E85A3A"]].map(([x, z, c], i) => <group key={`pz${i}`} position={[x as number, 0.45, z as number]}><Cyl p={[0, 0.04, 0]} r={0.02} h={0.08} c="#F2E6C8" seg={6} /><Cone p={[0, 0.1, 0]} r={0.06} h={0.05} c={c as string} seg={8} /></group>)}
    {[[-1.6, -1.2, "#FF4A6A"], [-1.9, -0.6, "#FF9A2A"], [1.5, -0.4, "#FFD23F"], [-2.8, -1.8, "#E84AA8"], [3.0, -2.2, "#FF4A6A"]].map(([x, z, c], i) => (
      <group key={`bl${i}`} position={[x as number, 0, z as number]}>
        <Seg a={[0, 0, 0]} b={[0, 0.5, 0]} r={0.012} c="#2E6A2E" />
        {[0, 1, 2, 3, 4].map((k) => <B key={k} p={[Math.cos(k * 1.26) * 0.06, 0.52, Math.sin(k * 1.26) * 0.06]} s={[0.07, 0.02, 0.05]} c={c as string} e={c as string} ei={0.3} ry={-k * 1.26} shadow={false} />)}
      </group>
    ))}
    {Array.from({ length: 14 }, (_, i) => {
      const x = (i % 2 ? 1 : -1) * (1.5 + rnd(i) * 3), z = -0.8 - rnd(i + 7) * 7, s = 0.5 + rnd(i + 3) * 0.6;
      return <group key={`fa${i}`} position={[x, 0, z]}>{[0, 1, 2, 3, 4].map((k) => <Cone key={k} p={[Math.cos(k * 1.26) * s * 0.3, s * 0.4, Math.sin(k * 1.26) * s * 0.3]} r={s * 0.12} h={s * 0.9} c={k % 2 ? "#2E7A2E" : "#3C9440"} rx={Math.sin(k * 1.26) * 0.6} rz={-Math.cos(k * 1.26) * 0.6} seg={4} />)}</group>;
    })}
    {/* Vordergrund: große Blätter an den Bildecken */}
    <Leaf p={[-1.25, 0, 0.5]} ry={0.6} s={1.1} />
    <Leaf p={[-1.45, 0, 0.1]} ry={1.1} s={0.9} c="#2E7A2E" />
    <Leaf p={[1.3, 0, 0.4]} ry={-0.7} s={1.0} />
    <Leaf p={[1.5, 0, -0.1]} ry={-1.2} s={0.8} c="#4AA048" />
  </>
);

export const Jungle: React.FC<{ f: number }> = ({ f }) => (
  <>
    <color attach="background" args={["#8CCB90"]} />
    <fog attach="fog" args={["#8CC090", 9, 34]} />
    <hemisphereLight args={["#F0FFE0", "#3A5A30", 1.45]} />
    <Key c="#FFF4C8" i={2.0} />
    <Static><JungleFixed /></Static>
    {/* Wasserfall: Streifen laufen nach unten, Gischt */}
    <B p={[0.8, 2.3, -8.15]} s={[1.0, 4.6, 0.05]} c="#CFEFFF" e="#9FD8FF" ei={0.6} shadow={false} />
    {Array.from({ length: 5 }, (_, i) => <B key={`w${i}`} p={[0.45 + i * 0.17, 4.4 - (((f * 0.08 + i * 0.9) % 4.4)), -8.1]} s={[0.05, 0.6, 0.02]} c="#FFFFFF" e="#FFFFFF" ei={0.5} shadow={false} />)}
    {Array.from({ length: 5 }, (_, i) => <Ball key={`g${i}`} p={[0.8 + (rnd(i) - 0.5) * 1.0, 0.15 + 0.05 * Math.sin(f / 4 + i), -7.7 + rnd(i + 2) * 0.3]} r={0.16 + 0.03 * Math.sin(f / 5 + i)} c="#FFFFFF" d={0} />)}
    {/* Schmetterlinge und Papagei */}
    {[0, 1, 2].map((i) => {
      const x = -1.8 + i * 1.8 + Math.sin(f / 15 + i) * 0.4, y = 1.6 + Math.sin(f / 7 + i) * 0.25, z = -1.8 - i * 0.8, fl = Math.abs(Math.sin(f / 2 + i));
      return <group key={`s${i}`} position={[x, y, z]}>{[-1, 1].map((sd) => <B key={sd} p={[sd * 0.05, 0, 0]} s={[0.09, 0.02, 0.07]} c={["#FF5A5A", "#FFD23F", "#5AC8FF"][i]} rz={sd * (0.3 + fl)} shadow={false} />)}</group>;
    })}
    <group position={[2.35, 3.0 + Math.abs(Math.sin(f / 30)) * 0.05, -3.0]} rotation={[0, -0.6, 0]}>
      <Ball p={[0, 0, 0]} r={0.13} c="#E83A2A" />
      <Ball p={[0, 0.16, 0.04]} r={0.08} c="#E83A2A" />
      <B p={[0, 0.15, 0.13]} s={[0.04, 0.05, 0.06]} c="#2A2A30" />
      <B p={[0, -0.2, -0.08]} s={[0.06, 0.3, 0.03]} c="#2E6DB4" rz={0} />
      <B p={[0.12, 0, 0]} s={[0.03, 0.2, 0.12]} c="#FFD23F" rz={Math.sin(f / 6) * 0.3} />
    </group>
    {/* wehende Blätter im Vordergrund */}
    <group position={[-1.2, 1.9, -0.6]} rotation={[0, 0, Math.sin(f / 18) * 0.08]}>
      {[0, 1, 2].map((k) => <B key={k} p={[k * 0.12, -k * 0.35, 0]} s={[0.35, 0.16, 0.02]} c="#3C9440" rz={0.5 - k * 0.3} />)}
      <Seg a={[0, 0.6, 0]} b={[0.2, -0.8, 0]} r={0.01} c="#3A5A2A" />
    </group>
  </>
);
