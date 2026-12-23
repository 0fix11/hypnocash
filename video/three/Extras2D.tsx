// Statisten im Stil unserer 2D-Figuren (dicke Kontur, flache Farben, große Augen), als Bildkarten im 3D-Set.
// Generische Tierfiguren: Filmcrew (Kappe, T-Shirt, Kopfhörer) und Marktleute (Gewand, Kopftuch). Eigene Gestaltung.
// Die Karte dreht sich immer zur Kamera (Sprite), so sind die Figuren aus jedem Winkel lesbar.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useThree } from "@react-three/fiber";
// @ts-expect-error react-dom/server hat hier keine Typen (@types/react-dom fehlt), die Funktion ist da
import { renderToStaticMarkup } from "react-dom/server";
import { useDelayRender } from "remotion";
import * as THREE from "three";
import { OUT, darken } from "../characters/parts";
import type { V3 } from "./Sets3D";

type Ear = "dog" | "cat" | "mouse";
export type Animal = { fur: string; muzzle: string; ear: Ear };
export const ANIMALS: Animal[] = [
  { fur: "#9A7B5B", muzzle: "#E9D7BE", ear: "dog" },
  { fur: "#8E8E96", muzzle: "#E4E4E8", ear: "cat" },
  { fur: "#C9A27A", muzzle: "#F3E3CC", ear: "mouse" },
  { fur: "#5E4A3C", muzzle: "#C9B095", ear: "dog" },
  { fur: "#E0B070", muzzle: "#F8E8CC", ear: "cat" },
  { fur: "#B5B5B5", muzzle: "#F0F0F0", ear: "mouse" },
];
const L = { stroke: OUT, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const SICK = "#8DBA5A";

type Eyes = "open" | "wide" | "half" | "closed";
type Mouth = "flat" | "o" | "wavy" | "smile";
type HeadProps = { x: number; y: number; r: number; a: Animal; sick?: boolean; eyes: Eyes; mouth: Mouth; cap?: string; phones?: boolean; towel?: boolean; cloth?: string; beanie?: string; tilt?: number };

const Head: React.FC<HeadProps> = ({ x, y, r, a, sick, eyes, mouth, cap, phones, towel, cloth, beanie, tilt = 0 }) => {
  const ex = r * 0.38, ey = y - r * 0.05;
  const ear = darken(a.fur, 0.8);
  return (
    <g transform={`rotate(${tilt} ${x} ${y})`}>
      {a.ear === "dog" && [-1, 1].map((d) => <ellipse key={d} cx={x + d * r * 0.95} cy={y + r * 0.05} rx={r * 0.3} ry={r * 0.62} transform={`rotate(${d * 18} ${x + d * r * 0.95} ${y})`} fill={ear} {...L} />)}
      {a.ear === "cat" && [-1, 1].map((d) => <path key={d} d={`M${x + d * r * 0.25} ${y - r * 0.85} L${x + d * r * 0.85} ${y - r * 1.25} L${x + d * r * 0.92} ${y - r * 0.45} Z`} fill={ear} {...L} />)}
      {a.ear === "mouse" && [-1, 1].map((d) => <circle key={d} cx={x + d * r * 0.82} cy={y - r * 0.72} r={r * 0.48} fill={ear} {...L} />)}
      <circle cx={x} cy={y} r={r} fill={a.fur} {...L} />
      {sick && <circle cx={x} cy={y} r={r - 3} fill={SICK} opacity={0.45} />}
      <ellipse cx={x} cy={y + r * 0.42} rx={r * 0.48} ry={r * 0.32} fill={sick ? "#D6E3B0" : a.muzzle} {...L} strokeWidth={4} />
      <ellipse cx={x} cy={y + r * 0.26} rx={r * 0.13} ry={r * 0.09} fill={OUT} />
      {[-1, 1].map((d) => {
        const cx = x + d * ex;
        if (eyes === "closed") return <path key={d} d={`M${cx - r * 0.17} ${ey} Q${cx} ${ey + r * 0.14} ${cx + r * 0.17} ${ey}`} fill="none" {...L} strokeWidth={5} />;
        const er = eyes === "wide" ? r * 0.24 : r * 0.2;
        return (
          <g key={d}>
            <circle cx={cx} cy={ey} r={er} fill="#FFF" {...L} strokeWidth={4} />
            <circle cx={cx} cy={ey + (eyes === "half" ? er * 0.35 : 0)} r={eyes === "wide" ? er * 0.35 : er * 0.5} fill={OUT} />
            {eyes === "half" && <path d={`M${cx - er} ${ey} A${er} ${er} 0 0 1 ${cx + er} ${ey} Z`} fill={sick ? "#9DB86E" : darken(a.fur, 0.9)} {...L} strokeWidth={4} />}
          </g>
        );
      })}
      {sick && [-1, 1].map((d) => <path key={`b${d}`} d={`M${x + d * ex - r * 0.18} ${ey + r * 0.28} Q${x + d * ex} ${ey + r * 0.4} ${x + d * ex + r * 0.18} ${ey + r * 0.28}`} stroke="#5F7A3A" strokeWidth={4} fill="none" />)}
      {mouth === "flat" && <path d={`M${x - r * 0.15} ${y + r * 0.55} H${x + r * 0.15}`} {...L} strokeWidth={4} />}
      {mouth === "smile" && <path d={`M${x - r * 0.18} ${y + r * 0.52} Q${x} ${y + r * 0.66} ${x + r * 0.18} ${y + r * 0.52}`} fill="none" {...L} strokeWidth={4} />}
      {mouth === "o" && <ellipse cx={x} cy={y + r * 0.58} rx={r * 0.11} ry={r * 0.14} fill="#7A2A2A" {...L} strokeWidth={4} />}
      {mouth === "wavy" && <path d={`M${x - r * 0.2} ${y + r * 0.58} q${r * 0.07} -${r * 0.08} ${r * 0.13} 0 t${r * 0.13} 0 t${r * 0.13} 0`} fill="none" {...L} strokeWidth={4} />}
      {sick && <path d={`M${x + r * 0.75} ${y - r * 0.5} q${r * 0.1} ${r * 0.18} 0 ${r * 0.26} q-${r * 0.1} -${r * 0.08} 0 -${r * 0.26} Z`} fill="#BFE6FF" {...L} strokeWidth={3} />}
      {towel && (
        <g>
          <rect x={x - r * 0.78} y={y - r * 0.78} width={r * 1.56} height={r * 0.36} rx={r * 0.12} fill="#FFFFFF" {...L} strokeWidth={4} />
          <path d={`M${x - r * 0.4} ${y - r * 0.7} v${r * 0.22} M${x + r * 0.2} ${y - r * 0.7} v${r * 0.22}`} stroke="#9AB8D0" strokeWidth={3} />
        </g>
      )}
      {cap && !towel && (
        <g>
          <path d={`M${x - r * 0.9} ${y - r * 0.35} Q${x - r * 0.85} ${y - r * 1.05} ${x} ${y - r * 1.05} Q${x + r * 0.85} ${y - r * 1.05} ${x + r * 0.9} ${y - r * 0.35} Z`} fill={cap} {...L} />
          <path d={`M${x + r * 0.2} ${y - r * 0.4} Q${x + r * 1.2} ${y - r * 0.5} ${x + r * 1.35} ${y - r * 0.3} L${x + r * 0.85} ${y - r * 0.3} Z`} fill={darken(cap, 0.8)} {...L} strokeWidth={5} />
        </g>
      )}
      {cloth && (
        <g>
          <path d={`M${x - r * 1.02} ${y - r * 0.2} Q${x - r} ${y - r * 1.15} ${x} ${y - r * 1.12} Q${x + r} ${y - r * 1.15} ${x + r * 1.02} ${y - r * 0.2} L${x + r * 1.05} ${y + r * 0.9} L${x + r * 0.78} ${y + r * 0.9} Q${x + r * 0.8} ${y - r * 0.5} ${x} ${y - r * 0.62} Q${x - r * 0.8} ${y - r * 0.5} ${x - r * 0.78} ${y + r * 0.9} L${x - r * 1.05} ${y + r * 0.9} Z`} fill={cloth} {...L} />
          <path d={`M${x - r * 0.8} ${y - r * 0.55} Q${x} ${y - r * 0.8} ${x + r * 0.8} ${y - r * 0.55}`} stroke={darken(cloth, 0.7)} strokeWidth={8} fill="none" />
        </g>
      )}
      {beanie && (
        <g>
          <path d={`M${x - r * 0.95} ${y - r * 0.3} Q${x - r * 0.95} ${y - r * 1.2} ${x} ${y - r * 1.2} Q${x + r * 0.95} ${y - r * 1.2} ${x + r * 0.95} ${y - r * 0.3} Z`} fill={beanie} {...L} />
          <rect x={x - r} y={y - r * 0.5} width={r * 2} height={r * 0.32} rx={r * 0.12} fill={darken(beanie, 0.8)} {...L} strokeWidth={5} />
          <circle cx={x} cy={y - r * 1.25} r={r * 0.2} fill="#FFFFFF" {...L} strokeWidth={4} />
        </g>
      )}
      {phones && (
        <g>
          <path d={`M${x - r * 0.95} ${y - r * 0.1} Q${x - r * 0.95} ${y - r * 1.25} ${x} ${y - r * 1.25} Q${x + r * 0.95} ${y - r * 1.25} ${x + r * 0.95} ${y - r * 0.1}`} fill="none" stroke={OUT} strokeWidth={9} />
          {[-1, 1].map((d) => <rect key={d} x={x + d * r * 0.98 - r * 0.2} y={y - r * 0.32} width={r * 0.4} height={r * 0.55} rx={r * 0.14} fill="#2A2A30" {...L} strokeWidth={4} />)}
        </g>
      )}
    </g>
  );
};

/** Arm als dicke Linie mit Kontur */
const Arm: React.FC<{ d: string; c: string }> = ({ d, c }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={OUT} strokeWidth={30} />
    <path d={d} stroke={c} strokeWidth={18} />
  </g>
);
const Hand: React.FC<{ x: number; y: number; a: Animal }> = ({ x, y, a }) => <circle cx={x} cy={y} r={12} fill={a.fur} {...L} strokeWidth={5} />;

const Bucket: React.FC<{ x: number; y: number; c?: string; s?: number }> = ({ x, y, c = "#F2C230", s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30 -40 Q0 -78 30 -40" fill="none" stroke={OUT} strokeWidth={5} />
    <path d="M-32 -40 L32 -40 L24 14 L-24 14 Z" fill={c} {...L} />
    <ellipse cx={0} cy={-40} rx={32} ry={8} fill={darken(c, 0.7)} {...L} strokeWidth={4} />
  </g>
);

export type ExtraKind = "lying" | "sit" | "bucket" | "watch" | "recoil" | "amazed" | "point" | "run" | "cheer";
export type ExtraLook = { a: Animal; shirt: string; crew?: boolean; cap?: string; phones?: boolean; cloth?: string; blanket?: string; coat?: boolean; beanie?: string; scarf?: string };

/** Stehende/sitzende Figur, viewBox 0 0 240 340, Füße bei y = 335 */
const Standing: React.FC<{ k: Exclude<ExtraKind, "lying">; l: ExtraLook }> = ({ k, l }) => {
  const sick = k === "bucket" || k === "sit";
  const long = !l.crew && !l.coat; // Marktleute: langes Gewand; Wintermantel endet am Knie
  const lean = k === "recoil" ? -9 : k === "bucket" ? 14 : k === "run" ? 12 : 0;
  const headY = k === "sit" ? 150 : k === "bucket" ? 108 : 82;
  const eyes: Eyes = sick ? (k === "sit" ? "half" : "closed") : k === "cheer" ? "closed" : k === "watch" || k === "point" ? "open" : "wide";
  const mouth: Mouth = sick ? "wavy" : k === "watch" ? "flat" : k === "point" || k === "cheer" ? "smile" : "o";
  const bodyTop = headY + 40, feet = 335;
  const torso = k === "sit"
    ? `M78 ${bodyTop} Q70 ${bodyTop + 60} 76 ${bodyTop + 105} H164 Q170 ${bodyTop + 60} 162 ${bodyTop} Q120 ${bodyTop - 14} 78 ${bodyTop} Z`
    : l.coat ? `M80 ${bodyTop} Q68 ${bodyTop + 90} 70 ${bodyTop + 150} H170 Q172 ${bodyTop + 90} 160 ${bodyTop} Q120 ${bodyTop - 14} 80 ${bodyTop} Z`
    : `M80 ${bodyTop} Q${long ? 64 : 72} ${bodyTop + 90} ${long ? 62 : 76} ${long ? feet - 30 : bodyTop + 120} H${long ? 178 : 164} Q${long ? 176 : 168} ${bodyTop + 90} 160 ${bodyTop} Q120 ${bodyTop - 14} 80 ${bodyTop} Z`;
  const sh = { l: [86, bodyTop + 16], r: [154, bodyTop + 16] };
  const arms: Record<string, [string, string, [number, number], [number, number]]> = {
    watch: [`M${sh.l[0]} ${sh.l[1]} L104 ${bodyTop + 58} L150 ${bodyTop + 48}`, `M${sh.r[0]} ${sh.r[1]} L136 ${bodyTop + 62} L92 ${bodyTop + 54}`, [150, bodyTop + 48], [92, bodyTop + 54]],
    recoil: [`M${sh.l[0]} ${sh.l[1]} L60 ${bodyTop + 10} L52 ${bodyTop - 30}`, `M${sh.r[0]} ${sh.r[1]} L178 ${bodyTop + 6} L186 ${bodyTop - 32}`, [52, bodyTop - 30], [186, bodyTop - 32]],
    amazed: [`M${sh.l[0]} ${sh.l[1]} L50 ${bodyTop - 30} L44 ${bodyTop - 80}`, `M${sh.r[0]} ${sh.r[1]} L190 ${bodyTop - 30} L196 ${bodyTop - 80}`, [44, bodyTop - 80], [196, bodyTop - 80]],
    run: [`M${sh.l[0]} ${sh.l[1]} L66 ${bodyTop + 44} L82 ${bodyTop + 84}`, `M${sh.r[0]} ${sh.r[1]} L180 ${bodyTop + 40} L200 ${bodyTop + 4}`, [82, bodyTop + 84], [200, bodyTop + 4]],
    cheer: [`M${sh.l[0]} ${sh.l[1]} L62 ${bodyTop - 40} L76 ${bodyTop - 92}`, `M${sh.r[0]} ${sh.r[1]} L178 ${bodyTop - 40} L164 ${bodyTop - 92}`, [76, bodyTop - 92], [164, bodyTop - 92]],
    point: [`M${sh.l[0]} ${sh.l[1]} L70 ${bodyTop + 70} L74 ${bodyTop + 100}`, `M${sh.r[0]} ${sh.r[1]} L196 ${bodyTop + 2} L230 ${bodyTop - 10}`, [74, bodyTop + 100], [230, bodyTop - 10]],
    bucket: [`M${sh.l[0]} ${sh.l[1]} L96 ${bodyTop + 80} L112 ${bodyTop + 118}`, `M${sh.r[0]} ${sh.r[1]} L150 ${bodyTop + 80} L132 ${bodyTop + 118}`, [112, bodyTop + 118], [132, bodyTop + 118]],
    sit: [`M${sh.l[0]} ${sh.l[1]} L84 ${bodyTop + 70} L118 ${bodyTop + 96}`, `M${sh.r[0]} ${sh.r[1]} L156 ${bodyTop + 70} L124 ${bodyTop + 96}`, [118, bodyTop + 96], [124, bodyTop + 96]],
  };
  const [al, ar, hl, hr] = arms[k];
  return (
    <g transform={`rotate(${lean} 120 ${feet})`}>
      {/* Beine */}
      {k === "sit" ? (
        <>
          <rect x={50} y={feet - 70} width={140} height={70} rx={6} fill="#8A5A30" {...L} />
          <path d={`M80 ${bodyTop + 100} L72 ${feet - 72} M160 ${bodyTop + 100} L168 ${feet - 72}`} stroke={OUT} strokeWidth={0} />
          {[96, 144].map((x) => <g key={x}><rect x={x - 16} y={bodyTop + 90} width={32} height={feet - 70 - bodyTop - 90 + 40} rx={12} fill="#4A4A55" {...L} /><ellipse cx={x} cy={feet - 6} rx={22} ry={10} fill={darken(l.a.fur, 0.8)} {...L} strokeWidth={4} /></g>)}
        </>
      ) : !long ? (
        [100, 140].map((x) => <g key={x} transform={k === "run" ? `rotate(${x < 120 ? 28 : -24} ${x} ${bodyTop + 112})` : undefined}><rect x={x - 15} y={bodyTop + 110} width={30} height={feet - bodyTop - 118} rx={10} fill="#4A4A55" {...L} /><ellipse cx={x} cy={feet - 6} rx={22} ry={10} fill={darken(l.a.fur, 0.8)} {...L} strokeWidth={4} /></g>)
      ) : (
        [100, 140].map((x) => <ellipse key={x} cx={x} cy={feet - 8} rx={22} ry={10} fill={darken(l.a.fur, 0.8)} {...L} strokeWidth={4} />)
      )}
      <path d={torso} fill={l.shirt} {...L} />
      {l.crew && k !== "sit" && <text x={120} y={bodyTop + 66} textAnchor="middle" fontFamily="Arial Black, Arial" fontWeight={900} fontSize={22} fill="#FFFFFF" stroke={OUT} strokeWidth={2}>CREW</text>}
      {long && <path d={`M86 ${bodyTop + 70} H154`} stroke={darken(l.shirt, 0.7)} strokeWidth={12} />}
      {l.coat && k !== "sit" && <g><path d={`M120 ${bodyTop + 4} V${bodyTop + 148}`} stroke={darken(l.shirt, 0.65)} strokeWidth={4} />{[30, 62, 94, 126].map((y) => <circle key={y} cx={130} cy={bodyTop + y} r={5} fill={darken(l.shirt, 0.6)} />)}</g>}
      {l.scarf && <g><path d={`M84 ${bodyTop - 2} Q120 ${bodyTop + 18} 156 ${bodyTop - 2} L156 ${bodyTop + 14} Q120 ${bodyTop + 34} 84 ${bodyTop + 14} Z`} fill={l.scarf} {...L} strokeWidth={5} /><path d={`M138 ${bodyTop + 16} L146 ${bodyTop + 78} L128 ${bodyTop + 80} L124 ${bodyTop + 20} Z`} fill={l.scarf} {...L} strokeWidth={5} /><path d={`M128 ${bodyTop + 66} H146`} stroke="#FFFFFF" strokeWidth={5} /></g>}
      {l.blanket && <path d={`M70 ${bodyTop - 4} Q120 ${bodyTop - 22} 170 ${bodyTop - 4} L178 ${bodyTop + 100} Q120 ${bodyTop + 116} 62 ${bodyTop + 100} Z`} fill={l.blanket} {...L} />}
      {l.blanket && [0, 1, 2].map((i) => <path key={i} d={`M${66 + i * 2} ${bodyTop + 20 + i * 30} H${174 - i * 2}`} stroke="#F4EAD5" strokeWidth={6} />)}
      <Arm d={al} c={l.blanket ?? l.shirt} />
      <Arm d={ar} c={l.blanket ?? l.shirt} />
      {k === "bucket" && <Bucket x={122} y={bodyTop + 150} />}
      <Hand x={hl[0]} y={hl[1]} a={l.a} />
      <Hand x={hr[0]} y={hr[1]} a={l.a} />
      <Head x={120} y={headY} r={44} a={l.a} sick={sick} eyes={eyes} mouth={mouth} cap={l.cap} phones={l.phones} towel={sick} cloth={l.cloth} beanie={l.beanie} tilt={k === "sit" ? -10 : 0} />
    </g>
  );
};

/** Liegt krank auf dem Feldbett unter einer Decke, Kopf auf dem Kissen, Eimer daneben. viewBox 0 0 420 240 */
const Lying: React.FC<{ l: ExtraLook }> = ({ l }) => (
  <g>
    {/* Feldbett */}
    {[[60, 200, 110, 150], [110, 200, 60, 150], [320, 200, 370, 150], [370, 200, 320, 150]].map(([a, b, c, d], i) => <path key={i} d={`M${a} ${b + 30} L${c} ${d}`} stroke={OUT} strokeWidth={14} strokeLinecap="round" />)}
    {[[60, 200, 110, 150], [110, 200, 60, 150], [320, 200, 370, 150], [370, 200, 320, 150]].map(([a, b, c, d], i) => <path key={`i${i}`} d={`M${a} ${b + 30} L${c} ${d}`} stroke="#8A5A30" strokeWidth={6} strokeLinecap="round" />)}
    <rect x={30} y={138} width={370} height={26} rx={10} fill="#EDE6D6" {...L} />
    {/* Kissen und Kopf */}
    <ellipse cx={82} cy={128} rx={54} ry={22} fill="#FFFFFF" {...L} />
    {/* Decke über dem Körper (Wölbung), Arm hängt heraus */}
    <path d="M118 148 Q130 76 220 84 Q300 90 330 116 Q368 120 392 146 Z" fill={l.blanket ?? "#C0392B"} {...L} />
    {[160, 220, 280, 340].map((x) => <path key={x} d={`M${x} ${x < 200 ? 98 : x > 320 ? 128 : 90} L${x - 6} 146`} stroke="#F4EAD5" strokeWidth={8} />)}
    <Arm d="M190 138 Q196 170 188 196" c={l.shirt} />
    <Hand x={188} y={200} a={l.a} />
    <Head x={92} y={94} r={44} a={l.a} sick eyes="closed" mouth="wavy" towel tilt={-18} />
    <Bucket x={250} y={222} c="#3A8FD8" s={0.8} />
  </g>
);

const svgOf = (kind: ExtraKind, l: ExtraLook) => {
  const lying = kind === "lying";
  const [w, h] = lying ? [420, 240] : [240, 340];
  return renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width={w * 2} height={h * 2} viewBox={`${lying ? 0 : -10} ${lying ? 0 : -20} ${w + (lying ? 0 : 20)} ${h + (lying ? 0 : 20)}`}>
      {lying ? <Lying l={l} /> : <Standing k={kind} l={l} />}
    </svg>,
  );
};

const CACHE = new Map<string, THREE.Texture>();
const LOADING = new Map<string, Promise<THREE.Texture>>();
/** Jede Figur (Aussehen + Haltung) nur einmal zeichnen, auch wenn viele gleichzeitig darauf warten */
const load = (svg: string) => {
  if (!LOADING.has(svg)) LOADING.set(svg, new Promise<THREE.Texture>((ok, bad) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
      c.getContext("2d")!.drawImage(img, 0, 0);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1;
      CACHE.set(svg, t); ok(t);
    };
    img.onerror = bad;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }));
  return LOADING.get(svg)!;
};

/** Statist als Bildkarte. h = Höhe in Metern (Figur ≈ 1,3 m, liegend ≈ 0,75 m). */
export const Extra: React.FC<{ p: V3; kind: ExtraKind; l: ExtraLook; h?: number; f: number; i: number }> = ({ p, kind, l, h, f, i }) => {
  const lying = kind === "lying";
  const H = h ?? (lying ? 0.8 : 1.3);
  const W = lying ? (H * 420) / 240 : (H * 260) / 360;
  const svg = useMemo(() => svgOf(kind, l), [kind, l]);
  const [tex, setTex] = useState<THREE.Texture | null>(() => CACHE.get(svg) ?? null);
  const { delayRender, continueRender } = useDelayRender();
  const { advance } = useThree();
  const pending = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (CACHE.has(svg)) { setTex(CACHE.get(svg)!); return; }
    const handle = delayRender("Statist zeichnen");
    load(svg).then((t) => { pending.current = handle; setTex(t); }, () => { console.error("Statist konnte nicht gezeichnet werden"); continueRender(handle); });
  }, [svg, delayRender, continueRender]);
  // erst weitermachen, wenn die Karte mit Textur einmal gezeichnet ist (sonst fehlt sie im Bild)
  useEffect(() => { if (tex && pending.current !== null) { advance(performance.now()); continueRender(pending.current); pending.current = null; } }, [tex, advance, continueRender]);
  // leichte Bewegung: Kranke atmen, Zuschauer wippen. Reaktionen (f = Bild seit Szenenbeginn):
  // recoil weicht in den ersten 0,6 s einen halben Meter zurück, run läuft vom Bildrand weg nach außen, cheer springt
  const bob = lying ? 0 : kind === "cheer" ? Math.abs(Math.sin(f / 5 + i * 1.3)) * 0.14 : kind === "run" ? Math.abs(Math.sin(f / 2.6 + i)) * 0.06
    : Math.sin(f / (kind === "bucket" || kind === "sit" ? 26 : 9) + i * 1.7) * (kind === "amazed" || kind === "recoil" ? 0.03 : 0.012);
  const breathe = 1 + Math.sin(f / 22 + i) * 0.012;
  const out = p[0] < 0 ? -1 : 1; // nach außen
  const back = kind === "recoil" ? 0.5 * (1 - Math.pow(1 - Math.min(1, Math.max(0, (f - 6) / 18)), 3)) : 0;
  const run = kind === "run" ? Math.max(0, f - 4) * 0.045 : 0;
  const pos: V3 = [p[0] + out * (run + back * 0.4), p[1], p[2] - back];
  const flip = kind === "run" && out < 0 ? -1 : 1; // Läufer schaut in Laufrichtung
  return (
    <group position={pos}>
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[W * 0.36, 20]} />
        <meshBasicMaterial color="#000" transparent opacity={0.22} depthWrite={false} />
      </mesh>
      {tex && (
        <sprite position={[0, H / 2 + bob, 0]} scale={[W * flip, H * breathe, 1]}>
          <spriteMaterial map={tex} alphaTest={0.5} transparent={false} /> {/* ohne transparent: Mischen kostet mit Software-GL (GitHub) ~0,8 s pro Bild */}
        </sprite>
      )}
    </group>
  );
};

/** Fertige Looks */
export const CREW: ExtraLook[] = [
  { a: ANIMALS[0], shirt: "#3A6FB0", crew: true, cap: "#E8C547", blanket: "#C0392B" },
  { a: ANIMALS[1], shirt: "#2F2F38", crew: true, phones: true, blanket: "#2E6DB4" },
  { a: ANIMALS[2], shirt: "#C8553D", crew: true, cap: "#2F2F38", blanket: "#7A3E8C" },
  { a: ANIMALS[3], shirt: "#E8E2D4", crew: true, phones: true, blanket: "#C0392B" },
  { a: ANIMALS[4], shirt: "#4E7A3E", crew: true, cap: "#C0392B", blanket: "#2E6DB4" },
];
export const LOCALS: ExtraLook[] = [
  { a: ANIMALS[5], shirt: "#F1E7D0", cloth: "#F4F1EA" },
  { a: ANIMALS[3], shirt: "#2E6DB4", cloth: "#E8C547" },
  { a: ANIMALS[4], shirt: "#9A4A2E", cloth: "#F4F1EA" },
  { a: ANIMALS[0], shirt: "#5E7A8A" },
  { a: ANIMALS[1], shirt: "#E07B39", cloth: "#7A3E8C" },
  { a: ANIMALS[2], shirt: "#EDE6D6", cloth: "#C0392B" },
];

/** Winterkleidung: Passanten, Kinder, Crew im Schnee */
export const WINTER: ExtraLook[] = [
  { a: ANIMALS[0], shirt: "#8E2A2A", coat: true, beanie: "#2E6DB4", scarf: "#E8C547" },
  { a: ANIMALS[1], shirt: "#2F3A4A", coat: true, scarf: "#C0392B" },
  { a: ANIMALS[2], shirt: "#4E7A3E", coat: true, beanie: "#C0392B", scarf: "#F4F1EA" },
  { a: ANIMALS[3], shirt: "#C8A27A", coat: true, beanie: "#7A3E8C" },
  { a: ANIMALS[4], shirt: "#2E6DB4", coat: true, beanie: "#F4F1EA", scarf: "#C0392B" },
  { a: ANIMALS[5], shirt: "#6B4A3A", coat: true, scarf: "#2E8B57" },
];

/** Statisten pro Szene (scene.extras aus der Story). Schnitt legt den Provider um die Kamera der Szene. */
export type SceneExtra = { kind: ExtraKind; look: "crew" | "locals" | "winter"; n: number };
export const ExtrasCtx = React.createContext<SceneExtra[] | undefined>(undefined);
// Plätze im Hochformat sichtbar (Bildbreite bei z −2 nur etwa ±2 m), aber außerhalb des Kameragangs |x| < 1,2 bei z 0 bis −2,8:
// am Bildrand neben den Figuren (vor Rückwänden ab z −3), dann mittig dahinter, hinter der Gegenschuss-Kamera (nur draußen sichtbar)
const SLOTS: V3[] = [[-1.8, 0, -2.0], [1.85, 0, -2.2], [-0.35, 0, -3.9], [0.5, 0, -4.1], [-1.75, 0, -2.9], [1.8, 0, -3.0], [-1.3, 0, -4.7], [1.4, 0, -4.9]];
const LOOKS = { crew: CREW, locals: LOCALS, winter: WINTER };

/** Zeichnet die Statisten der Szene in jedes 3D-Set (Sets3D hängt das an alle Orte an). Höchstens 8. */
export const SceneExtras: React.FC<{ f: number }> = ({ f }) => {
  const list = React.useContext(ExtrasCtx);
  if (!list?.length) return null;
  const people = list.flatMap((x) => Array.from({ length: Math.max(1, Math.min(4, x.n | 0)) }, () => x)).slice(0, SLOTS.length);
  return (
    <>
      {people.map((x, i) => {
        const l = LOOKS[x.look] ?? LOCALS;
        return <Extra key={i} p={SLOTS[i]} kind={x.kind} l={l[(i * 3 + 1) % l.length]} f={f} i={80 + i} />;
      })}
    </>
  );
};
