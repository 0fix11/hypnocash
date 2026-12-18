// Movie Roulette (Hook-Idee ofix 18.12.2026): Filmkarten auf leuchtenden Sockeln fahren an einem Zeiger vorbei,
// werden langsamer und bleiben beim Film des Videos stehen. Eigenes Design, nur Filmtitel (keine Plakate, Logos, Figuren).
import React, { useLayoutEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";

export const ROULETTE_F = 78;
const SPIN = 60; // Frames bis zum Stillstand
const SP = 1.35; // Abstand der Karten (m)
const OTHERS = ["Jaws", "Home Alone", "Titanic", "Star Wars", "Die Hard", "Jurassic Park", "Back to the Future", "Rocky", "The Matrix", "E.T.", "Ghostbusters", "Toy Story", "Psycho", "Alien"];
const COLORS = ["#E0B33A", "#C0392B", "#2E86DE", "#27AE60", "#8E44AD", "#E67E22", "#16A085", "#D35400"];

const pos = (f: number, target: number) => {
  const t = Math.min(1, f / SPIN), e = 1 - Math.pow(1 - t, 4); // schnell los, langsam ausrollen
  return target * SP * e;
};

/** Kartenbild als Textur: Farbfeld, Filmrolle, Titel */
const cardTexture = (title: string, color: string, hero: boolean) => {
  const c = document.createElement("canvas"); c.width = 512; c.height = 720;
  const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, color); gr.addColorStop(1, "#1A1218");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 720);
  g.strokeStyle = "#161616"; g.lineWidth = 18; g.strokeRect(9, 9, 494, 702);
  // Filmrolle
  g.fillStyle = "#161616"; g.beginPath(); g.arc(256, 250, 150, 0, Math.PI * 2); g.fill();
  g.fillStyle = hero ? "#FFE15A" : "#E8E2D2"; g.beginPath(); g.arc(256, 250, 128, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#161616";
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; g.beginPath(); g.arc(256 + Math.cos(a) * 78, 250 + Math.sin(a) * 78, 30, 0, Math.PI * 2); g.fill(); }
  g.beginPath(); g.arc(256, 250, 18, 0, Math.PI * 2); g.fill();
  // Titel, umbrechen
  g.fillStyle = "#FFFFFF"; g.textAlign = "center"; g.font = "64px 'Arial Black', Arial, sans-serif";
  const words = title.toUpperCase().split(" "), lines: string[] = [];
  for (const w of words) { const l = lines[lines.length - 1]; if (l && g.measureText(l + " " + w).width < 440) lines[lines.length - 1] = l + " " + w; else lines.push(w); }
  const size = lines.length > 2 ? 52 : 64; g.font = `${size}px 'Arial Black', Arial, sans-serif`;
  g.lineWidth = 10; g.strokeStyle = "#161616";
  lines.forEach((l, i) => { const y = 520 + i * (size + 8) - (lines.length - 1) * (size + 8) / 2; g.strokeText(l, 256, y); g.fillText(l, 256, y); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};

const Cam: React.FC = () => {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const p = camera as THREE.PerspectiveCamera;
    p.fov = 50; p.aspect = size.width / size.height; p.position.set(0, 1.3, 4.0); p.lookAt(0, 1.1, 0); p.updateProjectionMatrix();
  }, [camera, size]);
  return null;
};

const Booth: React.FC<{ x: number; tex: THREE.Texture; lit: number; f: number }> = ({ x, tex, lit, f }) => (
  <group position={[x, 0, 0]}>
    {/* Kabine: Rückwand, Trennwände, Lampe oben */}
    <mesh position={[0, 1.6, -0.75]} receiveShadow><boxGeometry args={[SP, 3.2, 0.1]} /><meshStandardMaterial color="#231A24" roughness={0.9} /></mesh>
    <mesh position={[SP / 2, 1.6, -0.3]} castShadow receiveShadow><boxGeometry args={[0.06, 3.2, 1.0]} /><meshStandardMaterial color="#120D14" /></mesh>
    <mesh position={[0, 2.95, -0.4]}><cylinderGeometry args={[0.12, 0.2, 0.18, 12]} /><meshStandardMaterial color="#111" /></mesh>
    <mesh position={[0, 2.85, -0.4]}><cylinderGeometry args={[0.15, 0.15, 0.02, 12]} /><meshStandardMaterial color="#fff" emissive="#FFE7A0" emissiveIntensity={0.4 + lit * 3} /></mesh>
    <spotLight position={[0, 2.8, 0.2]} angle={0.5} penumbra={0.6} intensity={4 + lit * 30} distance={5} decay={1.4} color="#FFE7C0" />
    {/* Sockel mit Leuchtring */}
    <mesh position={[0, 0.12, 0]} castShadow receiveShadow><cylinderGeometry args={[0.5, 0.56, 0.24, 28]} /><meshStandardMaterial color="#2C2530" roughness={0.5} /></mesh>
    <mesh position={[0, 0.245, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.46, 0.025, 8, 40]} /><meshStandardMaterial color="#9AD7FF" emissive={lit > 0.5 ? "#FFD23F" : "#6FC3FF"} emissiveIntensity={1.5 + lit * 2} /></mesh>
    {/* Karte als Aufsteller, leicht wippend */}
    <group position={[0, 0.98 + lit * 0.06 * Math.sin(f / 4), 0]} rotation={[0, Math.sin(f / 20 + x) * 0.05, 0]}>
      <mesh castShadow><boxGeometry args={[0.86, 1.2, 0.05]} /><meshStandardMaterial color="#161616" /></mesh>
      <mesh position={[0, 0, 0.027]}><planeGeometry args={[0.82, 1.16]} /><meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.25 + lit * 0.5} roughness={0.6} /></mesh>
    </group>
  </group>
);

export const Roulette3D: React.FC<{ movie: string }> = ({ movie }) => {
  const f = useCurrentFrame();
  const films = useMemo(() => {
    const o = OTHERS.filter((t) => !movie.toLowerCase().includes(t.toLowerCase()));
    return [...o.slice(0, 11), movie, ...o.slice(11, 13)];
  }, [movie]);
  const target = films.indexOf(movie);
  const texs = useMemo(() => films.map((t, i) => cardTexture(t, COLORS[i % COLORS.length], t === movie)), [films, movie]);
  const off = pos(f, target);
  const landed = Math.max(0, Math.min(1, (f - SPIN + 4) / 6));
  // Klick bei jeder Karte, die den Zeiger passiert; Tusch beim Stillstand
  const ticks: number[] = [];
  for (let k = 1, last = 0; k <= SPIN; k++) { const c = Math.floor(pos(k, target) / SP + 0.5); if (c !== last) { ticks.push(k); last = c; } }
  return (
    <AbsoluteFill style={{ background: "#0B070D" }}>
      <ThreeCanvas width={1080} height={1920} shadows>
        <Cam />
        <color attach="background" args={["#0B070D"]} />
        <fog attach="fog" args={["#0B070D", 5, 11]} />
        <hemisphereLight args={["#C8B8FF", "#100810", 0.35]} />
        <directionalLight position={[3, 5, 4]} intensity={0.8} castShadow shadow-mapSize={[2048, 2048]} />
        <mesh position={[0, -0.05, 0]} receiveShadow><boxGeometry args={[40, 0.1, 6]} /><meshStandardMaterial color="#1A1420" roughness={0.35} metalness={0.2} /></mesh>
        {films.map((t, i) => <Booth key={t} x={i * SP - off} tex={texs[i]} lit={i === target ? landed : 0} f={f} />)}
        {/* Zeiger: goldener Strich vor der Mitte */}
        <mesh position={[0, 1.15, 0.75]}><boxGeometry args={[0.02, 2.0, 0.02]} /><meshStandardMaterial color="#FFD23F" emissive="#FFC400" emissiveIntensity={2.2} /></mesh>
        <mesh position={[0, 2.18, 0.75]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.09, 0.16, 3]} /><meshStandardMaterial color="#FFD23F" emissive="#FFC400" emissiveIntensity={2} /></mesh>
        <mesh position={[0, 0.12, 0.75]}><coneGeometry args={[0.09, 0.16, 3]} /><meshStandardMaterial color="#FFD23F" emissive="#FFC400" emissiveIntensity={2} /></mesh>
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(0,0,0,0.6) 100%)" }} />
      {/* Titel oben */}
      <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontFamily: "Arial Black, sans-serif", fontSize: 110, letterSpacing: 2, WebkitTextStroke: "6px #161616", paintOrder: "stroke fill",
        transform: `scale(${1 + 0.08 * landed * Math.max(0, Math.sin((f - SPIN) / 3))})` }}>
        <span style={{ color: "#fff" }}>Movie </span><span style={{ color: "#FFD23F" }}>ROULETTE</span>
      </div>
      <Audio src={staticFile("sfx/whoosh.wav")} volume={0.5} />
      {ticks.map((k) => <Sequence key={k} from={k} durationInFrames={5}><Audio src={staticFile("sfx/switch_on.wav")} volume={0.35} /></Sequence>)}
      <Sequence from={SPIN}><Audio src={staticFile("sfx/tada.wav")} volume={0.5} /></Sequence>
    </AbsoluteFill>
  );
};
