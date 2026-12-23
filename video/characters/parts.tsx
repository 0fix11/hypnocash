// Gemeinsame Teile für alle Figuren: Sticker-Stil mit dicker schwarzer Kontur,
// flachen Farben und wenigen Schatten (Stil-Vorbild: finanz.lehre, eigene Figuren).
import React, { useId } from "react";

export const OUT = "#161616";
export const SW = 7;

export type Expr = "smug" | "happy" | "shocked";
export type Hat = "none" | "beret" | "cowboy" | "crown" | "tophat" | "police" | "beanie" | "santa" | "fedora" | "bush_hat" | "head_wrap" | "elf_hat";
/** Kostüm über der Grundkleidung (eigene Rig-Teile "costume" und "scarf") */
export type Outfit = "default" | "winter" | "suit" | "santa" | "cardigan" | "artist" | "explorer" | "swordsman" | "elf" | "trainer" | "grinch_half" | "grinch_full" | "statue" | "winter_frozen";

const line = { stroke: OUT, strokeWidth: SW, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
export const outlined = (fill: string) => ({ fill, ...line });

/** side: -1 = linkes Auge (vom Betrachter), 1 = rechtes. gaze -1..1, blink 0 (offen) .. 1 (zu). */
export const Eye: React.FC<{
  x: number; y: number; r: number; expr: Expr; side: -1 | 1; lid: string;
  iris?: string; gaze?: [number, number]; blink?: number; arc?: string;
}> = ({ x, y, r, expr, side, lid, iris = "#5A3A1E", gaze = [0, 0], blink = 0, arc = OUT }) => {
  const id = useId().replace(/:/g, "");
  if (expr === "happy") {
    // Strich-Auge; arc = Farbe, damit es auf dunklen Augenflecken sichtbar bleibt
    return <path d={`M${x - r} ${y + 4} Q${x} ${y - r * 1.1} ${x + r} ${y + 4}`} fill="none" {...line} stroke={arc} strokeWidth={SW * 1.1} />;
  }
  const rr = expr === "shocked" ? r * 1.15 : r;
  const pr = expr === "shocked" ? rr * 0.42 : rr * 0.62;
  const px = x + gaze[0] * rr * 0.3;
  const py = y + gaze[1] * rr * 0.3 + (expr === "smug" ? rr * 0.25 : 0);
  const outer = x + side * (rr + 3);
  const inner = x - side * (rr + 3);
  const top = y - rr - 4, bottom = y + rr + 4;
  const [o0, i0] = expr === "smug" ? [y - rr * 0.18, y + rr * 0.02] : [top, top];
  const o = o0 + (bottom - o0) * blink, i = i0 + (bottom - i0) * blink;
  return (
    <g>
      <clipPath id={id}>
        <circle cx={x} cy={y} r={rr} />
      </clipPath>
      <circle cx={x} cy={y} r={rr} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        <circle cx={px} cy={py} r={pr} fill={iris} stroke={OUT} strokeWidth={3} />
        <circle cx={px} cy={py} r={pr * 0.55} fill={OUT} />
        <circle cx={px - pr * 0.4} cy={py - pr * 0.4} r={pr * 0.3} fill="#fff" />
        <circle cx={px + pr * 0.35} cy={py + pr * 0.35} r={pr * 0.13} fill="#fff" />
        {o > top + 1 && (
          <polygon points={`${outer},${top} ${inner},${top} ${inner},${i} ${outer},${o}`} fill={lid} stroke={OUT} strokeWidth={SW * 0.8} />
        )}
      </g>
      <circle cx={x} cy={y} r={rr} fill="none" stroke={OUT} strokeWidth={SW * 0.75} />
    </g>
  );
};

export const Brow: React.FC<{ x: number; y: number; w: number; expr: Expr; side: -1 | 1; color?: string }> = ({ x, y, w, expr, side, color = OUT }) => {
  const lift = expr === "shocked" ? 16 : expr === "happy" ? 8 : side === -1 ? 10 : -2;
  const yy = y - lift;
  const tiltIn = expr === "smug" && side === 1 ? 6 : 0;
  const x1 = x - w / 2, x2 = x + w / 2;
  const yIn = yy + tiltIn, yOut = yy;
  const [ya, yb] = side === -1 ? [yOut, yIn] : [yIn, yOut];
  return <path d={`M${x1} ${ya} Q${x} ${yy - (expr === "smug" && side === 1 ? 2 : 10)} ${x2} ${yb}`} fill="none" stroke={color} strokeWidth={SW * 1.3} strokeLinecap="round" />;
};

export type MouthShape = "closed" | "smirk" | "smile" | "open" | "wide" | "o";
export const exprMouth: Record<Expr, MouthShape> = { smug: "smirk", happy: "open", shocked: "o" };
const IN = "#7A1F2B";

/** Mundformen als eigene Pfade: Ausdrücke plus Sprech-Formen (Viseme). */
export const Mouth: React.FC<{ x: number; y: number; w: number; shape: MouthShape }> = ({ x, y, w, shape }) => {
  const h = w / 2;
  switch (shape) {
    case "closed":
      return <path d={`M${x - h} ${y} Q${x} ${y + 4} ${x + h} ${y}`} fill="none" {...line} />;
    case "smirk":
      return <path d={`M${x - h} ${y} Q${x} ${y + w * 0.22} ${x + h} ${y - w * 0.22}`} fill="none" {...line} />;
    case "smile":
      return <path d={`M${x - h} ${y - 3} Q${x} ${y + w * 0.45} ${x + h} ${y - 3}`} fill="none" {...line} />;
    case "open":
      return (
        <g>
          <path d={`M${x - h} ${y - 2} Q${x} ${y + w * 0.85} ${x + h} ${y - 2} Z`} fill={IN} {...line} />
          <path d={`M${x - h * 0.45} ${y + w * 0.4} Q${x} ${y + w * 0.2} ${x + h * 0.45} ${y + w * 0.4}`} fill="#E5707E" />
        </g>
      );
    case "wide":
      return (
        <g>
          <path d={`M${x - h * 1.15} ${y - 4} Q${x} ${y + w * 0.7} ${x + h * 1.15} ${y - 4} Q${x} ${y + 2} ${x - h * 1.15} ${y - 4} Z`} fill={IN} {...line} />
          <path d={`M${x - h * 0.8} ${y - 1} L${x + h * 0.8} ${y - 1} L${x + h * 0.7} ${y + 6} L${x - h * 0.7} ${y + 6} Z`} fill="#fff" />
        </g>
      );
    case "o":
      return <ellipse cx={x} cy={y + 6} rx={w * 0.2} ry={w * 0.28} fill={IN} {...line} />;
  }
};

/** Hüte sitzen mit ihrer Unterkante auf (0,0); vom Aufrufer verschoben und skaliert. */
export const HatShape: React.FC<{ hat: Hat }> = ({ hat }) => {
  switch (hat) {
    case "beret":
      return (
        <g transform="rotate(-12)">
          <ellipse cx={-5} cy={-16} rx={74} ry={26} {...outlined("#2B2B33")} />
          <path d="M-2 -42 l4 -14" {...line} />
        </g>
      );
    case "cowboy":
      return (
        <g>
          <path d="M-50 -4 Q-56 -78 -18 -80 Q0 -64 18 -80 Q56 -78 50 -4 Z" {...outlined("#8B5A2B")} />
          <path d="M-50 -22 L50 -22 L50 -8 L-50 -8 Z" fill="#4A2E14" />
          <path d="M-100 -12 Q-90 6 0 6 Q90 6 100 -12 Q80 -2 0 -4 Q-80 -2 -100 -12 Z" {...outlined("#9C6A35")} />
        </g>
      );
    case "crown":
      return (
        <g>
          <path d="M-56 0 L-62 -70 L-30 -38 L0 -82 L30 -38 L62 -70 L56 0 Z" {...outlined("#F2C230")} />
          <circle cx={0} cy={-18} r={9} {...outlined("#D7263D")} />
          <circle cx={-34} cy={-16} r={7} {...outlined("#2E86DE")} />
          <circle cx={34} cy={-16} r={7} {...outlined("#2E86DE")} />
        </g>
      );
    case "tophat":
      return (
        <g>
          <rect x={-46} y={-100} width={92} height={96} rx={4} {...outlined("#1E1E24")} />
          <rect x={-46} y={-30} width={92} height={16} fill="#B3261E" />
          <ellipse cx={0} cy={-4} rx={80} ry={12} {...outlined("#1E1E24")} />
        </g>
      );
    case "police":
      return (
        <g>
          <path d="M-62 -4 Q-66 -66 0 -68 Q66 -66 62 -4 Z" {...outlined("#1F2F5C")} />
          <path d="M-62 -4 Q0 22 62 -4 Q0 6 -62 -4 Z" {...outlined("#111")} />
          <path d="M0 -50 l12 8 -4 14 h-16 l-4 -14 z" {...outlined("#F2C230")} />
        </g>
      );
    case "beanie":
      return (
        <g>
          <path d="M-60 -6 Q-66 -92 0 -94 Q66 -92 60 -6 Z" {...outlined("#2E86DE")} />
          <path d="M-36 -70 Q-30 -40 -34 -14 M0 -88 V-14 M36 -70 Q30 -40 34 -14" stroke="#1F6CB8" strokeWidth={5} fill="none" />
          <rect x={-68} y={-26} width={136} height={30} rx={12} {...outlined("#1F6CB8")} />
          <path d="M-50 -20 V-2 M-30 -20 V-2 M-10 -20 V-2 M10 -20 V-2 M30 -20 V-2 M50 -20 V-2" stroke="#174F87" strokeWidth={4} />
          <circle cx={0} cy={-100} r={20} {...outlined("#FFFFFF")} />
        </g>
      );
    case "santa":
      return (
        <g>
          <path d="M-58 -6 Q-40 -110 50 -104 Q92 -86 96 -40 L78 -40 Q70 -76 40 -74 Q24 -40 58 -6 Z" {...outlined("#C62828")} />
          <path d="M-30 -60 Q0 -90 40 -88" stroke="#E0574F" strokeWidth={8} fill="none" strokeLinecap="round" />
          <rect x={-70} y={-30} width={140} height={34} rx={16} {...outlined("#FFFFFF")} />
          <circle cx={92} cy={-36} r={20} {...outlined("#FFFFFF")} />
        </g>
      );
    case "elf_hat": // Elfenmütze (eigene Gestaltung): roter Spitzhut mit blauen Ringen, zur Seite geknickt, goldenes Glöckchen
      return (
        <g>
          <path d="M-62 -6 Q-56 -70 -10 -104 Q30 -130 92 -112 Q60 -96 44 -70 Q60 -40 62 -6 Z" {...outlined("#C0392B")} />
          <path d="M-40 -60 Q0 -76 50 -62 M-18 -94 Q20 -104 60 -100" stroke="#2E4E9C" strokeWidth={12} fill="none" />
          <rect x={-68} y={-24} width={136} height={26} rx={8} {...outlined("#2E4E9C")} />
          <path d="M-58 -10 h16 M-28 -10 h16 M2 -10 h16 M32 -10 h16" stroke="#E8EEF8" strokeWidth={6} />
          <circle cx={98} cy={-108} r={14} {...outlined("#E8B730")} />
          <path d="M92 -104 Q98 -96 104 -104" stroke="#7A5A10" strokeWidth={3} fill="none" />
        </g>
      );
    case "head_wrap": // dunkles Tuch, mehrfach um den Kopf gewickelt, Zipfel hängt seitlich (eigene Gestaltung)
      return (
        <g>
          <path d="M58 -20 Q96 10 88 70 Q76 76 70 66 Q76 20 46 -6 Z" {...outlined("#2B2833")} />
          <path d="M-64 -4 Q-70 -86 0 -92 Q70 -86 64 -4 Q0 12 -64 -4 Z" {...outlined("#34303D")} />
          <path d="M-62 -24 Q0 -2 62 -30 M-56 -50 Q0 -30 58 -58 M-40 -74 Q4 -58 44 -80" stroke="#1C1A22" strokeWidth={5} fill="none" />
          <path d="M-64 -4 Q0 14 64 -4" stroke="#8E2A20" strokeWidth={6} fill="none" />
        </g>
      );
    case "bush_hat": // Buschhut (eigene Gestaltung): sandfarben, eine Krempe hochgeklappt, Kinnband
      return (
        <g>
          <path d="M-34 4 Q-40 40 -20 70 M34 4 Q40 40 20 70" stroke="#6B4E2E" strokeWidth={4} fill="none" />
          <path d="M-112 6 Q-60 -14 0 -14 Q60 -14 96 -40 Q112 -30 104 0 Q60 18 0 16 Q-60 18 -112 6 Z" {...outlined("#CDB78A")} />
          <path d="M-56 -8 Q-60 -64 0 -70 Q60 -64 56 -8 Q0 4 -56 -8 Z" {...outlined("#D8C496")} />
          <path d="M-56 -22 Q0 -10 56 -22 L56 -8 Q0 4 -56 -8 Z" fill="#7A5A36" />
          <circle cx={74} cy={-26} r={7} {...outlined("#B8862E")} />
        </g>
      );
    case "fedora": // Filzhut mit Delle und Band (60er-Star)
      return (
        <g>
          <path d="M-104 -2 Q-60 -26 0 -24 Q60 -26 104 -2 Q60 14 0 12 Q-60 14 -104 -2 Z" {...outlined("#4A4038")} />
          <path d="M-58 -14 Q-62 -70 -36 -84 Q-10 -74 0 -86 Q12 -74 36 -84 Q62 -70 58 -14 Q0 -4 -58 -14 Z" {...outlined("#5B4F45")} />
          <path d="M-56 -30 Q0 -18 56 -30 L58 -14 Q0 -4 -58 -14 Z" fill="#1E1A17" />
          <path d="M-24 -74 Q0 -60 24 -74" stroke="#3B332C" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
};

/** Hex-Farbe abdunkeln (f < 1) */
export const darken = (hex: string, f = 0.78) =>
  "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");

/** Fläche mit Kontur und Cel-Schatten unten rechts (Kopie der Form, nach oben links verschoben). */
export const Part: React.FC<{ d: string; fill: string; dx?: number; dy?: number; shade?: string }> = ({ d, fill, dx = -12, dy = -10, shade }) => {
  const id = useId().replace(/:/g, "");
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={shade ?? darken(fill)} />
      <g clipPath={`url(#${id})`}>
        <path d={d} fill={fill} transform={`translate(${dx} ${dy})`} />
      </g>
      <path d={d} fill="none" {...line} />
    </g>
  );
};

/** Ellipse als Pfad, damit Part sie schattieren kann. */
export const ell = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;

/** Kurze Fell- oder Faltenstriche */
export const Strokes: React.FC<{ d: string; w?: number; color?: string }> = ({ d, w = 4, color = OUT }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
);
