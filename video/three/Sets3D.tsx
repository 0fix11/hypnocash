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
import { MORE_SETS } from "./Sets3Db";
import { SceneExtras } from "./Extras2D";
import { BACKS, Backside } from "./Backside3D";
import { StudioStage } from "./Studio3D";
import { LivingRoom, SnowyStreet } from "./Xmas3D";
import { Cinema, Office } from "./Rooms3D";
import { FilmSet as FilmHall } from "./FilmSet3D";
import { StopMotionStage } from "./StopMotion3D";
import { ConstructionSite } from "./Construction3D";
import { MakeupTrailer } from "./MakeupTrailer3D";

/** true = 3D-Sets statt 2D, wo es sie gibt (StoryVideo setzt das aus story.three) */
export const Use3D = createContext(false);

const DIST = 3.4, FOV = 60, SW = 1080, SH = 1920, FEET = 1330;
const K = SH / (2 * DIST * Math.tan((FOV / 2) * Math.PI / 180)); // Pixel pro Meter auf der Spielebene in der Totale
const LIFT = 0.03; // Spielebene knapp über Boden/Teppich
const TILT = 0.2; // Kamera-Neigung nach unten (rad)
const S = 2; // Textur in doppelter Auflösung, damit Close-ups scharf bleiben

/* ---------- Bausteine ---------- */
export type V3 = [number, number, number];
export const Mat: React.FC<{ c: string; e?: string; ei?: number; r?: number; dw?: boolean }> = ({ c, e, ei = 1, r = 0.85, dw = true }) => (
  <meshStandardMaterial color={c} roughness={r} flatShading emissive={e ?? "#000"} emissiveIntensity={e ? ei : 0} depthWrite={dw} />
);
/** floor = Bodenfläche: wird zuerst gezeichnet und schreibt keine Tiefe, damit nichts aus der 2D-Ebene im Boden versinkt
 *  (was im 2D-Bild unter der Fußlinie steht, steht vorn auf dem Boden) */
export const B: React.FC<{ p: V3; s: V3; c: string; ry?: number; rz?: number; e?: string; ei?: number; shadow?: boolean; floor?: number }> = ({ p, s, c, ry = 0, rz = 0, e, ei, shadow = true, floor }) => (
  <mesh position={p} rotation={[0, ry, rz]} castShadow={shadow && floor === undefined} receiveShadow renderOrder={floor === undefined ? 0 : -10 + floor}>
    <boxGeometry args={s} />
    <Mat c={c} e={e} ei={ei} dw={floor === undefined} />
  </mesh>
);
export const Cyl: React.FC<{ p: V3; r: number; h: number; c: string; seg?: number; rx?: number; rz?: number; r2?: number; e?: string; ei?: number }> = ({ p, r, h, c, seg = 10, rx = 0, rz = 0, r2, e, ei }) => (
  <mesh position={p} rotation={[rx, 0, rz]} castShadow receiveShadow>
    <cylinderGeometry args={[r2 ?? r, r, h, seg]} />
    <Mat c={c} e={e} ei={ei} />
  </mesh>
);
export const Cone: React.FC<{ p: V3; r: number; h: number; c: string; seg?: number; e?: string; ei?: number; rx?: number; rz?: number }> = ({ p, r, h, c, seg = 9, e, ei, rx = 0, rz = 0 }) => (
  <mesh position={p} rotation={[rx, 0, rz]} castShadow receiveShadow>
    <coneGeometry args={[r, h, seg]} />
    <Mat c={c} e={e} ei={ei} />
  </mesh>
);
export const Ball: React.FC<{ p: V3; r: number; c: string; e?: string; ei?: number; d?: number }> = ({ p, r, c, e, ei, d = 1 }) => (
  <mesh position={p} castShadow>
    <icosahedronGeometry args={[r, d]} />
    <Mat c={c} e={e} ei={ei} r={0.4} />
  </mesh>
);
/** Satteldach: dreieckiges Prisma entlang x */
export const Roof: React.FC<{ p: V3; w: number; d: number; h: number; c: string }> = ({ p, w, d, h, c }) => {
  const g = useMemo(() => {
    const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]);
    const geo = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
    geo.translate(0, 0, -w / 2);
    geo.rotateY(Math.PI / 2);
    return geo;
  }, [w, d, h]);
  return <mesh position={p} geometry={g} castShadow receiveShadow><Mat c={c} /></mesh>;
};
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Fallender Schnee als instanzierte Flocken, frame-genau */
export const Snow: React.FC<{ f: number; n: number; box: [number, number, number, number, number, number]; size?: number; speed?: number }> = ({ f, n, box, size = 0.025, speed = 0.012 }) => {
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

/* ---------- gemeinsame Teile ---------- */
/** Hauptlicht von rechts vorn mit Schatten: Figuren werfen ihren Schatten nach links hinten */
export const Key: React.FC<{ c?: string; i?: number }> = ({ c = "#FFE2C0", i = 1.8 }) => (
  <directionalLight position={[4.5, 3.4, 2.6]} intensity={i} color={c} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005}
    shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-far={24} />
);
export const Planks: React.FC<{ cs: string[]; w?: number }> = ({ cs, w = 0.5 }) => (
  <>{Array.from({ length: 20 }, (_, i) => <B key={i} p={[-5 + i * w + w / 2, -0.03, -2]} s={[w - 0.01, 0.06, 18]} c={cs[i % cs.length]} floor={0} />)}</>
);
/** Spot mit Ziel in der Szene (target-position allein wirkt nicht, das Ziel muss im Szenengraph hängen) */
export const Spot: React.FC<{ p: V3; to: V3; a: number; i: number; c: string }> = ({ p, to, a, i, c }) => {
  const [t] = useState(() => new THREE.Object3D());
  t.position.set(...to);
  return <><primitive object={t} /><spotLight position={p} target={t} angle={a} penumbra={0.8} intensity={i} distance={9} decay={1.3} color={c} /></>;
};
/** Lichtkegel (sichtbarer Strahl), additiv */
const Beam: React.FC<{ from: V3; to: V3; r: number; c: string; o?: number }> = ({ from, to, r, c, o = 0.12 }) => {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), len = a.distanceTo(b);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.clone().sub(a).normalize());
  const mid = a.clone().add(b).multiplyScalar(0.5);
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[0.05, r, len, 20, 1, true]} />
      <meshBasicMaterial color={c} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/* ---------- Filmset (Halle mit Kulisse, Scheinwerfern, Kamera, Regiestuhl) ---------- */

// lean: Neigung des Bodenschattens (negativ = nach links), passend zur Hauptlichtrichtung des Sets
const RAW_SETS: Partial<Record<Scene["setting"], { C: React.FC<{ f: number }>; swing: number; lean: number }>> = {
  living_room_xmas: { C: LivingRoom, swing: 0.1, lean: -1.6 },
  snowy_street: { C: SnowyStreet, swing: 0.08, lean: -1.4 },
  studio: { C: StudioStage, swing: 0.06, lean: -0.9 },
  film_set: { C: FilmHall, swing: 0.1, lean: -1.4 },
  cinema: { C: Cinema, swing: 0.08, lean: -1.4 },
  office: { C: Office, swing: 0.1, lean: -1.4 },
  makeup_trailer: { C: MakeupTrailer, swing: 0.06, lean: -1.2 },
  stop_motion_stage: { C: StopMotionStage, swing: 0.06, lean: -1.3 },
  construction_site: { C: ConstructionSite, swing: 0.08, lean: -1.4 },
  ...MORE_SETS, // alle übrigen Orte (Sets3Db.tsx)
};
/** Jedes Set zeichnet zusätzlich die Statisten der Szene (scene.extras über ExtrasCtx), ältere Sets dazu eine Rückseite (Backside3D) */
const SETS = Object.fromEntries(Object.entries(RAW_SETS).map(([k, v]) => {
  const Set = v!.C, back = BACKS[k];
  const C: React.FC<{ f: number }> = ({ f }) => <><Set f={f} />{back && <Backside back={back} f={f} />}<SceneExtras f={f} /></>;
  return [k, { ...v!, C }];
})) as typeof RAW_SETS;
export const has3D = (setting: Scene["setting"]) => !!SETS[setting];

/** Kamera: schaut auf den Stage-Punkt look (px) mit Zoom wie die 2D-Kamera, kreist dabei langsam um diesen Punkt */
/** Kamera (Schnitt): yaw = seitlich um den Blickpunkt (Grad, + = von rechts), pitch = Höhe (Grad, − = von unten, + = von oben) */
const CameraRig: React.FC<{ f: number; swing: number; look: [number, number]; zoom: number; roll: number; yaw?: number; pitch?: number }> = ({ f, swing, look, zoom, roll, yaw = 0, pitch = 0 }) => {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const t = Math.min(1, f / 240), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const a = (-0.5 + e) * swing + (yaw * Math.PI) / 180, d = DIST / zoom;
    const X = (look[0] - SW / 2) / K, Y = (FEET - look[1]) / K + LIFT;
    const p = camera as THREE.PerspectiveCamera;
    p.fov = FOV; p.aspect = size.width / size.height; p.near = 0.05; p.far = 200;
    const up = d * Math.tan(Math.max(-0.5, Math.min(1.1, TILT + (pitch * Math.PI) / 180))); // Standard leicht von oben (wie im TikTok)
    p.position.set(X + Math.sin(a) * d, Math.max(0.04, Math.max(0.12, Y) + up), Math.cos(a) * d);
    p.lookAt(X, Math.max(0.12, Y), 0);
    p.rotateZ((roll * Math.PI) / 180);
    p.updateProjectionMatrix();
  }, [camera, f, size, swing, look, zoom, roll, yaw, pitch]);
  return null;
};

/** Wo landet ein Punkt der 2D-Spielebene (px) im Bild? Gleiche Rechnung wie CameraRig + PlayPlane (ohne swing). Für die Bildprüfung im Schnitt. */
export const stageToScreen = (look: [number, number], zoom: number, yaw: number, pitch: number, roll: number, pt: [number, number]): [number, number] => {
  const a = (yaw * Math.PI) / 180, d = DIST / zoom;
  const X = (look[0] - SW / 2) / K, Y = (FEET - look[1]) / K + LIFT;
  const cam = new THREE.PerspectiveCamera(FOV, SW / SH, 0.05, 200);
  const up = d * Math.tan(Math.max(-0.5, Math.min(1.1, TILT + (pitch * Math.PI) / 180)));
  cam.position.set(X + Math.sin(a) * d, Math.max(0.04, Math.max(0.12, Y) + up), Math.cos(a) * d);
  cam.lookAt(X, Math.max(0.12, Y), 0);
  cam.rotateZ((roll * Math.PI) / 180);
  cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const r = Math.abs(a) > Math.PI / 2 ? a - Math.sign(a) * Math.PI : a;
  const lx = (pt[0] - SW / 2) / K - X, ly = (FEET - pt[1]) / K + LIFT;
  const v = new THREE.Vector3(X + lx * Math.cos(r), ly, -lx * Math.sin(r)).project(cam);
  return [((v.x + 1) / 2) * SW, ((1 - v.y) / 2) * SH];
};

/** Spielebene im Raum: Textur aus der 2D-Ebene, wirft Schatten in Form der Figuren */
const PlayPlane: React.FC<{ tex: THREE.CanvasTexture; rotY?: number; px?: number }> = ({ tex, rotY = 0, px = 0 }) => {
  const m = useMemo(() => ({
    mat: new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.02, depthTest: false /* Figuren nie von Kulisse verdeckt (Gegenschuss) */, side: THREE.DoubleSide, roughness: 1, emissive: new THREE.Color("#ffffff"), emissiveMap: tex, emissiveIntensity: 0.5 }),
  }), [tex]);
  return (
    // dreht sich zur Kamera (Pappaufsteller-Prinzip): Figuren bleiben lesbar, die 3D-Kulisse dahinter zeigt den neuen Winkel
    // Drehpunkt = Blickpunkt, damit die Kamera ihr Ziel trifft; Gegenschuss (|yaw|>90): Vorderseite bleibt zur Kamera (nicht gespiegelt)
    <group position={[px, 0, 0]} rotation={[0, Math.abs(rotY) > Math.PI / 2 ? rotY - Math.sign(rotY) * Math.PI : rotY, 0]}>
      <mesh position={[-px, (FEET - SH / 2) / K + LIFT, 0]} material={m.mat} renderOrder={10}>
        <planeGeometry args={[SW / K, SH / K]} />
      </mesh>
    </group>
  );
};

/** Bodenschatten in Figurenform (wie im TikTok): Silhouette der Spielebene flach auf dem Boden, nach hinten gekippt und zur Seite geneigt */
const DropShadow: React.FC<{ tex: THREE.Texture; lean: number }> = ({ tex, lean }) => {
  const g = useMemo(() => {
    const geo = new THREE.PlaneGeometry(SW / K, SH / K, 1, 1);
    geo.translate(0, (FEET - SH / 2) / K, 0); // Fußlinie auf y=0
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + lean * y); p.setY(i, y * 0.4); }
    geo.rotateX(-Math.PI / 2); // Kopf zeigt nach hinten (-z)
    return geo;
  }, [lean]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, color: "#000", transparent: true, opacity: 0.55, depthWrite: false }), [tex]);
  return <mesh geometry={g} material={mat} position={[0, 0.036, 0]} renderOrder={1} />;
};

/** Nach dem Laden der neuen Textur noch einmal rendern, dann erst das Bild freigeben */
const Refresh: React.FC<{ ver: number; onDone: () => void }> = ({ ver, onDone }) => {
  const { advance } = useThree();
  useEffect(() => { if (ver) { advance(performance.now()); onDone(); } }, [ver, advance, onDone]);
  return null;
};

/** Ganze Einstellung in 3D: Set + Spielebene (play = Requisiten und Figuren in Stage-Koordinaten) */
export const Stage3D: React.FC<{ setting: Scene["setting"]; look: [number, number]; zoom: number; roll: number; play: React.ReactNode; yaw?: number; pitch?: number; ground?: string }> = ({ setting, look, zoom, roll, play, yaw = 0, pitch = 0, ground }) => {
  const f = useCurrentFrame();
  const set = SETS[setting]!;
  const cap = useRef<HTMLDivElement>(null);
  const { delayRender, continueRender } = useDelayRender();
  const [tex] = useState(() => {
    const c = document.createElement("canvas"); c.width = SW * S; c.height = SH * S;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  });
  const [shadow] = useState(() => {
    const c = document.createElement("canvas"); c.width = SW / 2; c.height = SH / 2;
    return new THREE.CanvasTexture(c);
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
      const sc = shadow.image as HTMLCanvasElement, sg = sc.getContext("2d")!;
      sg.clearRect(0, 0, sc.width, sc.height); sg.filter = "brightness(0) blur(5px)"; sg.drawImage(img, 0, 0, sc.width, sc.height); sg.filter = "none";
      shadow.needsUpdate = true;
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
        <CameraRig f={f} swing={set.swing} look={look} zoom={zoom} roll={roll} yaw={yaw} pitch={pitch} />
        <set.C f={f} />
        {/* Auffangboden unter jedem Set (Schnitt): wo der Set-Boden vor der Kamera endet, kein schwarzer Streifen am Bildrand */}
        {ground && <mesh rotation-x={-Math.PI / 2} position={[0, -0.12, 0]} receiveShadow><planeGeometry args={[600, 600]} /><meshStandardMaterial color={ground} roughness={1} /></mesh>}
        <PlayPlane tex={tex} rotY={(yaw * Math.PI) / 180} px={(look[0] - SW / 2) / K} />
        <DropShadow tex={shadow} lean={set.lean} />
        <Refresh ver={ver} onDone={onDone} />
      </ThreeCanvas>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 48%, transparent 50%, rgba(0,0,0,0.45) 100%)" }} />
    </div>
  );
};
