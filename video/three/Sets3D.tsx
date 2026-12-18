// 3D-Sets (ofix 18.12.2026): detailreiche Low-Poly-Räume mit echtem Licht, Schatten, Nebel und Tiefe.
// Die 2D-Spielebene (Figuren + Requisiten) wird jedes Bild als Textur auf eine Fläche bei z=0 gelegt: Sie wirft Schatten,
// wird vom Raumlicht getroffen, Vordergrund-Objekte verdecken sie, und die 3D-Kamera übernimmt die Einstellungen
// (Totale, Close-up, Ranfahren) mit echter Parallaxe. Maßstab: 1,5 m Figur = Höhe in der 2D-Totale, Boden z=0 = FEET_Y.
import React, { createContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useCurrentFrame, useDelayRender } from "remotion";
import type { Scene } from "../../pipeline/story-schema";

/** true = 3D-Sets statt 2D, wo es sie gibt (StoryVideo setzt das aus story.three) */
export const Use3D = createContext(false);

const DIST = 3.4, FOV = 60, SW = 1080, SH = 1920, FEET = 1330;
const K = SH / (2 * DIST * Math.tan((FOV / 2) * Math.PI / 180)); // Pixel pro Meter auf der Spielebene in der Totale
const LIFT = 0.03; // Spielebene knapp über Boden/Teppich
const TILT = 0.2; // Kamera-Neigung nach unten (rad)
const S = 2; // Textur in doppelter Auflösung, damit Close-ups scharf bleiben

/* ---------- Bausteine ---------- */
type V3 = [number, number, number];
const Mat: React.FC<{ c: string; e?: string; ei?: number; r?: number }> = ({ c, e, ei = 1, r = 0.85 }) => (
  <meshStandardMaterial color={c} roughness={r} flatShading emissive={e ?? "#000"} emissiveIntensity={e ? ei : 0} />
);
const B: React.FC<{ p: V3; s: V3; c: string; ry?: number; rz?: number; e?: string; ei?: number; shadow?: boolean }> = ({ p, s, c, ry = 0, rz = 0, e, ei, shadow = true }) => (
  <mesh position={p} rotation={[0, ry, rz]} castShadow={shadow} receiveShadow>
    <boxGeometry args={s} />
    <Mat c={c} e={e} ei={ei} />
  </mesh>
);
const Cyl: React.FC<{ p: V3; r: number; h: number; c: string; seg?: number; rx?: number; rz?: number; r2?: number; e?: string; ei?: number }> = ({ p, r, h, c, seg = 10, rx = 0, rz = 0, r2, e, ei }) => (
  <mesh position={p} rotation={[rx, 0, rz]} castShadow receiveShadow>
    <cylinderGeometry args={[r2 ?? r, r, h, seg]} />
    <Mat c={c} e={e} ei={ei} />
  </mesh>
);
const Cone: React.FC<{ p: V3; r: number; h: number; c: string; seg?: number; e?: string; ei?: number; rx?: number; rz?: number }> = ({ p, r, h, c, seg = 9, e, ei, rx = 0, rz = 0 }) => (
  <mesh position={p} rotation={[rx, 0, rz]} castShadow receiveShadow>
    <coneGeometry args={[r, h, seg]} />
    <Mat c={c} e={e} ei={ei} />
  </mesh>
);
const Ball: React.FC<{ p: V3; r: number; c: string; e?: string; ei?: number; d?: number }> = ({ p, r, c, e, ei, d = 1 }) => (
  <mesh position={p} castShadow>
    <icosahedronGeometry args={[r, d]} />
    <Mat c={c} e={e} ei={ei} r={0.4} />
  </mesh>
);
/** Satteldach: dreieckiges Prisma entlang x */
const Roof: React.FC<{ p: V3; w: number; d: number; h: number; c: string }> = ({ p, w, d, h, c }) => {
  const g = useMemo(() => {
    const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]);
    const geo = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
    geo.translate(0, 0, -w / 2);
    geo.rotateY(Math.PI / 2);
    return geo;
  }, [w, d, h]);
  return <mesh position={p} geometry={g} castShadow receiveShadow><Mat c={c} /></mesh>;
};
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Fallender Schnee als instanzierte Flocken, frame-genau */
const Snow: React.FC<{ f: number; n: number; box: [number, number, number, number, number, number]; size?: number; speed?: number }> = ({ f, n, box, size = 0.025, speed = 0.012 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const [x0, x1, y0, y1, z0, z1] = box;
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const hgt = y1 - y0;
      const y = y1 - ((rnd(i * 3 + 1) * hgt + f * speed * (0.7 + rnd(i) * 0.6)) % hgt);
      const x = x0 + rnd(i * 3) * (x1 - x0) + Math.sin(f / 30 + i) * 0.05;
      const z = z0 + rnd(i * 3 + 2) * (z1 - z0);
      m.makeTranslation(x, y, z);
      ref.current!.setMatrixAt(i, m);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [f, n, x0, x1, y0, y1, z0, z1, speed]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]}>
      <icosahedronGeometry args={[size, 0]} />
      <meshBasicMaterial color="#ffffff" />
    </instancedMesh>
  );
};

/* ---------- Wohnzimmer zu Weihnachten ---------- */
const Tree: React.FC<{ p: V3; f: number }> = ({ p, f }) => {
  const layers = [[0.95, 0.35], [0.8, 0.85], [0.62, 1.3], [0.44, 1.72]] as const;
  const balls = Array.from({ length: 34 }, (_, i) => {
    const L = layers[i % 4], a = rnd(i + 5) * Math.PI * 2, k = 0.25 + rnd(i + 9) * 0.6;
    const y = L[1] - 0.05 + k * 0.45, r = L[0] * (1 - k * 0.75);
    return { pos: [Math.cos(a) * r, y, Math.sin(a) * r] as V3, c: ["#D7263D", "#F2C230", "#2E86DE", "#E8E8F0", "#C0399B"][i % 5] };
  });
  const bulbs = Array.from({ length: 46 }, (_, i) => {
    const t = i / 46, y = 0.35 + t * 1.75, r = 0.95 * (1 - t * 0.78) + 0.02, a = t * Math.PI * 9;
    const on = Math.sin(f / 7 + i * 1.7) > -0.3;
    return { pos: [Math.cos(a) * r, y, Math.sin(a) * r] as V3, c: ["#FFD27A", "#FF6B6B", "#7AD7FF", "#FFD27A"][i % 4], on };
  });
  return (
    <group position={p}>
      <Cyl p={[0, 0.15, 0]} r={0.09} h={0.3} c="#5A3A20" />
      <Cyl p={[0, 0.08, 0]} r={0.28} r2={0.32} h={0.16} c="#9B2C2C" seg={12} />
      {layers.map(([r, y], i) => <Cone key={i} p={[0, y + 0.3, 0]} r={r} h={0.75} c={["#1F5E3B", "#236B42", "#287649", "#2E8250"][i]} seg={11} />)}
      {balls.map((b, i) => <Ball key={i} p={b.pos} r={0.055} c={b.c} />)}
      {bulbs.map((b, i) => <Ball key={`l${i}`} p={b.pos} r={0.025} c={b.c} e={b.c} ei={b.on ? 2.2 : 0.2} d={0} />)}
      <mesh position={[0, 2.42, 0]} rotation={[0, f / 60, 0]}><octahedronGeometry args={[0.14, 0]} /><Mat c="#FFE15A" e="#FFC400" ei={1.6} /></mesh>
      <pointLight position={[0, 1.2, 0.6]} intensity={2.2} distance={3.5} decay={1.6} color="#FFB45A" />
      {/* Geschenke */}
      {[[-0.55, 0.45, "#C0392B", "#F2C230", 0.34], [0.35, 0.55, "#2E86DE", "#fff", 0.28], [0.7, 0.15, "#7D3C98", "#F2C230", 0.22], [-0.15, 0.75, "#27AE60", "#D7263D", 0.24]].map(([x, z, c, rb, s], i) => (
        <group key={i} position={[x as number, (s as number) / 2, z as number]} rotation={[0, rnd(i) * 1.2, 0]}>
          <B p={[0, 0, 0]} s={[s as number, s as number, s as number]} c={c as string} />
          <B p={[0, 0, 0]} s={[(s as number) * 1.02, (s as number) * 1.02, 0.05]} c={rb as string} />
          <B p={[0, 0, 0]} s={[0.05, (s as number) * 1.02, (s as number) * 1.02]} c={rb as string} />
          <Ball p={[0, (s as number) / 2 + 0.03, 0]} r={0.05} c={rb as string} d={0} />
        </group>
      ))}
    </group>
  );
};

const Fireplace: React.FC<{ p: V3; f: number }> = ({ p, f }) => {
  const fl = (i: number) => 1 + 0.18 * Math.sin(f * 0.55 + i * 2.1) * Math.sin(f * 0.23 + i);
  return (
    <group position={p}>
      <B p={[0, 0.65, 0]} s={[1.7, 1.3, 0.5]} c="#9C4A36" />
      {Array.from({ length: 9 }, (_, r) => Array.from({ length: 6 }, (_, k) => (
        <B key={`${r}-${k}`} p={[-0.7 + k * 0.28 + (r % 2) * 0.14, 0.08 + r * 0.145, 0.255]} s={[0.25, 0.12, 0.02]} c={rnd(r * 7 + k) > 0.5 ? "#B0573F" : "#8E4231"} shadow={false} />
      )))}
      <B p={[0, 1.34, 0.05]} s={[2.0, 0.1, 0.66]} c="#4A2C18" />
      <B p={[0, 0.42, 0.2]} s={[0.9, 0.8, 0.2]} c="#140C0A" shadow={false} />
      <B p={[0, 0.03, 0.45]} s={[1.1, 0.06, 0.5]} c="#3B3B3B" />
      <Cyl p={[-0.12, 0.12, 0.3]} r={0.06} h={0.6} c="#6B4423" rz={Math.PI / 2} seg={7} />
      <Cyl p={[0.12, 0.17, 0.27]} r={0.055} h={0.55} c="#5A3A20" rz={Math.PI / 2 - 0.2} seg={7} />
      {[[-0.15, "#FF7A1A"], [0.05, "#FFD23F"], [0.18, "#FF4D1A"], [-0.02, "#FFB02E"]].map(([x, c], i) => (
        <group key={i} position={[x as number, 0.2, 0.32]} scale={[1, fl(i), 1]}>
          <Cone p={[0, 0.16, 0]} r={0.09 - i * 0.01} h={0.36 - i * 0.04} c={c as string} e={c as string} ei={2.5} seg={6} />
        </group>
      ))}
      <spotLight position={[0, 0.45, 0.5]} target-position={[0, 0, 4]} angle={1.2} penumbra={0.9} intensity={22 * fl(0)} distance={9} decay={1.5} color="#FF9A3C" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[0, 0.5, 0.7]} intensity={3 * fl(1)} distance={4} decay={1.5} color="#FF8A2A" />
      {/* Girlande mit Lichtern, Strümpfe, Kerzen, Bild */}
      {Array.from({ length: 22 }, (_, i) => <Ball key={i} p={[-0.95 + i * 0.09, 1.28 - Math.sin((i / 21) * Math.PI) * 0.1, 0.37]} r={0.06} c="#2C6B3F" d={0} />)}
      {Array.from({ length: 11 }, (_, i) => <Ball key={`g${i}`} p={[-0.9 + i * 0.18, 1.25 - Math.sin((i / 10) * Math.PI) * 0.1, 0.42]} r={0.022} c="#FFD27A" e="#FFC04A" ei={Math.sin(f / 9 + i) > 0 ? 2 : 0.6} d={0} />)}
      {[-0.55, 0, 0.55].map((x, i) => (
        <group key={i} position={[x, 1.05, 0.4]} rotation={[0, 0, Math.sin(f / 40 + i) * 0.04]}>
          <B p={[0, 0, 0]} s={[0.16, 0.32, 0.06]} c={i === 1 ? "#2E7D32" : "#C62828"} />
          <B p={[0.06, -0.15, 0]} s={[0.24, 0.1, 0.06]} c={i === 1 ? "#2E7D32" : "#C62828"} />
          <B p={[0, 0.17, 0]} s={[0.2, 0.08, 0.08]} c="#F5F5F5" />
        </group>
      ))}
      {[-0.75, 0.75].map((x, i) => (
        <group key={i} position={[x, 1.39, 0.1]}>
          <Cyl p={[0, 0.12, 0]} r={0.04} h={0.24} c="#F3E9D2" />
          <Cone p={[0, 0.28, 0]} r={0.02} h={0.07} c="#FFD23F" e="#FFB000" ei={3} seg={5} />
          <pointLight position={[0, 0.35, 0.1]} intensity={0.6} distance={1.6} color="#FFC86A" />
        </group>
      ))}
      <B p={[0, 1.95, 0.0]} s={[0.9, 0.62, 0.06]} c="#B08D57" />
      <B p={[0, 1.95, 0.035]} s={[0.78, 0.5, 0.02]} c="#3E6E8E" shadow={false} />
      <B p={[0, 1.82, 0.048]} s={[0.78, 0.22, 0.01]} c="#6E9B5A" shadow={false} />
      <Ball p={[0.2, 2.06, 0.05]} r={0.05} c="#FFE7A0" e="#FFE7A0" ei={0.8} d={0} />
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

const LivingRoom: React.FC<{ f: number }> = ({ f }) => {
  const backZ = -3.2;
  return (
    <>
      <color attach="background" args={["#1a0f0b"]} />
      <fog attach="fog" args={["#24140e", 6, 16]} />
      <hemisphereLight args={["#ffd9b0", "#3a2015", 0.3]} />
      {/* Boden: Dielen + Teppich */}
      {Array.from({ length: 16 }, (_, i) => <B key={i} p={[-4 + i * 0.5 + 0.25, -0.03, 0]} s={[0.49, 0.06, 14]} c={["#6B4428", "#5E3B22", "#734A2C", "#62402A"][i % 4]} />)}
      <B p={[0, 0.005, -0.4]} s={[3.6, 0.02, 2.4]} c="#7A1E1E" />
      <B p={[0, 0.012, -0.4]} s={[3.2, 0.02, 2.0]} c="#A3322B" />
      <B p={[0, 0.016, -0.4]} s={[2.2, 0.02, 1.2]} c="#C9A227" />
      <B p={[0, 0.02, -0.4]} s={[2.0, 0.02, 1.0]} c="#8E2525" />
      {/* Rückwand mit Tapete, Holzvertäfelung, Leiste */}
      <B p={[0, 1.5, backZ]} s={[9, 3.2, 0.2]} c="#6E2A26" />
      {Array.from({ length: 26 }, (_, i) => <B key={i} p={[-4.4 + i * 0.35, 1.95, backZ + 0.105]} s={[0.05, 2.1, 0.01]} c="#7E3530" shadow={false} />)}
      <B p={[0, 0.48, backZ + 0.13]} s={[9, 0.96, 0.06]} c="#4A2A1C" />
      {Array.from({ length: 12 }, (_, i) => <B key={`p${i}`} p={[-4.1 + i * 0.75, 0.48, backZ + 0.165]} s={[0.6, 0.7, 0.02]} c="#55311F" shadow={false} />)}
      <B p={[0, 0.97, backZ + 0.17]} s={[9, 0.06, 0.08]} c="#3A2014" />
      <B p={[0, 2.9, backZ + 0.15]} s={[9, 0.14, 0.12]} c="#3A2014" />
      {/* Seitenwände */}
      <B p={[-4.2, 1.5, 0]} s={[0.2, 3.2, 9]} c="#5E2420" />
      <B p={[4.2, 1.5, 0]} s={[0.2, 3.2, 9]} c="#5E2420" />
      <B p={[0, 3.05, -0.5]} s={[9, 0.1, 6]} c="#2A1812" />
      {[-2.4, -1, 0.4].map((z) => <B key={z} p={[0, 2.95, z]} s={[9, 0.18, 0.22]} c="#3A2014" />)}
      {/* Fenster mit Schneenacht, Vorhängen, Kerzen auf dem Sims */}
      <group position={[-0.35, 0, backZ + 0.1]}>
        <mesh position={[0, 1.75, 0.02]}><planeGeometry args={[1.3, 1.5]} /><meshBasicMaterial color="#1F3360" /></mesh>
        <mesh position={[0, 1.12, 0.03]}><planeGeometry args={[1.3, 0.25]} /><meshBasicMaterial color="#C9D6EA" /></mesh>
        {[[-0.35, 1.32, 0.18], [0.25, 1.28, 0.22]].map(([x, y, s], i) => <Cone key={i} p={[x, y, 0.03]} r={s / 2.5} h={s} c="#0F1C33" seg={5} />)}
        <Ball p={[0.42, 2.3, 0.03]} r={0.1} c="#F4F1DE" e="#F4F1DE" ei={1.2} />
        <Snow f={f} n={70} box={[-0.62, 0.62, 1.05, 2.48, 0.04, 0.06]} size={0.012} speed={0.006} />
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
        <pointLight position={[-0.35, 1.3, 0.4]} intensity={0.9} distance={2} color="#FFC86A" />
        {Array.from({ length: 16 }, (_, i) => <Ball key={`w${i}`} p={[-0.75 + i * 0.1, 2.62 - Math.sin((i / 15) * Math.PI) * 0.14, 0.2]} r={0.05} c="#2C6B3F" d={0} />)}
        <Ball p={[0, 2.5, 0.22]} r={0.07} c="#C62828" d={0} />
      </group>
      {/* Licht von rechts vorn (Kaminseite): Figurenschatten fällt sichtbar nach links hinten auf den Boden */}
      <directionalLight position={[4.5, 3.4, 2.6]} intensity={1.9} color="#FFD7A8" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005}
        shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-far={20} />
      {/* Mondlicht durchs Fenster */}
      <directionalLight position={[1.5, 4, -8]} intensity={0.35} color="#8FB0FF" />
      <Tree p={[-1.4, 0, -2.0]} f={f} />
      <Fireplace p={[1.3, 0, backZ + 0.35]} f={f} />
      <Armchair p={[2.35, 0, -1.1]} ry={-0.7} />
      {/* Beistelltisch mit Lampe links hinten */}
      <group position={[-2.9, 0, -2.6]}>
        <Cyl p={[0, 0.3, 0]} r={0.25} h={0.04} c="#5A3A20" seg={12} />
        <Cyl p={[0, 0.15, 0]} r={0.03} h={0.3} c="#3B2414" />
        <Cyl p={[0, 0.55, 0]} r={0.05} h={0.5} c="#B08D57" />
        <Cyl p={[0, 0.9, 0]} r={0.12} r2={0.22} h={0.28} c="#F3DDB0" e="#FFC86A" ei={0.9} seg={10} />
        <pointLight position={[0, 0.85, 0.2]} intensity={2.2} distance={4} decay={1.6} color="#FFC070" />
      </group>
      {/* Vordergrund unscharf-dunkel: Sesselecke rechts unten gibt Tiefe */}
      <B p={[1.9, 0.25, 1.9]} s={[0.6, 0.5, 0.6]} c="#2A1810" ry={0.5} />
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

const SnowyStreet: React.FC<{ f: number }> = ({ f }) => {
  const sky = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 4; c.height = 256;
    const g = c.getContext("2d")!, gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#1C2350"); gr.addColorStop(0.55, "#4A4C86"); gr.addColorStop(0.8, "#C98A8A"); gr.addColorStop(1, "#F3B98C");
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  const houses = Array.from({ length: 16 }, (_, i) => {
    const side = i % 2 ? 1 : -1, k = Math.floor(i / 2);
    return { x: side * (4.6 + rnd(i) * 0.6), z: -2.5 - k * 6.2 - rnd(i + 3) * 1.2, w: 3 + rnd(i + 1) * 1.2, d: 4.4 + rnd(i + 2) * 1.4, h: 2.6 + rnd(i + 4) * 1.4,
      wall: ["#8FB3C9", "#E8D3A8", "#C99A8A", "#A8B88F", "#D8C2E0", "#E6B47A"][i % 6], roof: ["#5B4A6B", "#7A3B3B", "#3E5A4A", "#4A5A7A"][i % 4], face: (-side) as 1 | -1 };
  });
  return (
    <>
      <color attach="background" args={["#2B3366"]} />
      <fog attach="fog" args={["#5A5C90", 9, 55]} />
      <mesh position={[0, 30, -90]}><planeGeometry args={[260, 120]} /><meshBasicMaterial map={sky} fog={false} /></mesh>
      <mesh position={[7, 24, -80]}><icosahedronGeometry args={[2.4, 2]} /><meshBasicMaterial color="#FFF6E0" fog={false} /></mesh>
      <hemisphereLight args={["#7F8CC8", "#E8EEF8", 0.45]} />
      <directionalLight position={[-8, 12, -14]} intensity={0.9} color="#AFC3FF" castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-camera-far={60} />
      {/* Boden: Schnee, Straße mit Reifenspuren, Gehsteige */}
      <B p={[0, -0.05, -40]} s={[60, 0.1, 100]} c="#E6ECF5" />
      <B p={[0, 0.005, -40]} s={[3.2, 0.02, 100]} c="#9AA4B8" />
      {[-0.75, -0.45, 0.45, 0.75].map((x) => <B key={x} p={[x, 0.012, -40]} s={[0.18, 0.02, 100]} c="#7E889E" shadow={false} />)}
      {[-1, 1].map((s) => <B key={s} p={[s * 1.75, 0.07, -40]} s={[0.3, 0.14, 100]} c="#F2F5FA" />)}
      {[-1, 1].map((s) => <B key={`w${s}`} p={[s * 2.4, 0.03, -40]} s={[1.0, 0.06, 100]} c="#B9C3D4" />)}
      {/* Schneehaufen am Straßenrand */}
      {Array.from({ length: 14 }, (_, i) => <Ball key={i} p={[(i % 2 ? 1 : -1) * (1.95 + rnd(i) * 0.2), 0.05, 1 - i * 3.3]} r={0.25 + rnd(i + 7) * 0.2} c="#F4F7FB" d={1} />)}
      {houses.map((h, i) => <House key={i} {...h} seed={i} f={f} />)}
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
      {Array.from({ length: 8 }, (_, i) => <Lamp key={i} p={[(i % 2 ? 1 : -1) * 2.05, 0, -1.5 - Math.floor(i / 2) * 8]} light={i < 6} />)}
      {[[-3.6, -6.5, 1.3], [3.7, -11, 1.5], [-3.8, -17.5, 1.6], [3.5, -24, 1.4], [-3.4, -31, 1.7], [3.9, -38, 1.5], [-2.9, 1.2, 1.1]].map(([x, z, s], i) => <Pine key={i} p={[x, 0, z]} s={s} />)}
      <Snowman p={[-1.55, 0.02, -2.6]} ry={0.5} />
      {/* warmes Laternenlicht von rechts vorn: Figurenschatten fällt nach links hinten auf den Schnee */}
      <spotLight position={[4.5, 3.6, 3.2]} angle={0.8} penumbra={0.8} intensity={55} distance={20} decay={1.3} color="#FFC27A" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005} />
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
      {/* Lichterkette quer über die Straße */}
      {Array.from({ length: 30 }, (_, i) => {
        const t = i / 29, x = -4.2 + t * 8.4, y = 3.6 - Math.sin(t * Math.PI) * 0.6;
        return <Ball key={i} p={[x, y, -9]} r={0.05} c={["#FF6B6B", "#FFD27A", "#7AD7FF", "#9BFF8A"][i % 4]} e={["#FF6B6B", "#FFD27A", "#7AD7FF", "#9BFF8A"][i % 4]} ei={Math.sin(f / 8 + i) > -0.2 ? 2.5 : 0.4} d={0} />;
      })}
      <Snow f={f} n={500} box={[-6, 6, 0, 6, -14, 2.4]} size={0.022} speed={0.018} />
    </>
  );
};

// lean: Neigung des Bodenschattens (negativ = nach links), passend zur Hauptlichtrichtung des Sets
const SETS: Partial<Record<Scene["setting"], { C: React.FC<{ f: number }>; swing: number; lean: number }>> = {
  living_room_xmas: { C: LivingRoom, swing: 0.1, lean: -1.6 },
  snowy_street: { C: SnowyStreet, swing: 0.08, lean: -1.4 },
};
export const has3D = (setting: Scene["setting"]) => !!SETS[setting];

/** Kamera: schaut auf den Stage-Punkt look (px) mit Zoom wie die 2D-Kamera, kreist dabei langsam um diesen Punkt */
const CameraRig: React.FC<{ f: number; swing: number; look: [number, number]; zoom: number; roll: number }> = ({ f, swing, look, zoom, roll }) => {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const t = Math.min(1, f / 240), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const a = (-0.5 + e) * swing, d = DIST / zoom;
    const X = (look[0] - SW / 2) / K, Y = (FEET - look[1]) / K + LIFT;
    const p = camera as THREE.PerspectiveCamera;
    p.fov = FOV; p.aspect = size.width / size.height; p.near = 0.05; p.far = 200;
    const up = d * Math.tan(TILT); // leicht von oben (wie im TikTok): sieht mehr Boden und Schatten
    p.position.set(X + Math.sin(a) * d, Math.max(0.12, Y) + up, Math.cos(a) * d);
    p.lookAt(X, Math.max(0.12, Y), 0);
    p.rotateZ((roll * Math.PI) / 180);
    p.updateProjectionMatrix();
  }, [camera, f, size, swing, look, zoom, roll]);
  return null;
};

/** Spielebene im Raum: Textur aus der 2D-Ebene, wirft Schatten in Form der Figuren */
const PlayPlane: React.FC<{ tex: THREE.CanvasTexture }> = ({ tex }) => {
  const m = useMemo(() => ({
    mat: new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, roughness: 1, emissive: new THREE.Color("#ffffff"), emissiveMap: tex, emissiveIntensity: 0.5 }),
    depth: new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 }),
    dist: new THREE.MeshDistanceMaterial({ map: tex, alphaTest: 0.5 }),
  }), [tex]);
  return (
    <mesh position={[0, (FEET - SH / 2) / K + LIFT, 0]} material={m.mat} customDepthMaterial={m.depth} customDistanceMaterial={m.dist} castShadow>
      <planeGeometry args={[SW / K, SH / K]} />
    </mesh>
  );
};

/** Bodenschatten in Figurenform (wie im TikTok): Silhouette der Spielebene flach auf dem Boden, nach hinten gekippt und zur Seite geneigt */
const DropShadow: React.FC<{ tex: THREE.CanvasTexture; lean: number }> = ({ tex, lean }) => {
  const g = useMemo(() => {
    const geo = new THREE.PlaneGeometry(SW / K, SH / K, 1, 1);
    geo.translate(0, (FEET - SH / 2) / K, 0); // Fußlinie auf y=0
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + lean * y); p.setY(i, y * 0.4); }
    geo.rotateX(-Math.PI / 2); // Kopf zeigt nach hinten (-z)
    return geo;
  }, [lean]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, color: "#000", transparent: true, opacity: 0.5, depthWrite: false }), [tex]);
  return <mesh geometry={g} material={mat} position={[0, 0.036, 0]} renderOrder={1} />;
};

/** Nach dem Laden der neuen Textur noch einmal rendern, dann erst das Bild freigeben */
const Refresh: React.FC<{ ver: number; onDone: () => void }> = ({ ver, onDone }) => {
  const { advance } = useThree();
  useEffect(() => { if (ver) { advance(performance.now()); onDone(); } }, [ver, advance, onDone]);
  return null;
};

/** Ganze Einstellung in 3D: Set + Spielebene (play = Requisiten und Figuren in Stage-Koordinaten) */
export const Stage3D: React.FC<{ setting: Scene["setting"]; look: [number, number]; zoom: number; roll: number; play: React.ReactNode }> = ({ setting, look, zoom, roll, play }) => {
  const f = useCurrentFrame();
  const set = SETS[setting]!;
  const cap = useRef<HTMLDivElement>(null);
  const { delayRender, continueRender } = useDelayRender();
  const [tex] = useState(() => {
    const c = document.createElement("canvas"); c.width = SW * S; c.height = SH * S;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  });
  const [ver, setVer] = useState(0);
  const pending = useRef<number | null>(null);
  useLayoutEffect(() => {
    const h = delayRender("2D-Spielebene als Textur");
    let open = true;
    const done = () => { if (open) { open = false; continueRender(h); } };
    const xml = new XMLSerializer().serializeToString(cap.current!);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SW * S}" height="${SH * S}" viewBox="0 0 ${SW} ${SH}"><foreignObject x="0" y="0" width="${SW}" height="${SH}">${xml}</foreignObject></svg>`;
    const img = new Image();
    img.onload = () => {
      if (!open) return;
      const c = tex.image as HTMLCanvasElement, g = c.getContext("2d")!;
      g.clearRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      tex.needsUpdate = true;
      pending.current = h; open = false;
      setVer((v) => v + 1);
    };
    img.onerror = () => { console.error("Spielebene konnte nicht gezeichnet werden"); done(); };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    return done;
  }, [f, tex, delayRender, continueRender]);
  const onDone = React.useCallback(() => { if (pending.current !== null) { continueRender(pending.current); pending.current = null; } }, [continueRender]);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, opacity: 0, pointerEvents: "none" }}>
        <div ref={cap} style={{ position: "relative", width: SW, height: SH, overflow: "hidden" }}>{play}</div>
      </div>
      <ThreeCanvas width={SW} height={SH} shadows gl={{ antialias: true }}>
        <CameraRig f={f} swing={set.swing} look={look} zoom={zoom} roll={roll} />
        <set.C f={f} />
        <PlayPlane tex={tex} />
        <DropShadow tex={tex} lean={set.lean} />
        <Refresh ver={ver} onDone={onDone} />
      </ThreeCanvas>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 48%, transparent 50%, rgba(0,0,0,0.45) 100%)" }} />
    </div>
  );
};
