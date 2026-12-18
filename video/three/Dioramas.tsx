// Film-Miniaturen für das Movie-Roulette (ofix 18.12.2026: „Icons sehr detailreich und groß, sie sollen den Film ausstrahlen“).
// Jede Miniatur steht auf einer runden Scheibe (Radius 0,56, Oberkante y = 0) und ist bis ~1,1 m hoch.
// Nur allgemeine Motive (Hai-Flosse, Ozeandampfer, Boxring …): keine Figuren, Logos, Schriftzüge oder Filmbilder.
// Neue Filme: Eintrag in DIORAMAS (match = Stichwörter im Filmtitel). Unbekannte Filme bekommen eine Miniatur
// nach dem Hauptort der Story (SETTING_DIORAMA), sonst das Filmstudio.
import React, { useMemo } from "react";
import * as THREE from "three";
import { B, Ball, Cone, Cyl, Mat, Roof, Snow, rnd, type V3 } from "./Sets3D";

/* ---------- Bausteine ---------- */
const Ground: React.FC<{ c: string; e?: string; ei?: number }> = ({ c, e, ei }) => (
  <mesh position={[0, -0.02, 0]} receiveShadow><cylinderGeometry args={[0.56, 0.56, 0.04, 56]} /><Mat c={c} e={e} ei={ei} /></mesh>
);
export const Blob: React.FC<{ p: V3; s: V3; c: string; r?: V3; e?: string; ei?: number; d?: number }> = ({ p, s, c, r = [0, 0, 0], e, ei, d = 1 }) => (
  <mesh position={p} scale={s} rotation={r} castShadow receiveShadow><icosahedronGeometry args={[1, d]} /><Mat c={c} e={e} ei={ei} /></mesh>
);
export const Glow: React.FC<{ p: V3; r: number; c: string; o?: number }> = ({ p, r, c, o = 0.35 }) => (
  <mesh position={p}><sphereGeometry args={[r, 16, 12]} /><meshBasicMaterial color={c} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
);
/** Leuchtkugel ohne Schatten (Mond, Sonnen, Sterne) */
export const Orb: React.FC<{ p: V3; r: number; c: string; e: string; ei?: number }> = ({ p, r, c, e, ei = 1.6 }) => (
  <mesh position={p}><icosahedronGeometry args={[r, 2]} /><meshStandardMaterial color={c} emissive={e} emissiveIntensity={ei} /></mesh>
);
/** Stange von a nach b */
export const Seg: React.FC<{ a: V3; b: V3; r: number; c: string; e?: string; ei?: number }> = ({ a, b, r, c, e, ei }) => {
  const { pos, quat, len } = useMemo(() => {
    const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b);
    const d = Bv.clone().sub(A);
    return { len: d.length(), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), pos: A.add(Bv).multiplyScalar(0.5) };
  }, [a, b]);
  return <mesh position={pos} quaternion={quat} castShadow><cylinderGeometry args={[r, r, len, 6]} /><Mat c={c} e={e} ei={ei} /></mesh>;
};
/** Gebogene Röhre durch Punkte (Hälse, Stämme, Seile) */
export const Tube: React.FC<{ pts: V3[]; r: number; c: string; e?: string; ei?: number }> = ({ pts, r, c, e, ei }) => {
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 24, r, 8, false), [pts, r]);
  return <mesh geometry={g} castShadow receiveShadow><Mat c={c} e={e} ei={ei} /></mesh>;
};
/** Grundriss (x, z) nach oben extrudiert, z. B. Schiffsrumpf */
const Plan: React.FC<{ pts: [number, number][]; h: number; y?: number; c: string; e?: string; ei?: number; s?: number }> = ({ pts, h, y = 0, c, e, ei, s = 1 }) => {
  const g = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x * s, -z * s))), { depth: h, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, [pts, h, s]);
  return <mesh geometry={g} position={[0, y, 0]} castShadow receiveShadow><Mat c={c} e={e} ei={ei} /></mesh>;
};
/** Seitenprofil (x, y) mit Dicke in z, z. B. Haiflosse */
const Profile: React.FC<{ pts: [number, number][]; t: number; p: V3; ry?: number; c: string }> = ({ pts, t, p, ry = 0, c }) => {
  const g = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: t, bevelEnabled: true, bevelSize: t * 0.4, bevelThickness: t * 0.4, bevelSegments: 1 });
    geo.translate(0, 0, -t / 2);
    return geo;
  }, [pts, t]);
  return <mesh geometry={g} position={p} rotation={[0, ry, 0]} castShadow><Mat c={c} /></mesh>;
};
const useCanvas = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, key: string) => useMemo(() => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [key]);

export const Pine: React.FC<{ p: V3; h: number; snow?: boolean }> = ({ p, h, snow }) => (
  <group position={p}>
    <Cyl p={[0, h * 0.08, 0]} r={h * 0.05} h={h * 0.16} c="#5A3B26" seg={6} />
    {[0, 1, 2].map((i) => (
      <group key={i}>
        <Cone p={[0, h * (0.32 + i * 0.22), 0]} r={h * (0.34 - i * 0.08)} h={h * 0.4} c={["#1F5B3A", "#24683F", "#2B7646"][i]} seg={8} />
        {snow && <Cone p={[0, h * (0.42 + i * 0.22), 0]} r={h * (0.2 - i * 0.05)} h={h * 0.16} c="#F4F8FC" seg={8} />}
      </group>
    ))}
  </group>
);
export const House: React.FC<{ p: V3; w: number; h: number; d: number; c: string; roof?: string; ry?: number; door?: string; rows?: number; cols?: number; seed?: number; trim?: string }> = ({ p, w, h, d, c, roof = "#F2F6FB", ry = 0, door = "#5E2A1E", rows = 2, cols = 2, seed = 0, trim }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, h / 2, 0]} s={[w, h, d]} c={c} />
    <Roof p={[0, h, 0]} w={w + 0.03} d={d + 0.05} h={h * 0.5} c={roof} />
    <B p={[w * 0.28, h * 1.3, -d * 0.12]} s={[0.035, h * 0.45, 0.035]} c="#6E4A3A" />
    {Array.from({ length: rows * cols }, (_, i) => {
      const r = Math.floor(i / cols), k = i % cols;
      const x = cols === 1 ? 0 : -w * 0.3 + (k / (cols - 1)) * w * 0.6, y = h * (rows === 1 ? 0.55 : 0.3 + r * 0.38);
      if (rows > 1 && r === 0 && Math.abs(x) < w * 0.12) return null;
      const lit = rnd(seed * 7 + i) > 0.25;
      return (
        <group key={i}>
          {trim && <B p={[x, y, d / 2 + 0.002]} s={[w * 0.2, h * 0.2, 0.006]} c={trim} shadow={false} />}
          <B p={[x, y, d / 2 + 0.005]} s={[w * 0.15, h * 0.15, 0.006]} c={lit ? "#FFD27A" : "#2A3550"} e={lit ? "#FFB347" : undefined} ei={1.2} shadow={false} />
        </group>
      );
    })}
    <B p={[0, h * 0.15, d / 2 + 0.004]} s={[w * 0.16, h * 0.3, 0.008]} c={door} />
  </group>
);
export const Palm: React.FC<{ p: V3; h: number; lean?: number }> = ({ p, h, lean = 0.12 }) => {
  const top: V3 = [lean * h, h, 0];
  return (
    <group position={p}>
      <Tube pts={[[0, 0, 0], [lean * h * 0.3, h * 0.5, 0], top]} r={h * 0.035} c="#8A6A44" />
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i} position={top} rotation={[0, (i / 8) * Math.PI * 2 + 0.3, 0]}>
          <mesh position={[h * 0.15, -h * 0.05, 0]} rotation={[0, 0, -(Math.PI / 2 + 0.45)]} scale={[1, 1, 0.22]} castShadow>
            <coneGeometry args={[h * 0.06, h * 0.34, 4]} /><Mat c={i % 2 ? "#2F7A34" : "#3C8F3E"} />
          </mesh>
        </group>
      ))}
      {[0, 1, 2].map((i) => <Ball key={i} p={[top[0] + Math.cos(i * 2.1) * 0.02, h - 0.03, Math.sin(i * 2.1) * 0.02]} r={h * 0.03} c="#6B4A22" />)}
    </group>
  );
};
const Waves: React.FC<{ f: number; c: string; n?: number; seed?: number }> = ({ f, c, n = 26, seed = 0 }) => (
  <>{Array.from({ length: n }, (_, i) => {
    const a = rnd(i + seed) * Math.PI * 2, r = Math.sqrt(rnd(i * 3 + seed)) * 0.5;
    return <Blob key={i} p={[Math.cos(a) * r, 0.005 + 0.006 * Math.sin(f / 8 + i), Math.sin(a) * r]} s={[0.06, 0.012, 0.03]} r={[0, a, 0]} c={c} d={0} />;
  })}</>
);
const LightString: React.FC<{ a: V3; b: V3; sag: number; n: number; f: number }> = ({ a, b, sag, n, f }) => (
  <>{Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n, y = a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t);
    const c = ["#FF4D4D", "#FFD23F", "#4DA3FF", "#5CFF8A"][i % 4];
    return <Ball key={i} p={[a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t]} r={0.011} c={c} e={c} ei={(i + Math.floor(f / 8)) % 3 ? 2.2 : 0.6} />;
  })}</>
);

/* ---------- Miniaturen ---------- */
type D = React.FC<{ f: number }>;

/** Verschneite Kleinstadt an Weihnachten mit Brücke, unter einer Schneekugel */
const XmasTown: D = ({ f }) => (
  <group>
    <Ground c="#EEF3FA" />
    <B p={[0, 0.003, 0.1]} s={[1.0, 0.012, 0.16]} c="#4F78A8" e="#1E3B66" ei={0.35} />
    {[-0.3, -0.12, 0.33].map((x, i) => <B key={i} p={[x, 0.012, 0.08 + i * 0.03]} s={[0.07, 0.006, 0.04]} c="#E6F0FA" ry={i} />)}
    {/* Stahlbrücke über den Fluss */}
    <B p={[0.12, 0.05, 0.1]} s={[0.15, 0.015, 0.36]} c="#7D8794" />
    {[-0.07, 0.07].map((dx) => (
      <group key={dx}>
        <mesh position={[0.12 + dx, 0.05, 0.1]} rotation={[0, Math.PI / 2, 0]} castShadow><torusGeometry args={[0.17, 0.009, 6, 24, Math.PI]} /><Mat c="#5F6B78" /></mesh>
        {[-0.12, -0.06, 0, 0.06, 0.12].map((z) => <B key={z} p={[0.12 + dx, 0.05 + Math.sqrt(0.0289 - z * z) / 2, 0.1 + z]} s={[0.006, Math.sqrt(0.0289 - z * z), 0.006]} c="#5F6B78" />)}
        <B p={[0.12 + dx, 0.075, 0.1]} s={[0.006, 0.006, 0.36]} c="#5F6B78" />
      </group>
    ))}
    <Ball p={[0.05, 0.1, 0.29]} r={0.012} c="#FFF2C4" e="#FFD27A" ei={2.5} />
    <Ball p={[0.19, 0.1, -0.09]} r={0.012} c="#FFF2C4" e="#FFD27A" ei={2.5} />
    {/* Häuser */}
    <House p={[-0.3, 0, -0.27]} w={0.2} h={0.17} d={0.15} c="#A8483A" seed={1} ry={0.25} trim="#F4EEDF" />
    <House p={[-0.03, 0, -0.34]} w={0.22} h={0.24} d={0.16} c="#E6D7B8" seed={2} cols={3} trim="#7A5A3A" />
    <House p={[0.27, 0, -0.27]} w={0.18} h={0.16} d={0.15} c="#3F7C7A" seed={3} ry={-0.3} trim="#F4EEDF" />
    <House p={[-0.38, 0, 0.0]} w={0.13} h={0.12} d={0.12} c="#C9A25B" seed={4} ry={1.2} rows={1} />
    <LightString a={[-0.42, 0.22, -0.16]} b={[0.4, 0.22, -0.16]} sag={0.05} n={18} f={f} />
    {/* Weihnachtsbaum auf dem Platz */}
    <Pine p={[-0.2, 0, 0.3]} h={0.32} snow />
    {Array.from({ length: 12 }, (_, i) => {
      const a = i * 2.4, y = 0.1 + (i / 12) * 0.2, r = 0.1 * (1 - (y - 0.05) / 0.32);
      const c = ["#FF4D4D", "#FFD23F", "#4DA3FF"][i % 3];
      return <Ball key={i} p={[-0.2 + Math.cos(a) * r, y, 0.3 + Math.sin(a) * r]} r={0.01} c={c} e={c} ei={1.6} />;
    })}
    <Cone p={[-0.2, 0.36, 0.3]} r={0.02} h={0.04} c="#FFD23F" e="#FFC400" ei={2} seg={5} />
    <Pine p={[0.43, 0, 0.12]} h={0.26} snow />
    <Pine p={[0.4, 0, -0.06]} h={0.2} snow />
    <Pine p={[-0.46, 0, -0.2]} h={0.22} snow />
    {[[0.36, 0.3], [-0.02, 0.36]].map(([x, z], i) => (
      <group key={i}><Cyl p={[x, 0.07, z]} r={0.006} h={0.14} c="#2A2A30" seg={6} /><Ball p={[x, 0.15, z]} r={0.016} c="#FFF2C4" e="#FFD27A" ei={2.6} /><Glow p={[x, 0.15, z]} r={0.05} c="#FFB347" o={0.25} /></group>
    ))}
    {/* Schneekugel */}
    <Snow f={f} n={90} box={[-0.42, 0.42, 0.02, 0.62, -0.42, 0.42]} size={0.008} speed={0.006} />
    <mesh position={[0, 0, 0]}><sphereGeometry args={[0.6, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#DCEBFF" transparent opacity={0.13} roughness={0.05} metalness={0.2} depthWrite={false} /></mesh>
  </group>
);

/** Offenes Meer: Haiflosse zieht Kreise um ein Fischerboot, gelbe Fässer */
const Shark: D = ({ f }) => {
  const a = f / 45 + 0.8, fx = Math.cos(a) * 0.32 + 0.05, fz = Math.sin(a) * 0.2 + 0.12;
  return (
    <group>
      <Ground c="#2A6C9C" e="#0E2F4F" ei={0.2} />
      <Waves f={f} c="#4E90C2" />
      <Waves f={f} c="#E9F4FF" n={10} seed={50} />
      {/* Fischerboot mit langem Bugspriet */}
      <group position={[-0.1, 0, -0.1]} rotation={[0.03 * Math.sin(f / 12), 0.5, 0.04 * Math.sin(f / 9)]} scale={1.3}>
        <Plan pts={[[-0.2, -0.065], [0.08, -0.07], [0.23, 0], [0.08, 0.07], [-0.2, 0.065]]} h={0.075} y={-0.02} c="#F4F1EA" />
        <Plan pts={[[-0.2, -0.066], [0.08, -0.071], [0.23, 0], [0.08, 0.071], [-0.2, 0.066]]} h={0.012} y={0.012} c="#B5372C" s={1.01} />
        <B p={[-0.07, 0.09, 0]} s={[0.11, 0.06, 0.09]} c="#F4F1EA" />
        <B p={[-0.07, 0.1, 0.046]} s={[0.08, 0.02, 0.003]} c="#1E3550" shadow={false} />
        <B p={[-0.07, 0.125, 0]} s={[0.13, 0.01, 0.1]} c="#7B5A3A" />
        <Cyl p={[-0.01, 0.24, 0]} r={0.006} h={0.3} c="#8A6A44" seg={6} />
        <Seg a={[-0.01, 0.35, 0]} b={[0.2, 0.06, 0]} r={0.002} c="#333" />
        <Seg a={[-0.01, 0.35, 0]} b={[-0.2, 0.06, 0]} r={0.002} c="#333" />
        <B p={[0.3, 0.055, 0]} s={[0.16, 0.008, 0.025]} c="#8A6A44" />
        <B p={[0.34, 0.08, 0]} s={[0.07, 0.004, 0.04]} c="#C9C9C9" />
        <Cyl p={[-0.14, 0.07, 0.03]} r={0.018} h={0.03} c="#FFD23F" />
      </group>
      {/* gelbe Fässer an der Leine */}
      {[0, 1, 2].map((i) => {
        const b = a - 0.45 - i * 0.22, x = Math.cos(b) * 0.3 + 0.05, z = Math.sin(b) * 0.22 + 0.08;
        return <Cyl key={i} p={[x, 0.018, z]} r={0.022} h={0.06} c="#F2C230" rx={Math.PI / 2} rz={b} seg={10} />;
      })}
      {/* Flosse mit Bugwelle */}
      <Profile pts={[[-0.1, 0], [0.08, 0], [0.03, 0.1], [-0.035, 0.24], [-0.065, 0.13]]} t={0.018} p={[fx, -0.005, fz]} ry={-a - Math.PI / 2} c="#6B7F90" />
      {Array.from({ length: 7 }, (_, i) => {
        const b = a - 0.05 - i * 0.06;
        return <Blob key={i} p={[Math.cos(b) * 0.3 + 0.05, 0.004, Math.sin(b) * 0.22 + 0.08]} s={[0.03 - i * 0.003, 0.01, 0.02 - i * 0.002]} c="#F4FAFF" d={0} />;
      })}
      {/* Boje mit Licht */}
      <group position={[0.36, 0, -0.3]} rotation={[0.1 * Math.sin(f / 10), 0, 0.1 * Math.cos(f / 13)]}>
        <Cyl p={[0, 0.03, 0]} r={0.035} r2={0.03} h={0.06} c="#D8342B" seg={10} />
        <Cyl p={[0, 0.07, 0]} r={0.028} r2={0.018} h={0.04} c="#F4F4F4" seg={10} />
        <Ball p={[0, 0.1, 0]} r={0.012} c="#FFEFA0" e="#FFC400" ei={(f % 30) < 15 ? 3 : 0.3} />
      </group>
    </group>
  );
};

/** Ozeandampfer mit vier Schornsteinen und Eisberg bei Nacht */
const Liner: D = ({ f }) => (
  <group>
    <Ground c="#173352" e="#081A30" ei={0.3} />
    <Waves f={f} c="#2B5480" />
    <group position={[-0.06, 0, 0.0]} rotation={[0, -0.5, 0]}>
      <Plan pts={[[-0.42, -0.05], [-0.44, 0], [-0.42, 0.05], [0.3, 0.06], [0.46, 0], [0.3, -0.06]]} h={0.025} y={-0.01} c="#8E2A22" />
      <Plan pts={[[-0.42, -0.05], [-0.44, 0], [-0.42, 0.05], [0.3, 0.06], [0.46, 0], [0.3, -0.06]]} h={0.1} y={0.015} c="#17171B" />
      <Plan pts={[[-0.42, -0.051], [-0.44, 0], [-0.42, 0.051], [0.3, 0.061], [0.46, 0], [0.3, -0.061]]} h={0.012} y={0.11} c="#F2EFE6" />
      {Array.from({ length: 22 }, (_, i) => [-1, 1].map((s) => (
        <B key={`${i}${s}`} p={[-0.36 + i * 0.033, 0.075, s * (0.056 + (i > 19 ? -0.01 : 0))]} s={[0.008, 0.008, 0.004]} c={rnd(i * 2 + s) > 0.3 ? "#FFE2A0" : "#333"} e={rnd(i * 2 + s) > 0.3 ? "#FFC46A" : undefined} ei={1.5} shadow={false} />
      )))}
      <B p={[-0.02, 0.15, 0]} s={[0.6, 0.05, 0.095]} c="#F2EFE6" />
      <B p={[-0.02, 0.19, 0]} s={[0.48, 0.035, 0.085]} c="#F2EFE6" />
      <B p={[0.0, 0.22, 0]} s={[0.3, 0.03, 0.07]} c="#F2EFE6" />
      {Array.from({ length: 16 }, (_, i) => [-1, 1].map((s) => (
        <B key={`w${i}${s}`} p={[-0.29 + i * 0.036, 0.155, s * 0.048]} s={[0.014, 0.012, 0.003]} c="#FFE2A0" e="#FFC46A" ei={1.3} shadow={false} />
      )))}
      {[-0.27, -0.2, -0.13, 0.13, 0.2, 0.27].map((x) => [-1, 1].map((s) => <B key={`${x}${s}`} p={[x, 0.2, s * 0.05]} s={[0.04, 0.012, 0.012]} c="#FFFFFF" />))}
      {[0.17, 0.06, -0.05, -0.16].map((x, i) => (
        <group key={i} position={[x, 0.235, 0]} rotation={[0, 0, 0.14]}>
          <Cyl p={[0, 0.07, 0]} r={0.026} h={0.14} c="#E0A84A" seg={12} />
          <Cyl p={[0, 0.15, 0]} r={0.027} h={0.025} c="#151515" seg={12} />
          {i < 3 && <Blob p={[-0.02 - 0.01 * Math.sin(f / 10), 0.2, 0]} s={[0.03, 0.02, 0.02]} c="#6D7078" d={0} />}
        </group>
      ))}
      <Seg a={[0.38, 0.11, 0]} b={[0.38, 0.45, 0]} r={0.004} c="#C9A86A" />
      <Seg a={[-0.36, 0.11, 0]} b={[-0.36, 0.42, 0]} r={0.004} c="#C9A86A" />
      <Seg a={[0.38, 0.45, 0]} b={[-0.36, 0.42, 0]} r={0.0015} c="#444" />
      <Ball p={[0.38, 0.45, 0]} r={0.008} c="#FFF2C4" e="#FFD27A" ei={2} />
    </group>
    {/* Eisberg */}
    <group position={[0.3, 0, 0.26]}>
      <Blob p={[0, 0.12, 0]} s={[0.12, 0.2, 0.1]} c="#E6F2FF" e="#7FB2FF" ei={0.25} d={0} r={[0.2, 0.5, 0.1]} />
      <Blob p={[0.07, 0.07, 0.05]} s={[0.1, 0.12, 0.08]} c="#D6EAFF" e="#7FB2FF" ei={0.2} d={0} r={[0.4, 1.2, 0]} />
      <Blob p={[-0.07, 0.05, -0.03]} s={[0.09, 0.09, 0.08]} c="#F2F8FF" d={0} r={[0, 2, 0.3]} />
      <Blob p={[0, 0.005, 0]} s={[0.2, 0.012, 0.16]} c="#F4FAFF" d={0} />
    </group>
    <Orb p={[-0.36, 0.95, -0.36]} r={0.07} c="#FFF6D8" e="#FFF0C0" ei={1.5} />
    <Glow p={[-0.36, 0.95, -0.36]} r={0.16} c="#FFF0C0" o={0.15} />
    
  </group>
);

/** Dschungel-Tor mit Fackeln, dahinter ein Langhals-Dinosaurier */
const Jungle: D = ({ f }) => {
  const nod = Math.sin(f / 25) * 0.03;
  return (
    <group>
      <Ground c="#4C7337" />
      <Blob p={[0.18, 0, 0.26]} s={[0.2, 0.012, 0.13]} c="#6B4A2A" d={1} />
      {[[0.12, 0.24], [0.2, 0.3], [0.16, 0.2]].map(([x, z], i) => <Blob key={i} p={[x, 0.008, z]} s={[0.025, 0.006, 0.05]} r={[0, (i - 1) * 0.5, 0]} c="#3A2614" d={0} />)}
      {/* Dinosaurier */}
      <group position={[0.08, 0, -0.22]} rotation={[0, 0.9, 0]} scale={1.05}>
        <Blob p={[0, 0.33, 0]} s={[0.22, 0.13, 0.12]} c="#7C8B6A" d={2} />
        {[[0.12, 0.06], [0.12, -0.06], [-0.12, 0.06], [-0.12, -0.06]].map(([x, z], i) => <Cyl key={i} p={[x, 0.13, z]} r={0.032} r2={0.04} h={0.26} c="#6E7C5E" seg={8} />)}
        <Tube pts={[[0.15, 0.36, 0], [0.24, 0.55, 0], [0.29, 0.78 + nod, 0], [0.35, 0.93 + nod, 0]]} r={0.038} c="#7C8B6A" />
        <Blob p={[0.39, 0.95 + nod, 0]} s={[0.07, 0.04, 0.04]} c="#7C8B6A" d={1} />
        <Ball p={[0.42, 0.97 + nod, 0.03]} r={0.007} c="#111" />
        <Ball p={[0.42, 0.97 + nod, -0.03]} r={0.007} c="#111" />
        <Tube pts={[[-0.18, 0.33, 0], [-0.32, 0.25, 0.04], [-0.45, 0.14, 0.1], [-0.52, 0.07, 0.16]]} r={0.03} c="#7C8B6A" />
        {Array.from({ length: 8 }, (_, i) => <Blob key={i} p={[-0.12 + i * 0.035, 0.43 - Math.abs(i - 3.5) * 0.006, 0.02 * Math.sin(i)]} s={[0.018, 0.01, 0.03]} c="#5D6B4E" d={0} />)}
      </group>
      {/* Tor */}
      <group position={[-0.2, 0, 0.2]} rotation={[0, 0.5, 0]} scale={0.55}>
      {[-0.3, 0.3].map((x) => (
        <group key={x}>
          <B p={[x, 0.05, 0.08]} s={[0.13, 0.1, 0.13]} c="#8A8478" />
          <B p={[x, 0.36, 0.08]} s={[0.09, 0.56, 0.09]} c="#6A4A2C" />
          <Cyl p={[x, 0.68, 0.14]} r={0.012} h={0.06} c="#3A2614" />
          <Cone p={[x, 0.73 + 0.006 * Math.sin(f / 3 + x * 10), 0.14]} r={0.022} h={0.06 + 0.01 * Math.sin(f / 2 + x)} c="#FFB347" e="#FF7A1A" ei={2.6} seg={6} />
          <Glow p={[x, 0.73, 0.14]} r={0.07} c="#FF8A2A" o={0.3} />
        </group>
      ))}
      <B p={[0, 0.66, 0.08]} s={[0.78, 0.08, 0.08]} c="#5C3F25" />
      <Roof p={[0, 0.7, 0.08]} w={0.84} d={0.14} h={0.07} c="#3F5A2A" />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.255, 0, 0.12]} rotation={[0, s * 1.3, 0]}>
          <B p={[-s * 0.12, 0.27, 0]} s={[0.24, 0.48, 0.02]} c="#7A5634" />
          {[0.12, 0.27, 0.42].map((y) => <B key={y} p={[-s * 0.12, y, 0.013]} s={[0.24, 0.02, 0.006]} c="#4E351F" />)}
        </group>
      ))}
      </group>
      {/* Zaun, Palmen, Farne */}
      {[-0.5, -0.4, -0.3].map((z, i) => <Cyl key={i} p={[-0.44 + i * 0.03, 0.12, z + 0.1]} r={0.008} h={0.24} c="#555" seg={6} />)}
      {[0.08, 0.14, 0.2].map((y) => <Seg key={y} a={[-0.44, y, -0.4]} b={[-0.38, y, -0.2]} r={0.002} c="#222" />)}
      <Palm p={[-0.42, 0, -0.05]} h={0.55} lean={0.15} />
      <Palm p={[0.42, 0, -0.12]} h={0.62} lean={-0.12} />
      {Array.from({ length: 10 }, (_, i) => {
        const x = [-0.45, -0.38, 0.45, 0.35, -0.2, 0.22, -0.12, 0.05, -0.3, 0.3][i], z = [0.25, 0.35, 0.12, -0.35, 0.4, 0.42, -0.45, 0.45, 0.3, 0.05][i];
        return <Cone key={i} p={[x, 0.04, z]} r={0.05} h={0.09} c={i % 2 ? "#2E6B2A" : "#3D8236"} seg={6} />;
      })}
    </group>
  );
};

/** Rathaus mit Turmuhr, Blitz schlägt ein, zwei Feuerspuren auf der Straße */
const ClockTower: D = ({ f }) => {
  const hit = true, flash = f % 12 < 6 ? 4 : 2.2;
  const bolt: V3[] = [[0.12, 1.3, -0.2], [0.02, 1.15, -0.18], [0.08, 1.05, -0.2], [-0.02, 0.92, -0.19], [0.01, 0.8, -0.2]];
  return (
    <group>
      <Ground c="#55585F" />
      <B p={[0, 0.006, -0.3]} s={[0.95, 0.012, 0.42]} c="#4F7A3E" />
      <B p={[0, 0.16, -0.27]} s={[0.66, 0.32, 0.24]} c="#E8DCC2" />
      <B p={[0, 0.33, -0.27]} s={[0.7, 0.025, 0.27]} c="#D8CBB0" />
      {Array.from({ length: 6 }, (_, i) => <Cyl key={i} p={[-0.2 + i * 0.08, 0.14, -0.135]} r={0.014} h={0.27} c="#F6F1E6" seg={10} />)}
      <Roof p={[0, 0.34, -0.15]} w={0.48} d={0.06} h={0.07} c="#E8DCC2" />
      {[-1, 1].map((s) => [0.1, 0.22].map((y) => <B key={`${s}${y}`} p={[s * 0.27, y, -0.148]} s={[0.04, 0.06, 0.006]} c="#FFE2A0" e="#FFC46A" ei={1.1} shadow={false} />))}
      <B p={[0, 0.06, -0.12]} s={[0.36, 0.03, 0.06]} c="#D8CBB0" />
      {/* Turm mit Uhr */}
      <B p={[0, 0.45, -0.27]} s={[0.17, 0.22, 0.17]} c="#E8DCC2" />
      <Cyl p={[0, 0.47, -0.18]} r={0.06} h={0.012} c="#FFF8E6" e="#FFE9B0" ei={0.6} rx={Math.PI / 2} seg={24} />
      <B p={[0, 0.485, -0.172]} s={[0.006, 0.04, 0.004]} c="#111" />
      <B p={[0.012, 0.47, -0.172]} s={[0.03, 0.005, 0.004]} c="#111" rz={-0.4} />
      <B p={[0, 0.575, -0.27]} s={[0.2, 0.03, 0.2]} c="#D8CBB0" />
      <Cone p={[0, 0.66, -0.27]} r={0.09} h={0.15} c="#6E7F7A" seg={4} />
      <Cyl p={[0, 0.77, -0.27]} r={0.003} h={0.08} c="#888" seg={4} />
      {/* Blitz */}
      {hit && bolt.slice(1).map((b, i) => <Seg key={i} a={bolt[i]} b={b} r={0.008} c="#E8F4FF" e="#BFE0FF" ei={flash} />)}
      {hit && <Glow p={[0, 0.8, -0.2]} r={0.14} c="#BFE0FF" o={0.45} />}
      {/* Feuerspuren */}
      {[0.14, 0.26].map((z) => (
        <group key={z}>
          <B p={[-0.02, 0.004, z]} s={[0.78, 0.006, 0.018]} c="#FF8A2A" e="#FF5A00" ei={2.4} shadow={false} />
          {Array.from({ length: 12 }, (_, i) => <Cone key={i} p={[-0.38 + i * 0.065, 0.02, z]} r={0.012} h={0.035 + 0.02 * rnd(i + Math.floor(f / 3))} c="#FFC14A" e="#FF6A00" ei={2.4} seg={5} />)}
          <Glow p={[0.1, 0.02, z]} r={0.12} c="#FF7A1A" o={0.18} />
        </group>
      ))}
      <Cyl p={[0.42, 0.11, 0.05]} r={0.007} h={0.22} c="#2A2A30" seg={6} />
      <Ball p={[0.42, 0.23, 0.05]} r={0.016} c="#FFF2C4" e="#FFD27A" ei={2.4} />
      <Pine p={[-0.42, 0, -0.1]} h={0.26} />
      <Pine p={[0.44, 0, -0.25]} h={0.22} />
    </group>
  );
};

/** Großes Backsteinhaus im Schnee, Lichterkette, Farbeimer schwingt am Seil */
const SnowHouse: D = ({ f }) => {
  const sw = Math.sin(f / 9) * 0.7, rope = 0.2;
  return (
    <group>
      <Ground c="#EEF3FA" />
      <House p={[-0.04, 0, -0.2]} w={0.6} h={0.4} d={0.28} c="#8E3B2E" roof="#EEF3FA" cols={3} seed={9} trim="#F4F1EA" door="#1F4D2E" />
      <Ball p={[-0.04, 0.07, -0.055]} r={0.004} c="#D4AF37" />
      <mesh position={[-0.04, 0.1, -0.054]}><torusGeometry args={[0.03, 0.01, 6, 16]} /><Mat c="#1F5B3A" /></mesh>
      <Ball p={[-0.04, 0.075, -0.05]} r={0.009} c="#C8102E" />
      <LightString a={[-0.34, 0.405, -0.05]} b={[0.26, 0.405, -0.05]} sag={0.0} n={22} f={f} />
      <B p={[-0.04, 0.003, 0.15]} s={[0.1, 0.008, 0.36]} c="#B9C2CC" />
      {/* Baum mit Ast und Farbeimer */}
      <Cyl p={[0.35, 0.2, 0.18]} r={0.025} h={0.4} c="#5A3B26" seg={8} />
      <Seg a={[0.35, 0.34, 0.18]} b={[0.18, 0.4, 0.2]} r={0.012} c="#5A3B26" />
      <Blob p={[0.32, 0.45, 0.16]} s={[0.12, 0.08, 0.1]} c="#F4F8FC" d={1} />
      <group position={[0.2, 0.395, 0.2]} rotation={[0, 0, sw]}>
        <Seg a={[0, 0, 0]} b={[0, -rope, 0]} r={0.002} c="#C9B38A" />
        <Cyl p={[0, -rope - 0.03, 0]} r={0.03} h={0.06} c="#C9CCD2" seg={12} />
        <Cyl p={[0, -rope - 0.0, 0]} r={0.031} h={0.006} c="#8A8F99" seg={12} />
        <Blob p={[0.02, -rope - 0.045, 0.03]} s={[0.01, 0.025, 0.004]} c="#2E86DE" d={0} />
        <B p={[0, -rope - 0.03, 0.031]} s={[0.035, 0.02, 0.002]} c="#2E86DE" shadow={false} />
      </group>
      {/* Schneemann, Schlitten, Tannen */}
      <Ball p={[-0.36, 0.05, 0.22]} r={0.055} c="#F8FBFF" d={2} />
      <Ball p={[-0.36, 0.13, 0.22]} r={0.038} c="#F8FBFF" d={2} />
      <Cone p={[-0.36, 0.13, 0.27]} r={0.007} h={0.03} c="#FF8A2A" rx={Math.PI / 2} seg={5} />
      <Cyl p={[-0.36, 0.18, 0.22]} r={0.03} h={0.03} c="#1A1A1A" seg={10} />
      <B p={[0.12, 0.02, 0.36]} s={[0.12, 0.012, 0.05]} c="#B5372C" ry={0.4} />
      <Pine p={[-0.46, 0, -0.05]} h={0.3} snow />
      <Pine p={[0.44, 0, -0.18]} h={0.34} snow />
      <Snow f={f} n={50} box={[-0.5, 0.5, 0.02, 0.9, -0.45, 0.45]} size={0.007} speed={0.006} />
    </group>
  );
};

/** Boxring mit Seilen, Handschuhen, Hocker und Gürtel */
const Ring: D = ({ f }) => {
  const c = 0.31, posts: [number, number, string][] = [[-c, -c, "#C8102E"], [c, -c, "#1E4FBF"], [c, c, "#F4F4F4"], [-c, c, "#F4F4F4"]];
  return (
    <group rotation={[0, 0.35, 0]}>
      <Ground c="#26262C" />
      <B p={[0, 0.06, 0]} s={[0.72, 0.12, 0.72]} c="#1F3E7A" />
      <B p={[0, 0.125, 0]} s={[0.7, 0.012, 0.7]} c="#E8E4DA" />
      {posts.map(([x, z, col], i) => (
        <group key={i}>
          <Cyl p={[x, 0.27, z]} r={0.014} h={0.3} c="#C0C4CC" seg={8} />
          <B p={[x, 0.25, z]} s={[0.035, 0.16, 0.035]} c={col} />
        </group>
      ))}
      {[0.19, 0.25, 0.31].map((y, k) => posts.map(([x, z], i) => {
        const [x2, , ] = posts[(i + 1) % 4], z2 = posts[(i + 1) % 4][1];
        return <Seg key={`${k}${i}`} a={[x, y, z]} b={[x2, y, z2]} r={0.005} c={["#C8102E", "#F4F4F4", "#1E4FBF"][k]} />;
      }))}
      {/* Handschuhe über dem Seil */}
      {[-0.08, 0.06].map((x, i) => (
        <group key={i} position={[x, 0.24 + 0.005 * Math.sin(f / 12 + i), c + 0.03]} rotation={[0.2, 0, i ? 0.25 : -0.25]}>
          <Blob p={[0, 0, 0]} s={[0.045, 0.055, 0.04]} c="#C8102E" d={2} />
          <Blob p={[0.03 * (i ? -1 : 1), 0.02, 0.01]} s={[0.018, 0.025, 0.018]} c="#B00D27" d={1} />
          <Cyl p={[0, 0.06, 0]} r={0.03} h={0.04} c="#F4F4F4" seg={10} />
        </group>
      ))}
      <Seg a={[-0.08, 0.31, c + 0.03]} b={[0.06, 0.31, c + 0.03]} r={0.002} c="#F4F4F4" />
      {/* Hocker, Eimer, Handtuch */}
      <Cyl p={[c - 0.07, 0.16, -c + 0.07]} r={0.035} h={0.012} c="#2A2A30" seg={10} />
      {[0, 1, 2].map((i) => <Seg key={i} a={[c - 0.07, 0.155, -c + 0.07]} b={[c - 0.07 + Math.cos(i * 2.1) * 0.035, 0.13, -c + 0.07 + Math.sin(i * 2.1) * 0.035]} r={0.004} c="#2A2A30" />)}
      <Cyl p={[c - 0.14, 0.155, -c + 0.05]} r={0.022} r2={0.026} h={0.05} c="#B8BEC8" seg={10} />
      <B p={[-c, 0.27, -c + 0.03]} s={[0.05, 0.14, 0.006]} c="#F4F4F4" rz={0.1} />
      {/* Meistergürtel */}
      <group position={[-0.05, 0.135, 0.02]} rotation={[-Math.PI / 2, 0, 0.3]}>
        <mesh scale={[1.6, 1, 1]}><torusGeometry args={[0.05, 0.008, 6, 24]} /><Mat c="#1A1A1A" /></mesh>
        <Cyl p={[0, 0, 0]} r={0.035} h={0.008} c="#E7B93C" e="#B07A10" ei={0.4} rx={Math.PI / 2} seg={12} />
      </group>
      <Ball p={[0, 1.0, 0]} r={0.02} c="#FFF6E0" e="#FFF0C0" ei={2} />
      <Seg a={[0, 1.0, 0]} b={[0, 1.2, 0]} r={0.003} c="#333" />
    </group>
  );
};

/** Wüstenplanet mit zwei Sonnen und Kuppelhütten */
const Desert: D = ({ f }) => (
  <group>
    <Ground c="#D8A866" />
    {[[-0.3, -0.25, 0.25, 0.1], [0.25, -0.3, 0.3, 0.12], [0.3, 0.25, 0.2, 0.06], [-0.35, 0.25, 0.2, 0.05]].map(([x, z, s, h], i) => <Blob key={i} p={[x, 0, z]} s={[s, h, s * 0.7]} r={[0, i, 0]} c={i % 2 ? "#D29E5A" : "#E0B272"} d={1} />)}
    <group position={[-0.12, 0, -0.05]}>
      <mesh castShadow receiveShadow><sphereGeometry args={[0.17, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><Mat c="#E6D3B0" /></mesh>
      <mesh position={[0, 0, 0.15]} rotation={[0, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.02, 12, 1, false, -Math.PI / 2, Math.PI]} /><Mat c="#2A1E14" /></mesh>
      <B p={[0, 0.05, 0.16]} s={[0.07, 0.1, 0.03]} c="#3A2A1C" />
      <Cyl p={[0.1, 0.17, -0.06]} r={0.012} h={0.08} c="#9C9488" seg={8} />
      <Cyl p={[-0.08, 0.16, -0.08]} r={0.02} h={0.05} c="#BFB6A6" seg={8} />
    </group>
    <group position={[0.2, 0, 0.12]}>
      <mesh castShadow receiveShadow><sphereGeometry args={[0.1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><Mat c="#DCC8A2" /></mesh>
      <B p={[0, 0.03, 0.09]} s={[0.04, 0.06, 0.02]} c="#3A2A1C" />
    </group>
    {/* Turm mit Ringen */}
    <group position={[0.32, 0, -0.18]}>
      <Cyl p={[0, 0.2, 0]} r={0.018} h={0.4} c="#A9A49A" seg={10} />
      {[0.12, 0.22, 0.32].map((y) => <Cyl key={y} p={[0, y, 0]} r={0.032} h={0.02} c="#7E7A72" seg={10} />)}
      {[0, 1, 2].map((i) => <B key={i} p={[Math.cos(i * 2.1) * 0.04, 0.38, Math.sin(i * 2.1) * 0.04]} s={[0.01, 0.06, 0.04]} ry={-i * 2.1} c="#8E8A80" />)}
    </group>
    {[[-0.38, 0.05], [0.05, 0.38], [0.42, 0.08]].map(([x, z], i) => <Blob key={i} p={[x, 0.03, z]} s={[0.05, 0.04, 0.04]} c="#9A6A3C" d={0} r={[i, i, 0]} />)}
    <Orb p={[-0.2, 0.95, -0.42]} r={0.1} c="#FFB15A" e="#FF8A2A" ei={1.8} />
    <Glow p={[-0.2, 0.95, -0.42]} r={0.2} c="#FF9A3A" o={0.22} />
    <Orb p={[0.08, 0.82, -0.42]} r={0.065} c="#FFE7A0" e="#FFD25A" ei={1.8} />
    <Glow p={[0.08, 0.82, -0.42]} r={0.14} c="#FFD25A" o={0.22} />
    {[-0.2, 0.08].map((x) => <Seg key={x} a={[x, 0, -0.45]} b={[x, x < 0 ? 0.85 : 0.75, -0.43]} r={0.002} c="#555" />)}
  </group>
);

/** Hochhaus bei Nacht mit Explosion, Hubschrauber und Polizeiauto */
const Tower: D = ({ f }) => {
  const win = useCanvas(64, 256, (g) => {
    g.fillStyle = "#1C2733"; g.fillRect(0, 0, 64, 256);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 8; x++) { g.fillStyle = rnd(x * 40 + y) > 0.55 ? "#FFD27A" : "#33465A"; g.fillRect(x * 8 + 1.5, y * 8 + 1.5, 5, 5); }
  }, "tower");
  const boom = 1 + 0.12 * Math.sin(f / 4);
  return (
    <group>
      <Ground c="#2B2D33" />
      <mesh position={[0, 0.52, -0.12]} castShadow receiveShadow><boxGeometry args={[0.28, 1.04, 0.24]} /><meshStandardMaterial color="#2A3644" emissive="#FFFFFF" emissiveMap={win} emissiveIntensity={0.9} map={win} roughness={0.35} metalness={0.4} /></mesh>
      <B p={[0, 1.05, -0.12]} s={[0.24, 0.03, 0.2]} c="#3A4656" />
      <Cyl p={[0.06, 1.08, -0.12]} r={0.05} h={0.01} c="#55606E" seg={16} />
      {/* Explosion an der Seite oben */}
      <group position={[0.15, 0.86, -0.02]} scale={boom}>
        <Blob p={[0, 0, 0]} s={[0.09, 0.07, 0.08]} c="#FFD25A" e="#FF9A1A" ei={2.8} d={1} />
        <Blob p={[0.06, 0.04, 0.02]} s={[0.06, 0.05, 0.05]} c="#FF8A2A" e="#FF5A00" ei={2.4} d={1} />
        <Blob p={[0.02, -0.05, 0.04]} s={[0.05, 0.04, 0.04]} c="#FFB347" e="#FF7A1A" ei={2.4} d={1} />
        <Blob p={[0.04, 0.12, -0.02]} s={[0.08, 0.06, 0.07]} c="#4A4A50" d={1} />
        <Blob p={[0.1, 0.18, -0.04]} s={[0.06, 0.05, 0.05]} c="#5E5E66" d={1} />
        <Glow p={[0, 0, 0]} r={0.22} c="#FF8A2A" o={0.3} />
      </group>
      {Array.from({ length: 8 }, (_, i) => <B key={i} p={[0.2 + rnd(i) * 0.15, 0.8 - ((f * 0.004 + rnd(i + 9) * 0.5) % 0.7), 0.02 + rnd(i + 3) * 0.1]} s={[0.01, 0.014, 0.002]} c="#BFE0FF" e="#BFE0FF" ei={1.2} ry={i} shadow={false} />)}
      {/* Hubschrauber */}
      <group position={[-0.28, 0.95 + 0.01 * Math.sin(f / 10), 0.05]} rotation={[0, 0.6, 0.06]}>
        <Blob p={[0, 0, 0]} s={[0.06, 0.035, 0.035]} c="#2C2F36" d={1} />
        <Blob p={[0.035, 0.005, 0]} s={[0.025, 0.022, 0.026]} c="#9FC4E8" d={1} />
        <Seg a={[-0.04, 0.005, 0]} b={[-0.15, 0.02, 0]} r={0.007} c="#2C2F36" />
        <B p={[-0.15, 0.035, 0]} s={[0.012, 0.03, 0.004]} c="#2C2F36" />
        <B p={[0, 0.045, 0]} s={[0.22, 0.003, 0.012]} ry={f * 0.9} c="#1A1A1A" shadow={false} />
        <B p={[0, 0.045, 0]} s={[0.22, 0.003, 0.012]} ry={f * 0.9 + Math.PI / 2} c="#1A1A1A" shadow={false} />
      </group>
      {/* Nachbarhäuser, Palmen, Polizeiauto */}
      <mesh position={[-0.36, 0.2, -0.24]} castShadow><boxGeometry args={[0.16, 0.4, 0.14]} /><meshStandardMaterial color="#26303C" emissive="#FFFFFF" emissiveMap={win} emissiveIntensity={0.6} map={win} /></mesh>
      <mesh position={[0.37, 0.15, -0.26]} castShadow><boxGeometry args={[0.15, 0.3, 0.13]} /><meshStandardMaterial color="#26303C" emissive="#FFFFFF" emissiveMap={win} emissiveIntensity={0.6} map={win} /></mesh>
      <Palm p={[-0.38, 0, 0.12]} h={0.32} lean={0.1} />
      <Palm p={[0.4, 0, 0.1]} h={0.28} lean={-0.1} />
      <group position={[0.08, 0, 0.3]} rotation={[0, -0.3, 0]}>
        <B p={[0, 0.03, 0]} s={[0.16, 0.035, 0.07]} c="#F4F4F4" />
        <B p={[-0.005, 0.06, 0]} s={[0.08, 0.03, 0.065]} c="#1A1A1A" />
        <B p={[-0.02, 0.08, -0.015]} s={[0.02, 0.01, 0.015]} c="#FF2A2A" e="#FF0000" ei={f % 10 < 5 ? 3 : 0.2} />
        <B p={[-0.02, 0.08, 0.015]} s={[0.02, 0.01, 0.015]} c="#2A6BFF" e="#0040FF" ei={f % 10 < 5 ? 0.2 : 3} />
        {[[-0.05, -0.037], [0.05, -0.037], [-0.05, 0.037], [0.05, 0.037]].map(([x, z], i) => <Cyl key={i} p={[x, 0.016, z]} r={0.016} h={0.01} c="#111" rx={Math.PI / 2} seg={10} />)}
      </group>
    </group>
  );
};

/** Dunkler Raum mit grünem Zeichenregen, Ledersessel und zwei Kapseln (rot, blau) */
const CodeRoom: D = ({ f }) => {
  const rain = useCanvas(256, 512, (g) => {
    g.fillStyle = "#020803"; g.fillRect(0, 0, 256, 512);
    g.font = "bold 14px monospace";
    for (let x = 0; x < 20; x++) for (let y = 0; y < 34; y++) {
      if (rnd(x * 50 + y) < 0.35) continue;
      const head = rnd(x * 7 + y * 3) > 0.92;
      g.fillStyle = head ? "#D8FFD8" : `rgba(40,255,90,${0.25 + rnd(x + y * 11) * 0.6})`;
      g.fillText(String.fromCharCode(0x30a0 + Math.floor(rnd(x * 13 + y) * 90)), x * 13, y * 15 + 12);
    }
  }, "rain");
  rain.offset.y = f * 0.006;
  return (
    <group>
      <Ground c="#111416" />
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.47, 0.47, 1.0, 40, 1, true, Math.PI * 0.62, Math.PI * 0.76]} /><meshStandardMaterial map={rain} emissiveMap={rain} emissive="#FFFFFF" emissiveIntensity={1.1} side={THREE.DoubleSide} /></mesh>
      {Array.from({ length: 6 }, (_, i) => <B key={i} p={[-0.3 + i * 0.12, 0.001, 0.1]} s={[0.11, 0.004, 0.6]} c={i % 2 ? "#1A1E20" : "#22282A"} shadow={false} />)}
      {/* Ledersessel */}
      <group position={[-0.14, 0, -0.05]} rotation={[0, 0.35, 0]}>
        <B p={[0, 0.1, 0]} s={[0.22, 0.08, 0.2]} c="#7A1E1E" />
        <B p={[0, 0.24, -0.085]} s={[0.22, 0.24, 0.05]} c="#8A2424" />
        {[-1, 1].map((s) => <B key={s} p={[s * 0.115, 0.16, 0.0]} s={[0.04, 0.1, 0.2]} c="#7A1E1E" />)}
        {[[-0.09, -0.08], [0.09, -0.08], [-0.09, 0.08], [0.09, 0.08]].map(([x, z], i) => <Cyl key={i} p={[x, 0.03, z]} r={0.008} h={0.06} c="#2A1A10" seg={6} />)}
        {Array.from({ length: 6 }, (_, i) => <Ball key={i} p={[-0.07 + (i % 3) * 0.07, 0.2 + Math.floor(i / 3) * 0.08, -0.058]} r={0.006} c="#5A1414" />)}
      </group>
      {/* Tischchen mit Kapseln */}
      <group position={[0.18, 0, 0.12]}>
        <Cyl p={[0, 0.09, 0]} r={0.012} h={0.18} c="#2A2A2A" seg={8} />
        <Cyl p={[0, 0.185, 0]} r={0.08} h={0.012} c="#3A3A3A" seg={20} />
        <mesh position={[-0.025, 0.205, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.012, 0.03, 6, 12]} /><meshStandardMaterial color="#E0202A" emissive="#FF2030" emissiveIntensity={0.7} roughness={0.2} /></mesh>
        <mesh position={[0.03, 0.205, 0.02]} rotation={[0, 0.6, Math.PI / 2]} castShadow><capsuleGeometry args={[0.012, 0.03, 6, 12]} /><meshStandardMaterial color="#2050E0" emissive="#2060FF" emissiveIntensity={0.7} roughness={0.2} /></mesh>
        <Glow p={[-0.025, 0.205, 0]} r={0.04} c="#FF2030" o={0.3} />
        <Glow p={[0.03, 0.205, 0.02]} r={0.04} c="#2060FF" o={0.3} />
      </group>
      {/* Röhrenfernseher mit Rauschen */}
      <group position={[0.3, 0, -0.22]} rotation={[0, -0.5, 0]}>
        <B p={[0, 0.05, 0]} s={[0.16, 0.1, 0.12]} c="#2A2A2E" />
        <B p={[0, 0.16, 0]} s={[0.14, 0.12, 0.12]} c="#4A4A50" />
        <B p={[-0.01, 0.16, 0.061]} s={[0.1, 0.085, 0.003]} c="#9AE0A0" e="#3AFF6A" ei={0.6 + 0.3 * rnd(f)} shadow={false} />
      </group>
    </group>
  );
};

/** Kinderzimmer mit Wolkentapete, Buchstaben-Klötzen, Spielzeugrakete und Auto */
const ToyRoom: D = ({ f }) => {
  const sky = useCanvas(512, 256, (g) => {
    g.fillStyle = "#7FB8F0"; g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#FFFFFF";
    for (let i = 0; i < 9; i++) { const x = rnd(i) * 512, y = 30 + rnd(i + 9) * 190; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + k * 18 - 27, y - (k % 2) * 10, 16 + (k % 2) * 6, 0, Math.PI * 2); g.fill(); } }
  }, "sky");
  const block = (ch: string, col: string) => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d")!; g.fillStyle = "#F6EBD0"; g.fillRect(0, 0, 128, 128); g.strokeStyle = col; g.lineWidth = 12; g.strokeRect(8, 8, 112, 112);
    g.fillStyle = col; g.font = "bold 88px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 64, 70);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const blocks = useMemo(() => [block("A", "#D7263D"), block("B", "#2E86DE"), block("C", "#2E9E4F")], []);
  return (
    <group>
      <Ground c="#B07A48" />
      {Array.from({ length: 8 }, (_, i) => <B key={i} p={[-0.42 + i * 0.12, 0.002, 0]} s={[0.004, 0.004, 1.0]} c="#8A5A30" shadow={false} />)}
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.47, 0.47, 1.0, 40, 1, true, Math.PI * 0.6, Math.PI * 0.8]} /><meshStandardMaterial map={sky} side={THREE.DoubleSide} roughness={0.9} /></mesh>
      {/* Klötze */}
      {[[-0.2, 0.04, 0.18, 0.2], [-0.12, 0.04, 0.2, -0.15], [-0.16, 0.12, 0.19, 0.5]].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, r, 0]} castShadow receiveShadow><boxGeometry args={[0.08, 0.08, 0.08]} /><meshStandardMaterial map={blocks[i]} roughness={0.7} /></mesh>
      ))}
      {/* Spielzeugrakete */}
      <group position={[0.22, 0, -0.12]} rotation={[0, 0, 0.08 * Math.sin(f / 20)]}>
        <Cyl p={[0, 0.25, 0]} r={0.05} h={0.3} c="#F4F4F4" seg={14} />
        {[0.15, 0.3].map((y) => <Cyl key={y} p={[0, y, 0]} r={0.051} h={0.025} c="#D7263D" seg={14} />)}
        <Cone p={[0, 0.46, 0]} r={0.05} h={0.12} c="#D7263D" seg={14} />
        <Cyl p={[0, 0.3, 0.048]} r={0.02} h={0.006} c="#7FC8FF" rx={Math.PI / 2} seg={12} />
        {[0, 1, 2].map((i) => <B key={i} p={[Math.cos(i * 2.1) * 0.06, 0.12, Math.sin(i * 2.1) * 0.06]} s={[0.05, 0.1, 0.008]} ry={-i * 2.1 + Math.PI / 2} c="#2E86DE" />)}
        <Cone p={[0, 0.07, 0]} r={0.035} h={0.06} c="#555" rx={Math.PI} seg={10} />
      </group>
      {/* Auto, Ball, Kreisel */}
      <group position={[0.05, 0, 0.3]} rotation={[0, -0.6, 0]}>
        <B p={[0, 0.04, 0]} s={[0.16, 0.04, 0.08]} c="#E23B3B" />
        <B p={[-0.01, 0.075, 0]} s={[0.08, 0.035, 0.07]} c="#E23B3B" />
        <B p={[0.025, 0.075, 0]} s={[0.004, 0.028, 0.064]} c="#BFE6FF" shadow={false} />
        {[[-0.05, -0.045], [0.05, -0.045], [-0.05, 0.045], [0.05, 0.045]].map(([x, z], i) => <Cyl key={i} p={[x, 0.025, z]} r={0.025} h={0.015} c="#1A1A1A" rx={Math.PI / 2} seg={12} />)}
      </group>
      <group position={[-0.3, 0.07, -0.15]} rotation={[0.4, f / 30, 0]}>
        <mesh castShadow><sphereGeometry args={[0.07, 20, 10, 0, Math.PI]} /><Mat c="#FFD23F" r={0.4} /></mesh>
        <mesh castShadow rotation={[0, Math.PI, 0]}><sphereGeometry args={[0.07, 20, 10, 0, Math.PI]} /><Mat c="#2E86DE" r={0.4} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.07, 0.008, 6, 24]} /><Mat c="#D7263D" /></mesh>
      </group>
      <group position={[0.38, 0, 0.2]} rotation={[0, f / 4, 0.1]}>
        <Cone p={[0, 0.03, 0]} r={0.04} h={0.05} c="#9B59B6" rx={Math.PI} seg={10} />
        <Cone p={[0, 0.065, 0]} r={0.04} h={0.02} c="#F2C230" seg={10} />
        <Cyl p={[0, 0.09, 0]} r={0.005} h={0.04} c="#555" seg={6} />
      </group>
    </group>
  );
};

/** Viktorianisches Haus auf dem Hügel bei Vollmond, unten ein Motel mit roter Leuchtreklame */
const HillHouse: D = ({ f }) => (
  <group>
    <Ground c="#26302A" />
    <Blob p={[0, 0, -0.22]} s={[0.46, 0.32, 0.28]} c="#2F3D30" d={2} />
    <group position={[0, 0.3, -0.25]}>
      <B p={[0, 0.11, 0]} s={[0.24, 0.22, 0.16]} c="#6B6670" />
      <Cone p={[0, 0.27, 0]} r={0.17} h={0.1} c="#2C2A33" seg={4} />
      <B p={[0.13, 0.17, 0.02]} s={[0.08, 0.34, 0.08]} c="#5F5A66" />
      <Cone p={[0.13, 0.4, 0.02]} r={0.065} h={0.13} c="#2C2A33" seg={4} />
      {[[-0.06, 0.08], [0.0, 0.08], [-0.06, 0.16], [0.13, 0.25]].map(([x, y], i) => (
        <B key={i} p={[x, y, 0.082 + (i === 3 ? 0.04 : 0)]} s={[0.03, 0.045, 0.004]} c={i === 2 ? "#FFE2A0" : "#1A1C24"} e={i === 2 ? "#FFB347" : undefined} ei={1.6} shadow={false} />
      ))}
      <B p={[-0.02, 0.02, 0.1]} s={[0.2, 0.012, 0.05]} c="#4A4650" />
      {[-0.1, 0.06].map((x) => <Cyl key={x} p={[x, 0.05, 0.12]} r={0.005} h={0.06} c="#4A4650" seg={6} />)}
    </group>
    {Array.from({ length: 7 }, (_, i) => <B key={i} p={[-0.02, 0.27 - i * 0.04, -0.06 + i * 0.035]} s={[0.06, 0.012, 0.03]} c="#5A5550" />)}
    {/* Motel */}
    <group position={[0.0, 0, 0.27]} rotation={[0, 0.1, 0]}>
      <B p={[0, 0.06, 0]} s={[0.62, 0.12, 0.13]} c="#D9CFB8" />
      <B p={[0, 0.125, 0.01]} s={[0.66, 0.012, 0.17]} c="#5A4A3A" />
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i}>
          <B p={[-0.25 + i * 0.1, 0.045, 0.067]} s={[0.03, 0.07, 0.004]} c="#5A3A2A" shadow={false} />
          <B p={[-0.21 + i * 0.1, 0.065, 0.067]} s={[0.03, 0.03, 0.004]} c={i === 1 ? "#FFE2A0" : "#2A3040"} e={i === 1 ? "#FFB347" : undefined} ei={1.4} shadow={false} />
        </group>
      ))}
    </group>
    <group position={[0.42, 0, 0.1]}>
      <Cyl p={[0, 0.13, 0]} r={0.008} h={0.26} c="#3A3A3A" seg={6} />
      <B p={[0, 0.28, 0]} s={[0.14, 0.06, 0.02]} c="#3A0A0A" />
      <B p={[0, 0.28, 0.011]} s={[0.12, 0.012, 0.004]} c="#FF3A3A" e="#FF1A1A" ei={f % 47 < 4 ? 0.3 : 2.6} shadow={false} />
      <B p={[0, 0.265, 0.011]} s={[0.09, 0.008, 0.004]} c="#FF3A3A" e="#FF1A1A" ei={2.2} shadow={false} />
      <Glow p={[0, 0.28, 0.03]} r={0.1} c="#FF2A2A" o={0.18} />
    </group>
    {/* toter Baum und Vollmond */}
    <group position={[-0.38, 0, 0.05]}>
      <Tube pts={[[0, 0, 0], [0.01, 0.2, 0], [-0.02, 0.38, 0]]} r={0.014} c="#1E1A18" />
      <Seg a={[0.01, 0.25, 0]} b={[0.12, 0.36, 0.02]} r={0.006} c="#1E1A18" />
      <Seg a={[0, 0.3, 0]} b={[-0.1, 0.42, -0.01]} r={0.005} c="#1E1A18" />
      <Seg a={[-0.02, 0.36, 0]} b={[0.04, 0.48, 0]} r={0.004} c="#1E1A18" />
    </group>
    <Orb p={[-0.28, 0.95, -0.42]} r={0.12} c="#F4F0DC" e="#E8E2C0" ei={1.4} />
    <Glow p={[-0.28, 0.95, -0.42]} r={0.24} c="#E8E2C0" o={0.14} />
  </group>
);

/** Filmstudio: Kamera auf Stativ, Klappe, Filmrollen, Regiestuhl (für Filme ohne eigene Miniatur) */
const Studio: D = ({ f }) => (
  <group>
    <Ground c="#3A2A22" />
    <group position={[-0.05, 0, -0.08]} rotation={[0, 0.5, 0]}>
      {[0, 1, 2].map((i) => <Seg key={i} a={[0, 0.4, 0]} b={[Math.cos(i * 2.1) * 0.15, 0, Math.sin(i * 2.1) * 0.15]} r={0.008} c="#2A2A2A" />)}
      <B p={[0, 0.48, 0]} s={[0.2, 0.13, 0.1]} c="#2E2E34" />
      <Cyl p={[0.14, 0.48, 0]} r={0.035} h={0.1} c="#1A1A1A" rx={0} rz={Math.PI / 2} seg={14} />
      <Cyl p={[0.19, 0.48, 0]} r={0.042} h={0.012} c="#5A8AC8" e="#2A5AA8" ei={0.4} rz={Math.PI / 2} seg={14} />
      {[-0.06, 0.07].map((x, i) => (
        <group key={i} position={[x, 0.63, 0]} rotation={[0, 0, (i ? -1 : 1) * f / 12]}>
          <Cyl p={[0, 0, 0]} r={0.075} h={0.025} c="#4A4A52" rx={Math.PI / 2} seg={20} />
          {[0, 1, 2, 3, 4].map((k) => <Cyl key={k} p={[Math.cos(k * 1.256) * 0.042, Math.sin(k * 1.256) * 0.042, 0.014]} r={0.014} h={0.004} c="#1A1A1A" rx={Math.PI / 2} seg={8} />)}
        </group>
      ))}
    </group>
    {/* Klappe */}
    <group position={[0.25, 0, 0.22]} rotation={[0, -0.5, 0]}>
      <B p={[0, 0.09, 0]} s={[0.18, 0.13, 0.015]} c="#1A1A1A" />
      {[0.04, 0.08, 0.12].map((y) => <B key={y} p={[0, y, 0.009]} s={[0.16, 0.003, 0.002]} c="#F4F4F4" shadow={false} />)}
      <group position={[-0.09, 0.165, 0]} rotation={[0, 0, 0.25 + 0.2 * Math.max(0, Math.sin(f / 10))]}>
        {Array.from({ length: 6 }, (_, i) => <B key={i} p={[0.015 + i * 0.03, 0.013, 0]} s={[0.03, 0.026, 0.016]} c={i % 2 ? "#F4F4F4" : "#1A1A1A"} rz={0} />)}
      </group>
    </group>
    {/* Filmrollen und Regiestuhl */}
    {[0, 1, 2].map((i) => <Cyl key={i} p={[-0.32, 0.012 + i * 0.025, 0.2]} r={0.08 - i * 0.008} h={0.022} c={i % 2 ? "#7A7F88" : "#A8ADB6"} seg={20} />)}
    <group position={[0.3, 0, -0.25]} rotation={[0, -0.7, 0]}>
      {[-1, 1].map((s) => <Seg key={s} a={[s * 0.07, 0, -0.05]} b={[s * 0.07, 0.15, 0.05]} r={0.006} c="#8A6A44" />)}
      {[-1, 1].map((s) => <Seg key={`b${s}`} a={[s * 0.07, 0, 0.05]} b={[s * 0.07, 0.15, -0.05]} r={0.006} c="#8A6A44" />)}
      <B p={[0, 0.15, 0]} s={[0.15, 0.008, 0.1]} c="#1A1A1A" />
      <B p={[0, 0.23, -0.05]} s={[0.15, 0.06, 0.006]} c="#1A1A1A" />
      {[-1, 1].map((s) => <Seg key={`a${s}`} a={[s * 0.07, 0.15, -0.05]} b={[s * 0.07, 0.27, -0.05]} r={0.006} c="#8A6A44" />)}
    </group>
    <group position={[-0.34, 0, -0.22]} rotation={[0, 0.7, 0]}>
      {[0, 1, 2].map((i) => <Seg key={i} a={[0, 0.45, 0]} b={[Math.cos(i * 2.1) * 0.08, 0, Math.sin(i * 2.1) * 0.08]} r={0.005} c="#2A2A2A" />)}
      <Cyl p={[0, 0.5, 0.0]} r={0.06} r2={0.05} h={0.1} c="#2E2E34" rx={Math.PI / 2} seg={14} />
      <Cyl p={[0, 0.5, 0.052]} r={0.05} h={0.006} c="#FFF6D0" e="#FFE9A0" ei={2.5} rx={Math.PI / 2} seg={14} />
    </group>
  </group>
);

/* ---------- Auswahl ---------- */
export const DIORAMAS: Record<string, { C: D; match: RegExp }> = {
  xmas_town: { C: XmasTown, match: /wonderful life|miracle on 34|christmas carol|polar express|elf\b/i },
  shark: { C: Shark, match: /\bjaws\b|shark|deep blue sea|the meg\b/i },
  liner: { C: Liner, match: /titanic|poseidon/i },
  jungle: { C: Jungle, match: /jurassic|king kong|land before time/i },
  clock_tower: { C: ClockTower, match: /back to the future|time machine/i },
  snow_house: { C: SnowHouse, match: /home alone|christmas vacation|grinch/i },
  ring: { C: Ring, match: /rocky|creed|raging bull|million dollar baby|real steel/i },
  desert: { C: Desert, match: /star wars|dune|mandalorian|tatooine/i },
  tower: { C: Tower, match: /die hard|towering inferno|skyscraper/i },
  code_room: { C: CodeRoom, match: /matrix|tron|hackers/i },
  toy_room: { C: ToyRoom, match: /toy story|small soldiers|big\b/i },
  hill_house: { C: HillHouse, match: /psycho|haunting|the shining|addams/i },
  studio: { C: Studio, match: /^$/ },
};
const SETTING_DIORAMA: Record<string, string> = { snowy_street: "xmas_town", living_room_xmas: "xmas_town", ocean: "shark", beach: "shark", office: "tower", city: "tower", jungle: "jungle", desert: "desert" };

/** Welche Miniatur zu einem Film passt: Titel-Stichwort, sonst Hauptort der Story, sonst Filmstudio */
export const dioramaFor = (movie: string, settings: string[] = []) => {
  const hit = Object.entries(DIORAMAS).find(([, d]) => d.match.test(movie));
  if (hit) return hit[0];
  const counts = new Map<string, number>();
  for (const s of settings) if (SETTING_DIORAMA[s]) counts.set(SETTING_DIORAMA[s], (counts.get(SETTING_DIORAMA[s]) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "studio";
};

export const Diorama: React.FC<{ id: string; f: number }> = ({ id, f }) => {
  const C = (DIORAMAS[id] ?? DIORAMAS.studio).C;
  return <C f={f} />;
};
