// Hintergründe im Sticker-Stil der Figuren, in drei Tiefen-Ebenen (shot-composition):
// far = blass, langsamstes Treiben (Ambient) · mid = Set-Details · floor = Boden passend zum Ort.
// Die Bildmitte (Requisite ~540/580, Text oben/unten) bleibt bewusst ruhig.
import React, { useContext } from "react";
import { has3D, Use3D } from "../three/Sets3D";
export { Use3D };
import { useCurrentFrame } from "remotion";
import { OUT } from "../characters/parts";
import type { Scene } from "../../pipeline/story-schema";

type Layer = (t: number) => React.ReactNode;
type Def = { sky: [string, string]; ground: string; far?: Layer; mid: Layer; floor: Layer; clouds?: boolean };

const o = { stroke: OUT, strokeWidth: 8, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const thin = { stroke: OUT, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const drift = (t: number, amp: number, period: number, phase = 0) => Math.sin(t / period + phase) * amp;
const hl = (d: string, w = 8) => <path d={d} stroke="#fff" strokeWidth={w} strokeLinecap="round" fill="none" opacity={0.45} />;

const stars = (t: number, n = 40, maxY = 1000) =>
  Array.from({ length: n }, (_, i) => {
    const x = (i * 241) % 1080, y = (i * 137) % maxY, r = 2 + (i % 3);
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t / 22 + i));
    return i % 7 === 0 ? (
      <path key={i} d={`M${x} ${y - 10} L${x + 3} ${y - 3} L${x + 10} ${y} L${x + 3} ${y + 3} L${x} ${y + 10} L${x - 3} ${y + 3} L${x - 10} ${y} L${x - 3} ${y - 3} Z`} fill="#FFF6C8" opacity={a} />
    ) : (
      <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={a} />
    );
  });

const Cloud: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-110 34 Q-122 -14 -66 -22 Q-48 -76 8 -62 Q48 -94 92 -46 Q150 -44 136 34 Z" fill="#FFFFFF" {...o} strokeWidth={7} />
    <path d="M-96 34 Q-40 18 20 26 Q80 18 128 34 Z" fill="#DCE8F2" />
    {hl("M-40 -40 Q-10 -60 20 -50", 6)}
  </g>
);

const Clouds: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {[[150, 250, 1], [700, 170, 0.75], [1000, 430, 0.6], [420, 470, 0.45]].map(([x, y, s], i) => (
      <Cloud key={i} x={((x + t * (0.35 + i * 0.15)) % 1450) - 180} y={y} s={s} />
    ))}
  </g>
);

const Bird: React.FC<{ x: number; y: number; t: number; i: number }> = ({ x, y, t, i }) => {
  const flap = Math.sin(t / 4 + i) * 10;
  return <path d={`M${x - 26} ${y + flap} Q${x - 12} ${y - 14} ${x} ${y} Q${x + 12} ${y - 14} ${x + 26} ${y + flap}`} fill="none" {...thin} strokeWidth={6} />;
};

/* ---------- Bausteine ---------- */
const Plant: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-50, -20, 10, 40].map((a, i) => (
      <g key={i} transform={`rotate(${a + drift(t, 3, 30, i)})`}>
        <path d="M0 0 Q-30 -90 0 -170 Q30 -90 0 0 Z" fill={i % 2 ? "#3FA35E" : "#2F8F4E"} {...thin} />
        <path d="M0 -10 V-150" stroke="#1F6B38" strokeWidth={4} />
      </g>
    ))}
    <path d="M-60 0 H60 L46 90 H-46 Z" fill="#C2693E" {...o} />
    <path d="M-66 0 H66 V18 H-66 Z" fill="#A4552F" {...o} strokeWidth={6} />
  </g>
);

const Pine: React.FC<{ x: number; y: number; s?: number; snow?: boolean }> = ({ x, y, s = 1, snow }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-14} y={-20} width={28} height={50} fill="#6B4A2B" {...thin} />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <path d={`M${-110 + i * 22} ${-20 - i * 80} L0 ${-150 - i * 80} L${110 - i * 22} ${-20 - i * 80} Z`} fill={["#2E6B4A", "#347A55", "#3B8A60"][i]} {...o} strokeWidth={6} />
        {snow && <path d={`M${-60 + i * 12} ${-95 - i * 80} L0 ${-150 - i * 80} L${60 - i * 12} ${-95 - i * 80} Q0 ${-80 - i * 80} ${-60 + i * 12} ${-95 - i * 80} Z`} fill="#fff" />}
      </g>
    ))}
  </g>
);

const Cactus: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const d = "M0 0 V-230 M0 -110 Q-55 -110 -55 -170 M0 -150 Q50 -150 50 -200";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={d} stroke={OUT} strokeWidth={62} strokeLinecap="round" fill="none" />
      <path d={d} stroke="#5FA35A" strokeWidth={46} strokeLinecap="round" fill="none" />
      <path d="M10 -20 V-220 M-45 -120 V-165 M60 -160 V-195" stroke="#4A8A46" strokeWidth={8} strokeLinecap="round" />
      {[[-12, -60], [12, -140], [-10, -190], [-40, -150], [44, -185]].map(([a, b], i) => <path key={i} d={`M${a} ${b} l-8 -6 M${a} ${b} l8 -6`} stroke="#F4E6B8" strokeWidth={3} />)}
      <circle cx={0} cy={-248} r={14} fill="#F27BA6" {...thin} />
    </g>
  );
};

const Building: React.FC<{ x: number; y: number; w: number; c: string; t: number; seed: number; tower?: boolean }> = ({ x, y, w, c, t, seed, tower }) => (
  <g>
    {tower && (
      <g>
        <path d={`M${x + w / 2} ${y} V${y - 120}`} {...o} />
        <circle cx={x + w / 2} cy={y - 126} r={10} fill={Math.sin(t / 6 + seed) > 0 ? "#FF4D4D" : "#6B2B2B"} {...thin} />
      </g>
    )}
    <rect x={x} y={y} width={w} height={1320 - y} fill={c} {...o} />
    <rect x={x - 8} y={y - 14} width={w + 16} height={20} fill={c} {...o} strokeWidth={6} />
    {Array.from({ length: Math.floor((1260 - y) / 80) * 3 }, (_, j) => {
      const on = Math.sin(seed * 7 + j * 3.3 + Math.floor(t / 45) * (j % 5 === 0 ? 1 : 0)) > -0.2;
      return <rect key={j} x={x + 18 + (j % 3) * ((w - 36) / 3)} y={y + 30 + Math.floor(j / 3) * 80} width={(w - 36) / 3 - 14} height={44} rx={3} fill={on ? "#FFD86B" : "#4A4E78"} stroke={OUT} strokeWidth={3} />;
    })}
  </g>
);

/** Schneefall in einer Tiefe: Hintergrund klein und langsam, Vordergrund groß, schnell, weich (Parallaxe) */
export const Snowfall: React.FC<{ t: number; n: number; r: number; speed: number; seed?: number; blur?: boolean; maxY?: number }> = ({ t, n, r, speed, seed = 0, blur, maxY = 2000 }) => (
  <g opacity={blur ? 0.8 : 1} /* kein CSS-Blur: über der 3D-Leinwand ließ er unten einen schwarzen Streifen (Schnitt) */>
    {Array.from({ length: n }, (_, i) => {
      const j = i + seed * 31;
      const x = ((j * 211 + Math.sin(t / 25 + j) * 30) % 1080 + 1080) % 1080;
      const y = ((j * 97 + t * speed * (1 + (j % 3) * 0.25)) % (maxY + 100)) - 60;
      return <circle key={i} cx={x} cy={y} r={r * (0.7 + (j % 3) * 0.25)} fill="#fff" opacity={0.9} stroke={blur ? undefined : "#C9D8E8"} strokeWidth={blur ? 0 : 1.5} />;
    })}
  </g>
);

/** Lichterkette: bunte Birnchen entlang einer Linie, blinken versetzt */
const Lights: React.FC<{ x1: number; y1: number; x2: number; y2: number; n: number; t: number; sag?: number }> = ({ x1, y1, x2, y2, n, t, sag = 18 }) => {
  const C = ["#FF4D4D", "#FFD23F", "#4DD0FF", "#6BE36B", "#FF8AE2"];
  return (
    <g>
      <path d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}`} stroke="#1E2A1E" strokeWidth={3} fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const k = (i + 0.5) / n, x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k + sag * 4 * k * (1 - k) * 0.5;
        const on = Math.sin(t / 7 + i * 1.7) > -0.3;
        return <g key={i}><circle cx={x} cy={y + 8} r={on ? 13 : 0} fill={C[i % 5]} opacity={0.35} /><ellipse cx={x} cy={y + 8} rx={6} ry={8} fill={on ? C[i % 5] : "#555"} stroke={OUT} strokeWidth={2.5} /></g>;
      })}
    </g>
  );
};

/** Generisches Vorstadthaus (kein echtes Filmhaus): Holzwand, Schneedach, warme Fenster, Kranz, Lichterkette */
const House: React.FC<{ x: number; y: number; w: number; wall: string; roof: string; t: number; seed: number }> = ({ x, y, w, wall, roof, t, seed }) => {
  const h = w * 0.62, rh = w * 0.42;
  return (
    <g>
      <rect x={x + w * 0.66} y={y - h - rh * 0.9} width={w * 0.1} height={rh * 0.7} fill="#7A4E3A" {...o} strokeWidth={6} />
      <rect x={x} y={y - h} width={w} height={h} fill={wall} {...o} />
      {Array.from({ length: Math.floor(h / 28) }, (_, i) => <path key={i} d={`M${x + 6} ${y - h + 24 + i * 28} H${x + w - 6}`} stroke={darkenHex(wall)} strokeWidth={3} />)}
      <path d={`M${x - 24} ${y - h + 6} L${x + w / 2} ${y - h - rh} L${x + w + 24} ${y - h + 6} Z`} fill={roof} {...o} />
      <path d={`M${x - 24} ${y - h + 6} L${x + w / 2} ${y - h - rh} L${x + w + 24} ${y - h + 6} Q${x + w * 0.75} ${y - h - 14} ${x + w / 2} ${y - h - 4} Q${x + w * 0.25} ${y - h - 14} ${x - 24} ${y - h + 6} Z`} fill="#FFFFFF" opacity={0.95} />
      <Lights x1={x - 18} y1={y - h + 4} x2={x + w / 2} y2={y - h - rh + 6} n={6} t={t + seed * 9} sag={0} />
      <Lights x1={x + w / 2} y1={y - h - rh + 6} x2={x + w + 18} y2={y - h + 4} n={6} t={t + seed * 9 + 3} sag={0} />
      {[0.12, 0.62].map((k, i) => (
        <g key={i}>
          <rect x={x + w * k} y={y - h * 0.82} width={w * 0.26} height={h * 0.34} rx={4} fill={Math.sin(t / 60 + seed + i) > -0.8 ? "#FFD27A" : "#5A5E88"} {...thin} />
          <path d={`M${x + w * (k + 0.13)} ${y - h * 0.82} V${y - h * 0.48} M${x + w * k} ${y - h * 0.65} H${x + w * (k + 0.26)}`} {...thin} strokeWidth={4} />
          <path d={`M${x + w * k - 6} ${y - h * 0.47} H${x + w * (k + 0.26) + 6}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
        </g>
      ))}
      <rect x={x + w * 0.42} y={y - h * 0.42} width={w * 0.16} height={h * 0.42} rx={3} fill="#7A2E2E" {...thin} />
      <circle cx={x + w * 0.5} cy={y - h * 0.32} r={w * 0.05} fill="none" stroke="#2E7D32" strokeWidth={w * 0.03} />
      <circle cx={x + w * 0.5} cy={y - h * 0.32 + w * 0.05} r={4} fill="#D7263D" />
    </g>
  );
};
const darkenHex = (hex: string) => "#" + hex.slice(1).match(/../g)!.map((c) => Math.round(parseInt(c, 16) * 0.85).toString(16).padStart(2, "0")).join("");

/* ---------- Orte ---------- */
const DEFS: Record<Scene["setting"], Def> = {
  film_set: {
    sky: ["#231B36", "#3E2850"],
    ground: "#5E4232",
    far: () => (
      <g opacity={0.55}>
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${i * 170} 120 V1260`} stroke="#1A1428" strokeWidth={6} />)}
        <rect x={0} y={700} width={1080} height={12} fill="#1A1428" />
      </g>
    ),
    mid: (t) => (
      <g>
        {/* Licht-Traverse mit Scheinwerfern */}
        <rect x={-20} y={90} width={1120} height={30} fill="#55556A" {...o} />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${i * 80} 94 l40 22 l40 -22`} stroke={OUT} strokeWidth={4} fill="none" />)}
        {[170, 420, 660, 910].map((x, i) => (
          <g key={i}>
            <path d={`M${x} 120 L${x - 300 + drift(t, 40, 50, i)} 1300 L${x + 300 + drift(t, 40, 50, i)} 1300 Z`} fill="#FFF3B0" opacity={0.07} />
            <g transform={`translate(${x} 150) rotate(${drift(t, 6, 50, i)})`}>
              <path d="M-26 -30 H26 L34 30 H-34 Z" fill="#2B2B33" {...thin} />
              <ellipse cx={0} cy={32} rx={30} ry={9} fill="#FFF3B0" {...thin} />
            </g>
          </g>
        ))}
        {/* Lichtstativ links */}
        <g transform="translate(100 1290)">
          <path d="M0 0 L-50 0 M0 0 L50 0 M0 0 V-430 M0 -60 L-40 0 M0 -60 L40 0" {...o} fill="none" />
          <g transform="translate(0 -450) rotate(20)">
            <rect x={-60} y={-46} width={120} height={92} rx={10} fill="#3B3B45" {...o} />
            <rect x={-46} y={-32} width={92} height={64} rx={6} fill="#FFF3B0" {...thin} />
            {hl("M-34 -20 L-10 -20", 6)}
          </g>
        </g>
        {/* Regiestuhl rechts */}
        <g transform="translate(930 1300)">
          <path d="M-70 0 L70 -170 M70 0 L-70 -170" {...o} />
          <rect x={-80} y={-200} width={160} height={30} fill="#C0392B" {...o} strokeWidth={6} />
          <rect x={-80} y={-290} width={160} height={60} fill="#C0392B" {...o} strokeWidth={6} />
          <path d="M-80 -290 V-170 M80 -290 V-170" {...o} />
          <text x={0} y={-250} textAnchor="middle" fontFamily="Arial Black" fontSize={30} fill="#fff">
            DIRECTOR
          </text>
        </g>
      </g>
    ),
    floor: () => (
      <g>
        <path d="M-20 1440 Q300 1400 520 1470 T1100 1440" fill="none" stroke="#1E1E24" strokeWidth={10} />
        <path d="M200 1660 Q500 1600 760 1700" fill="none" stroke="#1E1E24" strokeWidth={10} />
        {[[360, 1360], [720, 1380]].map(([x, y], i) => <path key={i} d={`M${x - 26} ${y - 14} L${x + 26} ${y + 14} M${x + 26} ${y - 14} L${x - 26} ${y + 14}`} stroke="#FFD23F" strokeWidth={10} />)}
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M-20 ${1330 + i * 110} H1100`} stroke="rgba(0,0,0,0.18)" strokeWidth={5} />)}
      </g>
    ),
  },

  office: {
    sky: ["#E4D9C6", "#D6C8B0"],
    ground: "#7B8FA6",
    mid: (t) => (
      <g>
        {/* Wand: Fußleiste und Tapetenstreifen */}
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 100 + 40} 0 V1280`} stroke="rgba(0,0,0,0.05)" strokeWidth={30} />)}
        {/* Fenster mit Stadt und Jalousien */}
        <g>
          <rect x={250} y={250} width={580} height={560} fill="#9FD3F5" {...o} />
          <g transform={`translate(${drift(t, 8, 90)} 0)`}>
            {[[270, 560, 90, "#7F8FA6"], [370, 470, 120, "#6B7A90"], [500, 600, 90, "#8A9AB2"], [600, 430, 130, "#6B7A90"], [740, 580, 80, "#7F8FA6"]].map(([x, y, w, c], i) => (
              <g key={i}>
                <rect x={x as number} y={y as number} width={w as number} height={810 - (y as number)} fill={c as string} />
                {Array.from({ length: 6 }, (_, j) => <rect key={j} x={(x as number) + 14 + (j % 2) * ((w as number) / 2)} y={(y as number) + 20 + Math.floor(j / 2) * 50} width={16} height={22} fill="#D8ECFA" />)}
              </g>
            ))}
          </g>
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M250 ${280 + i * 22} H830`} stroke="#F2F2F2" strokeWidth={9} opacity={0.9} />)}
          <path d="M540 250 V810 M250 530 H830" {...o} />
          <rect x={230} y={800} width={620} height={26} fill="#E9E2D4" {...o} strokeWidth={6} />
        </g>
        {/* Wanduhr */}
        <g transform="translate(110 330)">
          <circle r={62} fill="#fff" {...o} />
          {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -50 V-42" transform={`rotate(${i * 30})`} stroke={OUT} strokeWidth={5} />)}
          <path d="M0 0 V-34" transform={`rotate(${t * 0.5})`} {...thin} strokeWidth={7} />
          <path d="M0 0 V-46" transform={`rotate(${t * 6})`} {...thin} />
        </g>
        {/* Filmplakat */}
        <g transform="translate(930 420) rotate(3)">
          <rect x={-80} y={-120} width={160} height={230} fill="#2B2140" {...o} />
          <circle cx={0} cy={-30} r={40} fill="#FFD23F" />
          <rect x={-56} y={50} width={112} height={14} fill="#fff" />
          <rect x={-40} y={74} width={80} height={10} fill="#999" />
        </g>
        {/* Aktenschrank rechts, Pflanze links */}
        <g>
          <rect x={890} y={900} width={170} height={390} fill="#9AA5B1" {...o} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={906} y={920 + i * 122} width={138} height={104} fill="#AEB8C4" {...thin} />
              <rect x={950} y={960 + i * 122} width={50} height={14} rx={6} fill="#555" />
            </g>
          ))}
          <rect x={920} y={860} width={40} height={40} fill="#F2E6C9" {...thin} />
          <rect x={970} y={850} width={40} height={50} fill="#E6D6B0" {...thin} />
        </g>
        <Plant x={110} y={1290} s={1.1} t={t} />
        {/* Schreibtisch hinter den Figuren */}
        <rect x={250} y={1100} width={580} height={40} rx={8} fill="#A47148" {...o} />
        <path d="M280 1140 V1290 M800 1140 V1290" {...o} strokeWidth={14} />
        <g transform="translate(720 1100)">
          <path d="M0 0 V-90 L-50 -140" {...o} fill="none" />
          <path d="M-90 -170 L-20 -130 L-40 -110 L-110 -150 Z" fill="#2E7D32" {...thin} />
          <rect x={-30} y={-8} width={60} height={10} fill="#333" />
        </g>
        <path d="M330 1100 l20 -40 h90 l-10 40 Z" fill="#fff" {...thin} />
        <rect x={470} y={1066} width={40} height={34} rx={6} fill="#C0392B" {...thin} />
      </g>
    ),
    floor: () => (
      <g>
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M-20 ${1340 + i * 80} H1100`} stroke="rgba(255,255,255,0.12)" strokeWidth={14} />)}
      </g>
    ),
  },

  desert: {
    sky: ["#FFCF80", "#FF9F5E"],
    ground: "#E8B25E",
    clouds: true,
    far: (t) => (
      <g>
        <circle cx={820} cy={430 + drift(t, 6, 80)} r={120} fill="#FFF2A8" {...o} />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -150 V-185" transform={`translate(820 ${430 + drift(t, 6, 80)}) rotate(${i * 30 + t * 0.3})`} stroke="#FFF2A8" strokeWidth={10} strokeLinecap="round" />)}
        <path d="M-20 1000 L80 1000 L110 820 L330 820 L360 1000 L560 1000 L590 900 L700 900 L730 1000 L1100 1000 V1100 H-20 Z" fill="#C9785A" {...o} opacity={0.75} />
        <path d="M110 860 H330 M590 930 H700" stroke="#A85E44" strokeWidth={8} opacity={0.7} />
      </g>
    ),
    mid: (t) => (
      <g>
        <path d={`M-50 1170 Q${280 + drift(t, 15, 90)} 1000 640 1170 Z`} fill="#F2C474" {...o} />
        <path d={`M420 1180 Q${800 + drift(t, 15, 90, 1)} 1040 1130 1180 Z`} fill="#EDB863" {...o} />
        <Cactus x={130} y={1250} s={1.05} />
        <Cactus x={960} y={1200} s={0.7} />
        {[0, 1].map((i) => <Bird key={i} x={300 + i * 70 + drift(t, 120, 60, i)} y={330 + i * 30} t={t} i={i} />)}
        <g transform={`translate(${((t * 4) % 1400) - 160} 1240) rotate(${t * 6})`}>
          <circle r={40} fill="none" stroke="#A06B3A" strokeWidth={6} />
          <path d="M-30 -20 Q0 30 30 -20 M-34 10 Q0 -30 34 10 M-10 -38 Q20 0 -10 38" fill="none" stroke="#A06B3A" strokeWidth={5} />
        </g>
      </g>
    ),
    floor: () => (
      <g>
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${-40 + (i % 2) * 120} ${1360 + i * 80} q120 -24 240 0 t240 0 t240 0 t240 0 t240 0`} fill="none" stroke="#C99448" strokeWidth={6} />)}
        <g transform="translate(900 1420)">
          <path d="M-60 20 Q-70 -30 -20 -40 Q30 -60 60 -10 Q70 20 40 24 Z" fill="#B9A07A" {...o} strokeWidth={6} />
          {hl("M-30 -24 Q0 -40 30 -20", 6)}
        </g>
      </g>
    ),
  },

  city_night: {
    sky: ["#0E1330", "#2E2A5C"],
    ground: "#2A2A35",
    far: (t) => (
      <g>
        {stars(t, 30, 700)}
        <g transform="translate(860 300)">
          <circle r={86} fill="#FFF6D0" {...o} />
          <circle cx={-26} cy={-18} r={16} fill="#EFE3B0" />
          <circle cx={22} cy={24} r={11} fill="#EFE3B0" />
          <circle cx={30} cy={-30} r={7} fill="#EFE3B0" />
        </g>
        <g opacity={0.6}>
          {[[0, 760, 140], [140, 680, 120], [260, 800, 160], [420, 640, 110], [530, 740, 150], [680, 690, 130], [810, 780, 170], [980, 720, 120]].map(([x, y, w], i) => (
            <rect key={i} x={x} y={y + drift(t, 0, 1)} width={w} height={600} fill="#252A50" />
          ))}
        </g>
      </g>
    ),
    mid: (t) => (
      <g transform={`translate(${drift(t, 10, 100)} 0)`}>
        <Building x={-20} y={760} w={190} c="#3B3F6B" t={t} seed={1} />
        <Building x={190} y={600} w={170} c="#46497A" t={t} seed={2} tower />
        <g>
          <rect x={190 + 40} y={540} width={90} height={60} fill="#6B4A3A" {...o} strokeWidth={6} />
          <path d="M230 540 Q275 500 320 540" fill="#5A3A2C" {...o} strokeWidth={6} />
        </g>
        <Building x={720} y={640} w={170} c="#46497A" t={t} seed={3} tower />
        <Building x={900} y={780} w={200} c="#3B3F6B" t={t} seed={4} />
        {[120, 960].map((x, i) => (
          <g key={i} transform={`translate(${x} 1300)`}>
            <ellipse cx={0} cy={40} rx={130} ry={26} fill="#FFE9A0" opacity={0.18} />
            <path d="M0 0 V-300 Q0 -330 40 -330" {...o} fill="none" strokeWidth={12} />
            <path d="M24 -330 H64 L56 -306 H32 Z" fill="#FFE9A0" {...thin} />
            <path d={`M44 -306 L-20 0 L120 0 Z`} fill="#FFE9A0" opacity={0.1} />
          </g>
        ))}
      </g>
    ),
    floor: () => (
      <g>
        <rect x={-20} y={1300} width={1120} height={30} fill="#55556A" />
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={i * 200 + 20} y={1600} width={120} height={18} fill="#E0E0E0" opacity={0.5} />)}
      </g>
    ),
  },

  space: {
    sky: ["#070720", "#1E1546"],
    ground: "#8C8C9E",
    far: (t) => (
      <g>
        <circle cx={260} cy={420} r={260} fill="#6B3FA0" opacity={0.18} />
        <circle cx={760} cy={760} r={300} fill="#2E86DE" opacity={0.14} />
        {stars(t, 70, 1250)}
      </g>
    ),
    mid: (t) => (
      <g>
        <g transform={`translate(${800 + drift(t, 14, 120)} ${360 + drift(t, 10, 90)})`}>
          <circle r={130} fill="#E07A5F" {...o} />
          <path d="M-126 -30 Q0 -10 126 -40 M-120 30 Q0 50 124 22 M-90 80 Q0 96 90 78" stroke="#C25E45" strokeWidth={16} fill="none" />
          {hl("M-80 -80 Q-40 -110 0 -110", 10)}
          <ellipse rx={220} ry={38} fill="none" stroke={OUT} strokeWidth={26} transform="rotate(-15)" />
          <ellipse rx={220} ry={38} fill="none" stroke="#F2CC8F" strokeWidth={14} transform="rotate(-15)" />
        </g>
        <g transform="translate(160 270)">
          <circle r={50} fill="#C9C9D6" {...o} />
          <circle cx={-14} cy={-10} r={10} fill="#A8A8B8" />
          <circle cx={18} cy={16} r={7} fill="#A8A8B8" />
        </g>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${((i * 380 + t * (1 + i * 0.4)) % 1300) - 120} ${880 + i * 90}) rotate(${t * (1 + i)})`}>
            <path d="M-34 -10 L-14 -32 L22 -26 L36 4 L14 30 L-24 24 Z" fill="#8A7A6A" {...thin} />
            <circle cx={4} cy={-4} r={6} fill="#6E5F50" />
          </g>
        ))}
        <g transform={`translate(${((t * 9) % 1600) - 300} ${200 + ((t * 3) % 300)})`}>
          <path d="M0 0 L-160 -60" stroke="#BFE6FF" strokeWidth={10} strokeLinecap="round" opacity={0.6} />
          <circle r={12} fill="#fff" />
        </g>
      </g>
    ),
    floor: () => (
      <g>
        {[[150, 1420, 80], [700, 1380, 60], [460, 1700, 110], [940, 1640, 70]].map(([x, y, r], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={r} ry={r * 0.3} fill="#6E6E80" {...thin} />
            <ellipse cx={x} cy={y - r * 0.06} rx={r * 0.8} ry={r * 0.2} fill="#5C5C6E" />
          </g>
        ))}
      </g>
    ),
  },

  ocean: {
    sky: ["#7CC8F8", "#D2F0FF"],
    ground: "#EED9A4",
    clouds: true,
    far: (t) => (
      <g>
        <circle cx={940} cy={880} r={80} fill="#FFE27A" {...o} />
        <g transform={`translate(${200 + drift(t, 30, 200)} 880)`} opacity={0.75}>
          <path d="M-60 0 L60 0 L46 22 L-48 22 Z" fill="#555A70" />
          <rect x={-20} y={-30} width={40} height={30} fill="#555A70" />
          <path d="M6 -30 V-60" stroke="#555A70" strokeWidth={6} />
        </g>
        {[0, 1, 2].map((i) => <Bird key={i} x={((260 + i * 150 + t * 1.6) % 1200) - 60} y={480 + i * 40 + drift(t, 12, 20, i)} t={t} i={i} />)}
      </g>
    ),
    mid: (t) => (
      <g>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${drift(t, 40, 30 + i * 8, i)} 0)`}>
            <path d={`M-100 ${900 + i * 80} q90 -40 180 0 t180 0 t180 0 t180 0 t180 0 t180 0 t180 0 V1300 H-100 Z`} fill={["#3A86C8", "#2F6FA8", "#245A8C"][i]} {...o} />
            <path d={`M-60 ${912 + i * 80} q50 -20 100 0 M300 ${912 + i * 80} q50 -20 100 0 M660 ${912 + i * 80} q50 -20 100 0`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.7} />
          </g>
        ))}
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${880 + i * 14 - 60} ${960 + i * 40} h${120 - i * 20}`} stroke="#FFF3B0" strokeWidth={8} strokeLinecap="round" opacity={0.6} />)}
        <g transform={`translate(80 ${1150 + drift(t, 8, 18)})`}>
          <path d="M-50 40 Q-60 -20 -10 -40 Q50 -50 70 20 Z" fill="#7C7C8C" {...o} />
          <path d="M-60 40 q20 -12 40 0 t40 0 t40 0" stroke="#fff" strokeWidth={8} fill="none" />
        </g>
        <g transform={`translate(980 ${1080 + drift(t, 10, 16, 2)}) rotate(${drift(t, 8, 20)})`}>
          <path d="M-24 40 L-18 -40 H18 L24 40 Z" fill="#C0392B" {...thin} />
          <path d="M-20 -6 H20" stroke="#fff" strokeWidth={10} />
          <circle cx={0} cy={-50} r={10} fill="#FFD23F" {...thin} />
        </g>
      </g>
    ),
    floor: () => (
      <g>
        <path d="M-20 1310 q60 22 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0" fill="none" stroke="#fff" strokeWidth={10} opacity={0.8} />
        <g transform="translate(140 1640) rotate(-12)">
          <path d={Array.from({ length: 10 }, (_, i) => `${i ? "L" : "M"}${Math.cos((i * Math.PI) / 5 - Math.PI / 2) * (i % 2 ? 18 : 42)} ${Math.sin((i * Math.PI) / 5 - Math.PI / 2) * (i % 2 ? 18 : 42)}`).join(" ") + " Z"} fill="#F28C5A" {...thin} />
        </g>
        <g transform="translate(900 1720)">
          <path d="M-36 20 Q-40 -30 0 -36 Q40 -30 36 20 Z" fill="#F7E1D0" {...thin} />
          <path d="M0 -34 V18 M-18 -26 L-10 18 M18 -26 L10 18" stroke="#D9B8A0" strokeWidth={4} />
        </g>
        {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={(i * 173) % 1080} cy={1380 + ((i * 97) % 500)} r={3} fill="#C9A66B" />)}
      </g>
    ),
  },

  courtroom: {
    sky: ["#6E4630", "#57371F"],
    ground: "#3E281B",
    mid: () => (
      <g>
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i}>
            <rect x={-30 + i * 190} y={180} width={170} height={760} fill="#8A5A3C" {...o} />
            <rect x={-10 + i * 190} y={210} width={130} height={300} fill="#7A4E33" {...thin} />
            <rect x={-10 + i * 190} y={540} width={130} height={370} fill="#7A4E33" {...thin} />
          </g>
        ))}
        {/* Fenster mit Lichtstrahlen */}
        {[90, 990].map((x, i) => (
          <g key={i}>
            <rect x={x - 60} y={220} width={120} height={260} rx={60} fill="#CFE8F5" {...o} />
            <path d={`M${x} 220 V480 M${x - 60} 350 H${x + 60}`} {...thin} />
            <path d={`M${x - 60} 480 L${x - 160 + i * 320} 1280 L${x + 60 + i * 140 - 70} 1280 Z`} fill="#FFF6D8" opacity={0.12} />
          </g>
        ))}
        {/* Siegel mit Waage */}
        <g transform="translate(540 330)">
          <circle r={100} fill="#F2C230" {...o} />
          <circle r={78} fill="none" stroke="#B8860B" strokeWidth={6} />
          <path d="M0 -50 V40 M-50 -30 H50 M-50 -30 L-70 10 H-30 Z M50 -30 L30 10 H70 Z M-24 40 H24" fill="#B8860B" {...thin} />
        </g>
        {/* Fahnen */}
        {[300, 780].map((x, i) => (
          <g key={i}>
            <path d={`M${x} 1100 V520`} {...o} strokeWidth={10} />
            <circle cx={x} cy={510} r={12} fill="#F2C230" {...thin} />
            <path d={`M${x} 530 Q${x + 70} 560 ${x + 120} 530 V700 Q${x + 70} 730 ${x} 700 Z`} fill={i ? "#2E86DE" : "#C0392B"} {...o} strokeWidth={6} />
          </g>
        ))}
        {/* Richterbank */}
        <rect x={200} y={880} width={680} height={300} fill="#6B4228" {...o} />
        <rect x={180} y={860} width={720} height={36} fill="#7E5232" {...o} />
        {[0, 1, 2].map((i) => <rect key={i} x={240 + i * 210} y={930} width={180} height={200} fill="#5C3720" {...thin} />)}
        <rect x={430} y={950} width={220} height={50} fill="#F2C230" {...thin} />
        <text x={540} y={986} textAnchor="middle" fontFamily="Arial Black" fontSize={28} fill={OUT}>JUDGE</text>
        <g transform="translate(800 845) rotate(-20)">
          <rect x={-40} y={-16} width={80} height={32} rx={8} fill="#8B5A2B" {...thin} />
          <path d="M0 16 V70" stroke={OUT} strokeWidth={14} strokeLinecap="round" />
        </g>
      </g>
    ),
    floor: () => (
      <g>
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 100} 1300 L${i * 130 - 140} 1920`} stroke="rgba(0,0,0,0.22)" strokeWidth={5} />)}
        <rect x={-20} y={1290} width={1120} height={22} fill="#6B4228" {...thin} />
      </g>
    ),
  },

  studio: {
    sky: ["#6A0E1C", "#9E1529"],
    ground: "#4A3226",
    mid: (t) => (
      <g>
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M${i * 120 - 20} 100 Q${i * 120 + 40 + drift(t, 8, 40, i)} 700 ${i * 120 - 20} 1300 H${i * 120 + 40} Q${i * 120 + 100 + drift(t, 8, 40, i)} 700 ${i * 120 + 40} 100 Z`} fill="#B81C33" opacity={0.55} />
        ))}
        {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 120 + 50} 120 Q${i * 120 + 70 + drift(t, 8, 40, i)} 700 ${i * 120 + 50} 1290`} stroke="#4E0812" strokeWidth={9} fill="none" />)}
        {/* Volant oben mit Fransen */}
        <path d="M-20 0 H1100 V150 Q1000 200 900 150 Q800 200 700 150 Q600 200 500 150 Q400 200 300 150 Q200 200 100 150 Q0 200 -20 150 Z" fill="#7A0F1F" {...o} />
        <path d="M-20 130 Q80 180 100 150 Q200 200 300 150 Q400 200 500 150 Q600 200 700 150 Q800 200 900 150 Q1000 200 1100 150" stroke="#F2C230" strokeWidth={12} fill="none" />
        {Array.from({ length: 27 }, (_, i) => <path key={i} d={`M${i * 42} 168 v26`} stroke="#F2C230" strokeWidth={6} strokeLinecap="round" />)}
        {/* Spotlicht-Kreis auf der Bühne */}
        <ellipse cx={540} cy={1330} rx={430} ry={70} fill="#FFF3B0" opacity={0.25} />
        <path d="M540 0 L140 1330 H940 Z" fill="#FFF3B0" opacity={0.06} />
      </g>
    ),
    floor: (t) => (
      <g>
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-20 ${1340 + i * 70} H1100`} stroke="rgba(0,0,0,0.25)" strokeWidth={4} />)}
        {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${((i * 137) % 1080)} ${1340 + Math.floor(i / 3) * 70} v70`} stroke="rgba(0,0,0,0.2)" strokeWidth={4} />)}
        {[140, 400, 680, 940].map((x, i) => (
          <g key={i} transform={`translate(${x} 1300)`}>
            <ellipse cx={0} cy={-6} rx={50} ry={16} fill="#FFF3B0" opacity={0.3 + 0.15 * Math.sin(t / 10 + i)} />
            <path d="M-26 0 H26 L18 -18 H-18 Z" fill="#2B2B33" {...thin} />
          </g>
        ))}
      </g>
    ),
  },

  jungle: {
    sky: ["#BFEAB0", "#7CC98A"],
    ground: "#4E7A3A",
    far: (t) => (
      <g opacity={0.6}>
        {[[-40, 700], [220, 640], [520, 720], [800, 660], [1040, 700]].map(([x, y], i) => (
          <circle key={i} cx={x + drift(t, 6, 80, i)} cy={y} r={200} fill="#5DAA6E" />
        ))}
        <rect x={-20} y={700} width={1120} height={600} fill="#5DAA6E" />
        <rect x={0} y={0} width={1080} height={1300} fill="#E8FFE0" opacity={0.15} />
      </g>
    ),
    mid: (t) => (
      <g>
        {[90, 980].map((x, i) => (
          <g key={i}>
            <rect x={x - 45} y={-20} width={90} height={1320} fill="#7A5230" {...o} />
            <path d={`M${x - 20} 200 q10 40 0 80 M${x + 15} 600 q-10 40 0 80 M${x - 10} 950 q10 40 0 80`} stroke="#5C3A1E" strokeWidth={6} fill="none" />
          </g>
        ))}
        {[260, 420, 700, 860].map((x, i) => (
          <g key={i} transform={`rotate(${drift(t, 2, 40, i)} ${x} 0)`}>
            <path d={`M${x} -10 Q${x + 30} 200 ${x} ${330 + i * 40}`} stroke="#3B7A2E" strokeWidth={9} fill="none" />
            {[80, 170, 260].map((y, k) => <path key={k} d={`M${x + 6} ${y + i * 10} q30 -14 40 10 q-30 12 -40 -10 Z`} fill="#4FA34A" {...thin} strokeWidth={4} />)}
          </g>
        ))}
        {[[60, 320, -30], [1020, 260, 210], [40, 1050, -10], [1040, 1080, 190], [180, 1230, -40], [900, 1240, 220]].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r + drift(t, 4, 30, i)})`}>
            <path d="M0 0 Q140 -90 280 0 Q140 70 0 0 Z" fill={i % 2 ? "#2F8F4E" : "#3FA35E"} {...o} />
            <path d="M10 0 H270 M80 0 l30 -26 M140 0 l30 -30 M200 0 l26 -24 M80 0 l30 22 M140 0 l30 26" stroke="#1F6B38" strokeWidth={5} fill="none" />
          </g>
        ))}
        {[[230, 1190, "#F27BA6"], [860, 1160, "#FFD23F"]].map(([x, y, c], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-22} rx={14} ry={24} fill={c as string} {...thin} strokeWidth={4} transform={`rotate(${a})`} />)}
            <circle r={10} fill="#FF7A1A" />
          </g>
        ))}
      </g>
    ),
    floor: () => (
      <g>
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M${(i * 151) % 1080} ${1350 + ((i * 89) % 520)} l-14 -36 M${(i * 151) % 1080} ${1350 + ((i * 89) % 520)} l0 -44 M${(i * 151) % 1080} ${1350 + ((i * 89) % 520)} l14 -36`} stroke="#2F5E22" strokeWidth={7} strokeLinecap="round" />
        ))}
      </g>
    ),
  },

  snow: {
    sky: ["#B8D6F2", "#EAF3FC"],
    ground: "#F4F8FC",
    clouds: true,
    far: () => (
      <g>
        <path d="M-50 1060 L220 560 L420 860 L660 420 L900 800 L1130 600 V1100 H-50 Z" fill="#B6C9DE" {...o} opacity={0.85} />
        <path d="M220 560 L270 650 L240 630 L205 660 L180 630 Z M660 420 L720 520 L690 500 L650 530 L610 500 Z M1130 600 L1080 680 L1050 660 Z" fill="#fff" />
        <path d="M-50 1120 L300 820 L560 1040 L820 860 L1130 1100 V1150 H-50 Z" fill="#D2DFEC" {...o} />
      </g>
    ),
    mid: (t) => (
      <g>
        {/* Hütte mit Rauch */}
        <g transform="translate(860 1180)">
          <rect x={-110} y={-140} width={220} height={150} fill="#8A5A3C" {...o} />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M-110 ${-110 + i * 34} H110`} stroke="#6B4228" strokeWidth={5} />)}
          <path d="M-140 -130 L0 -240 L140 -130 Z" fill="#fff" {...o} />
          <rect x={50} y={-260} width={36} height={70} fill="#7A4E33" {...o} strokeWidth={6} />
          <rect x={-70} y={-100} width={60} height={50} fill="#FFD86B" {...thin} />
          <path d="M-40 -100 V-50 M-70 -75 H-10" {...thin} strokeWidth={4} />
          <rect x={20} y={-80} width={50} height={90} fill="#5C3720" {...thin} />
          {[0, 1, 2].map((i) => {
            const k = ((t / 50 + i / 3) % 1);
            return <circle key={i} cx={68 + k * 60 + drift(t, 8, 15, i)} cy={-280 - k * 220} r={18 + k * 30} fill="#fff" opacity={0.8 * (1 - k)} {...thin} strokeWidth={3} />;
          })}
        </g>
        <Pine x={110} y={1270} s={1.2} snow />
        <Pine x={270} y={1210} s={0.7} snow />
        <Pine x={1020} y={1290} s={0.8} snow />
      </g>
    ),
    floor: (t) => (
      <g>
        {Array.from({ length: 50 }, (_, i) => (
          <circle key={i} cx={((i * 211 + drift(t, 30, 25, i)) % 1080 + 1080) % 1080} cy={((i * 97 + t * (2 + (i % 3))) % 2000) - 80} r={5 + (i % 3) * 3} fill="#fff" stroke="#C9D8E8" strokeWidth={2} />
        ))}
        {[[200, 1500], [700, 1440], [500, 1760]].map(([x, y], i) => <path key={i} d={`M${x - 90} ${y} Q${x} ${y - 40} ${x + 90} ${y}`} stroke="#D6E2EE" strokeWidth={8} fill="none" />)}
      </g>
    ),
  },

  // Vorstadtstraße im Winter, Abenddämmerung, Häuser mit Lichterketten (generisch, kein Filmhaus)
  snowy_street: {
    sky: ["#27345F", "#F0A988"],
    ground: "#EEF3F9",
    far: (t) => (
      <g>
        <circle cx={760} cy={980} r={110} fill="#FFC98A" opacity={0.7} />
        <path d="M-40 1120 L-40 960 L60 900 L160 960 L160 930 L260 870 L360 930 V990 L460 940 L560 1000 L640 950 L760 1010 L860 940 L980 1000 L1120 940 V1120 Z" fill="#5A5F8A" {...o} opacity={0.85} />
        {[[40, 980], [230, 950], [520, 1020], [830, 990], [1010, 1030]].map(([x, y], i) => <rect key={i} x={x} y={y} width={26} height={22} fill="#FFD27A" opacity={Math.sin(t / 50 + i) > -0.6 ? 0.9 : 0.3} />)}
        <Snowfall t={t} n={45} r={3} speed={1.2} seed={1} maxY={1300} />
      </g>
    ),
    mid: (t) => (
      <g>
        <House x={-60} y={1250} w={320} wall="#8FB3C9" roof="#5B4A6B" t={t} seed={1} />
        <House x={820} y={1250} w={300} wall="#E8D3A8" roof="#7A3B3B" t={t} seed={2} />
        <g transform="translate(420 1150) scale(0.55)"><House x={0} y={0} w={300} wall="#C99A8A" roof="#3E5A4A" t={t} seed={3} /></g>
        <Pine x={330} y={1280} s={0.75} snow />
        {[[300, 1260], [770, 1260]].map(([x, y], i) => (
          <g key={i}>
            <path d={`M${x} ${y} V${y - 330}`} stroke={OUT} strokeWidth={16} />
            <path d={`M${x} ${y} V${y - 330}`} stroke="#3B3F55" strokeWidth={8} />
            <path d={`M${x - 26} ${y - 330} h52 l-10 -36 h-32 Z`} fill="#3B3F55" {...thin} />
            <circle cx={x} cy={y - 320} r={70} fill="#FFE7A0" opacity={0.25 + 0.05 * Math.sin(t / 9 + i)} />
            <path d={`M${x - 14} ${y - 362} h28`} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
          </g>
        ))}
        {/* Schneemann */}
        <g transform="translate(980 1300)">
          <circle cx={0} cy={-50} r={50} fill="#fff" {...o} />
          <circle cx={0} cy={-128} r={36} fill="#fff" {...o} />
          <circle cx={-12} cy={-134} r={4} fill={OUT} /><circle cx={12} cy={-134} r={4} fill={OUT} />
          <path d="M0 -126 l26 6 l-26 4 Z" fill="#F28C28" {...thin} strokeWidth={3} />
          <path d="M-34 -100 Q0 -88 34 -100" stroke="#D7263D" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M-40 -60 l-50 -30 M40 -60 l46 -36" stroke="#6B4A2B" strokeWidth={6} strokeLinecap="round" />
        </g>
      </g>
    ),
    floor: (t) => (
      <g>
        <path d="M-20 1330 H1100" stroke="#C9D3E0" strokeWidth={10} />
        <path d="M-20 1420 Q540 1400 1100 1420 V1940 H-20 Z" fill="#DDE5EF" />
        {[260, 820].map((x, i) => <path key={i} d={`M${x} 1940 Q${x + (i ? 40 : -40)} 1640 ${540 + (i ? 60 : -60)} 1420`} stroke="#C2CEDC" strokeWidth={26} fill="none" />)}
        {[[90, 1360], [980, 1370], [520, 1880]].map(([x, y], i) => <path key={i} d={`M${x - 110} ${y} Q${x} ${y - 50} ${x + 110} ${y} Z`} fill="#fff" {...thin} />)}
        <Snowfall t={t} n={30} r={6} speed={2.4} seed={2} />
      </g>
    ),
  },

  // Wohnzimmer zu Weihnachten: Baum, Kamin, Geschenke, Schnee vor dem Fenster
  living_room_xmas: {
    sky: ["#7A2F2A", "#5A221E"],
    ground: "#8B5A3C",
    far: (t) => (
      <g>
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 96 + 20} 0 V1300`} stroke="#8E3A33" strokeWidth={22} opacity={0.6} />)}
        {Array.from({ length: 40 }, (_, i) => <path key={`d${i}`} d={`M${(i * 173) % 1080} ${80 + ((i * 131) % 1100)} l8 -12 l8 12 l-8 12 Z`} fill="#F2C230" opacity={0.25} />)}
        {/* Fenster mit Schneenacht */}
        <g>
          <rect x={360} y={170} width={360} height={360} fill="#1E2A4F" {...o} />
          <g clipPath="url(#lrwin)"><Snowfall t={t} n={26} r={5} speed={1.6} seed={4} maxY={540} /><path d="M360 470 Q540 430 720 470 V530 H360 Z" fill="#E6EEF8" /></g>
          <clipPath id="lrwin"><rect x={360} y={170} width={360} height={360} /></clipPath>
          <path d="M540 170 V530 M360 350 H720" {...o} strokeWidth={14} />
          <path d="M340 150 H740" {...o} strokeWidth={18} />
          <path d={`M340 150 Q${390 + drift(t, 6, 40)} 340 360 560 H320 V150 Z M740 150 Q${690 + drift(t, 6, 40, 1)} 340 720 560 H760 V150 Z`} fill="#2E6B4A" {...o} strokeWidth={6} />
          <path d="M346 530 H734" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
        </g>
        <path d="M0 1180 H1080" stroke="#4A1E1A" strokeWidth={60} opacity={0.5} />
      </g>
    ),
    mid: (t) => (
      <g>
        {/* Weihnachtsbaum links */}
        <g transform="translate(180 1300)">
          <rect x={-22} y={-60} width={44} height={60} fill="#6B4A2B" {...thin} />
          <path d="M-80 -60 H80 L60 0 H-60 Z" fill="#C0392B" {...o} strokeWidth={6} />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-170 + i * 30} ${-60 - i * 150} L0 ${-260 - i * 150} L${170 - i * 30} ${-60 - i * 150} Z`} fill={["#256B45", "#2C7A4F", "#338A58", "#3B9A62"][i]} {...o} strokeWidth={7} />)}
          {[0, 1, 2].map((i) => <path key={`g${i}`} d={`M${-140 + i * 30} ${-130 - i * 150} Q0 ${-90 - i * 150} ${140 - i * 30} ${-150 - i * 150}`} stroke="#F2C230" strokeWidth={7} fill="none" />)}
          {Array.from({ length: 16 }, (_, i) => {
            const row = i % 4, x = (((i * 53) % 200) - 100) * (1 - row * 0.2), y = -110 - row * 150 - ((i * 37) % 60);
            const on = Math.sin(t / 8 + i * 1.3) > -0.2;
            return <circle key={i} cx={x} cy={y} r={14} fill={["#FF4D4D", "#FFD23F", "#4DD0FF", "#FF8AE2"][i % 4]} opacity={on ? 1 : 0.55} stroke={OUT} strokeWidth={3} />;
          })}
          <path d="M0 -730 l14 30 l32 4 l-24 22 l7 32 l-29 -16 l-29 16 l7 -32 l-24 -22 l32 -4 Z" fill="#FFE15A" {...thin} transform={`rotate(${drift(t, 4, 30)} 0 -700)`} />
        </g>
        {/* Kamin rechts mit Feuer, Strümpfen, Kerzen */}
        <g transform="translate(880 1300)">
          <rect x={-190} y={-430} width={380} height={430} fill="#A0533F" {...o} />
          {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M-186 ${-400 + i * 40} H186`} stroke="#7E3E2F" strokeWidth={4} />)}
          <rect x={-220} y={-460} width={440} height={40} rx={6} fill="#5C3720" {...o} />
          <path d="M-110 0 V-250 Q0 -320 110 -250 V0 Z" fill="#1E1414" {...o} />
          {[0, 1, 2].map((i) => {
            const fl = 1 + Math.sin(t / 3 + i * 2) * 0.12;
            return <path key={i} d={`M${-60 + i * 60} -20 Q${-90 + i * 60} ${-90 * fl} ${-60 + i * 60} ${-170 * fl} Q${-30 + i * 60} ${-90 * fl} ${-60 + i * 60} -20 Z`} fill={["#FF7A1A", "#FFD23F", "#FF4D1A"][i]} />;
          })}
          <path d="M-90 -14 H90" stroke="#6B4A2B" strokeWidth={22} strokeLinecap="round" />
          {[-130, 0, 130].map((x, i) => (
            <g key={i} transform={`translate(${x} -420) rotate(${drift(t, 3, 25, i)})`}>
              <path d="M-22 0 V70 Q-22 96 6 96 H34 Q46 96 46 80 Q46 66 30 66 H22 V0 Z" fill={["#D7263D", "#2E7D32", "#D7263D"][i]} {...thin} />
              <rect x={-28} y={0} width={56} height={22} rx={6} fill="#fff" {...thin} strokeWidth={4} />
            </g>
          ))}
          {[-170, 170].map((x, i) => (
            <g key={i}>
              <rect x={x - 10} y={-520} width={20} height={60} fill="#FFF3D6" {...thin} strokeWidth={4} />
              <path d={`M${x} -520 q-8 -16 0 -30 q8 14 0 30`} fill="#FFD23F" transform={`scale(1 ${1 + Math.sin(t / 4 + i) * 0.1})`} style={{ transformOrigin: `${x}px -520px` }} />
            </g>
          ))}
        </g>
      </g>
    ),
    floor: () => (
      <g>
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M-20 ${1340 + i * 80} H1100`} stroke="#6E4630" strokeWidth={4} />)}
        <ellipse cx={540} cy={1600} rx={460} ry={170} fill="#2E6B8A" {...o} />
        <ellipse cx={540} cy={1600} rx={380} ry={120} fill="none" stroke="#F2C230" strokeWidth={10} strokeDasharray="30 18" />
        {[[110, 1420, "#2E86DE", "#FFD23F"], [260, 1440, "#D7263D", "#fff"], [190, 1500, "#6BE36B", "#D7263D"]].map(([x, y, c, r], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x={-60} y={-80} width={120} height={80} fill={c as string} {...o} strokeWidth={6} />
            <path d="M0 -80 V0 M-60 -40 H60" stroke={r as string} strokeWidth={14} />
            <path d="M0 -80 q-30 -30 -40 0 M0 -80 q30 -30 40 0" stroke={r as string} strokeWidth={8} fill="none" />
          </g>
        ))}
        {/* Spielzeug: Auto und Bauklötze (generisch) */}
        <g transform="translate(930 1500)">
          <rect x={-60} y={-40} width={120} height={36} rx={10} fill="#FFD23F" {...thin} />
          <path d="M-36 -40 L-20 -66 H26 L40 -40 Z" fill="#9FD3F5" {...thin} />
          <circle cx={-34} cy={0} r={16} fill={OUT} /><circle cx={34} cy={0} r={16} fill={OUT} />
        </g>
        {[[760, 1760, "#D7263D"], [810, 1760, "#2E86DE"], [785, 1712, "#6BE36B"]].map(([x, y, c], i) => (
          <rect key={i} x={(x as number) - 24} y={(y as number) - 48} width={48} height={48} fill={c as string} {...thin} />
        ))}
      </g>
    ),
  },

  // Animationsstudio (generisch, ohne Logo): Arbeitsplätze mit Bildschirmen, Storyboards, Server mit LEDs
  animation_studio: {
    sky: ["#3E4A63", "#2E3850"],
    ground: "#4A5670",
    far: (t) => (
      <g>
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${i * 140} 0 V1300`} stroke="#36405A" strokeWidth={6} />)}
        {/* Storyboard-Wand: Skizzen mit Klebeband */}
        {Array.from({ length: 10 }, (_, i) => {
          const x = 250 + (i % 5) * 118, y = 170 + Math.floor(i / 5) * 128;
          return (
            <g key={i} transform={`rotate(${((i * 37) % 9) - 4} ${x + 50} ${y + 40})`}>
              <rect x={x} y={y} width={100} height={78} fill="#F4F1EA" {...thin} strokeWidth={4} />
              <rect x={x + 38} y={y - 8} width={26} height={14} fill="#F2E3A0" opacity={0.85} />
              {i % 3 === 0 && <circle cx={x + 50} cy={y + 40} r={20} fill="none" stroke="#6A6A7A" strokeWidth={4} />}
              {i % 3 === 1 && <path d={`M${x + 20} ${y + 60} L${x + 50} ${y + 20} L${x + 80} ${y + 60}`} stroke="#6A6A7A" strokeWidth={4} fill="none" />}
              {i % 3 === 2 && <path d={`M${x + 16} ${y + 40} H${x + 72} l-12 -10 M${x + 72} ${y + 40} l-12 10`} stroke="#D7263D" strokeWidth={4} fill="none" />}
            </g>
          );
        })}
        {/* Fenster mit Nachthimmel */}
        <rect x={40} y={160} width={160} height={300} fill="#1A2440" {...o} />
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={60 + ((i * 53) % 130)} cy={190 + ((i * 71) % 240)} r={3} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(t / 20 + i))} />)}
        <path d="M120 160 V460 M40 310 H200" {...o} strokeWidth={10} />
      </g>
    ),
    mid: (t) => (
      <g>
        {[[170, -1], [910, 1]].map(([x, d], k) => (
          <g key={k}>
            <rect x={x - 150} y={1040} width={300} height={24} fill="#8A6B4A" {...o} strokeWidth={6} />
            <path d={`M${x - 130} 1064 V1300 M${x + 130} 1064 V1300`} {...o} strokeWidth={10} />
            <rect x={x - 120} y={860} width={240} height={160} rx={10} fill="#2B2B33" {...o} />
            <rect x={x - 104} y={874} width={208} height={128} fill="#123A4A" />
            {/* Animationskurven und Drahtgitter auf dem Bildschirm */}
            <path d={`M${x - 96} ${980} C${x - 50} ${880 + Math.sin(t / 15 + k) * 20} ${x + 10} ${1000} ${x + 96} ${900}`} stroke="#5FD3C8" strokeWidth={4} fill="none" />
            <path d={`M${x - 96} ${960} C${x - 40} ${940} ${x + 30} ${890 + Math.cos(t / 12 + k) * 20} ${x + 96} ${950}`} stroke="#FF8AE2" strokeWidth={4} fill="none" />
            <rect x={x - 6 + Math.sin(t / 10 + k) * 80} y={874} width={3} height={128} fill="#FFD23F" />
            <path d={`M${x - 20} 1020 H${x + 20} V1040 H${x - 20} Z`} fill="#3B3B45" />
            <rect x={x - 90} y={1028} width={120} height={12} rx={3} fill="#D9D2C2" stroke={OUT} strokeWidth={3} />
            <path d={`M${x + 40 * d} 1032 q${14 * d} -4 ${20 * d} 4`} stroke={OUT} strokeWidth={3} fill="none" />
            <circle cx={x + 60 * d} cy={1034} r={8} fill="#E8E2D4" stroke={OUT} strokeWidth={3} />
            <path d={`M${x - 70 * d} 1040 l${-30 * d} -70 h${-24 * d}`} stroke={OUT} strokeWidth={6} fill="none" />
            <circle cx={x - 124 * d} cy={964} r={14} fill="#FFE7A0" stroke={OUT} strokeWidth={4} />
            <path d={`M${x - 124 * d} 978 L${x - 160 * d} 1040 H${x - 88 * d} Z`} fill="#FFE7A0" opacity={0.25} />
          </g>
        ))}
        {/* Server-Schrank mit blinkenden LEDs */}
        <g transform="translate(1010 760)">
          <rect x={-60} y={0} width={120} height={540} fill="#22262F" {...o} />
          {Array.from({ length: 12 }, (_, i) => (
            <g key={i}>
              <path d={`M-48 ${30 + i * 42} H48`} stroke="#3A404D" strokeWidth={4} />
              {[0, 1, 2].map((j) => <circle key={j} cx={-30 + j * 16} cy={18 + i * 42} r={4} fill={Math.sin(t / (3 + j) + i * 2 + j) > 0.2 ? ["#5FD35F", "#FFD23F", "#4DD0FF"][j] : "#2E333D"} />)}
            </g>
          ))}
        </g>
      </g>
    ),
    floor: () => (
      <g>
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M-20 ${1330 + i * 90} H1100`} stroke="#3E4860" strokeWidth={4} />)}
        {Array.from({ length: 7 }, (_, i) => <path key={`v${i}`} d={`M${i * 180} 1300 L${i * 180 - 120 + i * 40} 1940`} stroke="#3E4860" strokeWidth={4} />)}
        <path d="M60 1360 Q300 1420 520 1380 T980 1400" stroke="#1E1E24" strokeWidth={8} fill="none" />
      </g>
    ),
  },

  // Gemütliches Zuhause mit Arbeitsplatz am Abend
  home_office: {
    sky: ["#E9C9A0", "#D9B48A"],
    ground: "#9C6B45",
    far: (t) => (
      <g>
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${i * 80 + 20} 0 V1300`} stroke="#E0BC92" strokeWidth={26} opacity={0.7} />)}
        <rect x={380} y={170} width={320} height={300} fill="#F2A26B" {...o} />
        <circle cx={600} cy={420} r={70} fill="#FFD27A" />
        <path d="M380 400 Q470 360 540 410 Q620 360 700 400 V470 H380 Z" fill="#7A5A8A" />
        <path d="M540 170 V470 M380 320 H700" {...o} strokeWidth={12} />
        <path d={`M360 150 Q${400 + drift(t, 5, 40)} 320 380 500 H340 V150 Z M720 150 Q${680 + drift(t, 5, 40, 1)} 320 700 500 H740 V150 Z`} fill="#C0533F" {...o} strokeWidth={6} />
        <path d="M340 150 H740" {...o} strokeWidth={14} />
        {[[160, 300, "#7AA8C9"], [890, 260, "#C97A8A"]].map(([x, y, c], i) => (
          <g key={i}>
            <rect x={(x as number) - 60} y={y as number} width={120} height={90} fill="#5C3720" {...o} strokeWidth={6} />
            <rect x={(x as number) - 48} y={(y as number) + 12} width={96} height={66} fill={c as string} />
            <circle cx={(x as number) - 10} cy={(y as number) + 40} r={14} fill="#FFF3D6" />
          </g>
        ))}
      </g>
    ),
    mid: (t) => (
      <g>
        {/* Bücherregal links */}
        <g transform="translate(140 1300)">
          <rect x={-130} y={-560} width={260} height={560} fill="#7A4E33" {...o} />
          {[0, 1, 2, 3].map((r) => (
            <g key={r}>
              <path d={`M-120 ${-430 + r * 130} H120`} stroke="#5C3720" strokeWidth={10} />
              {Array.from({ length: 7 }, (_, i) => (
                <rect key={i} x={-112 + i * 32} y={-430 + r * 130 - 96 + ((i * r) % 3) * 8} width={26} height={96 - ((i * r) % 3) * 8} fill={["#D7263D", "#2E86DE", "#F2C230", "#4F7A4A", "#8C6BB1"][(i + r) % 5]} stroke={OUT} strokeWidth={3} />
              ))}
            </g>
          ))}
        </g>
        {/* Sessel und Stehlampe rechts */}
        <g transform="translate(930 1300)">
          <path d="M-120 0 V-170 Q-120 -230 -60 -230 H60 Q120 -230 120 -170 V0 Z" fill="#4F7A4A" {...o} />
          <rect x={-150} y={-120} width={60} height={120} rx={20} fill="#3E6A3A" {...o} strokeWidth={6} />
          <rect x={90} y={-120} width={60} height={120} rx={20} fill="#3E6A3A" {...o} strokeWidth={6} />
          <rect x={-90} y={-100} width={180} height={50} rx={14} fill="#5C8A57" {...thin} />
          <path d="M-20 -150 l20 -16 l20 16 l-20 16 Z" fill="#F2C230" {...thin} strokeWidth={3} />
        </g>
        <g transform="translate(760 1300)">
          <path d="M0 0 V-420" {...o} strokeWidth={8} />
          <path d="M-50 -420 H50 L30 -480 H-30 Z" fill="#F2E3C6" {...o} strokeWidth={6} />
          <path d="M-50 -420 L-120 -200 H120 L50 -420 Z" fill="#FFE7A0" opacity={0.18 + 0.03 * Math.sin(t / 10)} />
          <ellipse cx={0} cy={0} rx={50} ry={10} fill="#3B3B45" {...thin} />
        </g>
        <Plant x={330} y={1300} s={1.1} t={t} />
      </g>
    ),
    floor: () => (
      <g>
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M-20 ${1340 + i * 80} H1100`} stroke="#7E5434" strokeWidth={4} />)}
        <rect x={180} y={1460} width={720} height={300} rx={40} fill="#C97A5A" {...o} />
        <rect x={220} y={1490} width={640} height={240} rx={30} fill="none" stroke="#F2E3C6" strokeWidth={8} strokeDasharray="22 14" />
        {/* Katzenkorb */}
        <g transform="translate(940 1520)">
          <ellipse rx={90} ry={34} fill="#B07A43" {...o} />
          <path d="M-60 -10 Q-40 -60 10 -50 Q60 -46 56 -6 Z" fill="#8A8F99" {...thin} />
          <path d="M-56 -30 l-6 -22 l18 12 M-30 -48 l2 -22 l12 18" fill="#8A8F99" {...thin} strokeWidth={4} />
        </g>
      </g>
    ),
  },

  // Landstraße bei Nacht: Laternen mit Lichtkegeln, Hügel, Sterne
  night_road: {
    sky: ["#0E1430", "#2B3566"],
    ground: "#3A3D48",
    far: (t) => (
      <g>
        {stars(t, 50, 900)}
        <circle cx={860} cy={260} r={70} fill="#FFF6D0" {...o} />
        <circle cx={838} cy={244} r={12} fill="#E8DDB0" /><circle cx={880} cy={284} r={8} fill="#E8DDB0" />
        <path d="M-40 1120 Q200 940 420 1040 Q640 900 880 1010 Q1000 960 1120 1000 V1300 H-40 Z" fill="#1E2A44" {...o} />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={200 + i * 70} y={1100 - (i % 3) * 14} width={10} height={10} fill="#FFD27A" opacity={0.6 + 0.4 * Math.sin(t / 30 + i)} />)}
      </g>
    ),
    mid: (t) => (
      <g>
        {[110, 980].map((x, i) => <g key={i}><Pine x={x} y={1290} s={1.1} /></g>)}
        <path d="M0 1240 H1080" stroke="#8A8F99" strokeWidth={10} />
        {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${40 + i * 110} 1240 V1290`} stroke="#6E737D" strokeWidth={8} />)}
        {[300, 780].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 1290 V860 Q${x} 830 ${x + 40 * (i ? -1 : 1)} 830 H${x + 70 * (i ? -1 : 1)}`} stroke={OUT} strokeWidth={16} fill="none" />
            <path d={`M${x} 1290 V860 Q${x} 830 ${x + 40 * (i ? -1 : 1)} 830 H${x + 70 * (i ? -1 : 1)}`} stroke="#4A4F5C" strokeWidth={8} fill="none" />
            <path d={`M${x + 70 * (i ? -1 : 1) - 30} 830 h60 l-10 22 h-40 Z`} fill="#4A4F5C" {...thin} />
            <path d={`M${x + 70 * (i ? -1 : 1) - 20} 852 L${x + 70 * (i ? -1 : 1) - 150} 1300 H${x + 70 * (i ? -1 : 1) + 150} L${x + 70 * (i ? -1 : 1) + 20} 852 Z`} fill="#FFE7A0" opacity={0.16 + 0.02 * Math.sin(t / 7 + i)} />
          </g>
        ))}
        <g transform="translate(560 1180)">
          <path d="M0 110 V0" {...o} strokeWidth={8} />
          <path d="M-46 -40 L0 -86 L46 -40 L0 6 Z" fill="#FFD23F" {...o} strokeWidth={6} />
          <path d="M-14 -50 q14 -20 28 0" stroke={OUT} strokeWidth={5} fill="none" />
        </g>
      </g>
    ),
    floor: () => (
      <g>
        <path d="M-20 1330 H1100" stroke="#E8E2D4" strokeWidth={8} />
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={i * 200 + 20} y={1520} width={110} height={16} rx={4} fill="#F2E3A0" />)}
        <path d="M-20 1760 H1100" stroke="#E8E2D4" strokeWidth={8} />
        <path d="M-20 1800 H1100 V1940 H-20 Z" fill="#2E4A2E" />
      </g>
    ),
  },

  // Generisches Bürohochhaus bei Nacht (eigenes Design: blaues Glas, Kran, Weihnachtsdeko); kein echtes Gebäude
  highrise: {
    sky: ["#0C1230", "#3A2E5E"],
    ground: "#3A3D48",
    far: (t) => (
      <g>
        {stars(t, 30, 600)}
        {[[60, 820, 140], [930, 760, 160], [260, 900, 110], [760, 880, 120]].map(([x, y, w], i) => (
          <g key={i}>
            <rect x={x - w / 2} y={y} width={w} height={1300 - y} fill="#1E2550" stroke="#141A3A" strokeWidth={4} />
            {Array.from({ length: 12 }, (_, j) => <rect key={j} x={x - w / 2 + 14 + (j % 3) * (w / 3)} y={y + 20 + Math.floor(j / 3) * 60} width={w / 5} height={20} fill="#FFD27A" opacity={(i + j) % 4 ? 0.15 : 0.55} />)}
          </g>
        ))}
        {/* das Hochhaus: schlanker Turm mit Glasfassade, oben Hubschrauberlandeplatz */}
        <g>
          <path d="M370 1300 V300 L420 250 H660 L710 300 V1300 Z" fill="#2B4C7E" stroke={OUT} strokeWidth={8} />
          <path d="M540 250 V1300" stroke="#22406B" strokeWidth={10} />
          {Array.from({ length: 16 }, (_, r) => Array.from({ length: 6 }, (_, c) => {
            const lit = Math.sin(r * 7.3 + c * 3.1) > -0.2;
            const party = r === 9; // eine Etage feiert: bunte Lichter
            return <rect key={`${r}-${c}`} x={390 + c * 52} y={320 + r * 60} width={38} height={38} fill={party ? ["#FF6B6B", "#FFD23F", "#5FD35F", "#4DD0FF"][(c + Math.floor(t / 8)) % 4] : lit ? "#FFE7A0" : "#3A5C92"} opacity={party ? 0.95 : lit ? 0.75 : 1} />;
          }))}
          <path d="M380 860 Q540 880 700 860" stroke="#fff" strokeWidth={0} />
          <Lights x1={376} y1={872} x2={704} y2={872} n={14} t={t} sag={10} />
          <ellipse cx={540} cy={250} rx={130} ry={14} fill="#4A5670" stroke={OUT} strokeWidth={6} />
          <text x={540} y={258} textAnchor="middle" fontFamily="Arial Black" fontSize={22} fill="#FFD23F">H</text>
          <circle cx={430} cy={240} r={6} fill={Math.sin(t / 6) > 0 ? "#FF4D4D" : "#5A2020"} />
          <circle cx={650} cy={240} r={6} fill={Math.sin(t / 6 + 3) > 0 ? "#FF4D4D" : "#5A2020"} />
          {/* Kranz über dem Eingang */}
          <circle cx={540} cy={1160} r={34} fill="none" stroke="#2E7D32" strokeWidth={16} />
          <path d="M530 1190 l10 -8 l10 8" fill="#D7263D" />
        </g>
        {/* Baukran rechts */}
        <g stroke="#F2C230" strokeWidth={8} fill="none">
          <path d="M880 1300 V380 M910 1300 V380" />
          {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M880 ${1300 - i * 70} L910 ${1230 - i * 70}`} />)}
          <path d="M700 380 H1080 M880 380 L895 330 L910 380" />
          <path d={`M760 380 V${560 + Math.sin(t / 20) * 10}`} stroke="#8A8F99" strokeWidth={4} />
        </g>
        <circle cx={895} cy={330} r={7} fill={Math.sin(t / 5) > 0 ? "#FF4D4D" : "#5A2020"} />
      </g>
    ),
    mid: (t) => (
      <g>
        <rect x={0} y={1180} width={1080} height={120} fill="#2A2E3A" />
        {[120, 960].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 1300 V940`} stroke={OUT} strokeWidth={14} />
            <path d={`M${x} 1300 V940`} stroke="#4A4F5C" strokeWidth={6} />
            <circle cx={x} cy={930} r={22} fill="#FFE7A0" stroke={OUT} strokeWidth={5} />
            <path d={`M${x - 20} 950 L${x - 120} 1300 H${x + 120} L${x + 20} 950 Z`} fill="#FFE7A0" opacity={0.12 + 0.02 * Math.sin(t / 7 + i)} />
          </g>
        ))}
        <Pine x={250} y={1300} s={0.9} snow />
        <Pine x={830} y={1300} s={0.9} snow />
      </g>
    ),
    floor: () => (
      <g>
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M-20 ${1340 + i * 100} H1100`} stroke="#33363F" strokeWidth={5} />)}
        {Array.from({ length: 8 }, (_, i) => <path key={`v${i}`} d={`M${i * 160} 1300 L${i * 160 - 200 + i * 50} 1940`} stroke="#33363F" strokeWidth={5} />)}
      </g>
    ),
  },

  // Garagen-Werkstatt: Werkzeugwand, Werkbank mit Funken, Hängelampe, Rolltor (generisch)
  workshop: {
    sky: ["#4A4F5C", "#3A3E4A"],
    ground: "#5C5F66",
    far: (t) => (
      <g>
        {/* Rolltor links */}
        <rect x={30} y={300} width={300} height={1000} fill="#6E737D" stroke={OUT} strokeWidth={8} />
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M30 ${360 + i * 60} H330`} stroke="#5A5F69" strokeWidth={6} />)}
        <path d="M30 300 H330" stroke="#F2C230" strokeWidth={14} strokeDasharray="30 20" />
        {/* Werkzeugwand (Lochplatte) */}
        <rect x={420} y={340} width={600} height={420} fill="#C9A86B" stroke={OUT} strokeWidth={8} />
        {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={450 + (i % 12) * 48} cy={370 + Math.floor(i / 12) * 80} r={5} fill="#8B6B3A" />)}
        <g stroke={OUT} strokeWidth={5} strokeLinecap="round" fill="none">
          <path d="M480 420 V560" /><path d="M462 400 h36 v24 h-36 Z" fill="#D7263D" />
          <path d="M570 410 V570" /><path d="M556 560 l14 30 l14 -30" fill="#B9C0C8" />
          <path d="M660 420 q20 -20 40 0 v120" /><circle cx={680} cy={560} r={20} fill="#B9C0C8" />
          <path d="M770 410 V580" /><rect x={752} y={400} width={36} height={60} rx={8} fill="#2E86DE" />
          <path d="M860 420 l40 120" /><path d="M880 410 l40 20" stroke="#F28C28" strokeWidth={14} />
          <circle cx={960} cy={470} r={40} fill="none" stroke="#5FD35F" strokeWidth={10} />
        </g>
        <rect x={440} y={640} width={560} height={90} fill="#7A4E33" stroke={OUT} strokeWidth={5} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={460 + i * 135} y={656} width={115} height={58} rx={6} fill="#D9D2C2" stroke={OUT} strokeWidth={3} />)}
        {/* Hängelampe */}
        <path d="M720 0 V170" stroke={OUT} strokeWidth={5} />
        <path d={`M660 170 H780 L750 130 H690 Z`} fill="#2B5C3A" stroke={OUT} strokeWidth={6} />
        <path d="M670 180 L520 760 H920 L770 180 Z" fill="#FFE7A0" opacity={0.12 + 0.02 * Math.sin(t / 9)} />
      </g>
    ),
    mid: (t) => (
      <g>
        {/* Werkbank mit Schraubstock, Funken vom Schweißen */}
        <rect x={560} y={1040} width={500} height={34} fill="#8A6B4A" stroke={OUT} strokeWidth={6} />
        <path d="M590 1074 V1300 M1030 1074 V1300" stroke={OUT} strokeWidth={14} />
        <rect x={620} y={1170} width={380} height={20} fill="#6B4E33" stroke={OUT} strokeWidth={4} />
        <rect x={900} y={990} width={90} height={50} fill="#5E6470" stroke={OUT} strokeWidth={5} />
        <path d="M900 1010 H860" stroke={OUT} strokeWidth={10} />
        <g transform="translate(700 1030)">
          {Array.from({ length: 10 }, (_, i) => {
            const life = (t * 3 + i * 17) % 30;
            const a = -Math.PI / 2 + (((i * 37) % 10) / 10 - 0.5) * 2.2;
            return <path key={i} d={`M${Math.cos(a) * life * 3} ${Math.sin(a) * life * 3 + life * life * 0.08} l${Math.cos(a) * 12} ${Math.sin(a) * 12}`} stroke="#FFD23F" strokeWidth={4} strokeLinecap="round" opacity={1 - life / 30} />;
          })}
          <circle r={10 + Math.abs(Math.sin(t)) * 6} fill="#FFF6D0" opacity={0.9} />
        </g>
        {/* Werkzeugwagen und Reifenstapel */}
        <g transform="translate(140 1300)">
          <rect x={-90} y={-200} width={180} height={190} rx={8} fill="#D7263D" stroke={OUT} strokeWidth={6} />
          {[0, 1, 2].map((i) => <path key={i} d={`M-80 ${-150 + i * 55} H80`} stroke="#8B1E2B" strokeWidth={6} />)}
          {[-60, 60].map((x) => <circle key={x} cx={x} cy={-6} r={12} fill={OUT} />)}
        </g>
        {[0, 1, 2].map((i) => <ellipse key={i} cx={420} cy={1290 - i * 44} rx={70} ry={24} fill="#2B2B33" stroke={OUT} strokeWidth={5} />)}
      </g>
    ),
    floor: () => (
      <g>
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M-20 ${1360 + i * 100} H1100`} stroke="#4E5158" strokeWidth={5} />)}
        <ellipse cx={300} cy={1520} rx={120} ry={30} fill="#3A3D44" opacity={0.6} />
        <path d="M-20 1310 H1100" stroke="#F2C230" strokeWidth={10} strokeDasharray="40 30" />
      </g>
    ),
  },

  // Altes Kino (40er, generisch): Leinwand mit flackerndem Licht, Vorhang, Wandlampen, fast leere rote Reihen
  cinema: {
    sky: ["#2A1418", "#3E1C22"],
    ground: "#4A2A22",
    far: (t) => (
      <g>
        {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 120 + 40} 0 V1300`} stroke="#34181D" strokeWidth={30} opacity={0.6} />)}
        {/* Leinwand mit Lichtflackern (kein Filmbild), Projektorstrahl */}
        <rect x={190} y={250} width={700} height={420} fill="#F4F1EA" stroke={OUT} strokeWidth={8} opacity={0.85 + 0.1 * Math.sin(t * 1.7)} />
        <rect x={190} y={250} width={700} height={420} fill="#C9D6E3" opacity={0.15 + 0.1 * Math.abs(Math.sin(t / 3))} />
        <path d="M60 170 L190 250 L190 670 L60 170 Z" fill="#7A0F1E" stroke={OUT} strokeWidth={6} />
        <path d="M1020 170 L890 250 L890 670 L1020 170 Z" fill="#7A0F1E" stroke={OUT} strokeWidth={6} />
        <path d="M40 160 Q540 120 1040 160 V220 Q540 180 40 220 Z" fill="#9A1B2B" stroke={OUT} strokeWidth={6} />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${80 + i * 80} 160 Q${100 + i * 80} 200 ${120 + i * 80} 165`} stroke="#F2C230" strokeWidth={4} fill="none" />)}
        <path d="M540 1300 L480 640 H600 Z" fill="#FFF6D0" opacity={0.08} />
        {[[110, 820], [970, 820]].map(([x, y], i) => (
          <g key={i}>
            <path d={`M${x - 26} ${y} h52 l-12 40 h-28 Z`} fill="#F2C230" stroke={OUT} strokeWidth={4} />
            <circle cx={x} cy={y + 20} r={60} fill="#FFE7A0" opacity={0.12} />
          </g>
        ))}
      </g>
    ),
    mid: (t) => (
      <g>
        {/* drei Sitzreihen, fast leer; nur zwei einsame Zuschauer-Silhouetten */}
        {[0, 1, 2].map((r) => (
          <g key={r}>
            {Array.from({ length: 11 }, (_, i) => {
              const x = 20 + i * 100 - r * 30, y = 1000 + r * 100;
              const guest = (r === 1 && i === 7) || (r === 2 && i === 2);
              return (
                <g key={i}>
                  {guest && <g><circle cx={x + 40} cy={y - 40 + Math.sin(t / 20 + i) * 2} r={26} fill="#1E1013" /><path d={`M${x + 8} ${y + 10} Q${x + 40} ${y - 24} ${x + 72} ${y + 10} Z`} fill="#1E1013" /></g>}
                  <path d={`M${x} ${y} Q${x} ${y - 50} ${x + 40} ${y - 50} Q${x + 80} ${y - 50} ${x + 80} ${y} V${y + 50} H${x} Z`} fill={r === 0 ? "#B01E30" : r === 1 ? "#9A1B2B" : "#861725"} stroke={OUT} strokeWidth={5} />
                  <path d={`M${x + 10} ${y - 30} Q${x + 40} ${y - 40} ${x + 70} ${y - 30}`} stroke="#D7263D" strokeWidth={5} fill="none" />
                </g>
              );
            })}
          </g>
        ))}
      </g>
    ),
    floor: () => (
      <g>
        <rect x={-20} y={1300} width={1120} height={640} fill="#5A2E24" />
        <path d="M-20 1300 H1100" stroke="#2A1418" strokeWidth={10} />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 100} 1300 L${i * 100 - 300 + i * 50} 1940`} stroke="#4A241C" strokeWidth={5} />)}
        <path d="M380 1940 L470 1300 H610 L700 1940 Z" fill="#8B1E2B" opacity={0.7} />
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${470 - i * 15} ${1340 + i * 100} H${610 + i * 15}`} stroke="#F2C230" strokeWidth={4} opacity={0.6} />)}
      </g>
    ),
  },

  // 2D-Fassung des Wüsten-Drehorts (3D-Set: video/three/DesertLocation3D.tsx): Lehmhäuser, Sonnensegel, Filmkamera
  // 2D-Fassung der New Yorker Winterstraße (3D: video/three/NycStreetWinter3D.tsx)
  nyc_street_winter: {
    sky: ["#4E6E9E", "#D8E0EA"],
    ground: "#D9DEE6",
    mid: () => (
      <g>
        {[[-20, 560, 300, "#8E4A36"], [270, 470, 260, "#6E4A3E"], [520, 600, 300, "#9C5A40"], [810, 500, 290, "#7A3E30"]].map(([x, y, w, c], i) => (
          <g key={i}>
            <rect x={x as number} y={y as number} width={w as number} height={1340 - (y as number)} fill={c as string} {...o} />
            {Array.from({ length: 4 }, (_, r) => Array.from({ length: 3 }, (_, k) => <rect key={`${r}${k}`} x={(x as number) + 30 + k * ((w as number) / 3)} y={(y as number) + 40 + r * 140} width={50} height={80} fill={(r + k + i) % 3 ? "#2C3A52" : "#FFD98A"} {...thin} />))}
            <rect x={(x as number) + 20} y={1120} width={(w as number) - 40} height={160} fill="#FFD98A" {...thin} />
            <path d={`M${(x as number) + 10} 1110 L${(x as number) + (w as number) - 10} 1110 L${(x as number) + (w as number) - 30} 1060 L${(x as number) + 30} 1060 Z`} fill={["#2E6B4A", "#8E2A2A", "#2E4E8C", "#C9A050"][i]} {...thin} />
            <rect x={x as number} y={(y as number) - 16} width={w as number} height={20} fill="#F2F6FB" {...thin} />
          </g>
        ))}
        {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={40 + i * 75} cy={1040 + (i % 2) * 14} r={9} fill={["#FF4A4A", "#4AFF7A", "#FFD24A", "#4AA8FF"][i % 4]} />)}
      </g>
    ),
    floor: () => (
      <g>
        <rect x={-20} y={1360} width={1120} height={60} fill="#B8BDC6" {...thin} />
        <g transform="translate(860 1330)"><rect x={-18} y={-80} width={36} height={80} rx={10} fill="#C0392B" {...thin} /><ellipse cx={0} cy={-84} rx={22} ry={12} fill="#F2F6FB" {...thin} /></g>
      </g>
    ),
  },
  // Maskenwagen (Schnitt): 2D-Ersatz, falls 3D aus ist. Spiegel mit Glühbirnen, Tisch, Wandverkleidung
  makeup_trailer: {
    sky: ["#4A3530", "#6E5246"],
    ground: "#5E4A40",
    mid: () => (
      <g>
        <rect x={0} y={420} width={1080} height={760} fill="#8A6A55" {...o} />
        <rect x={290} y={520} width={500} height={420} rx={14} fill="#2C3A44" stroke="#E8D9B0" strokeWidth={22} />
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={i < 6 ? 300 + i * 96 : i < 9 ? 290 : 790} cy={i < 6 ? 520 : 600 + ((i - 6) % 3) * 110} r={16} fill="#FFE9A8" />)}
        <rect x={180} y={960} width={720} height={60} fill="#5A3E2E" {...o} />
      </g>
    ),

    floor: () => <rect x={0} y={1180} width={1080} height={740} fill="#5E4A40" />,
  },
  // Parade-Tag 1946 (Szenerie): Winterstraße wie nyc_street_winter, dazu Parade-Wagen mit leerem Schlitten, Ballon, Zuschauer
  nyc_parade: {
    sky: ["#4E6E9E", "#D8E0EA"],
    ground: "#D9DEE6",
    mid: (t) => (
      <g>
        {DEFS.nyc_street_winter.mid(t)}
        {Array.from({ length: 22 }, (_, i) => <g key={i}><rect x={i * 50} y={1150 - (i % 3) * 12} width={40} height={110} rx={12} fill={["#2E3A5A", "#6A2A2A", "#3A4A3A", "#5A4A3A"][i % 4]} {...thin} /><circle cx={i * 50 + 20} cy={1135 - (i % 3) * 12} r={17} fill={["#F0C8A0", "#C89A70", "#8A5A3A"][i % 3]} {...thin} /></g>)}
        <g transform={`translate(${-60 + drift(t, 20, 90)} ${300 + drift(t, 14, 40)})`}><circle cx={200} cy={0} r={90} fill="#F2F6FB" {...o} /><circle cx={170} cy={-15} r={10} fill="#1E1E26" /><circle cx={230} cy={-15} r={10} fill="#1E1E26" /><path d="M175 25 Q200 45 225 25" stroke="#C0392B" strokeWidth={8} fill="none" /></g>
      </g>
    ),
    floor: (t) => (
      <g>
        {DEFS.nyc_street_winter.floor(t)}
        <g transform="translate(140 1180)">
          <rect x={0} y={0} width={800} height={90} fill="#2E6B3A" {...o} />
          <rect x={0} y={-20} width={800} height={30} fill="#E8E2D4" {...thin} />
          <rect x={300} y={-150} width={200} height={130} fill="#A01E24" {...o} />
          <rect x={290} y={-160} width={220} height={20} fill="#E8C547" {...thin} />
          <path d="M40 -20 L120 -170 L200 -20 Z M600 -20 L680 -150 L760 -20 Z" fill="#2E6B3A" {...thin} />
          <rect x={210} y={-80} width={60} height={60} fill="#2E6DB4" {...thin} />
          <rect x={530} y={-70} width={56} height={50} fill="#E8C547" {...thin} />
        </g>
      </g>
    ),
  },
  // Auf dem Parade-Wagen (Szenerie): 2D-Ersatz, Häuser und Menge wie nyc_parade, vorne das Wagendeck mit Thron
  nyc_float: {
    sky: ["#4E6E9E", "#D8E0EA"],
    ground: "#E8E2D4",
    mid: (t) => (
      <g>
        {DEFS.nyc_parade.mid(t)}
        <rect x={340} y={930} width={400} height={250} fill="#A01E24" {...o} />
        <rect x={330} y={920} width={420} height={24} fill="#E8C547" {...thin} />
      </g>
    ),
    floor: () => <g><rect x={0} y={1180} width={1080} height={740} fill="#E8E2D4" /><rect x={0} y={1180} width={1080} height={40} fill="#2E6B3A" /></g>,
  },
  // Baustelle mit Ramme (Szenerie): 2D-Ersatz, falls 3D aus ist
  construction_site: {
    sky: ["#5A6AA8", "#F6C49A"],
    ground: "#8A6A4A",
    far: () => <g>{[[40, 640, "#6A5A6A"], [300, 560, "#7A6A5A"], [760, 600, "#5A5A6A"]].map(([x, y, c], i) => <rect key={i} x={x as number} y={y as number} width={240} height={700} fill={c as string} {...o} />)}</g>,
    mid: (t) => {
      const ph = Math.floor(t) % 36, hy = ph < 30 ? 820 - ph * 14 : 400 + (ph - 30) * 70;
      return (
        <g>
          {[0, 1, 2].map((i) => <rect key={i} x={680 + i * 110} y={560} width={16} height={620} fill="#C0482A" {...thin} />)}
          {[640, 760, 880].map((y) => <rect key={y} x={670} y={y} width={250} height={14} fill="#A83A20" {...thin} />)}
          <rect x={470} y={220} width={26} height={960} fill="#F2C230" {...thin} />
          <rect x={540} y={220} width={26} height={960} fill="#F2C230" {...thin} />
          <rect x={455} y={hy} width={126} height={190} fill="#E85A1E" {...o} />
          {[30, 90, 150].map((d) => <rect key={d} x={455} y={hy + d} width={126} height={22} fill="#1E1E22" />)}
          <rect x={490} y={1060} width={56} height={120} fill="#8A8E96" {...thin} />
          <rect x={560} y={960} width={340} height={220} rx={18} fill="#E8A020" {...o} />
          <rect x={700} y={880} width={150} height={110} fill="#F2B830" {...thin} />
        </g>
      );
    },
    floor: () => <g><rect x={0} y={1180} width={1080} height={740} fill="#8A6A4A" />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 120} y={1200} width={110} height={90} fill={i % 2 ? "#C0392B" : "#F2F2F2"} {...thin} />)}</g>,
  },
  // Trickfilm-Bühne (Szenerie): 2D-Ersatz, falls 3D aus ist. Vorhänge, Fenster zur Baustelle, Tisch mit Mini-Stadt
  stop_motion_stage: {
    sky: ["#2A2020", "#4A3A38"],
    ground: "#5A4434",
    mid: () => (
      <g>
        <rect x={0} y={380} width={1080} height={800} fill="#4A3A38" {...o} />
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={i * 70} y={380} width={66} height={800} fill={i % 2 ? "#221A1E" : "#2A2026"} />)}
        <rect x={700} y={500} width={300} height={240} fill="#E89A6A" stroke="#8A7A62" strokeWidth={14} />
        <rect x={830} y={520} width={18} height={200} fill="#E8B830" />
        <rect x={60} y={960} width={760} height={30} fill="#6B4A30" {...o} />
        {[[120, 50, 70, "#6A5A8A"], [220, 40, 100, "#8A4A4A"], [320, 46, 60, "#4A6A7A"], [420, 36, 140, "#5A4A6A"], [520, 44, 80, "#7A6A40"], [640, 40, 64, "#6A4A6A"]].map(([x, w, h, c], i) => (
          <g key={i}>
            <rect x={x as number} y={960 - (h as number)} width={w as number} height={h as number} fill={c as string} {...thin} />
            <path d={`M${(x as number) - 6} ${960 - (h as number)} L${(x as number) + (w as number) / 2} ${940 - (h as number)} L${(x as number) + (w as number) + 6} ${960 - (h as number)} Z`} fill="#F4F6FA" {...thin} />
            <rect x={(x as number) + (w as number) / 2 - 7} y={960 - (h as number) / 2} width={14} height={14} fill="#FFD27A" />
          </g>
        ))}
        <rect x={40} y={990} width={800} height={190} fill="#1A1418" />
      </g>
    ),
    floor: () => <rect x={0} y={1180} width={1080} height={740} fill="#5A4434" />,
  },
  desert_location: {
    sky: ["#8CC2EC", "#F6C48A"],
    ground: "#D29E62",
    far: () => (
      <g>
        <circle cx={860} cy={300} r={90} fill="#FFF2A8" {...o} />
        <path d="M-20 1000 Q200 900 420 980 Q680 880 1100 960 V1100 H-20 Z" fill="#C28860" {...o} opacity={0.7} />
        {[[40, 760, 300, 540, "#D9A66B"], [360, 820, 260, 480, "#E2B47C"], [640, 740, 300, 560, "#CF9A5E"], [920, 800, 220, 500, "#D9A66B"]].map(([x, y, w, h, c], i) => (
          <g key={i}>
            <rect x={x as number} y={y as number} width={w as number} height={h as number} fill={c as string} {...o} />
            {Array.from({ length: 5 }, (_, k) => <rect key={k} x={(x as number) + 10 + k * ((w as number) / 5)} y={(y as number) - 22} width={(w as number) / 10} height={24} fill={c as string} {...thin} />)}
            <rect x={(x as number) + (w as number) * 0.2} y={(y as number) + (h as number) - 170} width={70} height={170} rx={34} fill={i % 2 ? "#2E6DB4" : "#6B3E1E"} {...thin} />
            <rect x={(x as number) + (w as number) * 0.6} y={(y as number) + 90} width={56} height={64} fill="#3A2A1E" {...thin} />
          </g>
        ))}
      </g>
    ),
    mid: (t) => (
      <g>
        <path d={`M120 900 L960 ${930 + drift(t, 8, 30)} L940 990 L140 960 Z`} fill="#C0392B" {...o} />
        {[0, 1, 2].map((k) => <path key={k} d={`M${300 + k * 220} ${905 + k * 8} L${290 + k * 220} ${968 + k * 8}`} stroke="#F4EAD5" strokeWidth={30} />)}
        <g transform="translate(860 1300)">
          {[-1, 0, 1].map((d) => <path key={d} d={`M0 -240 L${d * 70} 0`} stroke={OUT} strokeWidth={8} />)}
          <rect x={-60} y={-320} width={120} height={90} rx={10} fill="#2A2A30" {...o} />
          <circle cx={-80} cy={-275} r={30} fill="#111" {...thin} />
          <circle cx={-20} cy={-350} r={36} fill="#3A3A42" {...thin} /><circle cx={50} cy={-350} r={36} fill="#3A3A42" {...thin} />
        </g>
        <g transform="translate(160 1300)">
          {[0, 1].map((k) => <rect key={k} x={-50 + k * 60} y={-90 - k * 10} width={56} height={90 + k * 10} rx={6} fill="#4E7A3E" {...thin} />)}
          <rect x={-120} y={-60} width={110} height={60} fill="#3A3A42" {...thin} />
        </g>
      </g>
    ),
    floor: () => (
      <g>
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-40 + (i % 2) * 120} ${1380 + i * 90} q120 -20 240 0 t240 0 t240 0 t240 0 t240 0`} fill="none" stroke="#B8844E" strokeWidth={6} />)}
      </g>
    ),
  },
};

export const Background: React.FC<{ setting: Scene["setting"] }> = ({ setting }) => {
  const t = useCurrentFrame();
  const three = useContext(Use3D);
  if (three && has3D(setting)) return null; // 3D-Set zeichnet die Kamera (Stage3D)
  const d = DEFS[setting] ?? DEFS.studio;
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id={`sky-${setting}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={d.sky[0]} />
          <stop offset="1" stopColor={d.sky[1]} />
        </linearGradient>
        <linearGradient id={`ground-${setting}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={d.ground} />
          <stop offset="1" stopColor="#000" stopOpacity={0.25} />
        </linearGradient>
        <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.6" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.45} />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill={`url(#sky-${setting})`} />
      {d.far?.(t)}
      {d.clouds && <Clouds t={t} />}
      {d.mid(t)}
      <path d="M-20 1300 Q540 1260 1100 1300 V1940 H-20 Z" fill={d.ground} {...o} />
      <path d="M-20 1300 Q540 1260 1100 1300 V1940 H-20 Z" fill={`url(#ground-${setting})`} />
      {d.floor(t)}
      <rect width={1080} height={1920} fill="url(#vignette)" />
    </svg>
  );
};

/* ---------- Anker für Requisiten (Schnittstelle zu Props.tsx / Schnitt) ---------- */
/** Bodenlinie der Spielebene: Füße und Unterkante von Requisiten auf "ground" */
export const FLOOR_Y = 1300;
export const groundOf = (setting: Scene["setting"]) => DEFS[setting]?.ground; // Bodenfarbe (auch Auffangboden in 3D)
export const WATER_Y: Partial<Record<Scene["setting"], number>> = { ocean: 960 };
/** Wasserlinie für Requisiten auf "water"; undefined = Ort hat kein Wasser */
export const waterY = (setting: Scene["setting"]) => WATER_Y[setting];

/** Vordergrund-Wasser in der Spielebene (vor der Requisite, hinter den Figuren): verdeckt Sinkendes passend zur Kamera */
export const WaterFront: React.FC<{ y: number; t: number }> = ({ y, t }) => (
  <g>
    <path d={`M-200 ${y} ${Array.from({ length: 16 }, (_, i) => `q45 ${i % 2 ? 14 : -14} 90 0`).join(" ")} V${FLOOR_Y + 10} H-200 Z`}
      transform={`translate(${drift(t, 20, 26)} 0)`} fill="#2F6FA8" opacity={0.88} {...o} />
    <path d={`M-200 ${y + 70} ${Array.from({ length: 16 }, (_, i) => `q45 ${i % 2 ? 10 : -10} 90 0`).join(" ")} V${FLOOR_Y + 10} H-200 Z`}
      transform={`translate(${drift(t, 26, 20, 1)} 0)`} fill="#245A8C" opacity={0.6} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M${120 + i * 260 + drift(t, 18, 15, i)} ${y + 22 + (i % 2) * 40} q30 -12 60 0`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" />
    ))}
  </g>
);

/* ---------- Wetter-Vordergrund (vor den Figuren, Parallaxe 1.2): Schnitt rendert ihn nach den Actors ---------- */
const WEATHER: Partial<Record<Scene["setting"], "snow">> = { snow: "snow", snowy_street: "snow" };
export const hasWeather = (setting: Scene["setting"]) => !!WEATHER[setting];
export const WeatherFront: React.FC<{ setting: Scene["setting"] }> = ({ setting }) => {
  const t = useCurrentFrame();
  if (!WEATHER[setting]) return null;
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <Snowfall t={t} n={22} r={11} speed={4.5} seed={7} blur />
    </svg>
  );
};
