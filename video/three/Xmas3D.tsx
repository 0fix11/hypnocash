// Weihnachtsorte (Szenerie): Wohnzimmer mit Baum und Kamin, verschneite Straße in der Dämmerung.
// Feste Teile liegen in <Static> (Merge3D), damit die vielen Einzelteile auf GitHub (Software-GL) wenig Zeit kosten.
import React, { useMemo } from "react";
import * as THREE from "three";
import { B, Ball, Cone, Cyl, Mat, Roof, Snow, rnd, type V3 } from "./Sets3D";
import { Static } from "./Merge3D";
import { Blob, Seg } from "./Dioramas";
import { Extra, WINTER } from "./Extras2D";

/* ---------- Wohnzimmer zu Weihnachten ---------- */
// Rückwand bei z −4,3 (Gegenschuss-Kamera steht bei z ≈ −3,3). Spielzeugeisenbahn fährt hinter den Figuren im Kreis.
const TREE_LAYERS = [[0.95, 0.35], [0.8, 0.85], [0.62, 1.3], [0.44, 1.72]] as const;
const treeBalls = () => Array.from({ length: 34 }, (_, i) => {
  const L = TREE_LAYERS[i % 4], a = rnd(i + 5) * Math.PI * 2, k = 0.25 + rnd(i + 9) * 0.6;
  const y = L[1] - 0.05 + k * 0.45, r = L[0] * (1 - k * 0.75);
  return { pos: [Math.cos(a) * r, y, Math.sin(a) * r] as V3, c: ["#D7263D", "#F2C230", "#2E86DE", "#E8E8F0", "#C0399B"][i % 5] };
});
const treeBulbs = () => Array.from({ length: 46 }, (_, i) => {
  const t = i / 46, y = 0.35 + t * 1.75, r = 0.95 * (1 - t * 0.78) + 0.02, a = t * Math.PI * 9;
  return { pos: [Math.cos(a) * r, y, Math.sin(a) * r] as V3, c: ["#FFD27A", "#FF6B6B", "#7AD7FF", "#FFD27A"][i % 4] };
});
/** Lichter in zwei Gruppen, die abwechselnd hell sind (je ein verschmolzenes Mesh) */
const Bulbs: React.FC<{ pts: { pos: V3; c: string }[]; r: number; on: number }> = ({ pts, r, on }) => (
  <>
    {[0, 1].map((g) => (
      <group key={g}>
        <group visible={on !== g}><Static>{pts.filter((_, i) => i % 2 === g).map((b, i) => <Ball key={i} p={b.pos} r={r} c={b.c} e={b.c} ei={0.25} d={0} />)}</Static></group>
        <group visible={on === g}><Static>{pts.filter((_, i) => i % 2 === g).map((b, i) => <Ball key={i} p={b.pos} r={r} c={b.c} e={b.c} ei={2.2} d={0} />)}</Static></group>
      </group>
    ))}
  </>
);
const TreeFixed: React.FC = () => (
  <>
    <Cyl p={[0, 0.15, 0]} r={0.09} h={0.3} c="#5A3A20" />
    <Cyl p={[0, 0.08, 0]} r={0.28} r2={0.32} h={0.16} c="#9B2C2C" seg={12} />
    {TREE_LAYERS.map(([r, y], i) => <Cone key={i} p={[0, y + 0.3, 0]} r={r} h={0.75} c={["#1F5E3B", "#236B42", "#287649", "#2E8250"][i]} seg={11} />)}
    {treeBalls().map((b, i) => <Ball key={i} p={b.pos} r={0.055} c={b.c} />)}
    {[[-0.55, 0.45, "#C0392B", "#F2C230", 0.34], [0.35, 0.55, "#2E86DE", "#fff", 0.28], [0.7, 0.15, "#7D3C98", "#F2C230", 0.22], [-0.15, 0.75, "#27AE60", "#D7263D", 0.24], [-0.8, -0.2, "#F2C230", "#C0392B", 0.3]].map(([x, z, c, rb, s], i) => (
      <group key={i} position={[x as number, (s as number) / 2, z as number]} rotation={[0, rnd(i) * 1.2, 0]}>
        <B p={[0, 0, 0]} s={[s as number, s as number, s as number]} c={c as string} />
        <B p={[0, 0, 0]} s={[(s as number) * 1.02, (s as number) * 1.02, 0.05]} c={rb as string} />
        <B p={[0, 0, 0]} s={[0.05, (s as number) * 1.02, (s as number) * 1.02]} c={rb as string} />
        <Ball p={[0, (s as number) / 2 + 0.03, 0]} r={0.05} c={rb as string} d={0} />
      </group>
    ))}
  </>
);
const Tree: React.FC<{ p: V3; f: number }> = ({ p, f }) => {
  const bulbs = useMemo(treeBulbs, []);
  return (
    <group position={p}>
      <Static><TreeFixed /></Static>
      <Bulbs pts={bulbs} r={0.025} on={Math.sin(f / 9) > 0 ? 0 : 1} />
      <mesh position={[0, 2.42, 0]} rotation={[0, f / 60, 0]}><octahedronGeometry args={[0.14, 0]} /><Mat c="#FFE15A" e="#FFC400" ei={1.6} /></mesh>
      <pointLight position={[0, 1.2, 0.6]} intensity={2.2} distance={3.5} decay={1.6} color="#FFB45A" />
    </group>
  );
};

const FireplaceFixed: React.FC = () => (
  <>
    <B p={[0, 0.65, 0]} s={[1.7, 1.3, 0.5]} c="#9C4A36" />
    {Array.from({ length: 9 }, (_, r) => Array.from({ length: 6 }, (_, k) => (
      <B key={`${r}-${k}`} p={[-0.7 + k * 0.28 + (r % 2) * 0.14, 0.08 + r * 0.145, 0.255]} s={[0.25, 0.12, 0.02]} c={rnd(r * 7 + k) > 0.5 ? "#B0573F" : "#8E4231"} shadow={false} />
    )))}
    <B p={[0, 1.34, 0.05]} s={[2.0, 0.1, 0.66]} c="#4A2C18" />
    <B p={[0, 0.42, 0.2]} s={[0.9, 0.8, 0.2]} c="#140C0A" shadow={false} />
    <B p={[0, 0.03, 0.45]} s={[1.1, 0.06, 0.5]} c="#3B3B3B" />
    <Cyl p={[-0.12, 0.12, 0.3]} r={0.06} h={0.6} c="#6B4423" rz={Math.PI / 2} seg={7} />
    <Cyl p={[0.12, 0.17, 0.27]} r={0.055} h={0.55} c="#5A3A20" rz={Math.PI / 2 - 0.2} seg={7} />
    {Array.from({ length: 22 }, (_, i) => <Ball key={i} p={[-0.95 + i * 0.09, 1.28 - Math.sin((i / 21) * Math.PI) * 0.1, 0.37]} r={0.06} c="#2C6B3F" d={0} />)}
    {[-0.55, 0, 0.55].map((x, i) => (
      <group key={i} position={[x, 1.05, 0.4]}>
        <B p={[0, 0, 0]} s={[0.16, 0.32, 0.06]} c={i === 1 ? "#2E7D32" : "#C62828"} />
        <B p={[0.06, -0.15, 0]} s={[0.24, 0.1, 0.06]} c={i === 1 ? "#2E7D32" : "#C62828"} />
        <B p={[0, 0.17, 0]} s={[0.2, 0.08, 0.08]} c="#F5F5F5" />
      </group>
    ))}
    {[-0.75, 0.75].map((x, i) => (
      <group key={i} position={[x, 1.39, 0.1]}>
        <Cyl p={[0, 0.12, 0]} r={0.04} h={0.24} c="#F3E9D2" />
        <Cone p={[0, 0.28, 0]} r={0.02} h={0.07} c="#FFD23F" e="#FFB000" ei={3} seg={5} />
      </group>
    ))}
    <B p={[0, 1.95, 0.0]} s={[0.9, 0.62, 0.06]} c="#B08D57" />
    <B p={[0, 1.95, 0.035]} s={[0.78, 0.5, 0.02]} c="#3E6E8E" shadow={false} />
    <B p={[0, 1.82, 0.048]} s={[0.78, 0.22, 0.01]} c="#6E9B5A" shadow={false} />
    <Ball p={[0.2, 2.06, 0.05]} r={0.05} c="#FFE7A0" e="#FFE7A0" ei={0.8} d={0} />
    {/* Holzkorb und Schürhaken neben dem Kamin */}
    <group position={[1.15, 0, 0.35]}>
      <Cyl p={[0, 0.15, 0]} r={0.22} r2={0.2} h={0.3} c="#7A5534" seg={10} />
      {[0, 1, 2].map((i) => <Cyl key={i} p={[-0.08 + i * 0.08, 0.32, 0]} r={0.05} h={0.42} c={["#6B4423", "#5A3A20", "#7A5030"][i]} rx={Math.PI / 2} rz={0.2 * (i - 1)} seg={6} />)}
    </group>
    <Seg a={[-1.05, 0.02, 0.3]} b={[-1.0, 0.85, 0.25]} r={0.015} c="#2A2A2A" />
  </>
);
const garland = () => Array.from({ length: 11 }, (_, i) => ({ pos: [-0.9 + i * 0.18, 1.25 - Math.sin((i / 10) * Math.PI) * 0.1, 0.42] as V3, c: "#FFD27A" }));
const Fireplace: React.FC<{ p: V3; f: number }> = ({ p, f }) => {
  const fl = (i: number) => 1 + 0.18 * Math.sin(f * 0.55 + i * 2.1) * Math.sin(f * 0.23 + i);
  const gl = useMemo(garland, []);
  return (
    <group position={p}>
      <Static><FireplaceFixed /></Static>
      {[[-0.15, "#FF7A1A"], [0.05, "#FFD23F"], [0.18, "#FF4D1A"], [-0.02, "#FFB02E"]].map(([x, c], i) => (
        <group key={i} position={[x as number, 0.2, 0.32]} scale={[1, fl(i), 1]}>
          <Cone p={[0, 0.16, 0]} r={0.09 - i * 0.01} h={0.36 - i * 0.04} c={c as string} e={c as string} ei={2.5} seg={6} />
        </group>
      ))}
      <Bulbs pts={gl} r={0.022} on={Math.sin(f / 11) > 0 ? 1 : 0} />
      <spotLight position={[0, 0.45, 0.5]} target-position={[0, 0, 4]} angle={1.2} penumbra={0.9} intensity={22 * fl(0)} distance={9} decay={1.5} color="#FF9A3C" />
      <pointLight position={[0, 0.5, 0.7]} intensity={3 * fl(1)} distance={4} decay={1.5} color="#FF8A2A" />
      <pointLight position={[0, 1.7, 0.3]} intensity={0.8} distance={2} color="#FFC86A" />
    </group>
  );
};

const Armchair: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 0.28, 0]} s={[0.9, 0.22, 0.8]} c="#2F5D50" />
    <B p={[0, 0.72, -0.34]} s={[0.9, 0.75, 0.16]} c="#2A5347" />
    <B p={[-0.4, 0.48, 0.02]} s={[0.14, 0.3, 0.78]} c="#2A5347" />
    <B p={[0.4, 0.48, 0.02]} s={[0.14, 0.3, 0.78]} c="#2A5347" />
    {[[-0.38, -0.33], [0.38, -0.33], [-0.38, 0.33], [0.38, 0.33]].map(([x, z], i) => <B key={i} p={[x, 0.08, z]} s={[0.07, 0.16, 0.07]} c="#3B2414" />)}
    <B p={[0.05, 0.45, -0.1]} s={[0.5, 0.18, 0.3]} c="#C9A227" ry={0.3} />
  </group>
);

/** Spielzeugeisenbahn: Gleisoval (fest) */
const TRACK = { x: 0.35, z: -1.55, rx: 0.95, rz: 0.38 };
const trackAt = (t: number): [number, number, number] => {
  const a = t * Math.PI * 2;
  return [TRACK.x + Math.cos(a) * TRACK.rx, TRACK.z + Math.sin(a) * TRACK.rz, Math.atan2(Math.cos(a) * TRACK.rz, -Math.sin(a) * TRACK.rx)];
};
const Track: React.FC = () => (
  <>
    {Array.from({ length: 40 }, (_, i) => {
      const [x, z, r] = trackAt(i / 40);
      return <group key={i} position={[x, 0.025, z]} rotation={[0, r, 0]}>
        <B p={[0, 0, 0]} s={[0.04, 0.015, 0.2]} c="#5A3A20" shadow={false} />
        {[-0.06, 0.06].map((d) => <B key={d} p={[0.0, 0.012, d]} s={[0.16, 0.012, 0.012]} c="#A8A8B0" shadow={false} />)}
      </group>;
    })}
  </>
);
const Train: React.FC<{ f: number }> = ({ f }) => (
  <>
    {[0, 1, 2].map((k) => {
      const [x, z, r] = trackAt((f / 260) - k * 0.055);
      return (
        <group key={k} position={[x, 0.04, z]} rotation={[0, r, 0]}>
          {k === 0 ? <>
            <B p={[0, 0.08, 0]} s={[0.24, 0.1, 0.11]} c="#C0392B" />
            <Cyl p={[0.03, 0.15, 0]} r={0.05} h={0.18} c="#1E1E26" rz={Math.PI / 2} seg={8} />
            <B p={[-0.08, 0.18, 0]} s={[0.08, 0.12, 0.12]} c="#1E1E26" />
            <Cyl p={[0.09, 0.22, 0]} r={0.018} h={0.06} c="#1E1E26" seg={6} />
          </> : <>
            <B p={[0, 0.08, 0]} s={[0.2, 0.1, 0.1]} c={k === 1 ? "#2E6DB4" : "#E8C547"} />
            <B p={[0, 0.15, 0]} s={[0.14, 0.06, 0.08]} c={k === 1 ? "#C0392B" : "#2E7D32"} />
          </>}
        </group>
      );
    })}
  </>
);

const ROOM_KIDS = [{ ...WINTER[4], coat: false, scarf: "#C0392B" }, { ...WINTER[2], coat: false }];

const LivingFixed: React.FC<{ backZ: number }> = ({ backZ }) => (
  <>
    {/* Boden: Dielen + Teppich */}
    {Array.from({ length: 16 }, (_, i) => <B key={i} p={[-4 + i * 0.5 + 0.25, -0.03, 0]} s={[0.49, 0.06, 14]} c={["#6B4428", "#5E3B22", "#734A2C", "#62402A"][i % 4]} floor={0} />)}
    <B p={[0, 0.005, -0.8]} s={[3.8, 0.02, 3.0]} c="#7A1E1E" floor={1} />
    <B p={[0, 0.012, -0.8]} s={[3.4, 0.02, 2.6]} c="#A3322B" floor={2} />
    <B p={[0, 0.016, -0.8]} s={[2.4, 0.02, 1.7]} c="#C9A227" floor={3} />
    <B p={[0, 0.02, -0.8]} s={[2.2, 0.02, 1.5]} c="#8E2525" floor={4} />
    {/* Teppichmuster: Rauten und Fransen */}
    {Array.from({ length: 9 }, (_, i) => <B key={`r${i}`} p={[-1.6 + i * 0.4, 0.022, -0.8 + (i % 2 ? 0.55 : -0.55)]} s={[0.16, 0.01, 0.16]} ry={0.785} c="#E8C547" shadow={false} floor={5} />)}
    {Array.from({ length: 20 }, (_, i) => <B key={`fr${i}`} p={[-1.85 + i * 0.195, 0.006, 0.75]} s={[0.03, 0.01, 0.1]} c="#E8D8B0" shadow={false} floor={5} />)}
    {/* Geschenkpapier, Schleifen, Zuckerstangen, Hausschuhe auf dem Boden */}
    {[[-1.15, 0.35, 0.4, "#2E86DE"], [1.0, 0.25, -0.5, "#F2C230"], [-0.4, -2.4, 0.9, "#C0399B"], [1.5, -1.1, 0.2, "#27AE60"]].map(([x, z, r, c], i) => (
      <B key={`gp${i}`} p={[x as number, 0.024, z as number]} s={[0.4, 0.01, 0.3]} ry={r as number} c={c as string} shadow={false} floor={6} />
    ))}
    {[[-1.0, 0.45], [1.15, 0.15]].map(([x, z], i) => <Ball key={`bw${i}`} p={[x, 0.05, z]} r={0.05} c={i ? "#C0392B" : "#F2C230"} d={0} />)}
    {[[0.9, 0.55, 0.3], [-0.85, -0.25, -0.6]].map(([x, z, r], i) => (
      <group key={`cc${i}`} position={[x, 0.025, z]} rotation={[0, r, 0]}>
        <B p={[0, 0, 0]} s={[0.24, 0.025, 0.025]} c={i ? "#F4F1EA" : "#E23A3A"} />
        <B p={[0.13, 0, 0.03]} s={[0.025, 0.025, 0.07]} c="#E23A3A" />
      </group>
    ))}
    {[-0.1, 0.1].map((d) => <B key={`sl${d}`} p={[-1.55 + d, 0.04, 0.6 + d * 0.5]} s={[0.12, 0.08, 0.26]} ry={0.3} c="#7A3E8C" />)}
    {/* offenes Geschenk mit Teddy, Kekse und Milch für den Weihnachtsmann */}
    <group position={[-1.35, 0, -1.0]} rotation={[0, 0.4, 0]}>
      <B p={[0, 0.12, 0]} s={[0.36, 0.24, 0.36]} c="#C0392B" />
      <B p={[0.25, 0.04, 0.1]} s={[0.4, 0.02, 0.4]} c="#C0392B" ry={0.5} />
      <Ball p={[0, 0.32, 0]} r={0.12} c="#A8743A" />
      <Ball p={[0, 0.48, 0]} r={0.09} c="#A8743A" />
      {[-1, 1].map((d) => <Ball key={d} p={[d * 0.07, 0.56, 0]} r={0.035} c="#8E5A2A" d={0} />)}
    </group>
    <group position={[2.0, 0, -2.4]}>
      <Cyl p={[0, 0.25, 0]} r={0.03} h={0.5} c="#3B2414" />
      <Cyl p={[0, 0.5, 0]} r={0.28} h={0.04} c="#5A3A20" seg={14} />
      <Cyl p={[-0.06, 0.53, 0]} r={0.14} h={0.02} c="#F4F1EA" seg={14} />
      {[0, 1, 2].map((i) => <Cyl key={i} p={[-0.1 + i * 0.05, 0.55, (i - 1) * 0.04]} r={0.04} h={0.015} c="#C9894A" seg={8} />)}
      <Cyl p={[0.13, 0.6, 0.02]} r={0.04} h={0.16} c="#F8F8F8" seg={8} />
    </group>
    <Track />
    {/* Rückwand mit Tapete, Holzvertäfelung, Leiste */}
    <B p={[0, 1.5, backZ]} s={[9, 3.2, 0.2]} c="#6E2A26" />
    {Array.from({ length: 26 }, (_, i) => <B key={i} p={[-4.4 + i * 0.35, 1.95, backZ + 0.105]} s={[0.05, 2.1, 0.01]} c="#7E3530" shadow={false} />)}
    <B p={[0, 0.48, backZ + 0.13]} s={[9, 0.96, 0.06]} c="#4A2A1C" />
    {Array.from({ length: 12 }, (_, i) => <B key={`p${i}`} p={[-4.1 + i * 0.75, 0.48, backZ + 0.165]} s={[0.6, 0.7, 0.02]} c="#55311F" shadow={false} />)}
    <B p={[0, 0.97, backZ + 0.17]} s={[9, 0.06, 0.08]} c="#3A2014" />
    <B p={[0, 2.9, backZ + 0.15]} s={[9, 0.14, 0.12]} c="#3A2014" />
    {/* Seitenwände (vorne kurz, sonst stehen sie im Gegenschuss im Bild), Decke mit Balken */}
    <B p={[-4.2, 1.5, -1.0]} s={[0.2, 3.2, 6.6]} c="#5E2420" />
    <B p={[4.2, 1.5, -1.0]} s={[0.2, 3.2, 6.6]} c="#5E2420" />
    <B p={[0, 3.05, -1.0]} s={[9, 0.1, 6.8]} c="#2A1812" />
    {[-3.4, -2.0, -0.6, 0.8].map((z) => <B key={z} p={[0, 2.95, z]} s={[9, 0.18, 0.22]} c="#3A2014" />)}
    {/* Fensterrahmen, Vorhänge, Kerzen auf dem Sims */}
    <group position={[-0.35, 0, backZ + 0.1]}>
      <B p={[0, 1.75, 0.08]} s={[0.05, 1.5, 0.05]} c="#E9E2D0" />
      <B p={[0, 1.75, 0.08]} s={[1.3, 0.05, 0.05]} c="#E9E2D0" />
      <B p={[0, 2.53, 0.08]} s={[1.46, 0.08, 0.1]} c="#E9E2D0" />
      <B p={[0, 0.97, 0.14]} s={[1.6, 0.07, 0.3]} c="#E9E2D0" />
      <B p={[-0.69, 1.75, 0.08]} s={[0.08, 1.6, 0.1]} c="#E9E2D0" />
      <B p={[0.69, 1.75, 0.08]} s={[0.08, 1.6, 0.1]} c="#E9E2D0" />
      <Cyl p={[0, 2.72, 0.2]} r={0.02} h={2.3} c="#B08D57" rz={Math.PI / 2} />
      {[-1, 1].map((sd) => Array.from({ length: 5 }, (_, i) => (
        <Cyl key={`${sd}${i}`} p={[sd * (0.82 + i * 0.07), 1.62, 0.18 + (i % 2) * 0.03]} r={0.055} r2={0.04} h={2.2} c={i % 2 ? "#1E5A3A" : "#236842"} seg={6} />
      )))}
      {[-0.45, -0.32, 0.38].map((x, i) => (
        <group key={i} position={[x, 1.0, 0.18]}>
          <Cyl p={[0, 0.08 + i * 0.02, 0]} r={0.03} h={0.16 + i * 0.04} c="#F3E9D2" />
          <Cone p={[0, 0.2 + i * 0.04, 0]} r={0.016} h={0.05} c="#FFD23F" e="#FFB000" ei={3} seg={5} />
        </group>
      ))}
      {Array.from({ length: 16 }, (_, i) => <Ball key={`w${i}`} p={[-0.75 + i * 0.1, 2.62 - Math.sin((i / 15) * Math.PI) * 0.14, 0.2]} r={0.05} c="#2C6B3F" d={0} />)}
      <Ball p={[0, 2.5, 0.22]} r={0.07} c="#C62828" d={0} />
    </group>
    {/* Bücherregal rechts an der Rückwand, Bilder */}
    <group position={[3.2, 0, backZ + 0.3]}>
      <B p={[0, 1.0, 0]} s={[1.2, 2.0, 0.35]} c="#4A2C18" />
      {[0.35, 0.95, 1.55].map((y, r) => Array.from({ length: 6 }, (_, i) => <B key={`${r}${i}`} p={[-0.45 + i * 0.18, y + 0.15, 0.1]} s={[0.12, 0.36 - (i % 3) * 0.05, 0.22]} c={["#8E2A2A", "#2E4E8C", "#C9A050", "#2E6B4A", "#5E3A6E", "#E8E2D4"][(i + r) % 6]} shadow={false} />))}
      {[0.15, 0.75, 1.35, 1.95].map((y) => <B key={y} p={[0, y, 0.05]} s={[1.15, 0.04, 0.3]} c="#3A2014" />)}
    </group>
    {[[-2.6, 2.0, 0.6, 0.45, "#C9A050"], [-3.4, 1.7, 0.45, 0.6, "#2E6B4A"]].map(([x, y, w, h, c], i) => (
      <group key={`pic${i}`} position={[x as number, y as number, backZ + 0.13]}>
        <B p={[0, 0, 0]} s={[w as number, h as number, 0.04]} c="#B08D57" />
        <B p={[0, 0, 0.025]} s={[(w as number) - 0.08, (h as number) - 0.08, 0.01]} c={c as string} shadow={false} />
      </group>
    ))}
    {/* Beistelltisch mit Lampe links hinten */}
    <group position={[-2.9, 0, -3.4]}>
      <Cyl p={[0, 0.3, 0]} r={0.25} h={0.04} c="#5A3A20" seg={12} />
      <Cyl p={[0, 0.15, 0]} r={0.03} h={0.3} c="#3B2414" />
      <Cyl p={[0, 0.55, 0]} r={0.05} h={0.5} c="#B08D57" />
      <Cyl p={[0, 0.9, 0]} r={0.12} r2={0.22} h={0.28} c="#F3DDB0" e="#FFC86A" ei={0.9} seg={10} />
    </group>
    <Armchair p={[2.5, 0, -1.2]} ry={-0.7} />
    {/* Vordergrund an den unteren Bildecken: Geschenkestapel links, Fußhocker rechts */}
    <group position={[-1.05, 0, 0.75]} rotation={[0, 0.3, 0]}>
      <B p={[0, 0.14, 0]} s={[0.4, 0.28, 0.34]} c="#2E6B4A" />
      <B p={[0, 0.14, 0]} s={[0.41, 0.29, 0.05]} c="#E8C547" />
      <B p={[0.05, 0.38, 0]} s={[0.26, 0.2, 0.24]} c="#C0392B" ry={0.4} />
      <B p={[0.05, 0.38, 0]} s={[0.05, 0.21, 0.25]} c="#F4F1EA" ry={0.4} />
    </group>
    <group position={[1.1, 0, 0.8]} rotation={[0, -0.3, 0]}>
      <B p={[0, 0.22, 0]} s={[0.55, 0.2, 0.45]} c="#2F5D50" />
      {[[-0.22, -0.17], [0.22, -0.17], [-0.22, 0.17], [0.22, 0.17]].map(([x, z], i) => <B key={i} p={[x, 0.06, z]} s={[0.05, 0.12, 0.05]} c="#3B2414" />)}
      <B p={[0, 0.34, 0]} s={[0.4, 0.04, 0.3]} c="#C9A227" />
    </group>
    <B p={[1.9, 0.25, 1.9]} s={[0.6, 0.5, 0.6]} c="#2A1810" ry={0.5} />
  </>
);

export const LivingRoom: React.FC<{ f: number }> = ({ f }) => {
  const backZ = -4.3;
  return (
    <>
      <color attach="background" args={["#1a0f0b"]} />
      <fog attach="fog" args={["#24140e", 6, 16]} />
      <hemisphereLight args={["#ffd9b0", "#3a2015", 0.3]} />
      <Static><LivingFixed backZ={backZ} /></Static>
      {/* Fenster: Schneenacht mit Mond und fallendem Schnee */}
      <group position={[-0.35, 0, backZ + 0.1]}>
        <mesh position={[0, 1.75, 0.02]}><planeGeometry args={[1.3, 1.5]} /><meshBasicMaterial color="#1F3360" /></mesh>
        <mesh position={[0, 1.12, 0.03]}><planeGeometry args={[1.3, 0.25]} /><meshBasicMaterial color="#C9D6EA" /></mesh>
        {[[-0.35, 1.32, 0.18], [0.25, 1.28, 0.22]].map(([x, y, s], i) => <Cone key={i} p={[x, y, 0.03]} r={s / 2.5} h={s} c="#0F1C33" seg={5} />)}
        <Ball p={[0.42, 2.3, 0.03]} r={0.1} c="#F4F1DE" e="#F4F1DE" ei={1.2} />
        <Snow f={f} n={70} box={[-0.62, 0.62, 1.05, 2.48, 0.04, 0.06]} size={0.012} speed={0.006} />
        <pointLight position={[-0.35, 1.3, 0.4]} intensity={0.9} distance={2} color="#FFC86A" />
      </group>
      <directionalLight position={[4.5, 3.4, 2.6]} intensity={1.9} color="#FFD7A8" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005}
        shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-far={20} />
      <directionalLight position={[1.5, 4, -8]} intensity={0.35} color="#8FB0FF" />
      <pointLight position={[-2.9, 0.85, -3.2]} intensity={2.2} distance={4} decay={1.6} color="#FFC070" />
      <Tree p={[-1.65, 0, -2.75]} f={f} />
      <Fireplace p={[1.3, 0, backZ + 0.35]} f={f} />
      {/* Bewegung: Eisenbahn fährt im Kreis, Feuer, Lichter, Schnee am Fenster, Kinder freuen sich am Rand */}
      <Train f={f} />
      <Extra p={[-2.4, 0, -1.6]} kind="cheer" l={ROOM_KIDS[0]} f={f} i={40} h={1.0} />
      <Extra p={[2.3, 0, -3.2]} kind="watch" l={ROOM_KIDS[1]} f={f} i={41} h={1.05} />
    </>
  );
};

/* ---------- Verschneite Straße in der Dämmerung ---------- */
const House: React.FC<{ x: number; z: number; w: number; d: number; h: number; wall: string; roof: string; seed: number; face: 1 | -1; f: number }> = ({ x, z, w, d, h, wall, roof, seed, face, f }) => {
  const wins = Array.from({ length: Math.max(2, Math.round(d / 1.3)) }, (_, i) => i);
  return (
    <group position={[x, 0, z]}>
      <B p={[0, h / 2, 0]} s={[w, h, d]} c={wall} />
      <B p={[0, 0.15, 0]} s={[w + 0.06, 0.3, d + 0.06]} c="#4A4A55" />
      <group position={[0, h, 0]} rotation={[0, Math.PI / 2, 0]}>
        <Roof p={[0, 0, 0]} w={d + 0.4} d={w + 0.5} h={1.3} c={roof} />
        <Roof p={[0, 0.07, 0]} w={d + 0.42} d={w + 0.42} h={1.22} c="#EEF3FA" />
      </group>
      <B p={[w * 0.2, h + 1.0, -d * 0.25]} s={[0.35, 1.0, 0.35]} c="#7A3B30" />
      <B p={[w * 0.2, h + 1.52, -d * 0.25]} s={[0.42, 0.08, 0.42]} c="#EEF3FA" />
      {/* Fenster zur Straße, warm beleuchtet */}
      {[0.32, 0.7].map((fy, r) => wins.map((i) => {
        const on = rnd(seed * 31 + i * 7 + r) > 0.3;
        const zz = -d / 2 + (i + 0.5) * (d / wins.length);
        return (
          <group key={`${r}-${i}`} position={[face * (w / 2 + 0.01), h * fy, zz]}>
            <B p={[0, 0, 0]} s={[0.04, 0.62, 0.5]} c="#3A2A20" />
            <B p={[face * 0.02, 0, 0]} s={[0.02, 0.52, 0.4]} c={on ? "#FFC36A" : "#2B3150"} e={on ? "#FFB347" : undefined} ei={on ? 1.6 + Math.sin(f / 40 + i) * 0.1 : 0} shadow={false} />
            <B p={[face * 0.035, 0, 0]} s={[0.01, 0.52, 0.03]} c="#3A2A20" shadow={false} />
            <B p={[face * 0.035, 0, 0]} s={[0.01, 0.03, 0.4]} c="#3A2A20" shadow={false} />
            <B p={[face * 0.08, -0.33, 0]} s={[0.14, 0.05, 0.56]} c="#EEF3FA" />
          </group>
        );
      }))}
      {/* Tür mit Kranz */}
      <group position={[face * (w / 2 + 0.01), 0, d * 0.32]}>
        <B p={[0, 0.55, 0]} s={[0.05, 1.1, 0.55]} c={["#7A2E2E", "#2E4A7A", "#2E6B4A"][seed % 3]} />
        <mesh position={[face * 0.05, 0.78, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.13, 0.045, 6, 12]} /><Mat c="#2C6B3F" /></mesh>
        <Ball p={[face * 0.06, 0.66, 0]} r={0.035} c="#C62828" d={0} />
        <B p={[face * 0.3, 0.06, 0]} s={[0.5, 0.12, 0.8]} c="#BFC8D6" />
      </group>
    </group>
  );
};

const Lamp: React.FC<{ p: V3; light: boolean }> = ({ p, light }) => (
  <group position={p}>
    <Cyl p={[0, 1.4, 0]} r={0.05} h={2.8} c="#1E1E26" seg={8} />
    <Cyl p={[0, 0.06, 0]} r={0.14} h={0.12} c="#1E1E26" seg={8} />
    <Cyl p={[0, 2.95, 0]} r={0.13} r2={0.2} h={0.32} c="#FFE2A8" e="#FFC86A" ei={2.4} seg={6} />
    <Cone p={[0, 3.2, 0]} r={0.24} h={0.18} c="#1E1E26" seg={6} />
    <Cone p={[0, 3.27, 0]} r={0.22} h={0.12} c="#EEF3FA" seg={6} />
    {light && <pointLight position={[0, 2.85, 0]} intensity={6} distance={7} decay={1.4} color="#FFB45A" />}
  </group>
);

const Pine: React.FC<{ p: V3; s: number }> = ({ p, s }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.25, 0]} r={0.08} h={0.5} c="#4A3020" seg={6} />
    {[[0.75, 0.75], [0.6, 1.25], [0.42, 1.7]].map(([r, y], i) => (
      <group key={i}>
        <Cone p={[0, y, 0]} r={r} h={0.8} c={["#1E4D36", "#245A3F", "#2A6648"][i]} seg={7} />
        <Cone p={[0, y + 0.18, 0]} r={r * 0.75} h={0.45} c="#EEF3FA" seg={7} />
      </group>
    ))}
  </group>
);

const Snowman: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Ball p={[0, 0.32, 0]} r={0.36} c="#F4F7FB" />
    <Ball p={[0, 0.85, 0]} r={0.26} c="#F4F7FB" />
    <Ball p={[0, 1.25, 0]} r={0.18} c="#F4F7FB" />
    <Cone p={[0, 1.25, 0.25]} r={0.035} h={0.18} c="#F07F1E" rx={Math.PI / 2} seg={6} />
    {[-0.07, 0.07].map((x) => <Ball key={x} p={[x, 1.32, 0.15]} r={0.025} c="#111" d={0} />)}
    {[0.95, 0.82, 0.69].map((y) => <Ball key={y} p={[0, y, 0.25]} r={0.03} c="#111" d={0} />)}
    <Cyl p={[0, 1.42, 0]} r={0.2} h={0.03} c="#1A1A1A" seg={12} />
    <Cyl p={[0, 1.55, 0]} r={0.13} h={0.25} c="#1A1A1A" seg={12} />
    <Cyl p={[0, 1.45, 0]} r={0.135} h={0.05} c="#C62828" seg={12} />
    <B p={[0, 1.08, 0.12]} s={[0.4, 0.07, 0.12]} c="#C62828" ry={0.2} />
    <B p={[0.12, 0.95, 0.2]} s={[0.08, 0.25, 0.06]} c="#C62828" rz={0.2} />
    <Cyl p={[0.42, 1.0, 0]} r={0.015} h={0.6} c="#5A3A20" rz={-1.0} seg={5} />
    <Cyl p={[-0.42, 1.0, 0]} r={0.015} h={0.6} c="#5A3A20" rz={1.1} seg={5} />
  </group>
);

/** Flache Spuren im Schnee als Instanzen (eine Zeichnung): [x, z, Drehung, Länge, Breite] */
const Marks: React.FC<{ pts: [number, number, number, number, number][]; c: string; y?: number }> = ({ pts, c, y = 0.012 }) => {
  const g = useMemo(() => {
    const geos = pts.map(([x, z, r, l, w]) => new THREE.CircleGeometry(1, 10).scale(l, w, 1).rotateX(-Math.PI / 2).rotateY(r).translate(x, y, z));
    const out = new THREE.BufferGeometry();
    const pos: number[] = []; geos.forEach((q) => { const t = q.toNonIndexed(); pos.push(...(t.attributes.position.array as Float32Array)); });
    out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); out.computeVertexNormals(); return out;
  }, [pts, y]);
  return <mesh geometry={g} receiveShadow renderOrder={-6}><Mat c={c} dw={false} /></mesh>;
};

/** Rauch aus dem Schornstein: wenige Kugeln steigen und verblassen */
const Smoke: React.FC<{ p: V3; f: number }> = ({ p, f }) => (
  <group position={p}>
    {Array.from({ length: 4 }, (_, i) => {
      const k = (f / 90 + i / 4) % 1;
      return <mesh key={i} position={[k * 0.9 + Math.sin(f / 30 + i) * 0.1, k * 2.2, 0]} scale={0.25 + k * 0.6}><sphereGeometry args={[0.5, 8, 6]} /><meshBasicMaterial color="#C8CEDC" transparent opacity={0.4 * (1 - k)} depthWrite={false} /></mesh>;
    })}
  </group>
);

const STREET_PRINTS: [number, number, number, number, number][] = [
  ...Array.from({ length: 16 }, (_, i) => [-2.3 + i * 0.3, 0.6 - i * 0.12 + (i % 2) * 0.12, 0.35, 0.09, 0.05] as [number, number, number, number, number]),
  ...Array.from({ length: 14 }, (_, i) => [1.9 - i * 0.26, -1.6 - i * 0.1 + (i % 2) * 0.11, -0.4, 0.085, 0.045] as [number, number, number, number, number]),
  ...Array.from({ length: 10 }, (_, i) => [-0.4 + Math.sin(i / 2) * 0.15 + (i % 2) * 0.12, 1.2 - i * 0.32, 1.57, 0.09, 0.05] as [number, number, number, number, number]),
];
// Schlittenspur (zwei Kufen) und festgefahrene Flecken
const SLED: [number, number, number, number, number][] = Array.from({ length: 24 }, (_, i) => {
  const t = i / 23, x = 1.5 - t * 2.6 + Math.sin(t * 3) * 0.3, z = 1.0 - t * 3.6;
  return [[x - 0.17, z, 0.5 - t * 0.6, 0.12, 0.012], [x + 0.17, z, 0.5 - t * 0.6, 0.12, 0.012]] as [number, number, number, number, number][];
}).flat();
const packed = (): [number, number, number, number, number][] => Array.from({ length: 16 }, (_, i) => [(rnd(i + 40) - 0.5) * 0.6, 1.4 - i * 0.75, rnd(i + 5) - 0.5, 0.16 + rnd(i) * 0.14, 0.3 + rnd(i + 2) * 0.35]);
const SLUSH: [number, number, number, number, number][] = [[-0.6, 0.4, 0.3, 0.6, 0.3], [0.7, -1.1, -0.2, 0.7, 0.35], [-0.9, -2.6, 0.1, 0.5, 0.25], [0.3, -4.2, 0.4, 0.8, 0.3], [-0.2, 1.3, 0, 0.45, 0.2]];

const WINTER_LOOKS = [{ ...WINTER[2] }, { ...WINTER[4] }, { ...WINTER[0] }];

/** Alles Feste der Straße (wird verschmolzen) */
const StreetFixed: React.FC<{ houses: React.ComponentProps<typeof House>[] }> = ({ houses }) => (
  <>
    {/* Boden: Schnee, Straße mit Reifenspuren, Gehsteige */}
    <B p={[0, -0.05, -40]} s={[60, 0.1, 100]} c="#E6ECF5" floor={0} />
    <B p={[0, 0.005, -40]} s={[3.2, 0.02, 100]} c="#9AA4B8" floor={2} />
    {[-0.75, -0.45, 0.45, 0.75].map((x) => <B key={x} p={[x, 0.012, -40]} s={[0.18, 0.02, 100]} c="#7E889E" shadow={false} floor={3} />)}
    {/* festgefahrener Schnee zwischen den Spuren, in Flecken */}
    {[-1, 1].map((s) => <B key={s} p={[s * 1.75, 0.07, -40]} s={[0.3, 0.14, 100]} c="#F2F5FA" />)}
    {[-1, 1].map((s) => <B key={`w${s}`} p={[s * 2.4, 0.03, -40]} s={[1.0, 0.06, 100]} c="#B9C3D4" floor={1} />)}
    {/* Schneehaufen am Straßenrand */}
    {Array.from({ length: 14 }, (_, i) => <Ball key={i} p={[(i % 2 ? 1 : -1) * (1.95 + rnd(i) * 0.2), 0.05, 1 - i * 3.3]} r={0.25 + rnd(i + 7) * 0.2} c="#F4F7FB" d={1} />)}
    {/* Schneebrocken auf der Fahrbahn */}
    {Array.from({ length: 12 }, (_, i) => <Blob key={`c${i}`} p={[(rnd(i + 60) - 0.5) * 2.8, 0.02, 1.3 - rnd(i + 61) * 4.5]} s={[0.06 + rnd(i) * 0.07, 0.04, 0.06 + rnd(i + 1) * 0.06]} c="#F4F7FB" />)}
    {/* Vordergrund: Schneewälle an den unteren Bildecken, verschneiter Busch rechts */}
    {[[-1.15, 0.75, 0.55], [-0.85, 1.05, 0.35], [1.2, 0.85, 0.5], [1.45, 0.55, 0.4]].map(([x, z, s], i) => <Blob key={`f${i}`} p={[x, 0, z]} s={[s, s * 0.45, s * 0.7]} c={i % 2 ? "#EEF3F9" : "#E2E9F3"} />)}
    <Blob p={[1.55, 0.35, -0.6]} s={[0.35, 0.32, 0.3]} c="#2E5A40" />
    <Blob p={[1.55, 0.55, -0.6]} s={[0.3, 0.12, 0.26]} c="#F4F7FB" />
    {houses.map((h, i) => <House key={i} {...h} />)}
    {/* Schornsteinrauch kommt aus den beiden vorderen Häusern (live) */}
    {/* Zäune vor den Häusern */}
    {Array.from({ length: 24 }, (_, i) => {
      const s = i % 2 ? 1 : -1, z = -1 - Math.floor(i / 2) * 3.1;
      return <group key={i} position={[s * 3.1, 0, z]}>
        <B p={[0, 0.38, 0]} s={[0.05, 0.05, 2.6]} c="#6B4A2B" />
        <B p={[0, 0.2, 0]} s={[0.05, 0.05, 2.6]} c="#6B4A2B" />
        {Array.from({ length: 6 }, (_, k) => <B key={k} p={[0, 0.25, -1.2 + k * 0.48]} s={[0.06, 0.5, 0.08]} c="#7A5534" />)}
        <B p={[0, 0.42, 0]} s={[0.08, 0.04, 2.6]} c="#F4F7FB" shadow={false} />
      </group>;
    })}
    {Array.from({ length: 8 }, (_, i) => <Lamp key={i} p={[(i % 2 ? 1 : -1) * 2.05, 0, -1.5 - Math.floor(i / 2) * 8]} light={false} />)}
    {[[-3.6, -6.5, 1.3], [3.7, -11, 1.5], [-3.8, -17.5, 1.6], [3.5, -24, 1.4], [-3.4, -31, 1.7], [3.9, -38, 1.5], [-2.9, 1.2, 1.1]].map(([x, z, s], i) => <Pine key={i} p={[x, 0, z]} s={s} />)}
    <Snowman p={[-1.55, 0.02, -2.6]} ry={0.5} />
    {/* Schlitten mit Geschenken rechts am Rand, Bank mit Schnee links, Briefkasten, Straßenschild */}
    <group position={[1.5, 0, -1.9]} rotation={[0, -0.5, 0]}>
      {[-0.2, 0.2].map((x) => <B key={x} p={[x, 0.04, 0]} s={[0.04, 0.04, 1.0]} c="#8E2A2A" />)}
      {[-0.2, 0.2].map((x) => <B key={`u${x}`} p={[x, 0.08, 0.53]} s={[0.04, 0.12, 0.06]} c="#8E2A2A" />)}
      <B p={[0, 0.16, 0]} s={[0.5, 0.05, 0.85]} c="#A8743A" />
      <B p={[-0.08, 0.3, -0.1]} s={[0.24, 0.24, 0.24]} c="#2E6DB4" />
      <B p={[0.12, 0.26, 0.2]} s={[0.18, 0.16, 0.18]} c="#C0392B" />
      <B p={[-0.08, 0.3, -0.1]} s={[0.25, 0.25, 0.04]} c="#E8C547" />
      <Seg a={[0, 0.12, 0.55]} b={[-0.3, 0.02, 1.0]} r={0.01} c="#C9A050" />
    </group>
    <group position={[-2.6, 0, -2.0]} rotation={[0, Math.PI / 2, 0]}>
      <B p={[0, 0.45, 0]} s={[1.3, 0.06, 0.4]} c="#6B4A2B" />
      <B p={[0, 0.75, -0.18]} s={[1.3, 0.3, 0.05]} c="#6B4A2B" />
      {[-0.55, 0.55].map((x) => <B key={x} p={[x, 0.22, 0]} s={[0.06, 0.44, 0.36]} c="#1E1E26" />)}
      <B p={[0, 0.5, 0]} s={[1.3, 0.06, 0.4]} c="#F4F7FB" />
    </group>
    <group position={[-2.05, 0, -4.4]}>
      <Cyl p={[0, 0.45, 0]} r={0.04} h={0.9} c="#1E2A44" seg={6} />
      <B p={[0, 1.0, 0]} s={[0.3, 0.22, 0.42]} c="#2E4E8C" />
      <B p={[0, 1.13, 0]} s={[0.32, 0.05, 0.44]} c="#F4F7FB" />
    </group>
    <group position={[2.05, 0, -5.4]}>
      <Cyl p={[0, 1.3, 0]} r={0.035} h={2.6} c="#2A3A2A" seg={6} />
      <B p={[0, 2.55, 0]} s={[0.04, 0.2, 0.8]} c="#2E6B4A" />
      <B p={[0, 2.55, 0]} s={[0.05, 0.14, 0.7]} c="#F4F1EA" />
    </group>
    {/* Geparktes Auto rechts, eingeschneit */}
    <group position={[1.15, 0, -7.5]}>
      <B p={[0, 0.45, 0]} s={[1.5, 0.55, 3.2]} c="#8E2A2A" />
      <B p={[0, 0.9, -0.1]} s={[1.3, 0.45, 1.7]} c="#7A2424" />
      <B p={[0, 1.15, -0.1]} s={[1.32, 0.1, 1.72]} c="#F4F7FB" />
      <B p={[0, 0.76, 1.0]} s={[1.48, 0.08, 1.0]} c="#F4F7FB" />
      <B p={[0.66, 0.9, -0.1]} s={[0.01, 0.32, 1.5]} c="#3A4466" shadow={false} />
      <B p={[-0.66, 0.9, -0.1]} s={[0.01, 0.32, 1.5]} c="#3A4466" shadow={false} />
      {[[-0.7, 1.05], [0.7, 1.05], [-0.7, -1.05], [0.7, -1.05]].map(([x, z], i) => <Cyl key={i} p={[x, 0.22, z]} r={0.22} h={0.18} c="#151515" rz={Math.PI / 2} seg={10} />)}
      {[-0.5, 0.5].map((x) => <B key={x} p={[x, 0.5, 1.61]} s={[0.25, 0.12, 0.02]} c="#FFF4D0" e="#FFF4D0" ei={0.4} shadow={false} />)}
    </group>
    {/* Pfosten fürs Banner */}
    {[-2.05, 2.05].map((x) => <Cyl key={x} p={[x, 2.1, -4.2]} r={0.03} h={4.2} c="#1E1E26" seg={6} />)}
  </>
);

export const SnowyStreet: React.FC<{ f: number }> = ({ f }) => {
  const sky = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 4; c.height = 256;
    const g = c.getContext("2d")!, gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#1C2350"); gr.addColorStop(0.55, "#4A4C86"); gr.addColorStop(0.8, "#C98A8A"); gr.addColorStop(1, "#F3B98C");
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  const houses = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const side = i % 2 ? 1 : -1, k = Math.floor(i / 2);
    return { x: side * (4.6 + rnd(i) * 0.6), z: -2.5 - k * 6.2 - rnd(i + 3) * 1.2, w: 3 + rnd(i + 1) * 1.2, d: 4.4 + rnd(i + 2) * 1.4, h: 2.6 + rnd(i + 4) * 1.4,
      wall: ["#8FB3C9", "#E8D3A8", "#C99A8A", "#A8B88F", "#D8C2E0", "#E6B47A"][i % 6], roof: ["#5B4A6B", "#7A3B3B", "#3E5A4A", "#4A5A7A"][i % 4], face: (-side) as 1 | -1, seed: i, f: 0 };
  }), []);
  const banner = Math.sin(f / 22) * 0.08;
  const PK = useMemo(packed, []);
  return (
    <>
      <color attach="background" args={["#2B3366"]} />
      <fog attach="fog" args={["#5A5C90", 9, 55]} />
      <mesh position={[0, 30, -90]}><planeGeometry args={[260, 120]} /><meshBasicMaterial map={sky} fog={false} /></mesh>
      <mesh position={[7, 24, -80]}><icosahedronGeometry args={[2.4, 2]} /><meshBasicMaterial color="#FFF6E0" fog={false} /></mesh>
      <hemisphereLight args={["#7F8CC8", "#E8EEF8", 0.45]} />
      <directionalLight position={[-8, 12, -14]} intensity={0.9} color="#AFC3FF"
        shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-camera-far={60} />
      <Static><StreetFixed houses={houses} /></Static>
      <Marks pts={PK} c="#C9D1DF" y={0.014} />
      <Marks pts={SLUSH} c="#8C96AA" y={0.016} />
      <Marks pts={STREET_PRINTS} c="#A9B2C4" y={0.02} />
      <Marks pts={SLED} c="#B8C0CE" y={0.019} />
      {/* Laternenlicht (wie vorher: die vorderen sechs leuchten) */}
      {Array.from({ length: 6 }, (_, i) => <pointLight key={i} position={[(i % 2 ? 1 : -1) * 2.05, 2.85, -1.5 - Math.floor(i / 2) * 8]} intensity={6} distance={7} decay={1.4} color="#FFB45A" />)}
      {/* warmes Laternenlicht von rechts vorn: Figurenschatten fällt nach links hinten auf den Schnee */}
      <spotLight position={[4.5, 3.6, 3.2]} angle={0.8} penumbra={0.8} intensity={55} distance={20} decay={1.3} color="#FFC27A" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005} />
      {/* Bewegung: Rauch aus zwei Schornsteinen, Banner im Wind, blinkende Lichterkette, Sternsinger, Kind mit Schlitten hinten */}
      <Smoke p={[houses[0].x + houses[0].w * 0.2, houses[0].h + 1.6, houses[0].z - houses[0].d * 0.25]} f={f} />
      <Smoke p={[houses[1].x + houses[1].w * 0.2, houses[1].h + 1.6, houses[1].z - houses[1].d * 0.25]} f={f + 40} />
      <group position={[0, 3.3, -4.2]} rotation={[banner, 0, 0]}>
        <B p={[0, -0.25, 0]} s={[3.9, 0.5, 0.03]} c="#B5222E" />
        <B p={[0, -0.25, 0.02]} s={[3.6, 0.32, 0.01]} c="#F4F1EA" shadow={false} />
        {Array.from({ length: 9 }, (_, i) => <B key={i} p={[-1.6 + i * 0.4, -0.25, 0.03]} s={[0.22, 0.2, 0.01]} c={i % 2 ? "#2E6B4A" : "#B5222E"} shadow={false} />)}
      </group>
      {Array.from({ length: 30 }, (_, i) => {
        const t = i / 29, x = -4.2 + t * 8.4, y = 3.6 - Math.sin(t * Math.PI) * 0.6, c = ["#FF6B6B", "#FFD27A", "#7AD7FF", "#9BFF8A"][i % 4];
        return <Ball key={i} p={[x, y, -9]} r={0.05} c={c} e={c} ei={Math.sin(f / 8 + i) > -0.2 ? 2.5 : 0.4} d={0} />;
      })}
      <Extra p={[-2.35, 0, -3.4]} kind="watch" l={WINTER_LOOKS[0]} f={f} i={50} h={1.25} />
      <Extra p={[-2.75, 0, -3.9]} kind="cheer" l={WINTER_LOOKS[1]} f={f} i={51} h={1.1} />
      <Extra p={[2.6, 0, -6.5]} kind="point" l={WINTER_LOOKS[2]} f={f} i={52} h={1.2} />
      <Snow f={f} n={500} box={[-6, 6, 0, 6, -14, 2.4]} size={0.022} speed={0.018} />
    </>
  );
};
