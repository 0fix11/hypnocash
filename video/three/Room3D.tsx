// 3D-Test (ofix 18.12.2026): Low-Poly-Raum mit echtem Licht, Schatten, Nebel und Kamerafahrt.
// Tim bleibt die 2D-Figur (Rig mit Mund, Blinzeln) und wird über dieselbe Kamera in den Raum projiziert.
import React, { useLayoutEffect } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Tim } from "../characters/Cast";
import { blink, breathe, viseme } from "../characters/animate";

export const room3dFrames = 180;
const FOV = 38;

// Kamera: von oben schräg (Totale) langsam runter auf Augenhöhe und ran (Push-in)
const cam = (f: number) => {
  const t = interpolate(f, [0, room3dFrames], [0, 1], { easing: Easing.inOut(Easing.cubic) });
  return {
    pos: new THREE.Vector3(interpolate(t, [0, 1], [3.2, 1.1]), interpolate(t, [0, 1], [4.2, 1.5]), interpolate(t, [0, 1], [7.5, 3.6])),
    look: new THREE.Vector3(interpolate(t, [0, 1], [-0.4, 0]), interpolate(t, [0, 1], [0.6, 1.0]), 0),
  };
};
const makeCam = (f: number, aspect: number) => {
  const c = new THREE.PerspectiveCamera(FOV, aspect, 0.1, 100);
  const { pos, look } = cam(f);
  c.position.copy(pos);
  c.lookAt(look);
  c.updateMatrixWorld();
  return c;
};

const CameraRig: React.FC<{ f: number }> = ({ f }) => {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const p = camera as THREE.PerspectiveCamera;
    const { pos, look } = cam(f);
    p.fov = FOV;
    p.aspect = size.width / size.height;
    p.position.copy(pos);
    p.lookAt(look);
    p.updateProjectionMatrix();
  }, [camera, f, size]);
  return null;
};

const Box: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; rot?: number }> = ({ p, s, c, rot = 0 }) => (
  <mesh position={p} rotation={[0, rot, 0]} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.9} flatShading />
  </mesh>
);

const Scene: React.FC<{ f: number }> = ({ f }) => {
  const flicker = 1 + 0.04 * Math.sin(f * 0.9) * Math.sin(f * 0.37); // Lampe flackert leicht, frame-genau
  return (
    <>
      <color attach="background" args={["#1b1410"]} />
      <fog attach="fog" args={["#1b1410", 6, 16]} />
      <CameraRig f={f} />
      <ambientLight intensity={0.25} color="#8fa3c7" />
      {/* warme Lampe auf dem Tisch */}
      <pointLight position={[-1.6, 1.55, -0.4]} intensity={9 * flicker} distance={9} decay={1.6} color="#ffb35c" castShadow shadow-mapSize={[1024, 1024]} />
      {/* kaltes Mondlicht durchs Fenster */}
      <directionalLight position={[2, 4, -6]} intensity={0.9} color="#9cc4ff" castShadow shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
      {/* Boden mit Dielen */}
      {Array.from({ length: 12 }, (_, i) => (
        <Box key={i} p={[-5.5 + i, -0.05, 0]} s={[0.98, 0.1, 12]} c={i % 2 ? "#6b4428" : "#5e3b22"} />
      ))}
      {/* Rückwand mit Fenster, linke Wand */}
      <Box p={[-2.6, 1.8, -3]} s={[4.8, 3.6, 0.2]} c="#7a5a3c" />
      <Box p={[3.2, 1.8, -3]} s={[3.6, 3.6, 0.2]} c="#7a5a3c" />
      <Box p={[0.7, 0.45, -3]} s={[1.4, 0.9, 0.2]} c="#7a5a3c" />
      <Box p={[0.7, 3.2, -3]} s={[1.4, 0.8, 0.2]} c="#7a5a3c" />
      <mesh position={[0.7, 1.85, -3.05]}>
        <planeGeometry args={[1.4, 1.9]} />
        <meshBasicMaterial color="#2c4b78" />
      </mesh>
      <Box p={[0.7, 1.85, -2.92]} s={[0.08, 1.9, 0.08]} c="#3d2a1a" />
      <Box p={[0.7, 1.85, -2.92]} s={[1.4, 0.08, 0.08]} c="#3d2a1a" />
      <Box p={[-5, 1.8, 0]} s={[0.2, 3.6, 6]} c="#6e5034" />
      {/* Deckenbalken */}
      {[-2, 0, 2].map((z) => <Box key={z} p={[0, 3.55, z]} s={[12, 0.25, 0.3]} c="#3d2a1a" />)}
      {/* Tisch mit Lampe, Kisten, Stuhl */}
      <Box p={[-1.6, 0.75, -0.4]} s={[1.6, 0.1, 0.9]} c="#8a5a33" />
      {[[-2.3, -0.75], [-0.9, -0.75], [-2.3, -0.05], [-0.9, -0.05]].map(([x, z], i) => <Box key={i} p={[x, 0.37, z]} s={[0.1, 0.74, 0.1]} c="#5a3a20" />)}
      <Box p={[-1.6, 0.95, -0.4]} s={[0.12, 0.3, 0.12]} c="#2a2a2a" />
      <mesh position={[-1.6, 1.22, -0.4]}>
        <coneGeometry args={[0.28, 0.3, 12, 1, true]} />
        <meshStandardMaterial color="#ffd9a0" emissive="#ffb35c" emissiveIntensity={1.2 * flicker} side={THREE.DoubleSide} />
      </mesh>
      <Box p={[2.4, 0.35, -1.6]} s={[0.9, 0.7, 0.9]} c="#a0763f" rot={0.3} />
      <Box p={[2.5, 0.95, -1.5]} s={[0.6, 0.5, 0.6]} c="#b5874a" rot={-0.2} />
      <Box p={[1.6, 0.25, 1.4]} s={[0.5, 0.5, 0.5]} c="#9a6c38" rot={0.6} />
      {/* Kontaktschatten unter Tim */}
      <mesh position={[0, 0.011, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.42, 32]} />
        <meshBasicMaterial color="#000" transparent opacity={0.45} />
      </mesh>
    </>
  );
};

export const Room3D: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  // Tim steht bei (0,0,0) und ist 1,5 Einheiten groß: Füße und Kopf durch dieselbe Kamera projizieren
  const c = makeCam(f, width / height);
  const toPx = (v: THREE.Vector3) => { const p = v.clone().project(c); return [(p.x + 1) / 2 * width, (1 - p.y) / 2 * height]; };
  const [fx, fy] = toPx(new THREE.Vector3(0, 0, 0));
  const [, hy] = toPx(new THREE.Vector3(0, 1.5, 0));
  const h = fy - hy, size = (h * 440) / 680; // Rig: Breite size, Höhe size*680/440
  const tim = { expr: "smug" as const, mouth: f > 40 && f < 150 ? viseme(f, 1) : undefined, blink: blink(f, 1), gaze: [-0.4, 0] as [number, number], shift: { head: [0, breathe(f, 1)] as [number, number] } };
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} shadows>
        <Scene f={f} />
      </ThreeCanvas>
      <div style={{ position: "absolute", left: fx - size / 2, top: fy - h, width: size, height: h, display: "flex", alignItems: "flex-end", justifyContent: "center", filter: "brightness(0.92) sepia(0.15)" }}>
        <Tim pose={tim} size={size} />
      </div>
      {/* Vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, transparent 45%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};
