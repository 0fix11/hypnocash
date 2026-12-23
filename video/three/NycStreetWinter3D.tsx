// Drehort Straße in New York im Winter (Szenerie, Elf-Video 22.12.2026), rundum bespielbar wie DesertLocation3D.
// Maßstab: Boden y = 0, Spielebene z = 0 (Figuren auf dem Gehsteig), Figur ≈ 1,5 m.
//   vorne (−z): Straße mit Taxis (fahrend und geparkt), dampfender Gully, gegenüber Backsteinhäuser mit Läden,
//     Lichterketten, Markisen, Kränzen; Passanten auf dem Gehsteig gegenüber
//   hinten (+z, Gegenschuss): Lieferwagen, dahinter versteckt das Filmteam (Kamera, Licht, Regiestuhl), eigene Häuserzeile
//   seitlich (±x): Straße läuft weiter, Laternen, Ampel, Hydrant, Zeitungskasten, Mülleimer, Schneehaufen
//   oben: verschneite Dächer, Wassertanks
// Gang |x| < 1,2 bei z 0 bis −2,8 und der Bereich bis z +3,4 bleiben frei (Kameras). Eigene, generische Gestaltung.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { B, Ball, Cone, Cyl, Key, Snow, rnd, type V3 } from "./Sets3D";
import { Static } from "./Merge3D";
import { Blob, Glow, Seg } from "./Dioramas";
import { Crate, DirectorChair, DollyCamera, FilmLight, SkyDome } from "./Crew3D";
import { CREW, Extra, WINTER, type ExtraKind } from "./Extras2D";

/** Crew in Winterjacken (feste Objekte, damit die Bildkarte nur einmal gezeichnet wird) */
const CREW_W = [{ ...CREW[1], coat: true }, { ...CREW[0], coat: true, scarf: "#C0392B" }, { ...CREW[4], coat: true }];

const BRICK = ["#8E4A36", "#7A3E30", "#9C5A40", "#6E4A3E", "#A86A4A", "#5E5048"];
const SHOPS = ["DELI", "TOYS", "BAKERY", "BOOKS", "CAFE", "FLOWERS", "SHOES", "PIZZA"];
const AWN = ["#2E6B4A", "#8E2A2A", "#2E4E8C", "#C9A050", "#5E3A6E"];

/** Fassade als Leinwand: Ziegel, Fensterraster (teils hell erleuchtet), Simse, Feuertreppe. Gecacht je Muster. */
const FACADES = new Map<number, THREE.CanvasTexture>();
const facade = (seed: number) => {
  const k = seed % 6;
  if (FACADES.has(k)) return FACADES.get(k)!;
  const c = document.createElement("canvas"); c.width = 256; c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = BRICK[k]; g.fillRect(0, 0, 256, 512);
  g.strokeStyle = "rgba(0,0,0,0.12)"; g.lineWidth = 1;
  for (let y = 0; y < 512; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); for (let x = (y / 8) % 2 ? 0 : 8; x < 256; x += 16) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 8); g.stroke(); } }
  const cols = 3 + (k % 2), rows = 6;
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
    const w = 200 / cols - 18, x = 28 + i * (200 / cols), y = 30 + r * 72;
    const lit = rnd(k * 31 + r * 7 + i) > 0.55;
    g.fillStyle = "#E8DCC8"; g.fillRect(x - 4, y - 4, w + 8, 52);
    g.fillStyle = lit ? "#FFD98A" : "#2C3A52"; g.fillRect(x, y, w, 44);
    if (lit) { g.fillStyle = "rgba(255,170,80,0.5)"; g.fillRect(x, y + 30, w, 14); }
    g.strokeStyle = "#E8DCC8"; g.lineWidth = 3; g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + 44); g.moveTo(x, y + 22); g.lineTo(x + w, y + 22); g.stroke();
    g.fillStyle = "#D6CCBA"; g.fillRect(x - 6, y - 10, w + 12, 6);
  }
  if (k % 3 !== 1) { // Feuertreppe
    g.strokeStyle = "#1E1E22"; g.lineWidth = 3;
    for (let r = 1; r < rows; r++) { const y = 30 + r * 72 + 50; g.strokeRect(150, y - 12, 90, 12); g.beginPath(); g.moveTo(160, y); g.lineTo(230, y - 60); g.stroke(); }
  }
  g.fillStyle = "#C9BFAE"; g.fillRect(0, 0, 256, 14);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  FACADES.set(k, t); return t;
};

/** Ladenschild-Leinwand: warmes Schaufenster mit Schrift */
const SIGNS = new Map<string, THREE.CanvasTexture>();
const shopTex = (name: string) => {
  if (SIGNS.has(name)) return SIGNS.get(name)!;
  const c = document.createElement("canvas"); c.width = 256; c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "#FFE7A8"); gr.addColorStop(1, "#E89A4A");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 6; i++) { g.fillStyle = ["#C0392B", "#2E8B57", "#2E6DB4", "#E8C547"][i % 4]; g.fillRect(16 + i * 40, 70 + (i % 2) * 10, 26, 40 - (i % 2) * 10); }
  g.fillStyle = "#1E1E22"; g.fillRect(0, 0, 256, 40);
  g.fillStyle = "#FFF6DA"; g.font = "bold 30px Arial Black, Arial"; g.textAlign = "center"; g.fillText(name, 128, 31);
  g.strokeStyle = "#1E1E22"; g.lineWidth = 6; g.strokeRect(3, 3, 250, 122); g.beginPath(); g.moveTo(128, 40); g.lineTo(128, 128); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  SIGNS.set(name, t); return t;
};

/** Backsteinhaus mit Laden im Erdgeschoss. face = Blickrichtung der Front (+1 = +z, −1 = −z) */
const Brownstone: React.FC<{ p: V3; w: number; h: number; d: number; seed: number; face: 1 | -1; f: number }> = ({ p, w, h, d, seed, face, f }) => {
  const tex = useMemo(() => facade(seed), [seed]);
  const shop = useMemo(() => shopTex(SHOPS[seed % SHOPS.length]), [seed]);
  const awn = AWN[seed % AWN.length];
  return (
    <group position={p} rotation={[0, face === 1 ? 0 : Math.PI, 0]}>
      <B p={[0, h / 2, 0]} s={[w, h, d]} c={BRICK[seed % 6]} />
      {/* Fassade ab 1. Stock */}
      <mesh position={[0, (h + 1.8) / 2, d / 2 + 0.01]}>
        <planeGeometry args={[w, h - 1.8]} />
        <meshStandardMaterial map={tex} roughness={0.9} />
      </mesh>
      {/* Laden: Schaufenster (leuchtet), Tür mit Kranz, Markise, Lichterkette */}
      <B p={[0, 0.9, d / 2 + 0.02]} s={[w, 1.8, 0.04]} c="#2A2A30" />
      <mesh position={[-w * 0.12, 0.95, d / 2 + 0.05]}>
        <planeGeometry args={[w * 0.62, 1.2]} />
        <meshBasicMaterial map={shop} toneMapped={false} />
      </mesh>
      <B p={[w * 0.34, 0.75, d / 2 + 0.05]} s={[0.55, 1.5, 0.04]} c="#4A2E1E" />
      <mesh position={[w * 0.34, 1.15, d / 2 + 0.1]}><torusGeometry args={[0.14, 0.05, 6, 14]} /><meshStandardMaterial color="#2E6B3A" flatShading /></mesh>
      <B p={[w * 0.34, 1.0, d / 2 + 0.11]} s={[0.08, 0.1, 0.02]} c="#C0392B" />
      <group position={[-w * 0.12, 1.85, d / 2 + 0.35]} rotation={[0.45, 0, 0]}>
        <B p={[0, 0, 0]} s={[w * 0.7, 0.04, 0.8]} c={awn} />
        {Array.from({ length: 4 }, (_, i) => <B key={i} p={[-w * 0.26 + i * w * 0.175, 0.025, 0]} s={[w * 0.06, 0.01, 0.8]} c="#F4F1EA" shadow={false} />)}
      </group>
      {/* Schnee auf dem Dach und auf dem Sims */}
      <B p={[0, h + 0.06, 0]} s={[w + 0.06, 0.12, d + 0.06]} c="#F2F6FB" />
      <B p={[0, h - 0.1, d / 2 + 0.08]} s={[w + 0.1, 0.18, 0.18]} c="#C9BFAE" />
      {seed % 3 === 0 && (
        <group position={[w * 0.2, h, -d * 0.2]}>
          {[-1, 1].map((x) => [-1, 1].map((z) => <Cyl key={`${x}${z}`} p={[x * 0.35, 0.5, z * 0.35]} r={0.03} h={1} c="#3A3A42" seg={5} />))}
          <Cyl p={[0, 1.5, 0]} r={0.55} h={1.1} c="#7A5A3A" seg={12} />
          <mesh position={[0, 2.25, 0]}><coneGeometry args={[0.6, 0.45, 12]} /><meshStandardMaterial color="#F2F6FB" flatShading /></mesh>
        </group>
      )}
      <Bulbs w={w * 0.9} y={2.3} z={d / 2 + 0.12} f={f} seed={seed} />
    </group>
  );
};

/** Lichterkette als Instanzen (eine Zeichnung für alle Birnen) */
const Bulbs: React.FC<{ w: number; y: number; z: number; f: number; seed: number }> = ({ w, y, z, f, seed }) => {
  const n = 18;
  const ref = useRef<THREE.InstancedMesh>(null);
  const cols = useMemo(() => ["#FF4A4A", "#4AFF7A", "#FFD24A", "#4AA8FF"].map((c) => new THREE.Color(c)), []);
  useLayoutEffect(() => {
    const m = ref.current!; const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (i / (n - 1)) * w;
      o.position.set(x, y - 0.12 * Math.sin((i / (n - 1)) * Math.PI * 3) ** 2, z); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      const on = Math.sin(f / 8 + i * 1.3 + seed) > -0.4;
      m.setColorAt(i, on ? cols[(i + seed) % 4] : new THREE.Color("#333"));
    }
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [w, y, z, f, seed, cols]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]}>
      <sphereGeometry args={[0.045, 6, 4]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
};

/** Auto (generisch): gelbes Taxi mit Dachschild oder Limousine in Farbe c; brake = rote Bremslichter */
const Taxi: React.FC<{ p: V3; ry: number; c?: string; brake?: boolean }> = ({ p, ry, c = "#F2C230", brake }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 0.5, 0]} s={[2.6, 0.55, 1.15]} c={c} />
    <B p={[-0.1, 0.95, 0]} s={[1.5, 0.45, 1.05]} c={c} />
    <B p={[-0.1, 0.97, 0]} s={[1.38, 0.32, 1.07]} c="#2C3A52" />
    <B p={[0, 0.55, 0]} s={[2.62, 0.08, 1.17]} c="#1E1E22" />
    {c === "#F2C230" && <B p={[-0.1, 1.25, 0]} s={[0.45, 0.16, 0.2]} c="#FFF6DA" e="#FFF0C0" ei={1.2} />}
    {[-1, 1].map((sd) => <B key={`r${sd}`} p={[-1.31, 0.6, sd * 0.42]} s={[0.02, 0.12, 0.18]} c="#FF3A2A" e="#FF2A1A" ei={brake ? 2.5 : 0.4} shadow={false} />)}
    {[-0.85, 0.85].map((x) => [-1, 1].map((sd) => <mesh key={`${x}${sd}`} position={[x, 0.3, sd * 0.56]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.3, 0.3, 0.16, 12]} /><meshStandardMaterial color="#1E1E22" flatShading /></mesh>))}
    {[-1, 1].map((sd) => <B key={sd} p={[1.31, 0.55, sd * 0.38]} s={[0.02, 0.12, 0.2]} c="#FFF6DA" e="#FFF6DA" ei={1.5} shadow={false} />)}
    <B p={[-0.1, 1.2, 0]} s={[1.52, 0.04, 1.07]} c="#F2F6FB" />
  </group>
);

/** Lieferwagen (Kastenwagen), hinter dem sich das Filmteam versteckt */
const Van: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[-0.3, 1.1, 0]} s={[3.2, 1.75, 1.6]} c="#E8E8EC" />
    <B p={[1.6, 0.8, 0]} s={[1.0, 1.15, 1.55]} c="#E8E8EC" />
    <B p={[1.85, 1.1, 0]} s={[0.5, 0.45, 1.5]} c="#2C3A52" />
    <B p={[-0.3, 1.2, 0.81]} s={[2.6, 0.35, 0.02]} c="#2E6DB4" shadow={false} />
    <B p={[-0.3, 1.2, -0.81]} s={[2.6, 0.35, 0.02]} c="#2E6DB4" shadow={false} />
    <B p={[-0.3, 2.0, 0]} s={[3.2, 0.06, 1.6]} c="#F2F6FB" />
    {[-1.3, 1.4].map((x) => [-1, 1].map((sd) => <mesh key={`${x}${sd}`} position={[x, 0.34, sd * 0.78]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.34, 0.34, 0.2, 12]} /><meshStandardMaterial color="#1E1E22" flatShading /></mesh>))}
  </group>
);

/** Straßenlaterne mit warmem Licht (ohne echte Lichtquelle, Rechenzeit) */
const Lamp: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl p={[0, 1.9, 0]} r={0.05} h={3.8} c="#1E2A22" seg={8} />
    <B p={[0, 3.85, 0]} s={[0.32, 0.32, 0.32]} c="#FFE7A8" e="#FFD27A" ei={2} shadow={false} />
    <B p={[0, 4.06, 0]} s={[0.42, 0.08, 0.42]} c="#1E2A22" />
    <B p={[0, 4.12, 0]} s={[0.36, 0.06, 0.36]} c="#F2F6FB" />
    <Glow p={[0, 3.85, 0]} r={0.9} c="#FFD27A" o={0.18} />
    <mesh position={[0, 3.2, 0.05]}><torusGeometry args={[0.22, 0.06, 6, 14]} /><meshStandardMaterial color="#2E6B3A" flatShading /></mesh>
    <B p={[0, 3.0, 0.08]} s={[0.12, 0.12, 0.03]} c="#C0392B" />
  </group>
);

/** Dampf aus dem Gully: weiche Kugeln steigen auf und werden durchsichtig */
const Steam: React.FC<{ p: V3; f: number }> = ({ p, f }) => (
  <group position={p}>
    <Cyl p={[0, 0.01, 0]} r={0.35} h={0.02} c="#3A3A42" seg={16} />
    {Array.from({ length: 7 }, (_, i) => {
      const k = ((f / 70 + i / 7) % 1);
      return (
        <mesh key={i} position={[Math.sin(i * 2.1 + f / 40) * 0.15 * k, 0.2 + k * 2.4, Math.cos(i * 1.7) * 0.1 * k]} scale={0.25 + k * 0.7}>
          <sphereGeometry args={[0.5, 10, 8]} />
          <meshBasicMaterial color="#F4F6FA" transparent opacity={0.45 * (1 - k)} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

/** Fußspuren im Schnee: zwei Spuren quer über den Gehsteig, als Instanzen (eine Zeichnung) */
const Prints: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const pts = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let i = 0; i < 18; i++) out.push([-4 + i * 0.45, 2.0 + (i % 2) * 0.16 + Math.sin(i / 3) * 0.2, -0.1]);
    for (let i = 0; i < 14; i++) out.push([3.6 - i * 0.42, 0.6 + (i % 2) * 0.15 - i * 0.05, 0.25]);
    return out;
  }, []);
  useLayoutEffect(() => {
    const m = ref.current!; const o = new THREE.Object3D();
    pts.forEach(([x, z, r], i) => { o.position.set(x, 0.009, z); o.rotation.set(-Math.PI / 2, 0, r + Math.PI / 2); o.scale.set(0.13, 0.07, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.instanceMatrix.needsUpdate = true;
  }, [pts]);
  return <instancedMesh ref={ref} args={[undefined, undefined, pts.length]}><circleGeometry args={[1, 10]} /><meshStandardMaterial color="#A9B2C0" roughness={1} /></instancedMesh>;
};

const Hydrant: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl p={[0, 0.3, 0]} r={0.13} h={0.6} c="#C0392B" seg={10} />
    <mesh position={[0, 0.62, 0]}><sphereGeometry args={[0.14, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#C0392B" flatShading /></mesh>
    <Cyl p={[0, 0.4, 0]} r={0.06} h={0.42} c="#A93226" rz={Math.PI / 2} seg={8} />
    <Cyl p={[0, 0.06, 0]} r={0.18} h={0.12} c="#A93226" seg={10} />
    <Blob p={[0, 0.78, 0]} s={[0.12, 0.05, 0.12]} c="#F2F6FB" />
  </group>
);

/** Schneehaufen am Bordstein (eine Reihe Blobs) */
const SnowBank: React.FC<{ x0: number; x1: number; z: number; seed: number }> = ({ x0, x1, z, seed }) => (
  <>{Array.from({ length: Math.round((x1 - x0) / 1.4) }, (_, i) => <Blob key={i} p={[x0 + i * 1.4 + rnd(seed + i) * 0.4, 0, z + (rnd(seed + i + 9) - 0.5) * 0.2]} s={[0.7 + rnd(seed + i) * 0.4, 0.22 + rnd(seed + i + 3) * 0.18, 0.35]} c="#EEF3F9" />)}</>
);

/* ---------- Parade-Tag 1946 (nyc_parade, Miracle on 34th Street): Straße gesperrt, Wagen, Ballon, Zuschauer hinter Absperrungen ---------- */
const PARKA = ["#2E3A5A", "#6A2A2A", "#3A4A3A", "#5A4A3A", "#4A4A5A", "#7A5A3A", "#2A2A30", "#8A6A4A"];
const HATS = ["#1E1E26", "#8E2A2A", "#2E4E8C", "#5A4A3A", "#E8E2D4"];
/** Zuschauermenge als einfache Körper (verschmolzen), Arme teils hoch */
const Crowd: React.FC<{ x0: number; x1: number; z: number; rows: number; seed: number }> = ({ x0, x1, z, rows, seed }) => (
  <>
    {Array.from({ length: rows }, (_, r) => Array.from({ length: Math.floor((x1 - x0) / 0.55) }, (_, i) => {
      const k = seed + r * 37 + i, x = x0 + i * 0.55 + rnd(k) * 0.25 + (r % 2) * 0.27, h = 1.15 + rnd(k + 1) * 0.35, zz = z + r * 0.45 * Math.sign(z);
      const c = PARKA[Math.floor(rnd(k + 2) * PARKA.length)], up = rnd(k + 3) > 0.6;
      return (
        <group key={`${r}-${i}`} position={[x, 0, zz]}>
          <B p={[0, h * 0.42, 0]} s={[0.36, h * 0.84, 0.26]} c={c} />
          <Ball p={[0, h * 0.92, 0]} r={0.12} c={["#F0C8A0", "#C89A70", "#8A5A3A", "#E8B890"][k % 4]} d={0} />
          <B p={[0, h * 1.02, 0]} s={[0.24, 0.08, 0.24]} c={HATS[k % HATS.length]} />
          {up && <B p={[0.2, h * 1.02, 0]} s={[0.07, 0.4, 0.07]} c={c} rz={-0.3} />}
          {k % 5 === 0 && <B p={[0, h * 0.78, 0.14]} s={[0.3, 0.07, 0.02]} c="#C0392B" />}
        </group>
      );
    }))}
  </>
);
/** Holzabsperrung der Polizei am Bordstein */
const Barrier: React.FC<{ x0: number; x1: number; z: number }> = ({ x0, x1, z }) => (
  <>
    {Array.from({ length: Math.floor((x1 - x0) / 2) }, (_, i) => (
      <group key={i} position={[x0 + 1 + i * 2, 0, z]}>
        <B p={[0, 0.85, 0]} s={[1.8, 0.14, 0.05]} c={i % 2 ? "#E8E2D4" : "#2E4E8C"} />
        {[-0.8, 0.8].map((dx) => <group key={dx}><B p={[dx, 0.42, 0.12]} s={[0.05, 0.9, 0.05]} c="#6B5A3A" rz={0} /><B p={[dx, 0.42, -0.12]} s={[0.05, 0.9, 0.05]} c="#6B5A3A" /></group>)}
      </group>
    ))}
  </>
);
/** Parade-Wagen: Plattform mit Rock und Girlande, verschneiter Hügel, Tannen, Geschenke, leerer Schlitten-Thron für den Weihnachtsmann */
const FloatFixed: React.FC = () => (
  <>
    <B p={[0, 0.55, 0]} s={[5.2, 0.3, 2.3]} c="#E8E2D4" />
    <B p={[0, 0.3, 0]} s={[5.3, 0.5, 2.4]} c="#2E6B3A" />
    {Array.from({ length: 12 }, (_, i) => <Ball key={i} p={[-2.4 + i * 0.44, 0.62, 1.22]} r={0.07} c={["#C0392B", "#E8C547", "#F2F6FB"][i % 3]} e={["#C0392B", "#E8C547", "#F2F6FB"][i % 3]} ei={0.4} d={0} />)}
    <Blob p={[-1.5, 0.7, -0.4]} s={[1.0, 0.5, 0.7]} c="#F2F6FB" />
    <Blob p={[1.7, 0.7, -0.5]} s={[0.8, 0.45, 0.6]} c="#EEF3F9" />
    {[[-2.0, -0.5, 1.4], [-1.1, -0.7, 1.8], [2.1, -0.6, 1.3], [1.3, -0.8, 1.0]].map(([x, z, h], i) => (
      <group key={`t${i}`} position={[x, 0.7, z]}>
        {[0, 1, 2].map((k) => <Cone key={k} p={[0, 0.3 + k * h * 0.25, 0]} r={0.42 - k * 0.11} h={h * 0.4} c={k === 2 ? "#F2F6FB" : "#2E6B3A"} seg={8} />)}
      </group>
    ))}
    {[[-0.9, 0.6, "#C0392B"], [-1.6, 0.55, "#2E6DB4"], [1.0, 0.7, "#E8C547"], [1.8, 0.5, "#8E5AA8"]].map(([x, z, c], i) => (
      <group key={`g${i}`} position={[x as number, 0.9, z as number]} rotation={[0, i * 0.5, 0]}>
        <B p={[0, 0, 0]} s={[0.42, 0.42, 0.42]} c={c as string} />
        <B p={[0, 0, 0]} s={[0.44, 0.44, 0.08]} c="#F2F6FB" />
        <B p={[0, 0, 0]} s={[0.08, 0.44, 0.44]} c="#F2F6FB" />
      </group>
    ))}
    {/* Schlitten-Thron (leer, Platz für den Weihnachtsmann) */}
    <group position={[0, 0.7, 0]}>
      <B p={[0, 0.35, 0]} s={[1.4, 0.4, 0.8]} c="#A01E24" />
      <B p={[0, 0.85, -0.38]} s={[1.4, 0.8, 0.12]} c="#A01E24" />
      <B p={[0, 1.27, -0.38]} s={[1.5, 0.08, 0.16]} c="#E8C547" />
      {[-0.72, 0.72].map((x) => <B key={x} p={[x, 0.65, 0]} s={[0.1, 0.35, 0.8]} c="#E8C547" />)}
      <B p={[0, 0.58, 0.05]} s={[1.2, 0.08, 0.6]} c="#F2E6C8" />
      {[-0.5, 0.5].map((x) => <B key={`k${x}`} p={[x, 0.08, 0]} s={[0.06, 0.06, 1.2]} c="#E8C547" />)}
      <B p={[0, 0.08, 0.62]} s={[1.06, 0.06, 0.06]} c="#E8C547" />
    </group>
    {/* Räder */}
    {[-2.0, 2.0].map((x) => [-1.15, 1.15].map((z) => <Cyl key={`${x}${z}`} p={[x, 0.25, z]} r={0.25} h={0.15} c="#1E1E22" rx={Math.PI / 2} seg={12} />))}
  </>
);
/** Filmkamera der 40er auf Stativ (für die Kameras entlang der Strecke) */
const RouteCam: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0, 2.1, 4.2].map((a) => <Seg key={a} a={[Math.sin(a) * 0.32, 0, Math.cos(a) * 0.32]} b={[0, 1.25, 0]} r={0.02} c="#6B4A2B" />)}
    <B p={[0, 1.4, 0]} s={[0.26, 0.3, 0.42]} c="#2A2A30" />
    <Cyl p={[0, 1.4, 0.28]} r={0.07} r2={0.09} h={0.16} c="#111" rx={Math.PI / 2} seg={10} />
    {[-0.12, 0.14].map((z) => <Cyl key={z} p={[0, 1.68, z]} r={0.14} h={0.05} c="#3A3A42" rz={Math.PI / 2} seg={12} />)}
  </group>
);
const ParadeFixed: React.FC<{ stands?: boolean }> = ({ stands }) => (
  <>
    <Barrier x0={-14} x1={-1.25} z={-2.05} />
    <Barrier x0={1.3} x1={14} z={-2.05} />
    <Barrier x0={-14} x1={14} z={-8.0} />
    {stands ? <>
      {/* Zuschauertribüne gegenüber (auf dem Wagen sieht man sonst nur Köpfe): drei Stufen, Menge darauf */}
      {[0, 1, 2].map((r) => <B key={`st${r}`} p={[0, 0.35 + r * 0.35, -8.7 - r * 0.45]} s={[24, 0.7 + r * 0.7, 0.45]} c={r % 2 ? "#6B4A30" : "#7A5A3A"} />)}
      {[0, 1, 2].map((r) => <group key={`cr${r}`} position={[0, 0.7 + r * 0.7, 0]}><Crowd x0={-12} x1={12} z={-8.7 - r * 0.45} rows={1} seed={3 + r * 11} /></group>)}
    </> : <Crowd x0={-12} x1={12} z={-8.55} rows={3} seed={3} />}
    {stands ? <>
      {[0, 1, 2].map((r) => <B key={`sn${r}`} p={[0, 0.35 + r * 0.35, -1.25 + r * 0.45]} s={[24, 0.7 + r * 0.7, 0.45]} c={r % 2 ? "#6B4A30" : "#7A5A3A"} />)}
      {[0, 1, 2].map((r) => <group key={`cn${r}`} position={[0, 0.7 + r * 0.7, 0]}><Crowd x0={-12} x1={12} z={-1.25 + r * 0.45} rows={1} seed={50 + r * 13} /></group>)}
    </> : <>
      <Crowd x0={-12} x1={-2.3} z={-1.15} rows={1} seed={50} />
      <Crowd x0={2.6} x1={12} z={-1.15} rows={1} seed={70} />
    </>}
    <RouteCam p={[-2.2, 0, -2.6]} ry={2.4} />
    <RouteCam p={[4.2, 0, -8.6]} ry={0.5} />
    <RouteCam p={[-5.5, 0.9, -9.2]} ry={0.3} />
    <B p={[-5.5, 0.45, -9.2]} s={[1.2, 0.9, 1.0]} c="#6B5A3A" />
    {/* Fahnen-Girlande quer über die Straße */}
    {Array.from({ length: 14 }, (_, i) => <B key={`fl${i}`} p={[-1.5 + Math.sin(i) * 0.2, 4.7 - Math.sin((i / 13) * Math.PI) * 0.5, -1.8 - i * 0.5]} s={[0.25, 0.3, 0.02]} c={["#C0392B", "#F2F6FB", "#2E6B3A", "#E8C547"][i % 4]} ry={Math.PI / 2} shadow={false} />)}
  </>
);
/** Riesenballon (eigenes Motiv: lächelnder Schneestern) mit Halteleinen und Helfern */
const Balloon: React.FC<{ f: number }> = ({ f }) => {
  const bob = Math.sin(f / 40) * 0.12, tilt = Math.sin(f / 55) * 0.06;
  return (
    <group position={[-1.6, 3.7 + bob, -7.0]} rotation={[0, 0.3, tilt]}>
      <Ball p={[0, 0, 0]} r={1.0} c="#F2F6FB" />
      {Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2; return <Cone key={i} p={[Math.sin(a) * 1.15, Math.cos(a) * 1.15, 0]} r={0.35} h={0.7} c="#E8C547" rx={0} rz={-a} seg={6} />; })}
      <Ball p={[-0.3, 0.2, 0.92]} r={0.12} c="#1E1E26" d={0} />
      <Ball p={[0.3, 0.2, 0.92]} r={0.12} c="#1E1E26" d={0} />
      <B p={[0, -0.25, 0.95]} s={[0.5, 0.08, 0.04]} c="#C0392B" />
      <Cone p={[0, 0.05, 1.0]} r={0.1} h={0.3} c="#E8892E" rx={Math.PI / 2} seg={6} />
      {[[-0.6, -1.6], [0.6, -1.8], [-1.2, -0.9], [1.0, -0.8]].map(([dx, dz], i) => <Seg key={`r${i}`} a={[0, -0.8, 0]} b={[dx, -3.7 - bob, dz]} r={0.012} c="#E8E2D4" />)}
    </group>
  );
};

/** Sitz des Schlitten-Throns auf dem Wagen in nyc_float (Spielebene: x 0 = Bildmitte, y = Sitzfläche, z = Sitzvorderkante) */
export const FLOAT_THRONE = { x: 0, y: 0.47, z: -0.3 };
/** Deck des Parade-Wagens als Boden der Spielebene (nyc_float): Figuren stehen/sitzen auf dem Wagen, die Straße liegt 0,95 m tiefer */
const DeckFixed: React.FC = () => (
  <>
    <B p={[0, -0.15, -0.6]} s={[5.6, 0.3, 3.0]} c="#E8E2D4" floor={0} />
    <B p={[0, -0.6, -0.6]} s={[5.7, 0.7, 3.1]} c="#2E6B3A" />
    {Array.from({ length: 14 }, (_, i) => <Ball key={i} p={[-2.6 + i * 0.4, -0.05, 0.92]} r={0.07} c={["#C0392B", "#E8C547", "#F2F6FB"][i % 3]} e={["#C0392B", "#E8C547", "#F2F6FB"][i % 3]} ei={0.4} d={0} />)}
    {Array.from({ length: 13 }, (_, i) => <B key={`gl${i}`} p={[-2.6 + i * 0.43, -0.32, 0.86]} s={[0.4, 0.18, 0.04]} c="#245A30" rz={i % 2 ? 0.25 : -0.25} />)}
    {/* Schlitten-Thron (Sitz bei FLOAT_THRONE) */}
    <group position={[FLOAT_THRONE.x, 0, FLOAT_THRONE.z - 0.35]}>
      <B p={[0, 0.22, 0]} s={[1.2, 0.44, 0.75]} c="#A01E24" />
      <B p={[0, 0.455, 0.02]} s={[1.1, 0.05, 0.62]} c="#F2E6C8" />
      <B p={[0, 0.72, -0.38]} s={[1.2, 0.56, 0.12]} c="#A01E24" />
      <B p={[0, 1.02, -0.38]} s={[1.3, 0.08, 0.16]} c="#E8C547" />
      {[-0.62, 0.62].map((x) => <B key={x} p={[x, 0.58, 0]} s={[0.1, 0.3, 0.75]} c="#E8C547" />)}
      {[-0.5, 0.5].map((x) => <B key={`k${x}`} p={[x, 0.04, 0.05]} s={[0.06, 0.06, 1.1]} c="#E8C547" />)}
    </group>
    {/* Tannen, Geschenke, Schneehügel an den Seiten (Mitte frei) */}
    {[[-2.6, 0.4, 1.2], [2.6, 0.3, 1.1]].map(([x, z, h], i) => (
      <group key={`t${i}`} position={[x, 0, z]}>
        {[0, 1, 2].map((k) => <Cone key={k} p={[0, 0.3 + k * h * 0.25, 0]} r={0.42 - k * 0.11} h={h * 0.4} c={k === 2 ? "#F2F6FB" : "#2E6B3A"} seg={8} />)}
      </group>
    ))}
    {[[-2.0, -0.3, "#C0392B"], [-2.45, 0.3, "#2E6DB4"], [2.1, -0.2, "#E8C547"], [2.5, 0.35, "#8E5AA8"], [1.7, 0.5, "#2E6B3A"]].map(([x, z, c], i) => (
      <group key={`g${i}`} position={[x as number, 0.22, z as number]} rotation={[0, i * 0.5, 0]}>
        <B p={[0, 0, 0]} s={[0.44, 0.44, 0.44]} c={c as string} />
        <B p={[0, 0, 0]} s={[0.46, 0.46, 0.08]} c="#F2F6FB" />
        <B p={[0, 0, 0]} s={[0.08, 0.46, 0.46]} c="#F2F6FB" />
      </group>
    ))}
    <Blob p={[-2.4, 0, -0.9]} s={[0.7, 0.35, 0.6]} c="#F2F6FB" />
    <Blob p={[2.4, 0, -0.9]} s={[0.6, 0.3, 0.5]} c="#EEF3F9" />
  </>
);

export const NycStreetWinter: React.FC<{ f: number; parade?: boolean; ride?: boolean }> = ({ f, parade: p0, ride }) => {
  const parade = p0 || ride;
  const drive = (speed: number, off: number) => ((f * speed + off) % 60) - 30;
  return (
    <>
      <color attach="background" args={["#9DB2CC"]} />
      <fog attach="fog" args={["#AFC0D6", 16, 70]} />
      <SkyDome stops={["#4E6E9E", "#B9C8DC", "#E6D3C2"]} />
      <hemisphereLight args={["#D6E2F2", "#6A6058", 1.05]} />
      <Key c="#FFE2C4" i={1.5} />
      {ride && <Static><DeckFixed /></Static>}
      <group position={ride ? [0, -0.95, 5.0] : [0, 0, 0]}>

      {/* Boden: Gehsteige (hell, verschneit), Bordstein, Fahrbahn mit Spuren und Markierung */}
      <B p={[0, -0.05, 0]} s={[140, 0.1, 140]} c="#D9DEE6" floor={0} />
      <B p={[0, -0.04, -5]} s={[140, 0.1, 6.8]} c="#4A4C54" floor={1} />
      {[-1.6, -8.4].map((z) => <B key={z} p={[0, 0.06, z]} s={[140, 0.12, 0.2]} c="#B8BDC6" />)}
      {Array.from({ length: 14 }, (_, i) => <B key={i} p={[-30 + i * 4.6, 0.002, -5]} s={[2.2, 0.01, 0.14]} c="#E8C547" floor={2} shadow={false} />)}
      {[-3.4, -6.6].map((z) => <B key={z} p={[0, 0.003, z]} s={[140, 0.01, 0.5]} c="#5C5E66" floor={2} shadow={false} />)}
      {/* Gehsteigplatten (Fugen längs und quer) */}
      {Array.from({ length: 22 }, (_, i) => <B key={`gx${i}`} p={[-15.4 + i * 1.4, 0.004, 1.2]} s={[0.03, 0.01, 5.6]} c="#AEB4BE" floor={2} shadow={false} />)}
      {Array.from({ length: 5 }, (_, i) => <B key={`gz${i}`} p={[0, 0.004, -1.0 + i * 1.4]} s={[30, 0.01, 0.03]} c="#AEB4BE" floor={2} shadow={false} />)}
      {/* festgetretener, grauer Schnee, Eisflecken, Streusalz */}
      {[[-0.8, 1.2, 2.2, 1.6], [1.4, 2.6, 1.6, 1.2], [-2.6, 0.2, 1.8, 1.1], [2.9, -0.4, 1.5, 0.9], [0.2, -0.6, 1.4, 0.7]].map(([x, z, w, d], i) => (
        <mesh key={`ps${i}`} position={[x, 0.006, z]} rotation={[-Math.PI / 2, 0, i * 0.7]} scale={[w, d, 1]}><circleGeometry args={[0.5, 14]} /><meshStandardMaterial color={i % 2 ? "#C8CED8" : "#E6EBF2"} roughness={0.95} /></mesh>
      ))}
      {[[0.9, 0.5, 0.9, 0.5], [-1.9, 2.4, 1.1, 0.6]].map(([x, z, w, d], i) => (
        <mesh key={`ice${i}`} position={[x, 0.008, z]} rotation={[-Math.PI / 2, 0, i]} scale={[w, d, 1]}><circleGeometry args={[0.5, 12]} /><meshStandardMaterial color="#CFE6F5" roughness={0.15} metalness={0.2} /></mesh>
      ))}
      <Prints />
      {/* am Rand: Schaufel im Schneehaufen, Streusalz-Sack, Fahrradständer, Pfosten */}
      <group position={[-3.3, 0, 1.6]}>
        <Blob p={[0, 0, 0]} s={[0.8, 0.35, 0.6]} c="#EEF3F9" />
        <Seg a={[0.1, 0.1, 0]} b={[0.25, 1.0, 0.1]} r={0.02} c="#7A5A3A" />
        <B p={[0.08, 0.12, 0]} s={[0.22, 0.04, 0.26]} c="#C0392B" rz={0.2} />
      </group>
      <group position={[3.4, 0, 2.2]}>
        <B p={[0, 0.22, 0]} s={[0.4, 0.44, 0.28]} c="#D8C9A0" ry={0.3} />
        <B p={[0, 0.3, 0.15]} s={[0.24, 0.12, 0.01]} c="#2E6DB4" ry={0.3} shadow={false} />
      </group>
      {[-4.4, -3.9].map((x) => <Cyl key={x} p={[x, 0.4, -0.4]} r={0.025} h={0.8} c="#3A3A42" seg={6} />)}
      <B p={[-4.15, 0.8, -0.4]} s={[0.55, 0.04, 0.04]} c="#3A3A42" />
      {[4.6, 5.4].map((x) => <Cyl key={x} p={[x, 0.45, -1.3]} r={0.07} h={0.9} c="#2A2A30" seg={8} />)}
      <SnowBank x0={-30} x1={-1.8} z={-1.85} seed={1} />
      <SnowBank x0={2.2} x1={30} z={-1.85} seed={5} />
      <SnowBank x0={-30} x1={30} z={-8.15} seed={9} />

      {/* ---------- vorne: Straße und Häuserzeile gegenüber ---------- */}
      {!parade && <Taxi p={[drive(0.07, 0), 0, -3.6]} ry={0} />}
      {/* Stau: Autos dicht hintereinander, Bremslichter, ab und zu ruckt einer an */}
      {!parade && Array.from({ length: 11 }, (_, i) => {
        const x = -16 + i * 2.95 + Math.max(0, Math.sin(f / 23 + i * 1.9)) * 0.12;
        return <Taxi key={`j${i}`} p={[x, 0, -6.2]} ry={Math.PI} c={["#F2C230", "#8E2A2A", "#F2C230", "#2E4E8C", "#D9DEE6", "#F2C230", "#3A5A3A"][i % 7]} brake={Math.sin(f / 15 + i) > -0.3} />;
      })}
      {/* Kamerawagen gegenüber: Seitentür offen, Kamera filmt heraus */}
      <group position={[2.4, 0, -7.8]} rotation={[0, Math.PI, 0]}>
        <Van p={[0, 0, 0]} ry={0} />
        <B p={[-0.5, 1.05, -0.81]} s={[1.3, 1.5, 0.02]} c="#1E1E26" />
        <B p={[-1.5, 1.05, -1.0]} s={[1.0, 1.5, 0.04]} c="#E8E8EC" />
        <DollyCamera p={[-0.5, 0.35, -0.5]} ry={0} f={f} />
      </group>
      <Extra p={[3.4, 0, -8.9]} kind="point" l={CREW_W[1]} f={f} i={40} />
      {!parade && <Taxi p={[-4.2, 0, -7.6]} ry={Math.PI} />}
      {parade && <>
        <Static><ParadeFixed stands={ride} /></Static>
        {!ride && <group position={[1.3 + Math.min(f, 400) * 0.004, 0, -5.4]}><Static><FloatFixed /></Static></group>}
        <Balloon f={f} />
        {[[-2.4, -7.5], [-0.8, -7.6], [-3.2, -3.9], [-2.4, -3.2]].map(([x, z], i) => <Extra key={`bh${i}`} p={[x, 0, z]} kind="watch" l={WINTER[(i + 1) % WINTER.length]} f={f} i={60 + i} h={1.3} />)}
      </>}
      <Steam p={[-0.6, 0, -4.6]} f={f} />
      {Array.from({ length: 9 }, (_, i) => {
        const w = 3.2 + rnd(i + 40) * 1.2, x = -16 + i * 4.1;
        return <Brownstone key={`f${i}`} p={[x, 0, -12.6]} w={w} h={7 + rnd(i + 41) * 5} d={3} seed={i} face={1} f={f} />;
      })}
      {[-9, -3, 3, 9].map((x) => <Lamp key={`lf${x}`} p={[x, 0, -8.8]} />)}
      {([[-5.5, -9.0, "amazed"], [-3.8, -9.0, "point"], [-2.2, -9.2, "watch"], [-0.6, -9.0, "recoil"], [1.6, -9.0, "amazed"], [3.4, -9.2, "recoil"], [5.2, -9.0, "watch"], [7.4, -9.1, "point"]] as [number, number, ExtraKind][]).map(([x, z, k], i) => (
        <Extra key={`pf${i}`} p={[x, 0, z]} kind={k} l={WINTER[i % WINTER.length]} f={f} i={i} />
      ))}

      {/* ---------- eigener Gehsteig, seitlich: Hydrant, Zeitungskasten, Mülleimer, Laternen, Ampel ---------- */}
      <Hydrant p={[2.3, 0, -1.25]} />
      <group position={[-2.4, 0, -1.2]}>
        <B p={[0, 0.55, 0]} s={[0.5, 0.8, 0.45]} c="#2E6DB4" />
        <B p={[0, 0.75, 0.23]} s={[0.36, 0.3, 0.02]} c="#E8E2D4" />
        <B p={[0, 0.98, 0]} s={[0.52, 0.06, 0.47]} c="#F2F6FB" />
        {[-0.18, 0.18].map((x) => <B key={x} p={[x, 0.08, 0]} s={[0.05, 0.16, 0.4]} c="#1E1E22" />)}
      </group>
      <group position={[3.6, 0, -1.0]}>
        <Cyl p={[0, 0.45, 0]} r={0.28} r2={0.24} h={0.9} c="#3A5A3A" seg={12} />
        <Blob p={[0, 0.94, 0]} s={[0.26, 0.08, 0.26]} c="#F2F6FB" />
      </group>
      {[-4.5, 5.0, -11, 11].map((x) => <Lamp key={`ln${x}`} p={[x, 0, -1.35]} />)}
      <group position={[7.6, 0, -1.4]}>
        <Cyl p={[0, 1.8, 0]} r={0.06} h={3.6} c="#1E2A22" seg={8} />
        <B p={[0, 3.3, -0.12]} s={[0.3, 0.8, 0.22]} c="#1E2A22" />
        {[["#FF4A3A", 3.55], ["#FFC23A", 3.3], ["#4AE07A", 3.05]].map(([c, y], i) => <B key={i} p={[0, y as number, -0.24]} s={[0.16, 0.16, 0.02]} c={c as string} e={c as string} ei={(Math.floor(f / 90) % 3) === i ? 2.5 : 0.15} shadow={false} />)}
      </group>
      {/* kleine Christbäume in Kübeln vor den Läden */}
      {[[-6.2, -1.0], [6.4, -1.1]].map(([x, z], i) => (
        <group key={`t${i}`} position={[x, 0, z]}>
          <Cyl p={[0, 0.2, 0]} r={0.3} r2={0.25} h={0.4} c="#6B4422" seg={10} />
          {[0, 1, 2].map((k) => <mesh key={k} position={[0, 0.7 + k * 0.35, 0]}><coneGeometry args={[0.5 - k * 0.13, 0.6, 9]} /><meshStandardMaterial color="#2E6B3A" flatShading /></mesh>)}
          {Array.from({ length: 6 }, (_, k) => <B key={`b${k}`} p={[Math.sin(k * 2.1) * 0.3, 0.75 + (k % 3) * 0.3, Math.cos(k * 2.1) * 0.3]} s={[0.07, 0.07, 0.07]} c={["#FF4A4A", "#FFD24A", "#4AA8FF"][k % 3]} e={["#FF4A4A", "#FFD24A", "#4AA8FF"][k % 3]} ei={1.5} shadow={false} />)}
        </group>
      ))}
      {/* Passanten auf dem eigenen Gehsteig, außerhalb des Kameragangs */}
      {([[-1.75, -1.9, "amazed"], [-3.0, -0.9, "watch"], [1.8, -2.0, "point"], [3.1, -0.6, "recoil"], [-5.0, 0.4, "watch"], [5.4, 0.6, "amazed"]] as [number, number, ExtraKind][]).map(([x, z, k], i) => (
        <Extra key={`pn${i}`} p={[x, 0, z]} kind={k} l={WINTER[(i + 3) % WINTER.length]} f={f} i={10 + i} />
      ))}

      {/* ---------- hinten (Gegenschuss): Lieferwagen, dahinter das Filmteam, eigene Häuserzeile ---------- */}
      <Van p={[2.9, 0, 4.4]} ry={0} />
      <DollyCamera p={[-1.3, 0, 4.4]} ry={Math.PI + 0.15} f={f} rails={3} />
      <FilmLight p={[2.0, 0, 5.4]} ry={Math.PI + 0.4} h={2.6} />
      <FilmLight p={[-1.7, 0, 5.3]} ry={Math.PI - 0.5} h={2.2} />
      <DirectorChair p={[-2.5, 0, 4.6]} ry={Math.PI - 0.3} />
      <Crate p={[2.6, 0, 5.6]} ry={0.2} />
      <Crate p={[2.9, 0.5, 5.7]} ry={-0.1} s={0.7} />
      <Extra p={[-0.4, 0, 4.9]} kind="point" l={CREW_W[0]} f={f} i={30} />
      <Extra p={[1.3, 0, 5.0]} kind="watch" l={CREW_W[1]} f={f} i={31} />
      <Extra p={[-1.0, 0, 5.6]} kind="amazed" l={CREW_W[2]} f={f} i={32} />
      <Seg a={[2.0, 0.02, 5.4]} b={[-1.1, 0.02, 4.5]} r={0.02} c="#111" />
      {Array.from({ length: 9 }, (_, i) => {
        const w = 3.0 + rnd(i + 60) * 1.4, x = -16 + i * 4.1;
        return <Brownstone key={`b${i}`} p={[x, 0, 8.6]} w={w} h={6.5 + rnd(i + 61) * 5} d={3} seed={i + 3} face={-1} f={f} />;
      })}
      {[-8, 8].map((x) => <Lamp key={`lb${x}`} p={[x, 0, 6.6]} />)}

      </group>
      <Snow f={f} n={420} box={[-12, 12, 0, 9, -14, 9]} />
    </>
  );
};

/** Parade-Tag 1946: gesperrte Straße mit Wagen, Ballon, Zuschauern und Kameras */
export const NycParade: React.FC<{ f: number }> = ({ f }) => <NycStreetWinter f={f} parade />;
/** Auf dem Parade-Wagen 1946: Figuren auf dem Deck, Tim kann auf dem Schlitten-Thron sitzen (FLOAT_THRONE), Menge an beiden Straßenseiten */
export const NycFloat: React.FC<{ f: number }> = ({ f }) => <NycStreetWinter f={f} ride />;
