// Die feste Besetzung von The Movie Meerkat als Rigs. Koordinaten: 0..400 x 0..640, Füße unten.
// Tim = Erzähler und Hauptrollen, Bruno = Bosse/Bösewichte/Regisseure, Pip = Sidekick/Statisten.
import React, { useId } from "react";
import { Brow, Eye, HatShape, Hat, Mouth, OUT, Part, SW, Strokes, darken, ell, exprMouth, outlined } from "./parts";
import { PartArt, Pose, Rig, RigRenderer } from "./rig";

type Props = { pose?: Pose; size?: number; style?: React.CSSProperties };

const HatAt: React.FC<{ hat?: Hat; x: number; y: number; s: number }> = ({ hat = "none", x, y, s }) =>
  hat === "none" ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <HatShape hat={hat} />
    </g>
  );

/** Augen, Brauen und Mund aus der Pose; gleiche Logik für alle Figuren */
const Face: React.FC<{
  pose: Pose; eyes: [number, number, number]; r: number; lid: string; iris?: string; arc?: string;
  brow: number; browW: number; browColor: string; mouth: [number, number, number];
}> = ({ pose, eyes: [lx, rx, ey], r, lid, iris, arc, brow, browW, browColor, mouth: [mx, my, mw] }) => {
  const expr = pose.expr ?? "smug";
  const eye = { r, expr, lid, iris, arc, gaze: pose.gaze, blink: pose.blink };
  return (
    <g>
      <Eye x={lx} y={ey} side={-1} {...eye} />
      <Eye x={rx} y={ey} side={1} {...eye} />
      <Brow x={lx - 2} y={brow} w={browW} expr={expr} side={-1} color={browColor} />
      <Brow x={rx + 2} y={brow} w={browW} expr={expr} side={1} color={browColor} />
      <Mouth x={mx} y={my} w={mw} shape={pose.mouth ?? exprMouth[expr]} />
    </g>
  );
};

const Paw: React.FC<{ x: number; y: number; fill: string; point?: boolean }> = ({ x, y, fill, point }) => (
  <g>
    {point && (
      <>
        <path d={`M${x} ${y + 8} L${x + 4} ${y + 34}`} stroke={OUT} strokeWidth={SW * 2.6} strokeLinecap="round" />
        <path d={`M${x} ${y + 8} L${x + 4} ${y + 34}`} stroke={fill} strokeWidth={SW * 1.3} strokeLinecap="round" />
      </>
    )}
    <Part d={ell(x, y, 16, 16)} fill={fill} />
  </g>
);

/* ================= Kostüme (eigene Rig-Teile "costume" über dem Körper, "scarf" unter dem Kopf) ================= */
const CAMO = "#5F6B3C", CAMO_D = "#3E4728", CAMO_L = "#8C8A5A";
const SUIT = "#3A3F4B", SANTA = "#C62828", KNIT = "#8C6BB1", SMOCK = "#EDE6D6", KHAKI = "#D8C79A", VEST = "#6E7448", ROBE = "#2B2833", SASH = "#9E2B25", ELF = "#2E4E9C", TIGHTS = "#F2C230";
/** Beinfarbe: Elfen tragen gelbe Strumpfhose */
const legs = (pose: Pose, base: string) => (pose.outfit === "elf" ? TIGHTS : base);
/** Ärmelfarbe passend zum Kostüm */
const sleeve = (pose: Pose, base: string) => (pose.outfit === "suit" ? SUIT : pose.outfit === "santa" ? SANTA : pose.outfit === "cardigan" ? KNIT : pose.outfit === "artist" ? SMOCK : pose.outfit === "explorer" ? KHAKI : pose.outfit === "swordsman" ? ROBE : pose.outfit === "elf" ? ELF : pose.outfit === "trainer" ? CAMO : base);
/** Hut: ausdrücklicher Hut gewinnt, sonst bringt das Kostüm seine Mütze mit */
const hatOf = (pose: Pose): Hat => (pose.hat && pose.hat !== "none" ? pose.hat : pose.outfit === "winter" ? "beanie" : pose.outfit === "santa" ? "santa" : pose.outfit === "explorer" ? "bush_hat" : pose.outfit === "swordsman" ? "head_wrap" : pose.outfit === "elf" ? "elf_hat" : pose.outfit === "trainer" ? "beret" : "none");

type Fit = { torso: string; neck: [number, number]; bottom: number; w: number };
const Costume: React.FC<{ pose: Pose; fit: Fit; base: string }> = ({ pose, fit: { torso, neck: [nx, ny], bottom, w }, base }) => {
  const id = useId().replace(/:/g, "");
  const h = bottom - ny;
  if (pose.back) {
    // Rückansicht: glatter Rücken in der Kostümfarbe, Mittelnaht, Kragen; Weste/Schärpe/Halstuch von hinten
    const main = pose.outfit === "explorer" ? VEST : pose.outfit === "swordsman" ? ROBE : sleeve(pose, base);
    return (
      <g>
        <Part d={torso} fill={main} dx={-16} />
        <clipPath id={id}><path d={torso} /></clipPath>
        <g clipPath={`url(#${id})`}>
          <path d={`M${nx} ${ny + 6} V${bottom}`} stroke={darken(main, 0.75)} strokeWidth={5} />
          {pose.outfit === "explorer" && <rect x={nx - w * 1.2} y={bottom - 34} width={w * 2.4} height={16} fill="#5A3E24" />}
          {pose.outfit === "swordsman" && <rect x={nx - w * 1.3} y={bottom - h * 0.34} width={w * 2.6} height={h * 0.26} fill={SASH} stroke={OUT} strokeWidth={4} />}
        </g>
        <path d={torso} fill="none" stroke={OUT} strokeWidth={SW} />
        <path d={`M${nx - w * 0.4} ${ny} Q${nx} ${ny + 16} ${nx + w * 0.4} ${ny}`} fill="none" stroke={pose.outfit === "explorer" ? "#C0392B" : darken(main, 0.7)} strokeWidth={pose.outfit === "explorer" ? 14 : 8} strokeLinecap="round" />
      </g>
    );
  }
  if (pose.outfit === "trainer") {
    // Trainer (eigene Gestaltung): schlichtes Tarnhemd mit Flecken, Brusttaschen, Kragen offen
    return (
      <g>
        <Part d={torso} fill={CAMO} dx={-16} />
        <clipPath id={id}><path d={torso} /></clipPath>
        <g clipPath={`url(#${id})`}>
          {Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={nx - w * 1.2 + ((i * 37) % 100) / 100 * w * 2.4} cy={ny + 20 + ((i * 53) % 100) / 100 * h} rx={w * 0.28} ry={w * 0.16} transform={`rotate(${(i * 47) % 180} ${nx - w * 1.2 + ((i * 37) % 100) / 100 * w * 2.4} ${ny + 20 + ((i * 53) % 100) / 100 * h})`} fill={i % 2 ? CAMO_D : CAMO_L} opacity={0.9} />)}
          {[-1, 1].map((s) => <rect key={s} x={nx + s * w * 0.55 - w * 0.28} y={ny + h * 0.18} width={w * 0.56} height={h * 0.2} rx={4} fill="none" stroke={CAMO_D} strokeWidth={5} />)}
          <path d={`M${nx} ${ny + 30} V${bottom}`} stroke={CAMO_D} strokeWidth={5} />
        </g>
        <path d={torso} fill="none" stroke={OUT} strokeWidth={SW} />
        <path d={`M${nx - w * 0.5} ${ny} L${nx} ${ny + 34} L${nx + w * 0.5} ${ny}`} fill="none" stroke={CAMO_D} strokeWidth={10} strokeLinejoin="round" />
      </g>
    );
  }
  if (pose.outfit === "elf") {
    // Weihnachtselfe (eigene Gestaltung): blaue Jacke mit weißem Sternchen-Muster, rote Zackenkante,
    // rote Zackenkragen mit goldenen Glöckchen, braunes Gürtelband, Knöpfe; dazu gelbe Strumpfhose (legs)
    const hem = bottom - h * 0.02;
    return (
      <g>
        <path d={`M${nx - w * 1.05} ${bottom - 30} L${nx - w * 1.15} ${hem} ${Array.from({ length: 7 }, (_, i) => `L${nx - w * 1.15 + ((i + 0.5) * w * 2.3) / 7} ${hem + (i % 2 ? -4 : 26)}`).join(" ")} L${nx + w * 1.15} ${hem} L${nx + w * 1.05} ${bottom - 30} Z`} fill="#C0392B" stroke={OUT} strokeWidth={SW} />
        <Part d={torso} fill={ELF} dx={-16} />
        <clipPath id={id}><path d={torso} /></clipPath>
        <g clipPath={`url(#${id})`}>
          {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${nx - w * 1.1 + (i % 6) * w * 0.44 + (Math.floor(i / 6) % 2) * w * 0.22} ${ny + 40 + Math.floor(i / 6) * h * 0.26} l0 -9 m-8 9 l16 0 m-8 0 l0 9`} stroke="#E8EEF8" strokeWidth={4} strokeLinecap="round" />)}
          <rect x={nx - w * 1.3} y={bottom - 40} width={w * 2.6} height={20} fill="#6B4422" />
          <rect x={nx - 14} y={bottom - 44} width={28} height={28} rx={4} fill="none" stroke="#E8B730" strokeWidth={5} />
          {[0.3, 0.5, 0.7].map((k) => <circle key={k} cx={nx} cy={ny + h * k} r={7} fill="#E8B730" stroke={OUT} strokeWidth={3} />)}
        </g>
        <path d={torso} fill="none" stroke={OUT} strokeWidth={SW} />
        <path d={`M${nx - w * 0.8} ${ny + 2} L${nx - w * 0.62} ${ny + 46} L${nx - w * 0.36} ${ny + 14} L${nx - w * 0.14} ${ny + 52} L${nx} ${ny + 16} L${nx + w * 0.14} ${ny + 52} L${nx + w * 0.36} ${ny + 14} L${nx + w * 0.62} ${ny + 46} L${nx + w * 0.8} ${ny + 2} Q${nx} ${ny - 14} ${nx - w * 0.8} ${ny + 2} Z`} fill="#C0392B" stroke={OUT} strokeWidth={5} />
        {[-0.62, -0.14, 0.14, 0.62].map((k) => <circle key={k} cx={nx + k * w} cy={ny + (Math.abs(k) > 0.5 ? 52 : 58)} r={8} fill="#E8B730" stroke={OUT} strokeWidth={3} />)}
      </g>
    );
  }
  if (pose.outfit === "swordsman") {
    // Schwertkämpfer (eigene Gestaltung): weites, dunkles Gewand bis über die Beine, breite rote Schärpe
    // mit hängenden Enden, heller Kragen. Wirkt durch die ausgestellte Form groß und bedrohlich.
    const hem = bottom + h * 0.55;
    return (
      <g>
        <path d={`M${nx - w * 1.02} ${ny + h * 0.25} Q${nx - w * 1.25} ${bottom} ${nx - w * 1.42} ${hem} Q${nx} ${hem + 26} ${nx + w * 1.42} ${hem} Q${nx + w * 1.25} ${bottom} ${nx + w * 1.02} ${ny + h * 0.25} Z`} fill={darken(ROBE, 0.9)} stroke={OUT} strokeWidth={SW} />
        {[-0.7, -0.25, 0.25, 0.7].map((k) => <path key={k} d={`M${nx + k * w * 0.9} ${bottom - 10} Q${nx + k * w * 1.1} ${(bottom + hem) / 2} ${nx + k * w * 1.25} ${hem - 4}`} stroke="#18161D" strokeWidth={5} fill="none" />)}
        <Part d={torso} fill={ROBE} dx={-16} />
        <clipPath id={id}><path d={torso} /></clipPath>
        <g clipPath={`url(#${id})`}>
          <path d={`M${nx - w * 0.36} ${ny - 4} L${nx} ${ny + h * 0.42} L${nx + w * 0.36} ${ny - 4} Z`} fill="#D9CFBF" stroke={OUT} strokeWidth={4} />
          <path d={`M${nx - w * 0.36} ${ny - 4} L${nx + w * 0.1} ${ny + h * 0.62}`} stroke="#18161D" strokeWidth={6} />
          <path d={`M${nx - w * 1.3} ${bottom - h * 0.34} Q${nx} ${bottom - h * 0.24} ${nx + w * 1.3} ${bottom - h * 0.34} V${bottom - h * 0.08} Q${nx} ${bottom + 2} ${nx - w * 1.3} ${bottom - h * 0.08} Z`} fill={SASH} stroke={OUT} strokeWidth={4} />
          <path d={`M${nx - w * 1.3} ${bottom - h * 0.22} Q${nx} ${bottom - h * 0.12} ${nx + w * 1.3} ${bottom - h * 0.22}`} stroke="#7A1F1A" strokeWidth={5} fill="none" />
        </g>
        <path d={torso} fill="none" stroke={OUT} strokeWidth={SW} />
        {/* Schärpen-Enden hängen vorne herab */}
        <path d={`M${nx + w * 0.3} ${bottom - h * 0.18} Q${nx + w * 0.45} ${bottom + h * 0.2} ${nx + w * 0.36} ${bottom + h * 0.42} L${nx + w * 0.58} ${bottom + h * 0.38} Q${nx + w * 0.6} ${bottom + h * 0.1} ${nx + w * 0.5} ${bottom - h * 0.16} Z`} fill={SASH} stroke={OUT} strokeWidth={4} />
        <path d={`M${nx + w * 0.5} ${bottom - h * 0.16} Q${nx + w * 0.72} ${bottom + h * 0.1} ${nx + w * 0.78} ${bottom + h * 0.3} L${nx + w * 0.94} ${bottom + h * 0.22} Q${nx + w * 0.84} ${bottom} ${nx + w * 0.66} ${bottom - h * 0.18} Z`} fill="#86241F" stroke={OUT} strokeWidth={4} />
      </g>
    );
  }
  if (pose.outfit === "explorer") {
    // Abenteurer (eigene Gestaltung): sandfarbenes Feldhemd, olivgrüne Segeltuch-Weste mit Taschen,
    // rotes Halstuch, Gürtel mit Feldflasche
    return (
      <g>
        <Part d={torso} fill={KHAKI} dx={-16} />
        <clipPath id={id}><path d={torso} /></clipPath>
        <g clipPath={`url(#${id})`}>
          {[-1, 1].map((d) => (
            <path key={d} d={`M${nx + d * w * 0.16} ${ny - 6} L${nx + d * w * 0.5} ${ny + h * 0.15} L${nx + d * w * 1.2} ${ny + h * 0.15} V${bottom + 4} H${nx + d * w * 0.24} Z`} fill={VEST} stroke={OUT} strokeWidth={4} />
          ))}
          {[-1, 1].flatMap((d) => [0.32, 0.6].map((k) => (
            <g key={`${d}${k}`}>
              <rect x={nx + d * w * 0.62 - 20} y={ny + h * k} width={40} height={32} rx={4} fill={darken(VEST, 0.88)} stroke={OUT} strokeWidth={3} />
              <path d={`M${nx + d * w * 0.62 - 20} ${ny + h * k + 9} h40`} stroke={OUT} strokeWidth={3} />
            </g>
          )))}
          <path d={`M${nx - w * 0.1} ${ny + 30} V${bottom - 30}`} stroke={darken(KHAKI, 0.8)} strokeWidth={3} strokeDasharray="2 14" />
          <rect x={nx - w * 1.2} y={bottom - 34} width={w * 2.4} height={16} fill="#5A3E24" />
          <rect x={nx - 12} y={bottom - 37} width={24} height={22} rx={3} fill="none" stroke="#C9A050" strokeWidth={4} />
          <g transform={`translate(${nx - w * 0.72} ${bottom - 30})`}>
            <path d="M-4 0 V16" stroke="#5A3E24" strokeWidth={5} />
            <ellipse cx={0} cy={36} rx={20} ry={24} fill="#7E8A6A" stroke={OUT} strokeWidth={4} />
            <rect x={-6} y={8} width={12} height={8} rx={2} fill="#B9C0C8" stroke={OUT} strokeWidth={2} />
          </g>
        </g>
        <path d={torso} fill="none" stroke={OUT} strokeWidth={SW} />
        {/* Halstuch: Knoten vorne, Zipfel */}
        <path d={`M${nx - w * 0.34} ${ny - 4} Q${nx} ${ny + 18} ${nx + w * 0.34} ${ny - 4} L${nx + w * 0.3} ${ny + 8} Q${nx} ${ny + 32} ${nx - w * 0.3} ${ny + 8} Z`} fill="#C0392B" stroke={OUT} strokeWidth={4} />
        <path d={`M${nx - 6} ${ny + 18} l-12 30 l18 -6 Z`} fill="#A93226" stroke={OUT} strokeWidth={3} />
      </g>
    );
  }
  if (pose.outfit === "artist") {
    // Malerkittel: weit, mit Farbklecksen, Pinsel in der Brusttasche
    const dots: [number, number, string][] = [[-0.5, 0.25, "#D7263D"], [0.35, 0.4, "#2E86DE"], [-0.2, 0.62, "#F2C230"], [0.5, 0.78, "#4F7A4A"], [-0.55, 0.85, "#8C6BB1"], [0.1, 0.2, "#F28C28"]];
    return (
      <g>
        <Part d={torso} fill={SMOCK} dx={-16} />
        <clipPath id={id}><path d={torso} /></clipPath>
        <g clipPath={`url(#${id})`}>
          {dots.map(([dx, dy, c], i) => <path key={i} d={`M${nx + dx * w} ${ny + dy * h} m-12 0 q4 -12 14 -8 q12 -2 10 10 q4 10 -8 12 q-14 4 -16 -6 Z`} fill={c} opacity={0.9} />)}
          <path d={`M${nx - w * 0.18} ${ny - 4} L${nx} ${ny + 26} L${nx + w * 0.18} ${ny - 4}`} fill="#fff" stroke={OUT} strokeWidth={3} />
          <rect x={nx + w * 0.22} y={ny + h * 0.28} width={40} height={34} rx={5} fill={darken(SMOCK, 0.9)} stroke={OUT} strokeWidth={3} />
          <path d={`M${nx + w * 0.22 + 12} ${ny + h * 0.28 + 6} l10 -40`} stroke="#8B5A2B" strokeWidth={7} strokeLinecap="round" />
          <path d={`M${nx + w * 0.22 + 22} ${ny + h * 0.28 - 34} l4 -12`} stroke="#D7263D" strokeWidth={9} strokeLinecap="round" />
          <path d={`M${nx - w} ${bottom - 14} H${nx + w}`} stroke={darken(SMOCK, 0.8)} strokeWidth={5} />
        </g>
        <path d={torso} fill="none" stroke={OUT} strokeWidth={SW} />
      </g>
    );
  }
  if (pose.outfit === "cardigan") {
    return (
      <g>
        <Part d={torso} fill={KNIT} dx={-16} />
        <clipPath id={id}><path d={torso} /></clipPath>
        <g clipPath={`url(#${id})`}>
          <path d={`M${nx - w * 0.34} ${ny - 6} L${nx - w * 0.16} ${bottom + 4} H${nx + w * 0.16} L${nx + w * 0.34} ${ny - 6} Z`} {...outlined("#BFE0F5")} strokeWidth={4} />
          <path d={`M${nx - w * 0.2} ${ny - 4} L${nx} ${ny + 22} L${nx + w * 0.2} ${ny - 4}`} fill="#fff" stroke={OUT} strokeWidth={3} />
          {[0.3, 0.48, 0.66, 0.84].map((k) => <circle key={k} cx={nx - w * 0.3 + k * 6} cy={ny + h * k} r={5} {...outlined("#F2E3C6")} strokeWidth={2.5} />)}
          {[-1, 1].map((d) => <rect key={d} x={nx + d * w * 0.62 - 22} y={ny + h * 0.6} width={44} height={36} rx={6} fill={darken(KNIT, 0.88)} stroke={OUT} strokeWidth={3} />)}
          <rect x={nx - w * 1.2} y={bottom - 24} width={w * 2.4} height={30} fill={darken(KNIT, 0.85)} />
          <path d={Array.from({ length: 14 }, (_, i) => `M${nx - w + i * (w / 7)} ${bottom - 22} v24`).join(" ")} stroke={darken(KNIT, 0.7)} strokeWidth={3} />
          <path d={Array.from({ length: 5 }, (_, i) => `M${nx - w} ${ny + 40 + i * (h / 6)} q${w * 0.15} 8 ${w * 0.3} 0`).join(" ")} stroke={darken(KNIT, 0.8)} strokeWidth={3} fill="none" />
        </g>
        <path d={torso} fill="none" stroke={OUT} strokeWidth={SW} />
      </g>
    );
  }
  if (pose.outfit !== "suit" && pose.outfit !== "santa") return null;
  const suit = pose.outfit === "suit";
  return (
    <g>
      <Part d={torso} fill={suit ? SUIT : SANTA} dx={-16} />
      <clipPath id={id}><path d={torso} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {suit ? (
          <g>
            <path d={`M${nx - w * 0.3} ${ny - 4} L${nx} ${ny + h * 0.48} L${nx + w * 0.3} ${ny - 4} Z`} {...outlined("#FFFFFF")} strokeWidth={4} />
            <path d={`M${nx} ${ny + 10} l-11 9 l6 ${h * 0.3} l5 12 l5 -12 l6 ${-h * 0.3} l-11 -9 Z`} {...outlined("#D7263D")} strokeWidth={3} />
            <path d={`M${nx - 8} ${ny + 26} l16 8 M${nx - 6} ${ny + 46} l14 7`} stroke="#9E1B2A" strokeWidth={3} />
            {[-1, 1].map((d) => (
              <path key={d} d={`M${nx + d * w * 0.3} ${ny - 4} L${nx} ${ny + h * 0.48} L${nx + d * w * 0.4} ${ny + h * 0.32} L${nx + d * w * 0.5} ${ny + h * 0.06} Z`} {...outlined("#2B2F39")} strokeWidth={4} />
            ))}
            <circle cx={nx} cy={ny + h * 0.58} r={6} {...outlined("#1E1E24")} strokeWidth={3} />
            <circle cx={nx} cy={ny + h * 0.72} r={6} {...outlined("#1E1E24")} strokeWidth={3} />
            <path d={`M${nx + w * 0.42} ${ny + h * 0.28} l26 0 l-8 14 l-8 -8 l-10 8 Z`} {...outlined("#FFFFFF")} strokeWidth={3} />
            <path d={`M${nx} ${ny + h * 0.5} V${bottom}`} stroke="#2B2F39" strokeWidth={4} />
          </g>
        ) : (
          <g>
            <rect x={nx - w * 1.2} y={ny + h * 0.56} width={w * 2.4} height={28} fill="#1E1E24" stroke={OUT} strokeWidth={4} />
            <rect x={nx - 18} y={ny + h * 0.56 - 4} width={36} height={36} rx={4} fill="none" stroke="#F2C230" strokeWidth={7} />
            <rect x={nx - 15} y={ny - 10} width={30} height={h * 0.56} rx={12} {...outlined("#FFFFFF")} />
            <rect x={nx - w * 1.2} y={bottom - 30} width={w * 2.4} height={40} rx={16} {...outlined("#FFFFFF")} />
            <rect x={nx - w * 1.2} y={ny - 20} width={w * 2.4} height={34} rx={16} {...outlined("#FFFFFF")} />
          </g>
        )}
      </g>
      <path d={torso} fill="none" stroke={OUT} strokeWidth={SW} />
    </g>
  );
};
/** Schal (Winter): Band um den Hals, ein Ende hängt mit Fransen herunter */
/** Holster mit Revolver (gehört zu outfit explorer): eigenes Rig-Teil über dem hinteren Arm, Griff zeigt nach vorn oben */
const Holster: React.FC<{ pose: Pose; fit: Fit }> = ({ pose, fit: { neck: [nx], bottom, w } }) =>
  pose.outfit !== "explorer" || pose.back ? null : (
    <g transform={`translate(${nx + w * 0.9} ${bottom - 44}) rotate(-12)`}>
      <path d="M-18 -6 H18 L14 66 Q0 78 -14 66 Z" fill="#6B4422" stroke={OUT} strokeWidth={4} />
      <path d="M-12 4 Q0 10 12 4" stroke="#8A5A30" strokeWidth={3} fill="none" />
      {pose.holsterEmpty ? (
        <path d="M-18 -6 Q0 -14 18 -6" fill="#3A2412" stroke={OUT} strokeWidth={4} />
      ) : (
        <>
          <path d="M-8 -6 V-30 Q-8 -40 4 -40 H22 Q30 -40 30 -32 V-24 H6 V-6 Z" fill="#4A4F5C" stroke={OUT} strokeWidth={4} />
          <path d="M-8 -30 Q-26 -32 -30 -12 Q-30 0 -18 -2" fill="#7A4E2E" stroke={OUT} strokeWidth={4} />
          <path d="M-14 -26 l-8 12" stroke="#5A3A20" strokeWidth={3} />
          <circle cx={2} cy={-26} r={5} fill="#B9C0C8" stroke={OUT} strokeWidth={2} />
        </>
      )}
    </g>
  );

const Scarf: React.FC<{ pose: Pose; fit: Fit }> = ({ pose, fit: { neck: [nx, ny], w } }) =>
  pose.outfit !== "winter" ? null : (
    <g>
      <path d={`M${nx + w * 0.3} ${ny + 24} L${nx + w * 0.62} ${ny + 128} L${nx + w * 0.2} ${ny + 134} L${nx + w * 0.04} ${ny + 34} Z`} {...outlined("#D7263D")} />
      <path d={`M${nx + w * 0.42} ${ny + 70} L${nx + w * 0.12} ${ny + 74} M${nx + w * 0.52} ${ny + 100} L${nx + w * 0.17} ${ny + 104}`} stroke="#fff" strokeWidth={8} />
      <Strokes d={`M${nx + w * 0.24} ${ny + 134} v14 M${nx + w * 0.38} ${ny + 132} v14 M${nx + w * 0.52} ${ny + 130} v14`} w={4} color="#D7263D" />
      <path d={`M${nx - w} ${ny - 6} Q${nx} ${ny + 26} ${nx + w} ${ny - 6} L${nx + w} ${ny + 22} Q${nx} ${ny + 54} ${nx - w} ${ny + 22} Z`} {...outlined("#D7263D")} />
      <path d={`M${nx - w * 0.5} ${ny + 8} l0 24 M${nx} ${ny + 18} l0 24 M${nx + w * 0.5} ${ny + 8} l0 24`} stroke="#fff" strokeWidth={8} />
    </g>
  );

/** Krank: grünlich-blasser Schleier, dunkle Augenringe, Schweißtropfen (im Kopf-Teil, bewegt sich mit) */
const Sick: React.FC<{ on?: boolean; cold?: number; l: number; r: number; y: number; rad: number }> = ({ on, cold = 0, l, r, y, rad }) =>
  !on ? null : cold ? (
    // Kälte statt Übelkeit (Schnitt): rote Nase und Wangen, Raureif auf Brauen und Fell; Stufe 2 dazu Eiszapfen am Kinn
    <g>
      {[l, r].map((x) => <ellipse key={x} cx={x} cy={y + rad * 1.9} rx={rad * 1.1} ry={rad * 0.7} fill="#E8506A" opacity={0.45} />)}
      <circle cx={(l + r) / 2} cy={y + rad * 2.1} r={rad * 0.75} fill="#E83A4A" opacity={0.85} />
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={l - rad * 1.4 + (i * (r - l + rad * 2.8)) / 11} cy={y - rad * 1.6 + (i % 3) * 5} r={3 + (i % 2) * 2} fill="#FFFFFF" opacity={0.9} />)}
      {cold > 1 && [-0.6, -0.2, 0.25, 0.6].map((k, i) => <path key={i} d={`M${(l + r) / 2 + k * (r - l)} ${y + rad * 4.1} l7 0 l-3.5 ${20 + (i % 2) * 14} Z`} fill="#DDF2FF" stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />)}
    </g>
  ) : (
    <g>
      <ellipse cx={(l + r) / 2} cy={y + rad * 0.6} rx={(r - l) * 0.95} ry={rad * 2.6} fill="#9CCB6A" opacity={0.32} />
      {[l, r].map((x) => <path key={x} d={`M${x - rad * 0.9} ${y + rad * 1.05} Q${x} ${y + rad * 1.6} ${x + rad * 0.9} ${y + rad * 1.05}`} stroke="#6E7F52" strokeWidth={4} fill="none" opacity={0.8} />)}
      {[[r + rad * 1.4, y - rad * 1.4, 1], [l - rad * 1.2, y - rad * 0.6, 0.8], [r + rad * 0.6, y - rad * 2.3, 0.7]].map(([x, yy, s], i) => (
        <path key={i} d={`M${x} ${yy - 14 * s} Q${x + 10 * s} ${yy + 2 * s} ${x} ${yy + 8 * s} Q${x - 10 * s} ${yy + 2 * s} ${x} ${yy - 14 * s} Z`} fill="#BFE6FF" stroke={OUT} strokeWidth={2.5} />
      ))}
    </g>
  );

/** Brille: Rahmen um beide Augen, im Kopf-Teil gezeichnet (dreht mit dem Kopf) */
const Glasses: React.FC<{ on?: boolean; l: number; r: number; y: number; rad: number }> = ({ on, l, r, y, rad }) =>
  !on ? null : (
    <g>
      <path d={`M${l - rad * 1.35} ${y - 4} L${l - rad * 1.9} ${y - 10} M${r + rad * 1.35} ${y - 4} L${r + rad * 1.9} ${y - 10}`} stroke={OUT} strokeWidth={5} strokeLinecap="round" />
      {[l, r].map((x) => <circle key={x} cx={x} cy={y} r={rad * 1.38} fill="#CFE8F7" fillOpacity={0.25} stroke="#2B2B33" strokeWidth={7} />)}
      <path d={`M${l + rad * 1.38} ${y - 2} Q${(l + r) / 2} ${y - rad * 0.6} ${r - rad * 1.38} ${y - 2}`} stroke="#2B2B33" strokeWidth={6} fill="none" />
      {[l, r].map((x) => <path key={`h${x}`} d={`M${x - rad * 0.8} ${y - rad * 0.5} q${rad * 0.3} ${-rad * 0.5} ${rad * 0.8} ${-rad * 0.6}`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.7} />)}
    </g>
  );

/* ================= Tim, das Erdmännchen ================= */
const FUR = "#D9A066", FUR_D = "#B07A43", BELLY = "#F4D9A8", PATCH = "#4A3222";
const JACKET = "#C0392B", JACKET_D = "#8E2A20";
const TIM_FIT: Fit = { torso: "M132 335 Q124 430 142 522 L258 522 Q276 430 268 335 Q244 300 200 300 Q156 300 132 335 Z", neck: [200, 300], bottom: 522, w: 68 };

export const timRig: Rig = {
  character_id: "tim",
  rig_type: "svg_rig",
  parts: [
    { id: "tail", parent: "body", layer: 0, pivot: [255, 520], rotation: [-20, 20] },
    { id: "body", layer: 10, pivot: [200, 596], rotation: [-8, 8] },
    { id: "costume", parent: "body", layer: 12, pivot: [200, 596] },
    { id: "holster", parent: "body", layer: 22, pivot: [200, 596] },
    { id: "arm_back", parent: "body", layer: 20, pivot: [256, 346], rotation: [-150, 30] },
    { id: "scarf", parent: "body", layer: 26, pivot: [200, 310] },
    { id: "head", parent: "body", layer: 30, pivot: [200, 300], rotation: [-20, 20], scale: 1.18 },
    { id: "mic", parent: "arm_front", layer: 35, pivot: [186, 410] },
    { id: "arm_front", parent: "body", layer: 40, pivot: [150, 346], rotation: [-40, 70] },
  ],
};

/* ---------- Maske (Schnitt, Maskenwagen): eigene Gestaltung eines grünen Zottelwesens, kein Nachbau ----------
 * grinch_half: Fellstücke kleben auf Stirn und Wangen, grüne Farbstriche, glänzender Kleber.
 * grinch_full: ganzer Kopf grün und zottelig, schwere müde Lider. */
const G_FUR = "#6E9A34", G_FUR_D = "#4C7322", G_BELLY = "#B9CF6A", G_PATCH = "#2F4A16";
const GrinchMask: React.FC<{ pose: Pose }> = ({ pose }) => {
  if (pose.outfit === "grinch_half") return (
    <g>
      {[[150, 150, 0.9], [236, 132, 0.8], [140, 232, 0.8], [252, 226, 0.9]].map(([x, y, s], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={30 * s} ry={22 * s} fill={G_FUR} stroke={OUT} strokeWidth={3} transform={`rotate(${i * 37 - 30} ${x} ${y})`} />
          <path d={`M${x - 20 * s} ${y + 6} l6 -14 l6 12 l6 -16 l6 14 l6 -12`} stroke={G_FUR_D} strokeWidth={3} fill="none" />
        </g>
      ))}
      <path d="M176 118 q14 10 30 0 M214 122 q10 12 22 4" stroke={G_FUR} strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.9} />
      <ellipse cx={242} cy={226} rx={8} ry={4} fill="#FFFFFF" opacity={0.7} />
      <ellipse cx={148} cy={154} rx={7} ry={3.5} fill="#FFFFFF" opacity={0.7} />
    </g>
  );
  if (pose.outfit !== "grinch_full") return null;
  return (
    <g>
      {/* Zotteln rund um den Kopf und über der Stirn */}
      {Array.from({ length: 11 }, (_, i) => {
        const a = Math.PI * (1.05 + (i / 10) * 0.9), x = 200 + Math.cos(a) * 82, y = 198 + Math.sin(a) * 96;
        return <path key={i} d={`M${x - 12} ${y + 8} L${x + Math.cos(a) * 26} ${y + Math.sin(a) * 30} L${x + 12} ${y + 8} Z`} fill={i % 2 ? G_FUR : G_FUR_D} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />;
      })}
      {[[128, 236], [272, 236], [150, 262], [250, 262]].map(([x, y], i) => <path key={`c${i}`} d={`M${x} ${y - 10} l${i % 2 ? 18 : -18} 14 l${i % 2 ? -10 : 10} 4 l${i % 2 ? 14 : -14} 12`} stroke={G_FUR_D} strokeWidth={5} fill="none" strokeLinecap="round" />)}
      <path d="M170 128 q30 -24 60 0 q-12 -6 -30 -2 q-18 -4 -30 2 Z" fill={G_FUR_D} stroke={OUT} strokeWidth={3} />
      {/* müde, schwere Lider über beiden Augen */}
      {[167, 233].map((x) => <path key={x} d={`M${x - 24} ${190} Q${x} ${170} ${x + 24} ${190} L${x + 24} ${196} Q${x} ${186} ${x - 24} ${196} Z`} fill={G_FUR} stroke={OUT} strokeWidth={4} />)}
      {[167, 233].map((x) => <path key={`b${x}`} d={`M${x - 16} ${216} Q${x} ${224} ${x + 16} ${216}`} stroke={G_PATCH} strokeWidth={4} fill="none" opacity={0.7} />)}
    </g>
  );
};
const furOf = (pose: Pose) => (pose.outfit === "grinch_full" ? { fur: G_FUR, furD: G_FUR_D, belly: G_BELLY, patch: G_PATCH } : { fur: FUR, furD: FUR_D, belly: BELLY, patch: PATCH });

const timArt: PartArt = {
  costume: ({ pose }) => <Costume pose={pose} fit={TIM_FIT} base={JACKET} />,
  scarf: ({ pose }) => <Scarf pose={pose} fit={TIM_FIT} />,
  holster: ({ pose }) => <Holster pose={pose} fit={TIM_FIT} />,
  tail: ({ pose }) => (
    <g>
      <Part d="M250 500 Q350 505 345 390 Q343 372 356 368 Q378 420 360 480 Q336 548 250 538 Z" fill={furOf(pose).fur} />
      <path d="M356 368 Q367 380 369 402 L349 398 Q346 378 356 368 Z" fill={furOf(pose).patch} />
    </g>
  ),
  body: ({ pose }) => (
    <g>
      <Part d="M148 500 L150 592 L192 592 L196 528 L204 528 L208 592 L250 592 L252 500 Z" fill={legs(pose, "#2A2A35")} />
      <Strokes d="M170 540 L172 586 M230 540 L228 586" w={3} color={pose.outfit === "elf" ? "#C9981E" : "#555"} />
      <Part d={ell(168, 600, 34, 14)} fill={FUR_D} />
      <Part d={ell(232, 600, 34, 14)} fill={FUR_D} />
      <Strokes d="M150 604 v-6 M162 606 v-7 M250 604 v-6 M238 606 v-7" w={3} />
      <Part d="M132 335 Q124 430 142 522 L258 522 Q276 430 268 335 Q244 300 200 300 Q156 300 132 335 Z" fill={JACKET} dx={-16} />
      <path d="M174 304 L200 392 L226 304 Z" {...outlined("#FFFFFF")} />
      <Strokes d="M190 340 L200 352 L210 340" w={3} color="#ccc" />
      <Part d="M174 304 L200 392 L166 368 L154 322 Z" fill={JACKET_D} dx={-6} dy={-4} />
      <Part d="M226 304 L200 392 L234 368 L246 322 Z" fill={JACKET_D} dx={-6} dy={-4} />
      <path d="M182 312 L200 322 L182 334 Z M218 312 L200 322 L218 334 Z" {...outlined("#1E1E24")} />
      <circle cx={200} cy={322} r={6} fill="#1E1E24" />
      <circle cx={200} cy={430} r={6} {...outlined("#F2C230")} strokeWidth={3} />
      <circle cx={200} cy={466} r={6} {...outlined("#F2C230")} strokeWidth={3} />
      <Strokes d="M150 470 h34 M216 470 h34" w={4} />
      <Strokes d="M148 400 Q158 440 150 490 M252 380 Q244 420 252 460 M176 505 L188 520 M224 505 L212 520" w={3} color={JACKET_D} />
      <path d="M150 360 L168 360 L164 372 L156 366 L152 372 Z" {...outlined("#FFFFFF")} strokeWidth={3} />
      <rect x={212} y={404} width={46} height={22} rx={3} {...outlined("#FFFFFF")} strokeWidth={4} />
      <path d="M219 415 h32" stroke={OUT} strokeWidth={3} />
    </g>
  ),
  arm_back: ({ pose }) => (
    <g>
      <Part d="M258 340 Q292 402 276 472 L252 466 Q262 404 244 352 Z" fill={sleeve(pose, JACKET)} />
      <path d="M252 466 L276 472 L275 480 L251 474 Z" {...outlined("#fff")} strokeWidth={4} />
      <Paw x={264} y={486} fill={FUR} point={pose.point} />
    </g>
  ),
  head: ({ pose }) => pose.back ? (
    <g>
      <Part d={ell(128, 178, 20, 20)} fill={FUR_D} />
      <Part d={ell(272, 178, 20, 20)} fill={FUR_D} />
      <path d="M186 108 L192 84 L200 100 L210 82 L214 108 Z" {...outlined(FUR_D)} />
      <Part d="M134 205 Q122 108 200 102 Q278 108 266 205 L280 216 L264 222 L272 236 L254 240 Q240 272 222 288 Q200 302 178 288 Q160 272 146 240 L128 236 L136 222 L120 216 Z" fill={FUR} dx={-14} dy={-12} />
      <path d="M170 150 Q200 120 230 150 Q236 220 200 270 Q164 220 170 150 Z" fill={FUR_D} opacity={0.55} />
      <Strokes d="M180 180 l8 10 M220 180 l-8 10 M196 210 v14 M178 236 l8 8 M222 236 l-8 8" w={3} color={FUR_D} />
      <HatAt hat={hatOf(pose)} x={200} y={122} s={1} />
    </g>
  ) : (
    <g>
      <Part d={ell(128, 178, 20, 20)} fill={furOf(pose).furD} />
      <Part d={ell(272, 178, 20, 20)} fill={furOf(pose).furD} />
      <circle cx={131} cy={180} r={9} fill={furOf(pose).patch} />
      <circle cx={269} cy={180} r={9} fill={furOf(pose).patch} />
      <path d="M186 108 L192 84 L200 100 L210 82 L214 108 Z" {...outlined(furOf(pose).furD)} />
      <Part
        d="M134 205 Q122 108 200 102 Q278 108 266 205 L280 216 L264 222 L272 236 L254 240 Q240 272 222 288 Q200 302 178 288 Q160 272 146 240 L128 236 L136 222 L120 216 Z"
        fill={furOf(pose).fur}
        dx={-14}
        dy={-12}
      />
      <path d="M182 108 Q200 148 218 108 Q200 103 182 108 Z" fill={furOf(pose).furD} />
      <Strokes d="M150 140 l8 6 M244 140 l-8 6 M196 132 v10 M206 132 v10" w={3} color={furOf(pose).furD} />
      <path d="M164 238 Q200 216 236 238 Q236 276 200 294 Q164 276 164 238 Z" fill={furOf(pose).belly} />
      <ellipse cx={166} cy={196} rx={30} ry={24} transform="rotate(-18 166 196)" fill={furOf(pose).patch} />
      <ellipse cx={234} cy={196} rx={30} ry={24} transform="rotate(18 234 196)" fill={furOf(pose).patch} />
      <path d="M187 254 Q200 247 213 254 Q207 269 200 271 Q193 269 187 254 Z" {...outlined(OUT)} />
      <ellipse cx={195} cy={254} rx={4} ry={2.5} fill="#fff" opacity={0.8} />
      <Strokes d="M172 262 l-14 -2 M172 270 l-12 4 M228 262 l14 -2 M228 270 l12 4" w={2.5} />
      <Face pose={pose} eyes={[167, 233, 194]} r={20} lid={furOf(pose).fur} arc={furOf(pose).belly} brow={160} browW={38} browColor={furOf(pose).patch} mouth={[202, 281, 30]} />
      <Sick on={pose.sick} cold={pose.outfit === "winter" ? (pose.frozen ? 2 : 1) : 0} l={167} r={233} y={194} rad={20} />
      <GrinchMask pose={pose} />
      <Glasses on={pose.glasses} l={167} r={233} y={194} rad={20} />
      <HatAt hat={hatOf(pose)} x={200} y={122} s={1} />
    </g>
  ),
  mic: ({ pose }) =>
    pose.prop === "none" ? null : (
      <g>
        <path d="M188 410 L198 344" stroke={OUT} strokeWidth={SW * 2.8} strokeLinecap="round" />
        <path d="M188 410 L198 344" stroke="#3B3B45" strokeWidth={SW * 1.4} strokeLinecap="round" />
        <Part d={ell(200, 330, 20, 20)} fill="#3B3B45" />
        <path d="M186 324 h28 M184 334 h32 M192 316 v28 M208 316 v28" stroke="#777" strokeWidth={2.5} />
        <ellipse cx={193} cy={322} rx={5} ry={3} fill="#fff" opacity={0.7} />
      </g>
    ),
  arm_front: ({ pose }) =>
    pose.prop === "none" ? (
      <g>
        <Part d="M142 340 Q108 402 124 472 L148 466 Q138 404 156 352 Z" fill={sleeve(pose, JACKET)} />
        <path d="M124 472 L148 466 L149 474 L125 480 Z" {...outlined("#fff")} strokeWidth={4} />
        <Paw x={136} y={486} fill={FUR} />
      </g>
    ) : (
      <g>
        <Part d="M142 338 Q112 392 156 428 L186 412 Q156 386 166 352 Z" fill={sleeve(pose, JACKET)} />
        <path d="M156 428 L186 412 L190 420 L160 436 Z" {...outlined("#fff")} strokeWidth={4} />
        <Paw x={186} y={410} fill={FUR} />
      </g>
    ),
};

/* ================= Bruno, das Wasserschwein ================= */
const CAPY = "#9C6B3E", CAPY_D = "#7A5230", CAPY_L = "#B9875A", SWEATER = "#4F7A4A";
const BRUNO_FIT: Fit = { torso: "M100 350 Q70 470 106 560 L294 560 Q330 470 300 350 Q262 304 200 304 Q138 304 100 350 Z", neck: [200, 308], bottom: 560, w: 100 };

export const brunoRig: Rig = {
  character_id: "bruno",
  rig_type: "svg_rig",
  parts: [
    // Arme liegen hinter dem Körper: die runde Schulter bleibt beim Drehen verdeckt, nichts wirkt abgeschnitten
    { id: "arm_l", parent: "body", layer: 4, pivot: [112, 372], rotation: [-30, 170] },
    { id: "forearm_l", parent: "arm_l", layer: 5, pivot: [84, 436], rotation: [-10, 150] },
    { id: "arm_r", parent: "body", layer: 4, pivot: [288, 372], rotation: [-170, 30] },
    { id: "forearm_r", parent: "arm_r", layer: 5, pivot: [316, 436], rotation: [-150, 10] },
    { id: "body", layer: 10, pivot: [200, 596], rotation: [-8, 8] },
    { id: "costume", parent: "body", layer: 12, pivot: [200, 596] },
    { id: "holster", parent: "body", layer: 22, pivot: [200, 596] },
    { id: "scarf", parent: "body", layer: 26, pivot: [200, 316] },
    { id: "ear_l", parent: "head", layer: 28, pivot: [140, 146], rotation: [-35, 25] },
    { id: "ear_r", parent: "head", layer: 28, pivot: [260, 146], rotation: [-25, 35] },
    { id: "head", parent: "body", layer: 30, pivot: [200, 305], rotation: [-15, 15], scale: 1.1 },
  ],
};

/** Gliedmaße als Kapsel: rundes Ende an beiden Gelenken, sieht in jeder Drehung verbunden aus */
const Limb: React.FC<{ x1: number; y1: number; x2: number; y2: number; w: number; fill: string }> = ({ x1, y1, x2, y2, w, fill }) => (
  <g strokeLinecap="round">
    <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={OUT} strokeWidth={w + SW * 2} />
    <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={fill} strokeWidth={w} />
    <path d={`M${x1 + w * 0.22} ${y1} L${x2 + w * 0.22} ${y2}`} stroke={darken(fill)} strokeWidth={w * 0.3} />
  </g>
);

const brunoArm = (side: -1 | 1): Pick<PartArt, string> => {
  const x = (v: number) => (side === -1 ? v : 400 - v);
  return {
    [`arm_${side === -1 ? "l" : "r"}`]: ({ pose }) => <Limb x1={x(112)} y1={372} x2={x(84)} y2={436} w={46} fill={sleeve(pose, SWEATER)} />,
    [`forearm_${side === -1 ? "l" : "r"}`]: ({ pose }) => (
      <g>
        <Limb x1={x(84)} y1={436} x2={x(74)} y2={488} w={42} fill={sleeve(pose, SWEATER)} />
        <path d={`M${x(52)} ${492} L${x(96)} ${494}`} stroke={OUT} strokeWidth={18} strokeLinecap="round" />
        <path d={`M${x(52)} ${492} L${x(96)} ${494}`} stroke={pose.outfit === "santa" ? "#FFFFFF" : darken(sleeve(pose, SWEATER), 0.8)} strokeWidth={8} strokeLinecap="round" />
        {side === -1 && <rect x={54} y={480} width={38} height={10} rx={4} {...outlined("#F2C230")} strokeWidth={3} />}
        <Part d={ell(x(73), 510, 21, 17)} fill={CAPY} />
        <Strokes d={`M${x(64)} 522 v-6 M${x(73)} 525 v-7 M${x(82)} 522 v-6`} w={3} />
      </g>
    ),
  };
};

const brunoArt: PartArt = {
  ...brunoArm(-1),
  ...brunoArm(1),
  costume: ({ pose }) => <Costume pose={pose} fit={BRUNO_FIT} base={SWEATER} />,
  scarf: ({ pose }) => <Scarf pose={pose} fit={BRUNO_FIT} />,
  holster: ({ pose }) => <Holster pose={pose} fit={BRUNO_FIT} />,
  body: () => (
    <g>
      <Part d="M128 540 h56 v46 q0 10 -10 10 h-36 q-10 0 -10 -10 Z" fill={CAPY_D} />
      <Part d="M216 540 h56 v46 q0 10 -10 10 h-36 q-10 0 -10 -10 Z" fill={CAPY_D} />
      <Strokes d="M142 596 v-10 M156 596 v-10 M170 596 v-10 M230 596 v-10 M244 596 v-10 M258 596 v-10" w={3} />
      <Part d="M100 350 Q70 470 106 560 L294 560 Q330 470 300 350 Q262 304 200 304 Q138 304 100 350 Z" fill={SWEATER} dx={-20} dy={-12} />
      <Strokes
        d="M160 350 q8 12 0 24 q-8 12 0 24 q8 12 0 24 q-8 12 0 24 q8 12 0 24 q-8 12 0 24 M240 350 q8 12 0 24 q-8 12 0 24 q8 12 0 24 q-8 12 0 24 q8 12 0 24 q-8 12 0 24"
        w={4}
        color={darken(SWEATER, 0.7)}
      />
      <path d="M110 540 L290 540" stroke={OUT} strokeWidth={4} />
      <Strokes d="M130 546 v12 M150 548 v12 M170 548 v12 M190 548 v12 M210 548 v12 M230 548 v12 M250 548 v12 M270 546 v12" w={3} />
      <path d="M164 306 L200 338 L236 306 L222 300 L200 318 L178 300 Z" {...outlined("#EDEDED")} strokeWidth={4} />
    </g>
  ),
  ear_l: () => (
    <g>
      <Part d={ell(132, 132, 20, 20)} fill={CAPY_D} />
      <circle cx={134} cy={134} r={9} fill={darken(CAPY_D, 0.7)} />
    </g>
  ),
  ear_r: () => (
    <g>
      <Part d={ell(268, 132, 20, 20)} fill={CAPY_D} />
      <circle cx={266} cy={134} r={9} fill={darken(CAPY_D, 0.7)} />
    </g>
  ),
  head: ({ pose }) => pose.back ? (
    <g>
      <Part d="M106 196 Q104 118 200 114 Q296 118 294 196 L298 210 L290 216 L294 230 L290 250 Q290 312 200 314 Q110 312 110 250 L106 230 L110 216 L102 210 Z" fill={CAPY} dx={-16} dy={-12} />
      <Strokes d="M170 150 l6 10 M200 140 v14 M230 150 l-6 10 M160 210 l8 8 M240 210 l-8 8 M200 230 v14 M176 270 l6 8 M224 270 l-6 8" w={3} color={CAPY_D} />
      <HatAt hat={hatOf(pose)} x={200} y={130} s={1.25} />
    </g>
  ) : (
    <g>
      <Part
        d="M106 196 Q104 118 200 114 Q296 118 294 196 L298 210 L290 216 L294 230 L290 250 Q290 312 200 314 Q110 312 110 250 L106 230 L110 216 L102 210 Z"
        fill={CAPY}
        dx={-16}
        dy={-12}
      />
      <Strokes d="M170 130 l6 10 M190 124 l2 12 M212 124 l-2 12 M232 130 l-6 10 M122 170 l10 4 M278 170 l-10 4" w={3} color={CAPY_D} />
      <path d="M128 232 Q200 210 272 232 Q278 302 200 308 Q122 302 128 232 Z" fill={CAPY_L} stroke={OUT} strokeWidth={4} />
      <ellipse cx={178} cy={250} rx={9} ry={13} fill={OUT} />
      <ellipse cx={222} cy={250} rx={9} ry={13} fill={OUT} />
      <Strokes d="M150 270 l-16 -4 M150 280 l-14 4 M250 270 l16 -4 M250 280 l14 4" w={2.5} />
      <Face pose={pose} eyes={[160, 240, 184]} r={18} lid={CAPY} iris="#3B2614" brow={152} browW={38} browColor={darken(CAPY_D, 0.6)} mouth={[200, 284, 34]} />
      <Sick on={pose.sick} cold={pose.outfit === "winter" ? (pose.frozen ? 2 : 1) : 0} l={160} r={240} y={184} rad={18} />
      <Glasses on={pose.glasses} l={160} r={240} y={184} rad={18} />
      <HatAt hat={hatOf(pose)} x={200} y={130} s={1.25} />
    </g>
  ),
};

/* ================= Pip, der Wüstenfuchs (Fennek) ================= */
const FEN = "#EFC27E", FEN_L = "#FFF3DD", EAR_IN = "#F2A7A0", HOODIE = "#F2B632";
const PIP_FIT: Fit = { torso: "M140 420 Q128 500 144 584 L256 584 Q272 500 260 420 Q232 398 200 398 Q168 398 140 420 Z", neck: [200, 402], bottom: 584, w: 60 };

export const pipRig: Rig = {
  character_id: "pip",
  rig_type: "svg_rig",
  parts: [
    { id: "tail", parent: "body", layer: 0, pivot: [255, 556], rotation: [-25, 25] },
    { id: "body", layer: 10, pivot: [200, 600], rotation: [-8, 8] },
    { id: "costume", parent: "body", layer: 12, pivot: [200, 600] },
    { id: "holster", parent: "body", layer: 22, pivot: [200, 600] },
    { id: "scarf", parent: "body", layer: 26, pivot: [200, 410] },
    { id: "arm_l", parent: "body", layer: 20, pivot: [150, 436], rotation: [-30, 150] },
    { id: "arm_r", parent: "body", layer: 20, pivot: [250, 436], rotation: [-150, 30] },
    { id: "ear_l", parent: "head", layer: 28, pivot: [172, 292], rotation: [-30, 20] },
    { id: "ear_r", parent: "head", layer: 28, pivot: [228, 292], rotation: [-20, 30] },
    { id: "head", parent: "body", layer: 30, pivot: [200, 400], rotation: [-20, 20], scale: 1.15 },
  ],
};

const pipArt: PartArt = {
  costume: ({ pose }) => <Costume pose={pose} fit={PIP_FIT} base={HOODIE} />,
  scarf: ({ pose }) => <Scarf pose={pose} fit={PIP_FIT} />,
  holster: ({ pose }) => <Holster pose={pose} fit={PIP_FIT} />,
  tail: () => (
    <g>
      <Part d="M250 540 Q340 540 330 450 Q322 404 346 392 Q384 432 368 504 Q350 578 250 572 Z" fill={FEN} />
      <path d="M336 404 Q346 390 352 394 Q372 418 368 446 Q350 434 336 404 Z" fill="#6B4A2B" />
    </g>
  ),
  body: () => (
    <g>
      <Part d={ell(176, 592, 28, 13)} fill={FEN} />
      <Part d={ell(224, 592, 28, 13)} fill={FEN} />
      <Part d="M140 420 Q128 500 144 584 L256 584 Q272 500 260 420 Q232 398 200 398 Q168 398 140 420 Z" fill={HOODIE} dx={-14} />
      <path d="M146 420 Q200 446 254 420 Q250 398 200 394 Q150 398 146 420 Z" {...outlined(darken(HOODIE, 0.85))} />
      <path d="M166 500 L234 500 L242 544 L158 544 Z" {...outlined(darken(HOODIE, 0.9))} strokeWidth={4} />
      <Strokes d="M188 428 L186 472 M212 428 L214 472" w={4} />
      <circle cx={186} cy={476} r={4} fill="#fff" stroke={OUT} strokeWidth={2} />
      <circle cx={214} cy={476} r={4} fill="#fff" stroke={OUT} strokeWidth={2} />
      <Strokes d="M144 572 h112" w={3} />
    </g>
  ),
  arm_l: ({ pose }) => (
    <g>
      <Part d="M142 430 Q112 480 126 530 L150 524 Q142 484 160 446 Z" fill={sleeve(pose, HOODIE)} />
      <Part d={ell(138, 536, 14, 14)} fill={FEN} />
    </g>
  ),
  arm_r: ({ pose }) => (
    <g>
      <Part d="M258 430 Q288 480 274 530 L250 524 Q258 484 240 446 Z" fill={sleeve(pose, HOODIE)} />
      <Paw x={262} y={536} fill={FEN} point={pose.point} />
    </g>
  ),
  ear_l: ({ pose }) => (
    <g>
      <Part d="M152 304 L104 158 Q154 176 190 282 Z" fill={FEN} />
      <path d="M158 290 L120 186 Q152 204 178 278 Z" fill={pose.back ? "#D9AE6E" : EAR_IN} />
      <Strokes d="M140 236 l10 -2 M146 256 l10 -2" w={3} color="#fff" />
    </g>
  ),
  ear_r: ({ pose }) => (
    <g>
      <Part d="M248 304 L296 158 Q246 176 210 282 Z" fill={FEN} />
      <path d="M242 290 L280 186 Q248 204 222 278 Z" fill={pose.back ? "#D9AE6E" : EAR_IN} />
      <Strokes d="M260 236 l-10 -2 M254 256 l-10 -2" w={3} color="#fff" />
    </g>
  ),
  head: ({ pose }) => pose.back ? (
    <g>
      <path d="M190 270 L196 254 L202 268 L210 256 L212 272 Z" {...outlined(FEN)} />
      <Part d="M132 330 Q130 272 200 266 Q270 272 268 330 L284 342 L266 348 L278 362 L256 364 Q240 392 200 404 Q160 392 144 364 L122 362 L134 348 L116 342 Z" fill={FEN} dx={-12} dy={-10} />
      <Strokes d="M184 300 l6 8 M216 300 l-6 8 M200 320 v12 M182 356 l6 8 M218 356 l-6 8" w={3} color="#C99A5A" />
      <HatAt hat={hatOf(pose)} x={200} y={276} s={0.85} />
    </g>
  ) : (
    <g>
      <Part
        d="M132 330 Q130 272 200 266 Q270 272 268 330 L284 342 L266 348 L278 362 L256 364 Q240 392 200 404 Q160 392 144 364 L122 362 L134 348 L116 342 Z"
        fill={FEN}
        dx={-12}
        dy={-10}
      />
      <path d="M190 270 L196 254 L202 268 L210 256 L212 272 Z" {...outlined(FEN)} />
      <path d="M166 360 Q200 338 234 360 Q230 394 200 402 Q170 394 166 360 Z" fill={FEN_L} />
      <ellipse cx={200} cy={362} rx={10} ry={7} {...outlined(OUT)} strokeWidth={3} />
      <ellipse cx={197} cy={360} rx={3} ry={2} fill="#fff" />
      <Strokes d="M180 368 l-18 -2 M180 376 l-16 4 M220 368 l18 -2 M220 376 l16 4" w={2.5} />
      <Face pose={pose} eyes={[172, 228, 326]} r={20} lid={FEN} iris="#9A5B1E" brow={294} browW={30} browColor="#8C5A2B" mouth={[200, 384, 22]} />
      <Sick on={pose.sick} cold={pose.outfit === "winter" ? (pose.frozen ? 2 : 1) : 0} l={172} r={228} y={326} rad={17} />
      <Glasses on={pose.glasses} l={172} r={228} y={326} rad={17} />
      <HatAt hat={hatOf(pose)} x={200} y={276} s={0.85} />
    </g>
  ),
};

export const Tim: React.FC<Props> = (p) => <RigRenderer rig={timRig} art={timArt} {...p} />;
export const Bruno: React.FC<Props> = (p) => <RigRenderer rig={brunoRig} art={brunoArt} {...p} />;
export const Pip: React.FC<Props> = (p) => <RigRenderer rig={pipRig} art={pipArt} {...p} />;
