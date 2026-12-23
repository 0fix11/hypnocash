// Movie Roulette (Hook-Idee ofix 18.12.2026, v3): Kino-Kabinen mit Marquee-Glühbirnen, Samtvorhang, Goldrahmen und
// Titelschild; auf jedem Drehteller steht eine detailreiche 3D-Miniatur, die den Film zeigt (video/three/Dioramas.tsx).
// Die Reihe fährt am Zeiger vorbei, rollt aus und bleibt beim Film des Videos stehen. Nur Filmtitel und eigene Modelle.
import React, { useLayoutEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Diorama, dioramaFor } from "./Dioramas";
import type { Story } from "../../pipeline/story-schema";

// Ablauf wie im Vorbild (ofix 18.12.): rast los, bremst stark, schleicht bis knapp vor die Kante der Ziel-Kabine,
// kippt dann hinüber, federt kurz zurück, danach schneller Zoom auf den Gewinner.
const P1 = 112; // Ende Bremsen: steht knapp vor der Kante
const P2 = 130; // rübergekippt (leicht zu weit)
export const P3 = 150; // zurückgefedert, steht (StoryVideo: Enthüllungs-Satz startet hier)
export const ROULETTE_F = 178;
const SP = 1.9; // Abstand der Kabinen (m)
const TARGET = 30; // so viele Kabinen laufen am Zeiger vorbei
// Andere Filme, jeweils mit eigener Miniatur
const OTHERS: [string, string][] = [["Jaws", "shark"], ["Titanic", "liner"], ["Jurassic Park", "jungle"], ["Back to the Future", "clock_tower"], ["Rocky", "ring"],
  ["Home Alone", "snow_house"], ["The Matrix", "code_room"], ["Die Hard", "tower"], ["Toy Story", "toy_room"], ["Star Wars", "desert"], ["Psycho", "hill_house"]];

/** Position der Reihe in Kabinen (TARGET = Ziel genau unter dem Strich) */
const pos = (f: number) => {
  if (f <= P1) { const u = Math.max(0, f / P1); return (TARGET - 0.45) * (1 - Math.pow(1 - u, 3)); }
  if (f <= P2) { const u = (f - P1) / (P2 - P1); return TARGET - 0.45 + 0.57 * u * u * (3 - 2 * u); }
  const u = Math.min(1, (f - P2) / (P3 - P2));
  return TARGET + 0.12 * Math.exp(-4 * u) * Math.cos(u * Math.PI * 2) * (1 - u);
};

/** Text als Textur (Titelschild) */
const plateTexture = (title: string, hero: boolean) => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 192;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0E0A10"; g.fillRect(0, 0, 1024, 192);
  g.strokeStyle = hero ? "#FFD23F" : "#B8923A"; g.lineWidth = 10; g.strokeRect(14, 14, 996, 164);
  g.textAlign = "center"; g.textBaseline = "middle";
  let size = 96; g.font = `${size}px 'Arial Black', Arial, sans-serif`;
  while (g.measureText(title.toUpperCase()).width > 900) { size -= 4; g.font = `${size}px 'Arial Black', Arial, sans-serif`; }
  g.fillStyle = hero ? "#FFE15A" : "#F4EEDF"; g.fillText(title.toUpperCase(), 512, 100);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

const Cam: React.FC<{ f: number }> = ({ f }) => {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const push = interpolate(f, [P3 - 6, ROULETTE_F - 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
    const p = camera as THREE.PerspectiveCamera;
    p.fov = 46; p.aspect = size.width / size.height;
    p.position.set(0, 2.1 - push * 0.25, 6.0 - push * 1.8); p.lookAt(0, 1.2 - push * 0.1, 0); p.updateProjectionMatrix();
  }, [camera, size, f]);
  return null;
};

const Bulbs: React.FC<{ w: number; h: number; f: number; hero: boolean; lit: number }> = ({ w, h, f, hero, lit }) => {
  const pts: [number, number][] = [];
  const n = 9, m = 14;
  for (let i = 0; i <= n; i++) pts.push([-w / 2 + (i / n) * w, h]);
  for (let i = 1; i <= m; i++) { pts.push([w / 2, h - (i / m) * h]); pts.push([-w / 2, h - (i / m) * h]); }
  return (
    <>{pts.map(([x, y], k) => {
      const on = lit > 0.5 ? (Math.floor(f / 3) + k) % 2 === 0 || lit > 0.9 : (k + Math.floor(f / 2)) % 3 !== 0;
      return (
        <mesh key={k} position={[x, y, 0.06]}>
          <sphereGeometry args={[0.028, 8, 6]} />
          <meshStandardMaterial color="#FFF4D6" emissive={hero && lit > 0.5 ? "#FFD23F" : "#FFC870"} emissiveIntensity={on ? 3.2 : 0.25} />
        </mesh>
      );
    })}</>
  );
};

/** Samtkordel, durchhängend */
const Rope: React.FC<{ a: [number, number, number]; b: [number, number, number] }> = ({ a, b }) => {
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3((a[0] + b[0]) / 2, a[1] - 0.2, a[2]), new THREE.Vector3(...b)), 24, 0.02, 8), [a, b]);
  return <mesh geometry={g} castShadow><meshStandardMaterial color="#8E1020" roughness={0.7} /></mesh>;
};

/** Marmorboden (Schachbrett, cremefarben/dunkelrot) */
const marble = () => {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d")!;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? "#3A1622" : "#B8A48A"; g.fillRect(x * 64, y * 64, 64, 64); }
  g.strokeStyle = "rgba(255,255,255,0.08)"; g.lineWidth = 1.5;
  for (let i = 0; i < 30; i++) { g.beginPath(); const x = (i * 97) % 256, y = (i * 53) % 256; g.moveTo(x, y); g.bezierCurveTo(x + 20, y + 10, x + 30, y + 40, x + 60, y + 50); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 4); t.anisotropy = 8; return t;
};

const Booth: React.FC<{ x: number; id: string; plate: THREE.Texture; lit: number; hero: boolean; f: number; seed: number }> = ({ x, id, plate, lit, hero, f, seed }) => {
  const W = 1.62, H = 1.72;
  return (
    <group position={[x, 0, 0]}>
      {/* Foyer-Wand: Art-déco-Pfeiler zwischen den Kabinen mit Goldleisten und Wandleuchte, oben ein Goldfächer */}
      <mesh position={[0, 2.3, -0.9]} receiveShadow><boxGeometry args={[SP, 4.6, 0.1]} /><meshStandardMaterial color="#2A1420" roughness={0.6} /></mesh>
      <mesh position={[SP / 2, 2.3, -0.4]} castShadow receiveShadow><boxGeometry args={[SP - W - 0.02, 4.6, 1.0]} /><meshStandardMaterial color="#4A2236" roughness={0.45} /></mesh>
      {[-0.08, 0, 0.08].map((dx) => <mesh key={dx} position={[SP / 2 + dx, 2.3, 0.105]}><boxGeometry args={[0.018, 4.6, 0.01]} /><meshStandardMaterial color="#D8B04A" metalness={0.8} roughness={0.3} emissive="#7A5A10" emissiveIntensity={0.4} /></mesh>)}
      {[0.25, 3.1].map((y) => <mesh key={y} position={[SP / 2, y, 0.11]}><boxGeometry args={[SP - W, 0.05, 0.04]} /><meshStandardMaterial color="#C9A24A" metalness={0.8} roughness={0.3} /></mesh>)}
      <group position={[SP / 2, 1.45, 0.16]}>
        <mesh><cylinderGeometry args={[0.035, 0.02, 0.12, 10]} /><meshStandardMaterial color="#C9A24A" metalness={0.85} roughness={0.25} /></mesh>
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.09, 0.2, 12, 1, true]} /><meshStandardMaterial color="#FFE8C0" emissive="#FFC878" emissiveIntensity={1.8} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 0.16, 0]}><sphereGeometry args={[0.32, 16, 12]} /><meshBasicMaterial color="#FFB860" transparent opacity={0.12} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
      </group>
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (0.1 + (i / 8) * 0.8);
        return <mesh key={i} position={[Math.cos(a) * 0.45, H + 0.62 + Math.sin(a) * 0.45, -0.84]} rotation={[0, 0, a - Math.PI / 2]}><boxGeometry args={[0.03, 0.7, 0.01]} /><meshStandardMaterial color="#D8B04A" metalness={0.8} roughness={0.3} emissive="#7A5A10" emissiveIntensity={0.5} /></mesh>;
      })}
      {/* Absperrung mit Samtkordel vor der Kabine */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * SP / 2, 0, 1.15]}>
          <mesh position={[0, 0.02, 0]} castShadow><cylinderGeometry args={[0.1, 0.12, 0.04, 16]} /><meshStandardMaterial color="#C9A24A" metalness={0.85} roughness={0.25} /></mesh>
          <mesh position={[0, 0.3, 0]} castShadow><cylinderGeometry args={[0.022, 0.022, 0.56, 10]} /><meshStandardMaterial color="#D8B04A" metalness={0.85} roughness={0.25} /></mesh>
          <mesh position={[0, 0.6, 0]} castShadow><sphereGeometry args={[0.05, 14, 10]} /><meshStandardMaterial color="#E8C45A" metalness={0.85} roughness={0.2} /></mesh>
        </group>
      ))}
      <Rope a={[-SP / 2, 0.56, 1.15]} b={[SP / 2, 0.56, 1.15]} />
      {/* Samtvorhang hinten */}
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[-W / 2 + 0.07 + i * 0.135, 1.2, -0.8 + Math.sin(i * 1.7 + seed) * 0.03]} receiveShadow>
          <cylinderGeometry args={[0.075, 0.075, 2.4, 8]} />
          <meshStandardMaterial color={i % 2 ? "#5E0C1A" : "#741224"} roughness={0.9} />
        </mesh>
      ))}
      {/* Goldrahmen mit Marquee-Glühbirnen */}
      <group position={[0, 0.05, 0.1]}>
        {[[0, H, W + 0.08, 0.08], [-W / 2, H / 2, 0.08, H], [W / 2, H / 2, 0.08, H]].map(([px, py, sx, sy], i) => (
          <mesh key={i} position={[px, py, 0]} castShadow><boxGeometry args={[sx, sy, 0.1]} /><meshStandardMaterial color="#B8923A" metalness={0.85} roughness={0.28} /></mesh>
        ))}
        <Bulbs w={W} h={H} f={f + seed * 5} hero={hero} lit={lit} />
      </group>
      {/* Titelschild oben */}
      <mesh position={[0, H + 0.33, 0.12]}><boxGeometry args={[W + 0.1, 0.34, 0.08]} /><meshStandardMaterial color="#0B080C" /></mesh>
      <mesh position={[0, H + 0.33, 0.165]}><planeGeometry args={[W + 0.04, 0.29]} /><meshStandardMaterial map={plate} emissiveMap={plate} emissive="#ffffff" emissiveIntensity={0.9 + lit * 0.6} /></mesh>
      {/* Drehteller: Trommel mit Goldkante, Leuchtring am Boden */}
      <mesh position={[0, 0.11, 0]} castShadow receiveShadow><cylinderGeometry args={[0.78, 0.82, 0.22, 56]} /><meshStandardMaterial color="#141016" roughness={0.25} metalness={0.3} /></mesh>
      <mesh position={[0, 0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.78, 0.016, 8, 64]} /><meshStandardMaterial color="#C9A24A" metalness={0.9} roughness={0.25} /></mesh>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.85, 0.02, 8, 64]} /><meshStandardMaterial color="#fff" emissive={hero && lit > 0.5 ? "#FFC400" : "#5FB8FF"} emissiveIntensity={1.4 + lit * 2.5} /></mesh>
      {/* Film-Miniatur, dreht sich langsam hin und her */}
      <group position={[0, 0.235, 0]} rotation={[0, Math.sin(f / 40 + seed) * 0.35, 0]} scale={1.38 + lit * 0.06}>
        <Diorama id={id} f={f + seed * 17} />
      </group>
    </group>
  );
};

export const Roulette3D: React.FC<{ story: Story }> = ({ story }) => {
  const f = useCurrentFrame();
  const films = useMemo(() => {
    const hero = dioramaFor(story.movie, story.scenes.map((s) => s.setting));
    const o = OTHERS.filter(([t, id]) => id !== hero && !story.movie.toLowerCase().includes(t.toLowerCase()));
    const at = (i: number) => o[i % o.length];
    return [...Array.from({ length: TARGET }, (_, i) => at(i)), [story.movie, hero] as [string, string], at(TARGET), at(TARGET + 1)];
  }, [story.movie, story.scenes]);
  const plates = useMemo(() => films.map(([t], i) => plateTexture(t, i === TARGET)), [films]);
  const floor = useMemo(marble, []);
  const [spot] = useState(() => { const o = new THREE.Object3D(); o.position.set(0, 0.6, 0); return o; });
  const off = SP * pos(f);
  floor.offset.x = off / 2;
  const lit = Math.max(0, Math.min(1, (f - P2 + 4) / 6));
  const lineO = interpolate(f, [P3 + 2, P3 + 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); // Strich weg, sobald gezoomt wird
  const ticks: number[] = [];
  for (let k = 1, last = 0; k <= P2; k++) { const c = Math.floor(pos(k) + 0.5); if (c !== last && k - (ticks[ticks.length - 1] ?? -9) >= 2) { ticks.push(k); last = c; } }
  const titlePop = interpolate(f, [0, 8], [0.6, 1], { extrapolateRight: "clamp", easing: (x) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2) });
  return (
    <AbsoluteFill style={{ background: "#07050A" }}>
      <ThreeCanvas width={1080} height={1920} shadows>
        <Cam f={f} />
        <color attach="background" args={["#1A0A14"]} />
        <fog attach="fog" args={["#2A1220", 6, 14]} />
        <hemisphereLight args={["#FFD9C0", "#2A1018", 1.0]} />
        <directionalLight position={[2.5, 5, 5]} intensity={0.55} color="#FFE8D0" />
        {/* ein Spot auf die Kabine am Zeiger (wirft die Schatten der Miniaturen) */}
        <primitive object={spot} />
        <spotLight position={[0.8, 3.3, 2.6]} target={spot} angle={0.42} penumbra={0.6} intensity={38 + lit * 20} distance={9} decay={1.2} color="#FFF0DA" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.002} shadow-normalBias={0.02} />
        {/* polierter Boden mit Fugen */}
        <mesh position={[-off * 0, -0.05, 0]} receiveShadow><boxGeometry args={[60, 0.1, 8]} /><meshStandardMaterial map={floor} color="#FFFFFF" roughness={0.18} metalness={0.25} /></mesh>
        {/* roter Teppich mit Goldkanten, läuft mit den Kabinen */}
        <group position={[-off, 0, 0]}>
          <mesh position={[80, 0.004, 1.75]} receiveShadow><boxGeometry args={[200, 0.008, 0.9]} /><meshStandardMaterial color="#8E1020" roughness={0.9} /></mesh>
          {[1.3, 2.2].map((z) => <mesh key={z} position={[80, 0.01, z]}><boxGeometry args={[200, 0.01, 0.04]} /><meshStandardMaterial color="#D8B04A" metalness={0.8} roughness={0.3} /></mesh>)}
        </group>
        {/* Glitzer in der Luft */}
        {Array.from({ length: 40 }, (_, i) => {
          const r = (k: number) => { const x = Math.sin(i * 91.7 + k * 13.3) * 43758.5; return x - Math.floor(x); };
          return <mesh key={i} position={[(r(1) - 0.5) * 5, 0.3 + ((r(2) * 3 + f * 0.004 * (0.5 + r(3))) % 3), 1.2 + r(4) * 1.8]}><sphereGeometry args={[0.006 + r(5) * 0.008, 6, 4]} /><meshBasicMaterial color="#FFD890" transparent opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 7 + i))} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>;
        })}
        {/* Decke */}
        <mesh position={[0, 3.45, -0.3]}><boxGeometry args={[60, 0.1, 1.6]} /><meshStandardMaterial color="#0C080E" /></mesh>
        {films.map(([t, id], i) => {
          const x = i * SP - off;
          return Math.abs(x) < 3.6 ? <Booth key={i} x={x} id={id} plate={plates[i]} lit={i === TARGET && lit > 0 ? lit : Math.abs(x) < SP / 2 ? 0.4 : 0} hero={i === TARGET} f={f} seed={i} /> : null;
        })}
              </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 46%, rgba(0,0,0,0.65) 100%)" }} />
      {/* Zeiger: leuchtender roter Strich durch die Mitte, Pfeile oben und unten */}
      <div style={{ opacity: lineO, position: "absolute", left: 537, top: 470, width: 6, height: 1290, background: "#FF2A3A", borderRadius: 3,
        boxShadow: `0 0 12px 3px rgba(255,40,60,${0.7 + 0.3 * lit}), 0 0 40px 8px rgba(255,40,60,0.35)` }} />
      {[470, 1760].map((y, i) => (
        <div key={y} style={{ opacity: lineO, position: "absolute", left: 540 - 26, top: i ? y - 2 : y - 40, width: 0, height: 0, borderLeft: "26px solid transparent", borderRight: "26px solid transparent",
          [i ? "borderBottom" : "borderTop"]: "40px solid #FF2A3A", filter: "drop-shadow(0 0 10px rgba(255,40,60,0.8))" }} />
      ))}
      {/* Titel: Gold mit Kante und Tiefe */}
      <div style={{ position: "absolute", top: 130, width: "100%", textAlign: "center", fontFamily: "Arial Black, sans-serif", lineHeight: 0.95,
        transform: `scale(${titlePop * (1 + 0.06 * lit * Math.max(0, Math.sin((f - P2) / 3)))})` }}>
        <div style={{ fontSize: 76, color: "#F4EEDF", letterSpacing: 14, textShadow: "0 6px 0 #161616, 0 0 24px rgba(255,200,120,0.35)" }}>MOVIE</div>
        <div style={{ fontSize: 132, letterSpacing: 3, background: "linear-gradient(#FFF1A8, #FFD23F 45%, #C98A12)", WebkitBackgroundClip: "text", color: "transparent",
          filter: "drop-shadow(0 8px 0 #3A2406) drop-shadow(0 0 28px rgba(255,190,60,0.45))" }}>ROULETTE</div>
      </div>
      <Audio src={staticFile("sfx/whoosh.wav")} volume={0.5} />
      {ticks.map((k) => <Sequence key={k} from={k} durationInFrames={5}><Audio src={staticFile("sfx/switch_on.wav")} volume={0.3} /></Sequence>)}
      <Sequence from={P2 - 2}><Audio src={staticFile("sfx/tada.wav")} volume={0.5} /></Sequence>
    </AbsoluteFill>
  );
};
