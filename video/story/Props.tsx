// Requisiten im Sticker-Stil, Mittelpunkt (0,0), ca. 400 px breit. Gemini wählt sie pro Szene.
import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { OUT, Part, ell } from "../characters/parts";
import type { CastInScene, PropInScene, Scene } from "../../pipeline/story-schema";
import { FLOOR_Y, WaterFront, waterY } from "./Backgrounds";
import { LAYOUT, actorSpot } from "./Camera";
import { GEN } from "./gen";

const o = { stroke: OUT, strokeWidth: 8, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const thin = { ...o, strokeWidth: 5 };
const hl = (d: string, w = 9) => <path d={d} stroke="#fff" strokeWidth={w} strokeLinecap="round" fill="none" opacity={0.55} />;
const star = (n: number, r1: number, r2: number) =>
  Array.from({ length: n * 2 }, (_, i) => `${i ? "L" : "M"}${Math.cos((i * Math.PI) / n - Math.PI / 2) * (i % 2 ? r2 : r1)} ${Math.sin((i * Math.PI) / n - Math.PI / 2) * (i % 2 ? r2 : r1)}`).join(" ") + " Z";

/** Blatt Papier: Drehbuch oder (label "LETTER") Brief */
const scriptArt = (title: string) => (
    <g transform="rotate(-6)">
      <path d="M-104 -146 H116 V156 H-104 Z" fill="#E8E2D4" {...o} transform="translate(14 8)" />
      <Part d="M-116 -156 H110 V150 H-116 Z" fill="#FFFFFF" />
      <text x={-3} y={-96} textAnchor="middle" fontFamily="Arial Black" fontSize={40} fill={OUT}>{title}</text>
      <path d="M-70 -80 H64" {...thin} />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${i % 3 === 1 ? -40 : -84} ${-46 + i * 30} H${i % 3 === 2 ? 10 : 80}`} stroke="#9A9A9A" strokeWidth={9} strokeLinecap="round" />)}
      <circle cx={50} cy={100} r={34} fill="none" stroke="#8B5A2B" strokeWidth={7} opacity={0.45} />
      <path d="M-96 -170 V-126 Q-96 -112 -84 -112 Q-72 -112 -72 -126 V-160" fill="none" stroke="#8A8F99" strokeWidth={7} strokeLinecap="round" />
      <path d="M40 30 L90 -20" stroke="#D7263D" strokeWidth={8} strokeLinecap="round" />
    </g>
);

const ART: Record<PropInScene["kind"], (t: number) => React.ReactNode> = {
  shark: (t) => {
    const tail = Math.sin(t / 6) * 8;
    return (
      <g>
        {/* Rückenflosse, Schwanz, Brustflosse */}
        <Part d="M-14 -56 Q10 -120 44 -160 Q60 -100 84 -50 Z" fill="#7B90A3" />
        <g transform={`rotate(${tail} 168 0)`}>
          <Part d="M150 -10 L244 -96 Q236 -30 222 0 Q236 40 240 92 L150 12 Z" fill="#7B90A3" />
        </g>
        <Part d="M-180 0 Q-130 -76 30 -66 Q120 -60 170 -12 L170 12 Q120 58 30 66 Q-130 76 -180 0 Z" fill="#9AB0C2" />
        <path d="M-176 10 Q-80 66 120 40 Q-30 30 -176 10 Z" fill="#F4F7FA" />
        <Part d="M-30 40 Q10 110 70 128 Q40 70 30 44 Z" fill="#7B90A3" />
        {hl("M-120 -44 Q-40 -62 60 -54")}
        {/* Maul mit Zähnen */}
        <path d={`M-178 6 Q-150 ${30 + Math.sin(t / 5) * 6} -96 28 Q-130 18 -178 6 Z`} fill="#7A1F2B" {...thin} />
        <path d="M-166 12 l6 10 l6 -9 l6 10 l6 -9 l6 10 l6 -9 l6 10 l6 -8 l6 9" fill="#fff" stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
        {/* Auge, Kiemen, Narben */}
        <circle cx={-118} cy={-20} r={15} fill="#fff" {...thin} />
        <circle cx={-121} cy={-18} r={8} fill={OUT} />
        <circle cx={-124} cy={-22} r={3} fill="#fff" />
        <path d="M-136 -38 Q-118 -46 -100 -36" {...thin} fill="none" strokeWidth={6} />
        <path d="M-50 -22 q10 22 0 44 M-30 -24 q10 24 0 48 M-10 -26 q10 26 0 52" fill="none" {...thin} />
        <path d="M40 -30 l24 -8 M50 -20 l20 -6 M90 10 l20 8" stroke="#6B7F91" strokeWidth={4} strokeLinecap="round" />
        {/* Nieten: der Hai ist eine Maschine */}
        {[[60, -40], [100, -30], [130, -10], [80, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#5E7183" />)}
      </g>
    );
  },
  boat: (t) => (
    <g>
      {/* Mast mit Seilen und Flagge */}
      <path d="M90 -40 V-230" {...o} strokeWidth={10} />
      <path d="M90 -220 L-40 -40 M90 -220 L190 -10" stroke={OUT} strokeWidth={3} />
      <path d={`M90 -230 Q${140 + Math.sin(t / 6) * 8} -220 180 -212 Q${140 + Math.sin(t / 6 + 1) * 8} -200 90 -190 Z`} fill="#FFD23F" {...thin} />
      {/* Kabine */}
      <Part d="M-90 -130 H70 V0 H-90 Z" fill="#FFFFFF" />
      <path d="M-104 -132 H84 V-150 H-104 Z" fill="#2E86DE" {...thin} />
      {[-60, -10].map((x) => (
        <g key={x}>
          <rect x={x} y={-108} width={38} height={40} rx={6} fill="#9FD3F5" {...thin} />
          {hl(`M${x + 8} -100 L${x + 18} -100`, 5)}
        </g>
      ))}
      <rect x={34} y={-110} width={26} height={110} fill="#C9A066" {...thin} />
      {/* Rumpf mit Planken, Bullaugen, Rettungsring */}
      <Part d="M-220 -10 L220 -10 L160 100 L-170 100 Z" fill="#F2EDE4" />
      <path d="M-212 14 H210 M-196 44 H194 M-180 74 H176" stroke="#D8CFBF" strokeWidth={5} />
      <path d="M-216 0 H214" stroke="#C0392B" strokeWidth={16} />
      {[-120, -40, 40].map((x) => <circle key={x} cx={x} cy={44} r={14} fill="#9FD3F5" {...thin} />)}
      <g transform="translate(140 40)">
        <circle r={26} fill="#fff" stroke="#E74C3C" strokeWidth={14} />
        <circle r={26} fill="none" {...thin} strokeWidth={3} />
      </g>
      <path d="M-200 -10 H200" stroke={OUT} strokeWidth={4} strokeDasharray="2 22" />
      {/* Wasser am Rumpf */}
      <path d={`M-240 ${96 + Math.sin(t / 8) * 4} q40 -18 80 0 t80 0 t80 0 t80 0 t80 0 t80 0`} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
    </g>
  ),
  barrel: (t) => (
    <g transform={`rotate(${Math.sin(t / 9) * 8})`}>
      <Part d="M-84 -116 Q-116 0 -84 116 L84 116 Q116 0 84 -116 Z" fill="#F2C230" />
      {[-50, -16, 18, 52].map((x) => <path key={x} d={`M${x} -114 Q${x * 1.25} 0 ${x} 114`} stroke="#C99A1E" strokeWidth={5} fill="none" />)}
      {[-62, 62].map((y) => (
        <g key={y}>
          <path d={`M-104 ${y} Q0 ${y + 14} 104 ${y}`} stroke={OUT} strokeWidth={22} fill="none" />
          <path d={`M-102 ${y} Q0 ${y + 14} 102 ${y}`} stroke="#8A8F99" strokeWidth={12} fill="none" />
          {[-70, -20, 30, 80].map((x) => <circle key={x} cx={x} cy={y + 6} r={4} fill="#5A5F69" />)}
        </g>
      ))}
      <ellipse cx={0} cy={-116} rx={84} ry={20} fill="#E0AE1E" {...o} />
      <circle cx={30} cy={-118} r={10} fill="#8A5A2B" {...thin} />
      {hl("M-70 -90 Q-86 0 -70 90", 10)}
      <path d="M90 -20 Q150 -10 160 40 Q170 90 130 110" fill="none" stroke="#9C6B3E" strokeWidth={8} strokeLinecap="round" />
    </g>
  ),
  film_camera: (t) => (
    <g>
      {/* Stativ */}
      <path d="M-10 90 L-90 260 M-10 90 L70 260 M-10 90 V260" {...o} strokeWidth={10} />
      {/* Filmrollen mit Speichen und Filmband */}
      <path d="M-60 -120 Q-130 -20 -110 40" stroke="#3B3B45" strokeWidth={14} fill="none" />
      {[-60, 60].map((x, i) => (
        <g key={i} transform={`translate(${x} -130) rotate(${t * 6})`}>
          <circle r={66} fill="#3B3B45" {...o} />
          <circle r={56} fill="none" stroke="#5A5A66" strokeWidth={4} />
          {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={Math.cos((k * 2 * Math.PI) / 5) * 34} cy={Math.sin((k * 2 * Math.PI) / 5) * 34} r={13} fill="#1E1E24" />)}
          <circle r={10} fill="#999" {...thin} />
        </g>
      ))}
      {/* Gehäuse */}
      <Part d="M-140 -56 H116 V96 H-140 Z" fill="#2B2B33" />
      {hl("M-120 -40 H60", 7)}
      <rect x={-120} y={-30} width={70} height={36} rx={6} fill="#4A4A55" {...thin} />
      <circle cx={-90} cy={60} r={12} fill="#D7263D" {...thin} />
      <rect x={-50} y={40} width={110} height={36} rx={6} fill="#4A4A55" {...thin} />
      <text x={5} y={67} textAnchor="middle" fontFamily="Arial Black" fontSize={24} fill="#FFD23F">REC</text>
      {/* Objektiv */}
      <Part d="M116 -20 L196 -56 V136 L116 100 Z" fill="#55555F" />
      <ellipse cx={200} cy={40} rx={22} ry={96} fill="#7FC4EA" {...thin} />
      {hl("M196 -20 Q190 20 196 50", 6)}
    </g>
  ),
  money_bag: (t) => (
    <g>
      {[[-150, 120, 0], [150, 110, 1], [-110, 150, 2]].map(([x, y, i]) => (
        <g key={i} transform={`translate(${x} ${y + Math.sin(t / 8 + i) * 4})`}>
          <ellipse rx={36} ry={14} fill="#B8860B" {...thin} />
          <ellipse cy={-8} rx={36} ry={14} fill="#F2C230" {...thin} />
        </g>
      ))}
      <Part d="M-40 -116 Q0 -96 40 -116 L30 -74 Q146 -24 124 84 Q104 134 0 134 Q-104 134 -124 84 Q-146 -24 -30 -74 Z" fill="#C9A066" />
      <path d="M-90 30 Q-80 90 -40 110 M60 -40 Q90 -10 96 30" stroke="#A9834E" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M-46 -76 Q0 -60 46 -76" {...o} strokeWidth={12} fill="none" />
      <path d="M30 -74 Q70 -100 60 -130" stroke={OUT} strokeWidth={8} fill="none" strokeLinecap="round" />
      <circle cx={0} cy={40} r={64} fill="#E8D3A5" {...thin} />
      <text x={0} y={80} textAnchor="middle" fontFamily="Arial Black" fontSize={120} fill="#2E7D32" stroke={OUT} strokeWidth={5}>$</text>
      {hl("M-90 -20 Q-110 20 -100 60")}
    </g>
  ),
  clock: (t) => (
    <g transform={`rotate(${Math.sin(t * 1.4) * (Math.sin(t / 20) > 0.6 ? 4 : 0)})`}>
      {/* Wecker mit Glocken und Füßen */}
      {[-1, 1].map((d) => (
        <g key={d}>
          <path d={`M${d * 50} -118 A60 60 0 0 ${d > 0 ? 1 : 0} ${d * 134} -40 Z`} fill="#F2C230" {...o} />
          <path d={`M${d * 80} 110 L${d * 110} 160`} {...o} strokeWidth={14} />
        </g>
      ))}
      <path d="M-20 -150 H20 M0 -150 V-132" {...o} />
      <Part d={ell(0, 0, 136, 136)} fill="#D7263D" />
      <circle r={110} fill="#FFFFFF" {...thin} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={i % 3 ? "M0 -96 V-86" : "M0 -98 V-78"} transform={`rotate(${i * 30})`} {...thin} strokeWidth={i % 3 ? 4 : 7} />)}
      <path d="M0 0 V-58" transform={`rotate(${t * 2})`} {...o} strokeWidth={11} />
      <path d="M0 0 V-86" transform={`rotate(${t * 24})`} {...o} strokeWidth={6} />
      <path d="M0 10 V-90" transform={`rotate(${t * 90})`} stroke="#D7263D" strokeWidth={3} />
      <circle r={10} fill={OUT} />
      {hl("M-80 -60 Q-60 -86 -30 -96", 8)}
    </g>
  ),
  calendar: () => (
    <g>
      <path d="M-120 -110 H140 V146 H-120 Z" fill="#DDD" {...o} transform="translate(10 10)" />
      <Part d="M-130 -120 H130 V136 H-130 Z" fill="#FFFFFF" />
      <path d="M-130 -120 H130 V-56 H-130 Z" fill="#D7263D" {...o} />
      <text x={0} y={-74} textAnchor="middle" fontFamily="Arial Black" fontSize={36} fill="#fff">DEADLINE</text>
      {[-90, -30, 30, 90].map((x) => (
        <g key={x}>
          <path d={`M${x} -146 V-104`} {...o} strokeWidth={14} />
          <path d={`M${x} -146 V-104`} stroke="#AAA" strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}
      {Array.from({ length: 20 }, (_, i) => {
        const x = -104 + (i % 5) * 52, y = -36 + Math.floor(i / 5) * 42;
        return (
          <g key={i}>
            <rect x={x} y={y} width={40} height={32} rx={4} fill={i === 17 ? "#FFD23F" : "#F2F2F2"} stroke="#CCC" strokeWidth={2} />
            {i < 17 && <path d={`M${x + 6} ${y + 6} L${x + 34} ${y + 26} M${x + 34} ${y + 6} L${x + 6} ${y + 26}`} stroke="#D7263D" strokeWidth={4} strokeLinecap="round" />}
          </g>
        );
      })}
    </g>
  ),
  trophy: (t) => (
    <g>
      <path d="M-92 -110 Q-176 -110 -156 -36 Q-136 14 -72 2 M92 -110 Q176 -110 156 -36 Q136 14 72 2" fill="none" {...o} strokeWidth={22} />
      <path d="M-92 -110 Q-176 -110 -156 -36 Q-136 14 -72 2 M92 -110 Q176 -110 156 -36 Q136 14 72 2" fill="none" stroke="#F2C230" strokeWidth={10} />
      <Part d="M-104 -136 H104 Q104 34 0 56 Q-104 34 -104 -136 Z" fill="#F2C230" />
      <ellipse cx={0} cy={-136} rx={104} ry={18} fill="#D9A91E" {...o} strokeWidth={6} />
      <path d={star(5, 36, 15)} fill="#FFF3B0" {...thin} transform="translate(0 -50)" />
      <path d="M-22 54 H22 V104 H-22 Z" fill="#D9A91E" {...thin} />
      <path d="M-80 104 H80 V150 H-80 Z" fill="#5C3720" {...o} />
      <rect x={-50} y={116} width={100} height={22} rx={4} fill="#F2C230" {...thin} />
      {hl("M-70 -110 Q-72 -20 -20 20", 12)}
      {[[-140, -170], [150, -150], [120, 60]].map(([x, y], i) => (
        <path key={i} d={star(4, 18, 5)} fill="#FFF3B0" transform={`translate(${x} ${y}) scale(${0.6 + 0.5 * Math.abs(Math.sin(t / 8 + i))})`} />
      ))}
    </g>
  ),
  robot: (t) => (
    <g>
      <path d="M0 -154 V-116" {...o} />
      <circle cx={0} cy={-166} r={16} fill={Math.sin(t / 4) > 0 ? "#D7263D" : "#FFD23F"} {...thin} />
      <path d="M-150 -40 H-124 M124 -40 H150" {...o} strokeWidth={16} />
      <circle cx={-160} cy={-40} r={20} fill="#8A96A3" {...thin} />
      <circle cx={160} cy={-40} r={20} fill="#8A96A3" {...thin} />
      <Part d="M-124 -116 H124 V96 H-124 Z" fill="#AEB8C4" />
      {[[-110, -102], [110, -102], [-110, 82], [110, 82]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6} fill="#6E7A88" />)}
      {[-50, 50].map((x) => (
        <g key={x}>
          <circle cx={x} cy={-30} r={34} fill="#2B2B33" {...thin} />
          <circle cx={x} cy={-30} r={22} fill="#7FE0FF" opacity={0.6 + 0.4 * Math.abs(Math.sin(t / 10))} />
          <circle cx={x - 8} cy={-38} r={6} fill="#fff" />
        </g>
      ))}
      <rect x={-70} y={30} width={140} height={44} rx={8} fill="#2B2B33" {...thin} />
      {[-48, -24, 0, 24, 48].map((x, i) => <rect key={x} x={x - 6} y={52 - 14 * Math.abs(Math.sin(t / 3 + i))} width={12} height={28 * Math.abs(Math.sin(t / 3 + i)) + 4} fill="#7FE0FF" />)}
      {hl("M-104 -96 H40", 8)}
    </g>
  ),
  popcorn: (t) => (
    <g>
      {[[-80, -104], [-40, -116], [0, -108], [40, -118], [78, -102], [-56, -150], [-14, -158], [28, -150], [-30, -196], [12, -192]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d="M-30 6 Q-38 -20 -14 -26 Q-4 -44 16 -32 Q38 -30 32 -6 Q40 16 16 24 Q-4 36 -18 22 Q-36 20 -30 6 Z" fill="#FFF6D8" {...thin} strokeWidth={4} />
          <path d="M-8 -8 q8 6 16 0" stroke="#F2D58A" strokeWidth={4} fill="none" />
        </g>
      ))}
      <g transform={`translate(${130} ${-60 + ((t * 3) % 60)}) rotate(${t * 5})`}>
        <path d="M-16 4 Q-20 -12 -6 -14 Q4 -22 12 -12 Q22 -6 14 6 Q4 16 -8 12 Z" fill="#FFF6D8" {...thin} strokeWidth={3} />
      </g>
      <Part d="M-116 -92 H116 L84 146 H-84 Z" fill="#FFFFFF" />
      {[-72, -24, 24, 72].map((x) => <path key={x} d={`M${x - 14} -92 H${x + 14} L${x * 0.72 + 10} 146 H${x * 0.72 - 10} Z`} fill="#D7263D" />)}
      <path d="M-116 -92 H116 L84 146 H-84 Z" fill="none" {...o} />
      <rect x={-70} y={0} width={140} height={60} rx={10} fill="#FFD23F" {...thin} />
      <text x={0} y={42} textAnchor="middle" fontFamily="Arial Black" fontSize={34} fill={OUT}>POP</text>
      {hl("M-96 -70 L-74 120", 8)}
    </g>
  ),
  explosion: (t) => (
    <g transform={`scale(${1 + Math.sin(t / 3) * 0.06})`}>
      {[[-150, 120, 60], [160, 110, 50], [-120, -150, 46], [140, -140, 40]].map(([x, y, r], i) => (
        <circle key={i} cx={x + Math.sin(t / 6 + i) * 8} cy={y - (t % 30)} r={r} fill="#9A9AA8" opacity={0.6} {...thin} />
      ))}
      <path d={star(12, 180, 96)} fill="#E8471C" {...o} transform={`rotate(${t})`} />
      <path d={star(10, 130, 70)} fill="#FF9A1A" transform={`rotate(${-t * 1.3})`} />
      <path d={star(8, 80, 44)} fill="#FFE15A" />
      <circle r={26} fill="#FFF8D0" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4 + t / 20, r = 200 + ((t * 6 + i * 20) % 60);
        return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={7} fill="#FFD23F" {...thin} strokeWidth={3} />;
      })}
    </g>
  ),
  script: () => scriptArt("SCRIPT"),
  question: (t) => (
    <g transform={`rotate(${Math.sin(t / 8) * 8})`}>
      <text x={14} y={124} textAnchor="middle" fontFamily="Arial Black" fontSize={340} fill={OUT} opacity={0.3}>?</text>
      <text x={0} y={110} textAnchor="middle" fontFamily="Arial Black" fontSize={340} fill="#FFD23F" stroke={OUT} strokeWidth={14} paintOrder="stroke fill">?</text>
      {hl("M-60 -110 Q-30 -150 20 -140", 12)}
      {[[-140, -60], [140, -120], [120, 80]].map(([x, y], i) => (
        <path key={i} d={star(4, 22, 6)} fill="#fff" {...thin} strokeWidth={3} transform={`translate(${x} ${y}) scale(${0.5 + 0.6 * Math.abs(Math.sin(t / 7 + i))})`} />
      ))}
    </g>
  ),
  music: (t) => (
    <g>
      {[-60, -30, 0, 30, 60].map((y) => <path key={y} d={`M-200 ${y + 20} Q0 ${y + 20 + Math.sin(t / 10) * 14} 200 ${y + 20}`} stroke={OUT} strokeWidth={3} fill="none" opacity={0.35} />)}
      {[[-90, 0, "#7A5E9A"], [80, -50, "#2E86DE"]].map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${(y as number) + Math.sin(t / 7 + i * 2) * 20}) rotate(${Math.sin(t / 9 + i) * 8})`}>
          <ellipse cx={0} cy={60} rx={44} ry={33} fill={c as string} {...o} transform="rotate(-20 0 60)" />
          <path d="M38 50 V-110 Q90 -88 98 -44" fill="none" {...o} strokeWidth={12} />
          {hl("M-20 46 Q-6 38 10 40", 6)}
        </g>
      ))}
    </g>
  ),
  // Stempel (Holzgriff, rotes Gummi). Papier und Abdruck zeichnet PropActor darunter.
  stamp: () => (
    <g>
      <path d="M-22 -112 H22 V-38 H-22 Z" fill="#9C6B3E" {...o} />
      <Part d={ell(0, -142, 52, 42)} fill="#D7263D" />
      {hl("M-30 -160 Q-14 -176 8 -176", 8)}
      <Part d="M-112 -42 H112 V72 H-112 Z" fill="#C9A066" />
      {[-60, 0, 60].map((xx) => <path key={xx} d={`M${xx} -34 Q${xx + 8} 14 ${xx} 64`} stroke="#A9834E" strokeWidth={4} fill="none" />)}
      {hl("M-96 -26 H40", 7)}
      <path d="M-114 72 H114 V88 H-114 Z" fill="#8A8F99" {...thin} />
      <path d="M-104 88 H104 V112 H-104 Z" fill="#D7263D" {...thin} />
    </g>
  ),
  // Farbeimer am Henkel (Seil zeichnet PropActor). Anspielung auf eine Falle, kein Filmbild.
  paint_can: (t) => (
    <g>
      <path d="M-84 -62 Q0 -200 84 -62" fill="none" {...o} strokeWidth={12} />
      <path d="M-84 -62 Q0 -200 84 -62" fill="none" stroke="#B9C0C8" strokeWidth={5} />
      <Part d="M-86 -70 V100 Q0 126 86 100 V-70 Z" fill="#C7CED6" />
      <rect x={-72} y={-8} width={144} height={70} rx={8} fill="#FFD23F" {...thin} />
      <text x={0} y={40} textAnchor="middle" fontFamily="Arial Black" fontSize={32} fill={OUT}>PAINT</text>
      <ellipse cx={0} cy={-70} rx={86} ry={20} fill="#E14B3B" {...o} strokeWidth={6} />
      {/* Farbe läuft über den Rand */}
      <path d={`M-62 -60 V${-26 + Math.sin(t / 9) * 4} a11 11 0 0 0 22 0 V-58 M30 -56 V${-6 + Math.sin(t / 7) * 5} a9 9 0 0 0 18 0 V-58`} fill="#E14B3B" stroke={OUT} strokeWidth={4} />
      {hl("M-66 -40 V86", 9)}
      {[-84, 84].map((xx) => <circle key={xx} cx={xx} cy={-62} r={9} fill="#8A8F99" {...thin} strokeWidth={4} />)}
    </g>
  ),
  bill: (t) => billArt(t, 270),
  computer: (t) => computerArt(t, 0, 0),
  car: (t) => carArt(t, t * 4),
  air_cushion: (t) => airArt(t, 0),
  storyboard_book: (t) => bookArt(t, 1),
  stopwatch: (t) => watchArt(t, 0, 0),
  armor: (t) => armorArt(t, 1),
  cereal_box: () => (
    // generische Flockenpackung, eigene Aufschrift, keine Marke
    <g>
      <Part d="M-90 -180 H90 V150 H-90 Z" fill="#F2C230" />
      <path d="M-90 -180 L-70 -204 H110 L90 -180 Z M90 -180 L110 -204 V126 L90 150 Z" fill="#D9A81E" {...thin} />
      <rect x={-74} y={-150} width={148} height={56} rx={8} fill="#D7263D" stroke={OUT} strokeWidth={4} />
      <text x={0} y={-110} textAnchor="middle" fontFamily="Arial Black" fontSize={34} fill="#FFF6D8">FLAKES</text>
      <ellipse cx={0} cy={20} rx={66} ry={40} fill="#fff" stroke={OUT} strokeWidth={4} />
      {[-30, -6, 20, 36, -18, 8].map((x, i) => <path key={i} d={`M${x - 10} ${10 + (i % 3) * 10} q10 -12 22 -2 q-4 12 -22 2 Z`} fill="#E8B05B" stroke={OUT} strokeWidth={2} />)}
      {hl("M-78 -170 V120", 6)}
    </g>
  ),
  snow_machine: (t) => snowMachineArt(t, 0),
  tv: (t) => tvArt(t, 1),
  toy: (t) => (
    <g>
      {/* Aufziehroboter hinten (generisch) */}
      <g transform={`translate(10 -40) rotate(${Math.sin(t / 6) * 3})`}>
        <path d="M-6 -118 V-140" {...thin} strokeWidth={4} />
        <circle cx={-6} cy={-146} r={8} fill="#FFD23F" {...thin} strokeWidth={3} />
        <rect x={-46} y={-118} width={80} height={64} rx={10} fill="#9FB4C8" {...thin} />
        <circle cx={-24} cy={-88} r={9} fill="#fff" {...thin} strokeWidth={3} /><circle cx={12} cy={-88} r={9} fill="#fff" {...thin} strokeWidth={3} />
        <rect x={-50} y={-50} width={88} height={80} rx={8} fill="#7E95AB" {...thin} />
        <path d={`M38 -16 h18 M56 -26 v20`} stroke={OUT} strokeWidth={6} transform={`rotate(${t * 9} 56 -16)`} />
      </g>
      {/* Holzpferd auf Rädern */}
      <g transform="translate(-100 0)">
        <rect x={-80} y={40} width={150} height={22} rx={6} fill="#C99A5B" {...thin} />
        {[-56, 46].map((x) => <g key={x}><circle cx={x} cy={80} r={22} fill="#D7263D" {...thin} /><circle cx={x} cy={80} r={6} fill={OUT} /></g>)}
        <path d="M-60 40 V-20 Q-60 -40 -30 -40 H30 Q52 -40 52 -18 V40 Z" fill="#E8B97A" {...thin} />
        <path d="M30 -40 L40 -110 Q44 -130 70 -128 L96 -110 Q104 -96 86 -92 L66 -94 L60 -40 Z" fill="#E8B97A" {...thin} />
        <path d="M40 -110 Q30 -90 34 -50 M44 -120 Q28 -100 26 -60" stroke="#8B5A2B" strokeWidth={9} strokeLinecap="round" fill="none" />
        <circle cx={74} cy={-112} r={5} fill={OUT} />
        <path d="M-60 -20 q-30 10 -24 50" stroke="#8B5A2B" strokeWidth={10} fill="none" strokeLinecap="round" />
      </g>
      {/* Bauklotz mit Buchstabe */}
      <g transform={`translate(120 40) rotate(${-6 + Math.sin(t / 15) * 2})`}>
        <rect x={-54} y={-54} width={108} height={108} rx={8} fill="#2E86DE" {...o} strokeWidth={6} />
        <rect x={-40} y={-40} width={80} height={80} rx={6} fill="#5AA2EA" />
        <text x={0} y={26} textAnchor="middle" fontFamily="Arial Black" fontSize={70} fill="#FFD23F" stroke={OUT} strokeWidth={4} paintOrder="stroke fill">A</text>
      </g>
    </g>
  ),
};

/** Computer (Röhrenmonitor, generisch). del = Löschfortschritt 0..1, wrap = Decke 0..1 */
function computerArt(t: number, del: number, wrap: number) {
  const gone = Math.floor(del * 8.999);
  const pct = Math.round((1 - del) * 100);
  const coverTop = 150 - wrap * 400;
  return (
    <g>
      <path d="M-200 150 L-150 104 H150 L200 150 Z" fill="#D9D2C2" {...o} strokeWidth={6} />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-150 + i * 30} y={116} width={22} height={12} rx={2} fill="#F2EDE4" stroke={OUT} strokeWidth={2} />)}
      <path d="M-34 60 H34 L44 100 H-44 Z" fill="#CFC7B5" {...thin} />
      <Part d="M-180 -210 H180 V70 H-180 Z" fill="#E8E2D4" />
      <rect x={-150} y={-184} width={300} height={220} rx={10} fill={del >= 1 ? "#3A0F14" : "#1E3A5F"} {...thin} />
      {Array.from({ length: 8 }, (_, i) => {
        const x = -112 + (i % 4) * 75, y = -150 + Math.floor(i / 4) * 66;
        const g = cl((del * 8.999 - i) * 2); // 0 = da, 1 = weg
        if (g >= 1) return null;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${1 - g})`} opacity={1 - g}>
            <path d="M-26 -14 h18 l6 6 h28 v30 h-52 Z" fill="#FFD23F" stroke={OUT} strokeWidth={3} />
            <path d="M-26 -4 h52" stroke="#E0B020" strokeWidth={3} />
          </g>
        );
      })}
      {del > 0 && del < 1 && gone < 8 && (
        <path d={star(6, 26, 10)} transform={`translate(${-112 + (gone % 4) * 75} ${-150 + Math.floor(gone / 4) * 66}) rotate(${t * 20})`} fill="#fff" opacity={0.8} />
      )}
      <rect x={-120} y={-6} width={240} height={24} rx={6} fill="#0E1E33" stroke="#9FB4C8" strokeWidth={3} />
      <rect x={-117} y={-3} width={234 * (1 - del)} height={18} rx={4} fill={del > 0.6 ? "#E74C3C" : del > 0.3 ? "#F2C230" : "#5FD35F"} />
      <text x={0} y={-16} textAnchor="middle" fontFamily="Arial Black" fontSize={22} fill="#9FD3F5">{pct}%</text>
      {del >= 1 && Math.floor(t / 10) % 2 === 0 && (
        <text x={0} y={-80} textAnchor="middle" fontFamily="Arial Black" fontSize={52} fill="#FF4D4D" stroke={OUT} strokeWidth={4} paintOrder="stroke fill">DELETED</text>
      )}
      {hl("M-160 -196 H60", 7)}
      <circle cx={150} cy={52} r={7} fill={Math.sin(t / 5) > 0 ? "#5FD35F" : "#2E6B2E"} {...thin} strokeWidth={2} />
      {wrap > 0 && <Blanket top={coverTop} done={wrap >= 1} />}
    </g>
  );
}

/** Karierte Wolldecke über dem Computer. top = Oberkante beim Einwickeln (steigt), done = oben zum Knoten gerafft */
const Blanket: React.FC<{ top: number; done: boolean }> = ({ top, done }) => {
  const id = `blanket${Math.round(top)}${done ? "d" : ""}`;
  const T = Math.max(top, -214);
  // Umriss: Seiten bauchig, Saum unten gewellt; fertig = oben zum Knoten zusammengerafft
  const hem = "Q160 178 110 166 Q60 180 0 168 Q-60 180 -110 166 Q-160 178 -222 168";
  const shape = done
    ? `M-222 168 Q-236 20 -196 -150 Q-150 -214 -40 -228 L-18 -250 L18 -250 L40 -228 Q150 -214 196 -150 Q236 20 222 168 ${hem} Z`
    : `M-222 168 Q-232 40 -216 ${T + 24} Q-150 ${T - 14} -70 ${T + 10} Q0 ${T - 18} 70 ${T + 10} Q150 ${T - 14} 216 ${T + 24} Q232 40 222 168 ${hem} Z`;
  const BASE = "#4F73B5", DARK = "#2F4F8A", RED = "#D7263D", CREAM = "#F2E8D2";
  return (
    <g>
      <clipPath id={id}><path d={shape} /></clipPath>
      <path d={shape} fill={BASE} />
      <g clipPath={`url(#${id})`}>
        {/* Karo: breite dunkle Bahnen quer und längs, dazwischen dünne rote und helle Linien */}
        {[-170, -40, 90, 220].map((x) => <rect key={`v${x}`} x={x - 30} y={-300} width={60} height={500} fill={DARK} opacity={0.55} />)}
        {[-230, -100, 30, 160].map((y) => <rect key={`h${y}`} x={-260} y={y - 30} width={520} height={60} fill={DARK} opacity={0.45} />)}
        {[-105, 25, 155].map((x) => <path key={`r${x}`} d={`M${x} -300 V200`} stroke={RED} strokeWidth={6} />)}
        {[-165, -35, 95].map((y) => <path key={`rh${y}`} d={`M-260 ${y} H260`} stroke={RED} strokeWidth={6} />)}
        {[-170, -40, 90].map((x) => <path key={`c${x}`} d={`M${x} -300 V200`} stroke={CREAM} strokeWidth={3} opacity={0.7} />)}
        {/* Falten: weiche Schatten- und Lichtbahnen von oben nach unten */}
        {[-150, -60, 40, 140].map((x, i) => (
          <g key={`f${x}`}>
            <path d={`M${x} ${T + 20} Q${x + (i % 2 ? 26 : -26)} 40 ${x + (i % 2 ? -8 : 8)} 172`} stroke="#1E335E" strokeWidth={16} opacity={0.32} fill="none" strokeLinecap="round" />
            <path d={`M${x + 18} ${T + 30} Q${x + 18 + (i % 2 ? 26 : -26)} 40 ${x + 26} 160`} stroke="#fff" strokeWidth={6} opacity={0.22} fill="none" strokeLinecap="round" />
          </g>
        ))}
        {/* Rand: heller Saum mit Fransen */}
        <path d="M-240 150 H240" stroke={CREAM} strokeWidth={26} />
        <path d="M-240 138 H240" stroke={RED} strokeWidth={4} />
      </g>
      {Array.from({ length: 22 }, (_, i) => {
        const x = -210 + i * 20;
        return <path key={`fr${i}`} d={`M${x} ${170 + (i % 2) * 4} l${(i % 3) - 1} 20`} stroke={CREAM} strokeWidth={4} strokeLinecap="round" />;
      })}
      <path d={shape} fill="none" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      {done && (
        // Knoten oben: zwei Deckenzipfel und gerafftes Bündel, wie bei einem eingepackten Paket
        <g transform="translate(0 -248)">
          <path d="M-16 0 Q-70 -50 -92 -16 Q-70 4 -16 6 Z" fill={BASE} {...thin} />
          <path d="M16 0 Q70 -54 96 -20 Q72 6 16 6 Z" fill={BASE} {...thin} />
          <path d="M-60 -24 L-40 -6 M58 -30 L40 -8" stroke={RED} strokeWidth={5} />
          <ellipse rx={24} ry={18} fill={DARK} {...thin} />
          <path d="M-14 -6 Q0 6 14 -6" stroke="#1E335E" strokeWidth={4} fill="none" />
        </g>
      )}
    </g>
  );
};

/** pickup: Frames nach dem Stichwort, ab denen das Auto den eingewickelten Computer selbst zeichnet.
 *  Ab genau diesem Frame muss der computer-Prop derselben Szene weg (PropActor hideAt). */
export const PICKUP_LOAD = 0; // Auto steht beim Stichwort schon da (fährt in den 30 Frames davor vor)
export const PICKUP_ARRIVE = 30; // Schnitt: Totale schon ab Stichwort − PICKUP_ARRIVE, damit das Vorfahren nicht in der Nahaufnahme liegt
const PICKUP_SEAT = { x: 66, y: -40 }; // Beifahrersitz im Auto (lokal): Fenster x 14..116, y -118..-50
const SEAT_WINDOW = "M14 -50 V-118 Q86 -114 116 -50 Z";

/** Auto (generisch, Seitenansicht, fährt nach rechts). wheel = Radwinkel in Grad, cargo = Ladung im Fenster */
function carArt(t: number, wheel: number, cargo?: React.ReactNode) {
  return (
    <g>
      <path d="M236 -10 L640 -90 L640 80 L236 30 Z" fill="#FFF3B0" opacity={0.28} />
      <path d="M-230 40 Q-236 -30 -200 -40 L-120 -46 Q-80 -130 10 -134 Q100 -132 140 -50 L210 -40 Q244 -30 240 40 Z" fill="#3FA7A0" {...o} />
      <path d="M-104 -50 Q-72 -116 -6 -118 V-50 Z M14 -50 V-118 Q86 -114 116 -50 Z" fill="#BFE6F2" {...thin} />
      {cargo}
      {hl("M-90 -70 Q-70 -104 -30 -108", 6)}
      <path d="M-200 0 H220" stroke="#2E8079" strokeWidth={6} />
      <path d="M-20 -40 V36" stroke="#2E8079" strokeWidth={4} />
      <rect x={-10} y={-24} width={22} height={6} rx={3} fill={OUT} />
      <path d="M228 -30 q14 10 0 26" fill="#FFF3B0" {...thin} strokeWidth={4} />
      <rect x={-236} y={-28} width={14} height={20} rx={4} fill="#D7263D" {...thin} strokeWidth={3} />
      <path d="M-240 40 H244" stroke={OUT} strokeWidth={10} strokeLinecap="round" />
      {[-140, 150].map((x) => (
        <g key={x} transform={`translate(${x} 46) rotate(${wheel})`}>
          <circle r={46} fill="#2B2B33" {...o} strokeWidth={6} />
          <circle r={22} fill="#B9C0C8" {...thin} strokeWidth={4} />
          <path d="M0 -22 V22 M-22 0 H22" stroke="#7E8792" strokeWidth={5} />
        </g>
      ))}
      {[0, 1, 2].map((i) => {
        const k = ((t / 20 + i / 3) % 1);
        return <circle key={i} cx={-250 - k * 90} cy={20 - k * 40} r={10 + k * 20} fill="#B9C0C8" opacity={0.6 * (1 - k)} />;
      })}
    </g>
  );
}

/** Dickes Storyboard-Buch (eigene Skizzen). open 1 = aufgeschlagen, 0 = zugeklappt */
function bookArt(t: number, open: number) {
  const a = (1 - open) * 180; // rechte Hälfte klappt über die linke
  const sk = (x: number, i: number) => (
    <g key={i}>
      <rect x={x} y={-150 + (i % 3) * 80} width={92} height={66} fill="#FFFDF5" stroke={OUT} strokeWidth={3} />
      {i % 3 === 0 && <g><circle cx={x + 46} cy={-118} r={18} fill="none" stroke="#6A6A7A" strokeWidth={3} /><path d={`M${x + 10} -94 H${x + 82}`} stroke="#C9A86B" strokeWidth={4} /></g>}
      {i % 3 === 1 && <path d={`M${x + 14} ${-50} l30 -16 l34 10 l-26 18 Z`} fill="none" stroke="#6A6A7A" strokeWidth={3} />}
      {i % 3 === 2 && <path d={`M${x + 8} ${48} Q${x + 46} ${18} ${x + 84} ${48}`} stroke="#C9A86B" strokeWidth={4} fill="none" />}
    </g>
  );
  const cosA = Math.cos((a * Math.PI) / 180);
  return (
    <g>
      <path d="M-240 120 L-230 140 H230 L240 120 Z" fill="#6B4E24" {...thin} />
      {/* Buchrücken-Dicke (viele Seiten) */}
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M-232 ${110 + i * 4} H232`} stroke="#EDE6D6" strokeWidth={3} />)}
      <path d="M0 -170 L-236 -160 V116 L0 126 Z" fill="#F4F1EA" {...o} strokeWidth={6} />
      {[-226, -120].map((x, i) => [0, 1, 2].map((j) => sk(x + 6, i * 3 + j)))}
      <g transform={`scale(${cosA} 1)`}>
        <path d="M0 -170 L236 -160 V116 L0 126 Z" fill={cosA >= 0 ? "#F4F1EA" : "#8A3B2E"} {...o} strokeWidth={6} />
        {cosA >= 0 && [12, 118].map((x, i) => [0, 1, 2].map((j) => sk(x + 4, 10 + i * 3 + j)))}
        {cosA < 0 && <text x={-118} y={-10} textAnchor="middle" fontFamily="Arial Black" fontSize={40} fill="#F2C230" transform="scale(-1 1)">STORY</text>}
      </g>
      <path d="M0 -170 V126" stroke={OUT} strokeWidth={6} />
      {hl("M-220 -150 L-120 -154", 5)}
    </g>
  );
}

/** Generische Roboter-Rüstung auf einem Ständer (eigenes Design: grau-blau, eckiges Visier, grünes Brustlicht).
 *  built 0..1: Teile fliegen nacheinander heran (Reihenfolge Beine, Rumpf, Arme, Helm), dann geht das Licht an */
const ARMOR_PARTS: { d: string; fill: string; from: [number, number] }[] = [
  { d: "M-70 120 H-14 V250 H-76 Z", fill: "#7E95AB", from: [-700, 200] },
  { d: "M14 120 H70 L76 250 H14 Z", fill: "#7E95AB", from: [700, 200] },
  { d: "M-90 -80 Q0 -104 90 -80 L74 120 H-74 Z", fill: "#9FB4C8", from: [0, -900] },
  { d: "M-130 -70 L-92 -82 L-80 60 L-120 70 Z", fill: "#7E95AB", from: [-800, -100] },
  { d: "M130 -70 L92 -82 L80 60 L120 70 Z", fill: "#7E95AB", from: [800, -100] },
  { d: "M-52 -210 H52 Q62 -210 62 -196 V-110 Q0 -92 -62 -110 V-196 Q-62 -210 -52 -210 Z", fill: "#9FB4C8", from: [0, -1100] },
];
function armorArt(t: number, built: number) {
  const n = ARMOR_PARTS.length, light = cl((built - 0.9) / 0.1);
  return (
    <g>
      <path d="M-110 300 H110 L90 270 H-90 Z" fill="#4A4F5C" {...thin} />
      <path d="M0 270 V-100" stroke="#5E6470" strokeWidth={10} />
      {ARMOR_PARTS.map((pt, i) => {
        const k = cl(built * (n + 1.5) - i * 1.05); // jedes Teil hat sein eigenes Zeitfenster
        if (k <= 0) return null;
        const q = Easing.bezier(0.2, 0.9, 0.3, 1.25)(k); // Einrasten mit kleinem Überschwingen
        const [fx0, fy0] = pt.from;
        return (
          <g key={i} transform={`translate(${fx0 * (1 - q)} ${fy0 * (1 - q)}) rotate(${(1 - q) * (i % 2 ? 40 : -40)})`}>
            <path d={pt.d} fill={pt.fill} {...o} strokeWidth={6} />
            {i === 2 && <path d="M-60 -40 H60 M-50 40 H50" stroke="#5E7690" strokeWidth={5} />}
            {i === 5 && <rect x={-42} y={-172} width={84} height={22} rx={6} fill={light > 0 ? "#BFFFD0" : "#2B3340"} stroke={OUT} strokeWidth={4} />}
            {k >= 1 && k < 1.01 && null}
          </g>
        );
      })}
      {built >= 0.55 && (
        <g>
          <rect x={-22} y={-22} width={44} height={44} rx={6} fill={light > 0 ? "#7CFFA0" : "#2B3340"} stroke={OUT} strokeWidth={5} />
          {light > 0 && <rect x={-60} y={-60} width={120} height={120} rx={30} fill="#7CFFA0" opacity={0.25 * light * (0.8 + 0.2 * Math.sin(t / 4))} />}
        </g>
      )}
    </g>
  );
}

/** Kunstschnee-Maschine (generisch): Kasten auf Rädern mit Trichter und Rohr. run 0..1 = läuft */
function snowMachineArt(t: number, run: number) {
  const shake = run > 0 ? Math.sin(t * 2.2) * 3 * run : 0;
  return (
    <g transform={`translate(${shake} 0)`}>
      {[-80, 80].map((x) => <g key={x}><circle cx={x} cy={128} r={26} fill="#2B2B33" {...thin} /><circle cx={x} cy={128} r={8} fill="#B9C0C8" /></g>)}
      <Part d="M-140 -40 H140 V110 H-140 Z" fill="#5AA2EA" />
      <path d="M-100 -40 L-60 -150 H60 L100 -40 Z" fill="#9FB4C8" {...o} />
      <path d="M60 -110 Q140 -150 170 -220" stroke={OUT} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d="M60 -110 Q140 -150 170 -220" stroke="#B9C0C8" strokeWidth={18} fill="none" strokeLinecap="round" />
      <rect x={-110} y={-10} width={110} height={56} rx={8} fill="#fff" stroke={OUT} strokeWidth={4} />
      <text x={-55} y={28} textAnchor="middle" fontFamily="Arial Black" fontSize={26} fill="#2E86DE">SNOW</text>
      <circle cx={70} cy={20} r={20} fill="#3B3B45" stroke={OUT} strokeWidth={4} />
      <path d={`M70 20 l${Math.cos(t / 2) * 14 * run + 14 * (1 - run)} ${Math.sin(t / 2) * 14 * run}`} stroke="#fff" strokeWidth={4} />
      <circle cx={118} cy={-20} r={8} fill={run > 0 ? "#5FD35F" : "#2E6B2E"} />
      {hl("M-124 -26 H40", 6)}
    </g>
  );
}

/** Stoppuhr: turns = Umdrehungen des Zeigers, dollars = Zähler darunter */
function watchArt(t: number, turns: number, dollars: number) {
  const a = turns * 360;
  return (
    <g>
      <rect x={-22} y={-196} width={44} height={30} rx={6} fill="#B9C0C8" {...thin} />
      <rect x={-34} y={-210} width={68} height={18} rx={8} fill="#D7263D" {...thin} />
      <path d="M86 -120 l22 -22" {...o} strokeWidth={12} />
      <circle r={150} cy={-10} fill="#D9DEE4" {...o} />
      <circle r={124} cy={-10} fill="#FFFDF5" {...thin} />
      {Array.from({ length: 12 }, (_, i) => {
        const r = (i * 30 * Math.PI) / 180;
        return <path key={i} d={`M${Math.sin(r) * 106} ${-10 - Math.cos(r) * 106} L${Math.sin(r) * 120} ${-10 - Math.cos(r) * 120}`} stroke={OUT} strokeWidth={i % 3 ? 3 : 6} />;
      })}
      {/* Bewegungsspur, wenn der Zeiger rast */}
      {turns > 0.05 && <path d={`M0 -10 L${Math.sin(((a - 40) * Math.PI) / 180) * 100} ${-10 - Math.cos(((a - 40) * Math.PI) / 180) * 100} A100 100 0 0 1 ${Math.sin((a * Math.PI) / 180) * 100} ${-10 - Math.cos((a * Math.PI) / 180) * 100} Z`} fill="#D7263D" opacity={0.18} />}
      <path d={`M0 -10 L${Math.sin((a * Math.PI) / 180) * 104} ${-10 - Math.cos((a * Math.PI) / 180) * 104}`} stroke="#D7263D" strokeWidth={7} strokeLinecap="round" />
      <circle cy={-10} r={10} fill={OUT} />
      {dollars > 0 && (
        <g>
          <rect x={-150} y={150} width={300} height={70} rx={14} fill="#1E3A2A" {...thin} />
          <text x={0} y={200} textAnchor="middle" fontFamily="Arial Black" fontSize={44} fill="#5FD35F">${Math.round(dollars).toLocaleString("en-US")}</text>
        </g>
      )}
      {hl("M-90 -100 Q-60 -130 -20 -136", 7)}
    </g>
  );
}

/** Stunt-Luftkissen (generisch). squash 0..1 = eingedrückt */
function airArt(t: number, squash: number) {
  const h = 120 * (1 - 0.35 * squash), w = 250 * (1 + 0.12 * squash), top = 100 - h;
  return (
    <g>
      <ellipse cx={0} cy={104} rx={w + 10} ry={16} fill="#000" opacity={0.18} />
      <path d={`M${-w} 100 V${top + 26} Q${-w} ${top} ${-w + 30} ${top} H${w - 30} Q${w} ${top} ${w} ${top + 26} V100 Z`} fill="#F28C28" {...o} />
      <path d={`M${-w + 20} ${top + 10} H${w - 20}`} stroke="#FFC46B" strokeWidth={10} strokeLinecap="round" />
      {[-0.5, 0, 0.5].map((k) => <path key={k} d={`M${k * w} ${top + 6} V96`} stroke="#C96A12" strokeWidth={5} />)}
      <path d={`M${-w + 6} ${(top + 100) / 2 + 6} H${w - 6}`} stroke="#C96A12" strokeWidth={5} />
      <rect x={-60} y={top + 30} width={120} height={34} rx={6} fill="#fff" stroke={OUT} strokeWidth={4} transform={`rotate(${Math.sin(t / 30) * 0.5})`} />
      <text x={0} y={top + 56} textAnchor="middle" fontFamily="Arial Black" fontSize={24} fill="#D7263D">STUNT</text>
    </g>
  );
}

/** Alter Röhrenfernseher (generisch). on 0..1: aus → Strich → Bild mit Lach-Symbolen */
function tvArt(t: number, on: number) {
  const line = cl(on * 2), full = cl(on * 2 - 1);
  return (
    <g>
      <path d="M-40 -170 L-90 -250 M40 -170 L96 -244" {...o} strokeWidth={6} />
      <circle cx={-90} cy={-250} r={8} fill={OUT} /><circle cx={96} cy={-244} r={8} fill={OUT} />
      <path d="M-130 150 l-20 30 M130 150 l20 30" {...o} strokeWidth={10} />
      <Part d="M-190 -170 H190 Q206 -170 206 -150 V136 Q206 154 186 154 H-186 Q-206 154 -206 136 V-150 Q-206 -170 -190 -170 Z" fill="#9A6B3E" />
      <path d="M-180 -150 H170" stroke="#B9895A" strokeWidth={6} opacity={0.6} />
      <rect x={-176} y={-144} width={256} height={262} rx={40} fill="#1C2424" {...thin} />
      {line > 0 && full <= 0 && <rect x={-48 - 100 * line} y={-16} width={96 + 200 * line} height={8} fill="#EFFFFF" />}
      {full > 0 && (
        <g opacity={full}>
          <rect x={-170} y={-138} width={244} height={250} rx={34} fill="#CFE8E4" />
          <circle cx={-48} cy={-14} r={62} fill="#FFD23F" stroke={OUT} strokeWidth={5} transform={`rotate(${Math.sin(t / 3) * 8} -48 -14)`} />
          <path d="M-80 -30 q10 -12 20 0 M-36 -30 q10 -12 20 0" stroke={OUT} strokeWidth={5} fill="none" />
          <path d="M-84 0 Q-48 50 -12 0 Z" fill="#8B1E2B" stroke={OUT} strokeWidth={5} />
          <text x={30 + Math.sin(t / 4) * 4} y={-80} fontFamily="Arial Black" fontSize={34} fill="#D7263D" stroke={OUT} strokeWidth={3} paintOrder="stroke fill">HA</text>
          <text x={-150} y={92 + Math.cos(t / 4) * 4} fontFamily="Arial Black" fontSize={30} fill="#2E86DE" stroke={OUT} strokeWidth={3} paintOrder="stroke fill">HA HA</text>
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M-170 ${-130 + i * 21} H74`} stroke="#000" strokeWidth={2} opacity={0.08} />)}
        </g>
      )}
      {hl("M-160 -120 Q-150 -136 -120 -138", 6)}
      <circle cx={146} cy={-90} r={20} fill="#3B3B45" {...thin} strokeWidth={4} />
      <path d={`M146 -90 L${146 + 14 * Math.cos(on * 3)} ${-90 + 14 * Math.sin(on * 3)}`} stroke="#fff" strokeWidth={4} />
      <circle cx={146} cy={-30} r={16} fill="#3B3B45" {...thin} strokeWidth={4} />
      {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M120 ${30 + i * 16} H172`} stroke="#5C3A1E" strokeWidth={6} />)}
      <circle cx={170} cy={120} r={6} fill={on > 0.1 ? "#FF4D4D" : "#5A2020"} />
    </g>
  );
}

/** Pixel, in die ein Spielzeug zerfällt (steigen auf und verblassen) */
const Pixels: React.FC<{ e: number; k: number }> = ({ e, k }) => (
  <g>
    {Array.from({ length: 46 }, (_, i) => {
      const born = (i / 46) * 0.6;
      if (k < born) return null;
      const tt = Math.max(0, e - born * 40);
      const x0 = (rnd(i) - 0.5) * 360, y0 = -150 + rnd(i + 9) * 250;
      const c = ["#E8B97A", "#2E86DE", "#D7263D", "#9FB4C8", "#FFD23F", "#5AA2EA"][i % 6];
      const sz = 22 * (1 - cl(tt / 40));
      return <rect key={i} x={x0 + Math.sin(i + tt / 6) * 12} y={y0 - tt * (3 + rnd(i + 4) * 3)} width={sz} height={sz} fill={c} stroke={OUT} strokeWidth={2} opacity={1 - cl(tt / 40)} />;
    })}
  </g>
);

/** Lange Rechnung an einer Rolle: len = Länge des Papiers (lokal), unten gezackter Abriss. Keine echten Zahlen. */
function billArt(t: number, len: number, floor = Infinity) {
  const shown = Math.min(len, floor + 130); // bis zum Boden hängt sie, der Rest stapelt sich dort
  const b = -130 + shown;
  const zig = Array.from({ length: 11 }, (_, i) => `L${-110 + i * 22} ${b + (i % 2 ? 10 : 0)}`).join(" "); // links → rechts
  const rows = Math.max(0, Math.floor((shown - 150) / 36));
  const pile = Math.max(0, len - shown);
  return (
    <g>
      {pile > 0 && Array.from({ length: Math.min(12, Math.ceil(pile / 70)) }, (_, i) => (
        <path key={`p${i}`} d={`M${-110 + i * 26} ${floor - i * 14} h220 v-14 h-220 Z`} fill={i % 2 ? "#F4F1EA" : "#FFFDF5"} {...thin} strokeWidth={4} />
      ))}
      <path d={`M-110 -130 V${b} ${zig} V-130 Z`} fill="#000" opacity={0.18} transform="translate(10 10)" />
      <path d={`M-110 -130 V${b} ${zig} V-130 Z`} fill="#FFFDF5" {...o} strokeWidth={6} />
      <text x={0} y={-86} textAnchor="middle" fontFamily="Arial Black" fontSize={38} fill="#D7263D">BUDGET</text>
      <path d="M-84 -70 H84" stroke={OUT} strokeWidth={4} strokeDasharray="10 8" />
      {Array.from({ length: rows }, (_, i) => (
        <g key={i}>
          <path d={`M-84 ${-40 + i * 36} H${-10 - (i * 37) % 50}`} stroke="#9A9A9A" strokeWidth={8} strokeLinecap="round" />
          <text x={84} y={-32 + i * 36} textAnchor="end" fontFamily="Arial Black" fontSize={24} fill={OUT}>{"$".repeat(1 + (i % 3))}</text>
        </g>
      ))}
      {shown > 200 && (
        <g>
          <path d={`M-84 ${b - 62} H84 M-84 ${b - 56} H84`} stroke={OUT} strokeWidth={3} />
          <text x={-84} y={b - 24} fontFamily="Arial Black" fontSize={26} fill={OUT}>TOTAL</text>
          <text x={84} y={b - 24} textAnchor="end" fontFamily="Arial Black" fontSize={28} fill="#D7263D">$$$$</text>
        </g>
      )}
      {/* Rolle oben, dreht beim Abrollen */}
      <Part d="M-132 -170 H132 V-122 H-132 Z" fill="#F2EDE4" />
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * 132} -146)`}>
          <ellipse rx={12} ry={26} fill="#E2DACB" {...thin} strokeWidth={4} />
          <path d="M0 -14 V14" transform={`rotate(${len * 2 + t})`} stroke={OUT} strokeWidth={3} />
        </g>
      ))}
      {hl("M-110 -160 H60", 6)}
    </g>
  );
}

/** Pendelwinkel des Farbeimers (Grad): vor dem Stichwort links außerhalb gehalten, dann gedämpftes Pendeln */
const swingAngle = (e: number) => (e < 0 ? -68 : -68 * Math.cos((2 * Math.PI * e) / 44) * Math.exp(-e / 40));

/* ======================= Aktionen: Requisiten TUN etwas ======================= */
// Schnittstelle zu Schnitt (StoryVideo/Camera/Schema): PROP_RULES, ACTION_LEN, propSpot, PropActor.
type Kind = PropInScene["kind"];
export type PropAction = PropInScene["action"];
export type Place = PropInScene["place"];

/** Erlaubte Aktionen und Orte je Requisite (für validateStory und den Gemini-Prompt) */
export const PROP_RULES: Record<Kind, { actions: PropAction[]; places: Place[] }> = {
  shark: { actions: ["appear", "sink", "surface", "swim", "attach_barrels", "break"], places: ["water", "ground"] },
  boat: { actions: ["appear", "sink", "surface", "swim", "break"], places: ["water"] },
  barrel: { actions: ["appear", "roll", "sink", "surface", "swim", "fall"], places: ["water", "ground", "hand"] },
  film_camera: { actions: ["appear", "roll", "break", "fall"], places: ["ground", "hand"] },
  money_bag: { actions: ["appear", "spill", "fall"], places: ["ground", "hand"] },
  clock: { actions: ["appear", "spin_fast", "break", "fall"], places: ["ground", "hand"] },
  calendar: { actions: ["appear", "tear_off", "spin_fast", "fall"], places: ["ground", "hand"] },
  trophy: { actions: ["appear", "spin_fast", "fall"], places: ["ground", "hand"] },
  robot: { actions: ["appear", "break", "explode", "fall"], places: ["ground"] },
  popcorn: { actions: ["appear", "spill", "fall"], places: ["ground", "hand"] },
  explosion: { actions: ["appear", "explode"], places: ["air", "ground"] },
  script: { actions: ["appear", "tear_off", "spill", "fall", "fly"], places: ["ground", "hand"] },
  question: { actions: ["appear"], places: ["air"] },
  music: { actions: ["appear"], places: ["air"] },
  stamp: { actions: ["appear", "stamp", "deny", "fall"], places: ["ground", "hand"] },
  armor: { actions: ["appear", "assemble"], places: ["ground"] },
  cereal_box: { actions: ["appear", "spill", "fall"], places: ["ground", "hand"] },
  snow_machine: { actions: ["appear", "spray"], places: ["ground"] },
  paint_can: { actions: ["appear", "swing"], places: ["air"] },
  bill: { actions: ["appear", "grow", "tear_off"], places: ["hand", "ground"] },
  computer: { actions: ["appear", "delete", "wrap", "fall"], places: ["ground"] },
  car: { actions: ["appear", "drive", "pickup"], places: ["ground"] },
  toy: { actions: ["appear", "vanish", "fall"], places: ["ground", "hand"] },
  air_cushion: { actions: ["appear", "drop"], places: ["ground"] },
  storyboard_book: { actions: ["appear", "slam", "fly"], places: ["ground", "hand"] },
  stopwatch: { actions: ["appear", "count"], places: ["hand", "ground"] },
  tv: { actions: ["appear", "switch_on", "fall"], places: ["ground"] },
};

// KI-Requisiten (video/story/gen) in die Regeln mischen
for (const g of Object.values(GEN)) (PROP_RULES as Record<string, unknown>)[g.kind] = { actions: Object.keys(g.actions), places: g.places };

/** Frames (30 fps) ab dem Stichwort, bis die Aktion fertig ist. Detail-Einstellung so lange halten. */
export const ACTION_LEN: Record<PropAction, number> = {
  appear: 12, sink: 75, surface: 40, swim: 120, attach_barrels: 75, break: 45, roll: 90, explode: 30, spill: 45, spin_fast: 75, tear_off: 60, fall: 22,
  stamp: 18, swing: 75, grow: 45, fly: 26, delete: 75, wrap: 40, drive: 90, vanish: 40, pickup: 75, drop: 40, switch_on: 24, slam: 14, count: 60, deny: 18, assemble: 60, spray: 50,
};

/** Unterkante der Zeichnung (lokal) und Wasserlinie (lokal) je Requisite */
const BOTTOM: Record<Kind, number> = { shark: 90, boat: 100, barrel: 116, film_camera: 260, money_bag: 150, clock: 160, calendar: 146, trophy: 150, robot: 96, popcorn: 146, explosion: 150, script: 156, question: 110, music: 100, stamp: 170, paint_can: 110, bill: 140, computer: 150, car: 92, toy: 102, air_cushion: 104, tv: 176, storyboard_book: 140, stopwatch: 220, armor: 300, cereal_box: 150, snow_machine: 154 };
const bot = (k: string) => BOTTOM[k as Kind] ?? GEN[k]?.bottom ?? 120; // KI-Requisiten bringen ihre Unterkante mit
const FLOAT: Partial<Record<Kind, number>> = { shark: -24, boat: 70, barrel: 30 };

type Spot = { x: number; y: number; s: number; front: boolean };
/** Weltposition (Spielebene 1080×1920) der Requisite. front = nach den Figuren rendern (in der Hand). */
for (const g of Object.values(GEN)) for (const [a, n] of Object.entries(g.actions)) (ACTION_LEN as Record<string, number>)[a] ??= n;

export const propSpot = (p: PropInScene, slot: 0 | 1, setting: Scene["setting"], cast: CastInScene[]): Spot => {
  const holder = p.holder && cast.some((c) => c.who === p.holder) ? p.holder : undefined;
  const size = (LAYOUT[cast.length] ?? LAYOUT[3]).size;
  if (p.place === "hand" && holder) {
    const a = actorSpot(cast, holder);
    const side = a.x <= 540 ? 1 : -1; // Hand zur Bildmitte
    return { x: a.x + side * size * 0.3, y: a.chest + size * 0.1, s: ((p.kind === "bill" || p.kind === "stamp" ? 0.52 : 0.36) * size) / 420, front: true };
  }
  if (p.place === "air") {
    if (holder) { const a = actorSpot(cast, holder); return { x: a.x, y: a.head - size * 0.55, s: 0.45, front: true }; }
    return slot ? { x: 860, y: 470, s: 0.55, front: false } : { x: 540, y: 600, s: 1, front: false };
  }
  if (p.place === "water") {
    const s = slot ? 0.5 : 0.8;
    return { x: slot ? 820 : 540, y: (waterY(setting) ?? 960) - (FLOAT[p.kind] ?? 0) * s, s, front: false };
  }
  const s = GROUND_S[p.kind] ?? (slot ? 0.5 : 0.75); // ground
  return { x: slot ? 860 : 540, y: FLOOR_Y - 8 - bot(p.kind) * s, s, front: false };
};

/** Wie propSpot, aber mit einem von Schnitt berechneten Ankerpunkt:
 *  water = Wasserlinie, ground = Bodenpunkt (Unterkante steht drauf), hand = Handpunkt (Mitte), air = Mitte */
/** Feste Größen am Boden, damit die Proportionen zu den Figuren stimmen:
 *  Auto etwa so hoch wie Tim/Pip (Dach auf Kopfhöhe), Computer etwa hüfthoch, eingewickelt ein Drittel der Autolänge */
const GROUND_S: Partial<Record<Kind, number>> = { car: 1.75, computer: 0.55 };

export const spotAt = (p: PropInScene, slot: 0 | 1, a: { x: number; y: number }): Spot => {
  const s = p.place === "hand" ? (p.kind === "bill" || p.kind === "stamp" ? 0.52 : 0.36) : p.place === "water" ? (slot ? 0.5 : 0.8) : p.place === "air" ? (slot ? 0.55 : 1) : GROUND_S[p.kind] ?? (slot ? 0.5 : 0.75);
  const y = p.place === "water" ? a.y - (FLOAT[p.kind] ?? 0) * s : p.place === "ground" ? a.y - bot(p.kind) * s : a.y;
  return { x: a.x, y, s, front: p.place === "hand" };
};

/** Wo das Wichtige gerade ist (Weltpunkt), damit die Kamera folgen kann. e = Frames seit dem Stichwort. */
export const actionFocus = (p: PropInScene, anchor: { x: number; y: number }, e: number, slot: 0 | 1 = 0, fps = 30, to?: { x: number; y: number }) => {
  const sp = spotAt(p, slot, anchor);
  const k = Math.min(1, Math.max(0, e / ACTION_LEN[p.action]));
  let x = 0, y = 0;
  if (p.action === "sink") y = Easing.in(Easing.quad)(k) * 420 * 0.6; // Kamera folgt nur teilweise nach unten (Wasserlinie bleibt im Bild)
  if (p.action === "swim") x = -Math.cos(Math.max(0, e) / (2.4 * fps)) * 280;
  if (p.action === "attach_barrels") y = -60;
  if (p.action === "fall") y = -((sp.y + 300) / sp.s) * (1 - k * k) * (e < 0 ? 0 : 1);
  if (p.action === "stamp" || p.action === "deny") y = 120; // Papier mit Abdruck
  if (p.action === "grow") y = 300 * k;
  if (p.action === "swing") {
    const L = (sp.y + 160) / sp.s, a = (swingAngle(e) * Math.PI) / 180;
    x = Math.sin(a) * L; y = -L + Math.cos(a) * L;
  }
  if (p.action === "drive") x = -((sp.x + 450) / sp.s) * (1 - Easing.out(Easing.cubic)(k));
  if (p.action === "pickup") x = -((sp.x + 450) / sp.s) * (1 - Easing.out(Easing.cubic)(cl((e + PICKUP_ARRIVE) / PICKUP_ARRIVE)));
  if (p.action === "fly") {
    const q = Easing.bezier(0.3, 0, 0.7, 1)(k), B = to ?? { x: 1080 - anchor.x, y: anchor.y };
    return { x: sp.x + (B.x - sp.x) * q, y: sp.y + (B.y - sp.y) * q - Math.sin(Math.PI * k) * 300 };
  }
  return { x: sp.x + x * sp.s, y: sp.y + y * sp.s };
};

const cl = (v: number) => Math.min(1, Math.max(0, v));
const POP = Easing.bezier(0.175, 0.885, 0.32, 1.275);
const rnd = (i: number) => ((Math.sin(i * 91.7) * 43758.5) % 1 + 1) % 1;

/* ---- Effekte (lokale Koordinaten der Requisite) ---- */
const Bubbles: React.FC<{ t: number; amount: number }> = ({ t, amount }) => (
  <g opacity={amount}>
    {Array.from({ length: 9 }, (_, i) => {
      const life = (t * 5 + i * 37) % 300;
      return <circle key={i} cx={(rnd(i) - 0.5) * 260 + Math.sin(t / 6 + i) * 10} cy={40 - life} r={6 + (i % 3) * 5} fill="#D6F0FF" fillOpacity={0.5} stroke="#fff" strokeWidth={3} opacity={1 - life / 300} />;
    })}
  </g>
);
const Sparks: React.FC<{ e: number; x?: number; y?: number }> = ({ e, x = 0, y = -20 }) => {
  if (e < 0 || e > 22) return null;
  const b = cl(e / 8), fade = 1 - cl((e - 10) / 12);
  return (
    <g transform={`translate(${x} ${y})`} opacity={fade}>
      <path d={star(8, 70 * b + 10, 26 * b + 6)} fill="#FFF3B0" {...thin} strokeWidth={4} />
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + rnd(i), r1 = 60 + 120 * b, r2 = r1 + 50;
        return <path key={i} d={`M${Math.cos(a) * r1} ${Math.sin(a) * r1} L${Math.cos(a) * r2} ${Math.sin(a) * r2}`} stroke="#FFD23F" strokeWidth={9} strokeLinecap="round" />;
      })}
    </g>
  );
};
/** Teile fallen ab: Wurf mit Schwerkraft bis zum Boden der Zeichnung */
const Debris: React.FC<{ e: number; floor: number; color: string; n?: number }> = ({ e, floor, color, n = 5 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      if (e < 0) return null;
      const vx = (rnd(i + 3) - 0.5) * 22, vy = -10 - rnd(i + 7) * 8;
      const px = vx * e, py = Math.min(floor - 20, -20 + vy * e + 0.6 * e * e);
      const r = e * (rnd(i) - 0.5) * 30;
      return i % 2 ? (
        <path key={i} d="M-26 -16 L24 -20 L30 14 L-20 20 Z" fill={color} {...thin} transform={`translate(${px} ${py}) rotate(${r})`} />
      ) : (
        <g key={i} transform={`translate(${px} ${py}) rotate(${r})`}><circle r={11} fill="#6E7A88" {...thin} strokeWidth={4} /><path d="M-6 0 H6" stroke={OUT} strokeWidth={3} /></g>
      );
    })}
  </g>
);
const Smoke: React.FC<{ e: number; y?: number }> = ({ e, y = -60 }) =>
  e < 4 ? null : (
    <g opacity={0.75}>
      {Array.from({ length: 4 }, (_, i) => {
        const life = ((e - 4) * 1.6 + i * 30) % 120;
        return <circle key={i} cx={Math.sin(i * 2 + e / 12) * 30 + (i - 1.5) * 24} cy={y - life * 2} r={20 + life * 0.35} fill="#8C8C98" {...thin} strokeWidth={3} opacity={1 - life / 120} />;
      })}
    </g>
  );
const Dust: React.FC<{ e: number; y: number }> = ({ e, y }) =>
  e < 0 || e > 18 ? null : (
    <g opacity={1 - e / 18}>
      {[-1, 1].flatMap((d) => [0, 1, 2].map((i) => <circle key={`${d}${i}`} cx={d * (90 + e * (5 + i * 3))} cy={y - 10 - i * 14 - e * 0.8} r={14 + e * 1.2 - i * 3} fill="#E8DCC8" {...thin} strokeWidth={3} />))}
    </g>
  );
const SpeedArcs: React.FC<{ t: number; k: number; r: number }> = ({ t, k, r }) => (
  <g opacity={k} transform={`rotate(${t * 18})`}>
    {[0, 120, 240].map((a) => <path key={a} d={`M${r} 0 A${r} ${r} 0 0 1 ${Math.cos(1.1) * r} ${Math.sin(1.1) * r}`} transform={`rotate(${a})`} stroke={OUT} strokeWidth={8} fill="none" strokeLinecap="round" />)}
  </g>
);

/** Abreißblätter (Kalender: Tage zählen hoch; Drehbuch: Seiten fliegen) */
const Pages: React.FC<{ kind: Kind; e: number; n: number; every: number }> = ({ kind, e, n, every }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const j = n - 1 - i; // oberstes Blatt zuerst
      const tau = e - j * every;
      const tf = Math.max(0, tau);
      const tr = `translate(${tf * 16} ${-tf * 9 + 0.5 * tf * tf}) rotate(${tf * 14})`;
      if (tau > 34) return null;
      if (kind === "bill") {
        const zig = Array.from({ length: 11 }, (_, z) => `L${-110 + z * 22} ${130 + (z % 2 ? 10 : 0)}`).join(" ");
        const strip = `M-110 40 V130 ${zig} V40 L88 50 L66 40 L44 50 L22 40 L0 50 L-22 40 L-44 50 L-66 40 L-88 50 Z`;
        return (
          <g key={i} transform={tr} opacity={1 - cl((tau - 18) / 16)}>
            <path d={strip} fill="#000" opacity={0.18} transform="translate(8 8)" />
            <path d={strip} fill="#FFFDF5" {...o} strokeWidth={5} />
            <path d="M-84 74 H0 M-84 102 H-30" stroke="#9A9A9A" strokeWidth={8} strokeLinecap="round" />
            <text x={84} y={110} textAnchor="end" fontFamily="Arial Black" fontSize={24} fill="#D7263D">$$$</text>
          </g>
        );
      }
      return kind === "calendar" ? (
        <g key={i} transform={tr} opacity={1 - cl((tau - 18) / 16)}>
          <path d="M-130 -56 H130 V136 H-130 Z" fill="#FFFFFF" {...o} strokeWidth={6} />
          <text x={0} y={90} textAnchor="middle" fontFamily="Arial Black" fontSize={130} fill={j === 0 ? "#D7263D" : OUT}>{12 + j}</text>
        </g>
      ) : (
        <g key={i} transform={tr} opacity={1 - cl((tau - 18) / 16)}>
          <path d="M-116 -156 H110 V150 H-116 Z" fill="#FFFFFF" {...o} strokeWidth={6} />
          {[0, 1, 2, 3, 4].map((l) => <path key={l} d={`M-80 ${-100 + l * 50} H${l % 2 ? 20 : 70}`} stroke="#9A9A9A" strokeWidth={9} strokeLinecap="round" />)}
        </g>
      );
    })}
  </g>
);

/** Partikel, die aus der Öffnung kippen (Münzen, Popcorn, Seiten) und auf dem Boden liegen bleiben */
const Spill: React.FC<{ kind: Kind; e: number; floor: number }> = ({ kind, e, floor }) => (
  <g>
    {Array.from({ length: 10 }, (_, i) => {
      const tt = Math.max(0, e - i * 2.2);
      if (e - i * 2.2 < 0) return null;
      const vx = 5 + rnd(i) * 9, vy = -8 - rnd(i + 5) * 6;
      const px = 60 + vx * tt, py = Math.min(floor - 14 - (i % 3) * 8, -110 + vy * tt + 0.7 * tt * tt);
      const r = tt * 9 * (i % 2 ? 1 : -1);
      return (
        <g key={i} transform={`translate(${px} ${py}) rotate(${r})`}>
          {kind === "money_bag" ? (
            <><ellipse rx={30} ry={12} fill="#B8860B" {...thin} strokeWidth={4} /><ellipse cy={-6} rx={30} ry={12} fill="#F2C230" {...thin} strokeWidth={4} /></>
          ) : kind === "cereal_box" ? (
            <path d="M-20 0 q18 -22 40 -4 q-8 22 -40 4 Z" fill="#E8B05B" {...thin} strokeWidth={3} />
          ) : kind === "popcorn" ? (
            <path d="M-22 4 Q-28 -14 -10 -18 Q0 -30 14 -20 Q28 -16 22 2 Q26 14 10 18 Q-4 26 -14 16 Q-26 14 -22 4 Z" fill="#FFF6D8" {...thin} strokeWidth={4} />
          ) : (
            <path d="M-34 -44 H34 V44 H-34 Z" fill="#fff" {...thin} strokeWidth={4} />
          )}
        </g>
      );
    })}
  </g>
);

/** Gelbe Fässer fliegen an Harpunen-Seilen heran und hängen am Hai (Jaws) */
const BARREL_AT: [number, number][] = [[-70, -86], [40, -92], [140, -64]];
const Barrels: React.FC<{ t: number; e: number }> = ({ t, e }) => (
  <g>
    {BARREL_AT.map(([ax, ay], i) => {
      const k = cl((e - i * 22) / 14);
      if (e - i * 22 < 0) return null;
      const q = Easing.out(Easing.cubic)(k);
      const bx = 700 + (ax - 700) * q, by = -700 + (ay + 700) * q - Math.sin(q * Math.PI) * 120;
      return (
        <g key={i}>
          {k < 1 && <path d={`M760 -800 L${bx} ${by}`} stroke="#5C3720" strokeWidth={5} strokeDasharray="14 8" />}
          <path d={`M${bx} ${by + 20} Q${(bx + ax) / 2} ${ay + 60} ${ax} ${ay + 70}`} stroke="#5C3720" strokeWidth={6} fill="none" />
          <g transform={`translate(${bx} ${by + (k >= 1 ? Math.sin(t / 9 + i) * 5 : 0)}) scale(0.34) rotate(${k < 1 ? (1 - k) * 200 : Math.sin(t / 11 + i) * 10})`}>{ART.barrel(t)}</g>
        </g>
      );
    })}
  </g>
);

/**
 * Requisite mit Handlung. start = Szenen-Frame, an dem das Stichwort (cue) fällt.
 * Vor start: Ruhezustand (appear: unsichtbar, fall: oben draußen, surface/swim: unter Wasser).
 */
type PropActorProps = { p: PropInScene & { motion?: string }; slot: 0 | 1; setting?: Scene["setting"]; cast?: CastInScene[]; start?: number; anchor?: { x: number; y: number }; to?: { x: number; y: number }; hideAt?: number };
// hideAt außerhalb der Hooks prüfen (sonst React-Fehler #300 beim Wechsel)
/** Gegenschuss im 3D-Set spiegelt die ganze Spielebene (Seiten tauschen): Requisiten zeichnen sich dann
 *  selbst noch einmal gespiegelt, damit Schrift (Skript, Kalender, Schilder) lesbar bleibt (Schnitt) */
export const MirrorCtx = React.createContext(false);
export const PropActor: React.FC<PropActorProps> = (props) => {
  const t = useCurrentFrame();
  if (props.hideAt !== undefined && t >= props.hideAt) return null;
  return GEN[props.p.kind] ? <GenActor {...props} /> : <PropActorInner {...props} />; // z. B. Computer, sobald das Auto ihn einlädt (pickup)
};
const PropActorInner: React.FC<PropActorProps> = ({
  p, slot, setting = "studio", cast = [], start = 0, anchor, to,
}) => {
  const t = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mirror = React.useContext(MirrorCtx);
  const sp = anchor ? spotAt(p, slot, anchor) : propSpot(p, slot, setting, cast);
  const act = PROP_RULES[p.kind]?.actions.includes(p.action) ? p.action : "appear";
  const len = ACTION_LEN[act];
  const e = t - start;
  const k = cl(e / len);
  const bottom = BOTTOM[p.kind];
  const water = p.place === "water";
  const wy = waterY(setting) ?? 960;

  // Einsprung: appear = beim Stichwort; fall/surface/swim kommen selbst ins Bild; sonst kurz nach Szenenbeginn
  const own = act === "fall" || act === "surface" || act === "swim" || act === "swing";
  const popAt = act === "appear" || act === "explode" ? start : 4 + slot * 6;
  const pop = own ? 1 : interpolate(t, [popAt, popAt + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: POP });

  let x = 0, y = 0, rot = 0, flip = 1, sx = 1, sy = 1, alpha = 1, tArt = t;
  const fx: React.ReactNode[] = []; // Effekte vor der Requisite, drehen mit
  const fxFlat: React.ReactNode[] = []; // Effekte, die nicht mitdrehen
  const under: React.ReactNode[] = []; // liegt unter der Requisite (Papier beim Stempel)
  let lift = 0; // Verschiebung nur der Requisite (nicht von under/fxFlat)
  let art: React.ReactNode = null; // ersetzt ART[kind] (Rechnung mit Länge)
  if (p.kind === "script" && /letter/i.test(p.label)) art = scriptArt("LETTER");
  let swing: { a: number; L: number; lag: number } | null = null;

  // Ruhe je Ort (Ambient)
  if (water) { y += Math.sin(t / 12) * 6; rot += Math.sin(t / 17) * 3; }
  else if (p.place === "hand") y += Math.sin(t / 10) * 4;
  else if (p.place === "air" && p.kind !== "paint_can") y += Math.sin(t / 14) * 14;

  const DEEP = 420;
  switch (act) {
    case "sink": {
      const d = Easing.in(Easing.quad)(k);
      y += d * DEEP; rot += d * 28;
      if (e > 0) fxFlat.push(<Bubbles key="b" t={t} amount={1 - cl((e - len) / 30)} />);
      break;
    }
    case "surface": {
      y += e < 0 ? DEEP : (1 - Easing.out(Easing.cubic)(k)) * DEEP;
      if (e > -20 && e < len) fxFlat.push(<Bubbles key="b" t={t} amount={1 - k} />);
      break;
    }
    case "swim": {
      y += e < 0 ? DEEP : (1 - Easing.out(Easing.cubic)(cl(e / 15))) * DEEP;
      const ph = Math.max(0, e) / (2.4 * fps);
      x += -Math.cos(ph) * 280;
      flip = Math.sin(ph) >= 0 ? -1 : 1; // Maul zeigt in Schwimmrichtung
      break;
    }
    case "attach_barrels": {
      BARREL_AT.forEach((_, i) => { const h = e - i * 22 - 14; if (h > 0 && h < 16) rot += Math.sin(h / 2) * 8 * (1 - h / 16); });
      fx.push(<Barrels key="br" t={t} e={e} />);
      break;
    }
    case "break": {
      if (e >= 0) {
        x += Math.sin(t * 2.1) * 14 * (1 - k);
        rot += Math.sin(t * 1.7) * 6 * (1 - k) + 12 * Easing.out(Easing.quad)(k);
        fx.push(<path key="cr" d="M-60 -60 L-20 -10 L-44 20 L0 60 M30 -50 L10 -10 L40 10" stroke={OUT} strokeWidth={7} fill="none" strokeLinecap="round" />);
        fxFlat.push(<Debris key="d" e={e} floor={bottom} color={p.kind === "shark" ? "#9AB0C2" : "#AEB8C4"} />, <Smoke key="s" e={e} />, <Sparks key="sp" e={e} />);
      }
      break;
    }
    case "roll": {
      if (p.kind === "film_camera") {
        tArt = t + Math.max(0, e) * 5; // Rollen drehen schnell: Kamera läuft
        if (e >= 0 && Math.floor(t / 8) % 2 === 0) fx.push(<circle key="rec" cx={-90} cy={60} r={20} fill="#FF2A2A" stroke="#fff" strokeWidth={4} />);
      } else {
        const d = Easing.bezier(0.65, 0, 0.35, 1)(k);
        x += -260 + 520 * d;
        rot += ((-260 + 520 * d) / 116) * 57.3;
        if (!water) fxFlat.push(<Dust key="du" e={e % 30} y={bottom} />);
      }
      break;
    }
    case "explode": {
      const burst = e < 0 ? 0 : interpolate(e, [0, 6, 14], [0.2, 1.35, 1], { extrapolateRight: "clamp" });
      if (p.kind === "explosion") { sx = sy = burst; alpha = e < 0 ? 0 : 1; }
      else {
        alpha = 1 - cl(e / 6);
        if (e >= 0) fxFlat.push(<g key="ex" transform={`scale(${burst})`}>{ART.explosion(t)}</g>, <Debris key="d" e={e} floor={bottom} color="#AEB8C4" n={7} />);
      }
      if (e >= 0 && e < 10) fxFlat.push(<circle key="fl" r={500} fill="#FFFBE0" opacity={1 - e / 10} />);
      break;
    }
    case "spill": {
      if (e >= 0) {
        rot += 38 * Easing.out(Easing.back(1.6))(cl(e / 12));
        fxFlat.push(<Spill key="sp" kind={p.kind} e={e} floor={bottom} />);
        if (p.kind === "cereal_box" && e > 10 && e < 34) // Flocken knirschen beim Aufkommen
          fxFlat.push(<text key="cr" x={170} y={bottom - 40 - (e - 10)} fontFamily="Arial Black" fontSize={46} fill="#E8B05B" stroke={OUT} strokeWidth={5} paintOrder="stroke fill" opacity={1 - cl((e - 24) / 10)} transform={`rotate(-8 170 ${bottom})`}>CRUNCH!</text>);
      }
      break;
    }
    case "spin_fast": {
      const ee = Math.max(0, Math.min(e, len));
      const extra = 0.5 * 0.033 * ee * ee + 2.5 * Math.max(0, e - len); // beschleunigen, dann rasen
      if (p.kind === "clock") { tArt = t + extra; rot += e > 0 ? Math.sin(t * 2.3) * 4 : 0; }
      else if (p.kind === "calendar") fx.push(<Pages key="pg" kind="calendar" e={e * 2} n={8} every={8} />);
      else if (e > 0) sx = Math.cos(extra / 6); // Pokal dreht sich um die eigene Achse
      if (e > 0) fxFlat.push(<SpeedArcs key="sa" t={t} k={cl(e / 20)} r={Math.max(bottom, 170)} />);
      break;
    }
    case "tear_off": {
      fx.push(<Pages key="pg" kind={p.kind} e={e} n={5} every={len / 5} />);
      break;
    }
    case "fall": {
      const H = (sp.y + 300) / sp.s; // von oberhalb des Bildes
      y += e < 0 ? -H : -H * (1 - k * k);
      const tau = e - len;
      if (tau > 0 && tau < 12) { const q = Math.sin((tau / 12) * Math.PI) * 0.25; sy = 1 - q; sx = 1 + q; }
      if (p.place === "ground") fxFlat.push(<Dust key="du" e={tau} y={bottom} />);
      break;
    }
    case "stamp":
    case "deny": {
      // Ausholen über dem Papier, Ease-in runter, Squash beim Aufprall, mit Überschwingen wieder hoch
      const UP = -190, HIT = 26;
      if (e < 0) lift = UP + Math.sin(t / 10) * 6;
      else if (e < 6) lift = UP + (HIT - UP) * Easing.in(Easing.cubic)(e / 6);
      else if (e < 9) { lift = HIT; const q = Math.sin(((e - 6) / 3) * Math.PI); sx = 1 + 0.16 * q; sy = 1 - 0.18 * q; }
      else lift = HIT + (UP * 0.65 - HIT) * POP(cl((e - 9) / (len - 9)));
      break;
    }
    case "swing": {
      const L = (sp.y + 160) / sp.s;
      const a = swingAngle(e), v = swingAngle(e) - swingAngle(e - 1);
      swing = { a, L, lag: Math.max(-22, Math.min(22, -v * 3)) }; // Eimer schwingt nach (Follow-through)
      break;
    }
    case "grow": {
      const floorL = (FLOOR_Y - sp.y) / sp.s;
      const full = floorL + 130 + 520; // hängt bis zum Boden, Rest stapelt sich
      const g = e < 0 ? 0 : interpolate(e, [0, len * 0.8, len], [0, 1.04, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
      art = billArt(tArt, 270 + (full - 270) * g, floorL);
      if (e > 0 && e < len) rot += Math.sin(t / 2) * 2; // Rolle ruckelt beim Abrollen
      break;
    }
    case "delete": {
      art = computerArt(tArt, e < 0 ? 0 : Easing.inOut(Easing.quad)(k), 0);
      if (e >= len && e < len + 12) x += Math.sin(t * 2.4) * 8; // kurzes Zittern bei DELETED
      break;
    }
    case "wrap": {
      const w = e < 0 ? 0 : Easing.out(Easing.back(1.4))(k);
      art = computerArt(tArt, 0, Math.min(1, w));
      if (e > len && e < len + 10) { const q = Math.sin(((e - len) / 10) * Math.PI) * 0.08; sx = 1 + q; sy = 1 - q; }
      break;
    }
    case "drive": {
      // vorsichtig: langsam rein, sanft bremsen (ease-out), beim Halten kurzes Nicken nach vorne
      const d = e < 0 ? 0 : Easing.out(Easing.cubic)(k);
      const from = -(sp.x + 450) / sp.s;
      x += from * (1 - d);
      art = carArt(tArt, ((from * (1 - d)) / 46) * 57.3); // Radwinkel aus der Strecke (Radius 46)
      y += Math.abs(Math.sin(t / 3)) * -3 * (e < len ? 1 : 0.3);
      const tau = e - len;
      if (tau > 0 && tau < 12) rot += Math.sin((tau / 12) * Math.PI) * 3;
      break;
    }
    case "pickup": {
      // 1) reinfahren und neben dem Computer halten  2) Computer hüpft auf den Sitz  3) Gurt  4) langsam rechts raus
      // Stichwort = Einladen. Vorfahren in den 30 Frames davor, weil die Szene nach dem Stichwort oft nur ~1,5 s hat.
      const L = PICKUP_LOAD, HOP = 16, BELT = 12, GO = 30;
      const from = -(sp.x + 450) / sp.s;
      const dIn = Easing.out(Easing.cubic)(cl((e + PICKUP_ARRIVE) / PICKUP_ARRIVE));
      const away = (1080 - sp.x + 520) / sp.s;
      const dOut = Easing.in(Easing.cubic)(cl((e - GO) / (len - GO)));
      const dx = from * (1 - dIn) + away * dOut;
      x += dx + (to ? (to.x - sp.x) / sp.s - PICKUP_SEAT.x : 0);
      if (e < L || e > GO) y += Math.abs(Math.sin(t / 3)) * -3;
      const stop = e - L; // Halten: kurzes Nicken nach vorne
      if (stop > 0 && stop < 12) rot += Math.sin((stop / 12) * Math.PI) * 3;
      let back: React.ReactNode = null, cargo: React.ReactNode = null;
      if (e >= L) {
        const S = PICKUP_SEAT, cs = (GROUND_S.computer ?? 0.55) / sp.s; // gleiche Weltgröße wie der computer-Prop
        // Start: genau dort, wo der computer-Prop stand (to, Welt); das Auto hält mit dem Sitz über ihm
        const a = to ? { x: S.x, y: (to.y - sp.y) / sp.s } : { x: S.x, y: 92 - 150 * cs };
        const h = Easing.inOut(Easing.quad)(cl((e - L) / HOP));
        const cx = a.x, cy = a.y + (S.y - a.y) * h - Math.sin(Math.PI * h) * 190;
        const land = e - L - HOP; // Landen: Squash
        const q = land > 0 && land < 10 ? Math.sin((land / 10) * Math.PI) * 0.1 : 0;
        const box = <g transform={`translate(${cx} ${cy}) scale(${cs * (1 + q)} ${cs * (1 - q)})`}>{computerArt(tArt, 0, 1)}</g>;
        // Hüpfer hinter der Karosserie (steigt über das Dach), danach im Fenster sichtbar = sitzt drin
        if (h < 1) back = box;
        else {
          const b = cl((land - 2) / BELT); // Gurt spannt sich schräg über das Paket
          cargo = (
            <g>
              <clipPath id="pickup-seat"><path d={SEAT_WINDOW} /></clipPath>
              <g clipPath="url(#pickup-seat)">
                <rect x={10} y={-120} width={110} height={74} fill="#7FA9B8" />
                <path d="M96 -50 V-104 Q96 -116 84 -116 H70 V-50 Z" fill="#5E6F7A" />
                {box}
                {b > 0 && <path d={`M100 -112 L${100 - 82 * b} ${-112 + 58 * b}`} stroke="#2B2B33" strokeWidth={9} strokeLinecap="round" />}
              </g>
              <path d={SEAT_WINDOW} fill="none" stroke={OUT} strokeWidth={4} />
              {b >= 1 && <rect x={12} y={-62} width={14} height={12} rx={3} fill="#B9C0C8" stroke={OUT} strokeWidth={3} />}
            </g>
          );
        }
      }
      art = <g>{back}{carArt(tArt, (dx / 46) * 57.3, cargo)}</g>;
      break;
    }
    case "drop": {
      // Sandsack fällt (ease-in), Kissen wird eingedrückt und federt nach, Luft pufft seitlich raus
      const FALL = 16, top = -(sp.y + 160) / sp.s;
      const f = e < 0 ? 0 : Easing.in(Easing.quad)(cl(e / FALL));
      const hit = e - FALL;
      const sq = hit < 0 ? 0 : Math.exp(-hit / 6) * Math.abs(Math.cos(hit / 2.2));
      art = airArt(tArt, Math.min(1, sq));
      if (e >= 0) {
        const by = top + (-40 - 30 * Math.min(1, sq) - top) * f - (hit > 0 ? Math.abs(Math.sin(hit / 3)) * 30 * Math.exp(-hit / 8) : 0);
        fx.push(
          <g key="bag" transform={`translate(0 ${by}) rotate(${hit > 0 ? 0 : -20 + 20 * f})`}>
            <path d="M-60 -70 Q-70 0 -56 20 H56 Q70 0 60 -70 Q0 -86 -60 -70 Z" fill="#C9A86B" {...o} />
            <path d="M-40 -74 Q0 -96 40 -74" stroke="#8B6B3A" strokeWidth={10} fill="none" strokeLinecap="round" />
            <text x={0} y={-12} textAnchor="middle" fontFamily="Arial Black" fontSize={30} fill="#6B4E24">50 kg</text>
          </g>,
        );
        if (hit >= 0 && hit < 18) {
          const k2 = hit / 18;
          fxFlat.push(
            <g key="puff" opacity={1 - k2}>
              {[-1, 1].map((d) => [0, 1, 2].map((i) => <circle key={`${d}${i}`} cx={d * (270 + k2 * 120 + i * 40)} cy={70 - i * 26 - k2 * 30} r={18 + i * 8 + k2 * 20} fill="#fff" stroke={OUT} strokeWidth={3} />))}
            </g>,
          );
        }
      }
      break;
    }
    case "slam": {
      // zuklappen mit Beschleunigung, Aufprall-Squash, Staubwolke
      const c = e < 0 ? 0 : Easing.in(Easing.cubic)(cl(e / 10));
      art = bookArt(tArt, 1 - c);
      const hit = e - 10;
      if (hit >= 0 && hit < 10) { const q = Math.sin((hit / 10) * Math.PI) * 0.1; sx = 1 + q; sy = 1 - q; }
      if (hit >= 0 && hit < 22) {
        const k2 = hit / 22;
        fxFlat.push(<g key="dust" opacity={1 - k2}>{Array.from({ length: 7 }, (_, i) => <circle key={i} cx={(i - 3) * 70 * (1 + k2)} cy={110 - k2 * 50 - (i % 2) * 20} r={20 + k2 * 26} fill="#E8DCC4" stroke={OUT} strokeWidth={3} />)}</g>);
      }
      break;
    }
    case "spray": {
      // Maschine rattert an, aus dem Rohr steigt weicher Schnee auf und rieselt herab
      const run = e < 0 ? 0 : cl(e / 8);
      art = snowMachineArt(tArt, run);
      if (e >= 0) fxFlat.push(
        <g key="snow">
          {Array.from({ length: 40 }, (_, i) => {
            const born = i * 1.2;
            if (e < born) return null;
            const tt = e - born, dir = rnd(i) - 0.3;
            const px = 170 + dir * tt * 9 + Math.sin(tt / 4 + i) * 14;
            const py = -230 - tt * 16 + tt * tt * 0.34;
            return <circle key={i} cx={px} cy={Math.min(py, bottom - 6)} r={7 + (i % 3) * 4} fill="#fff" stroke="#C9D6E3" strokeWidth={2} opacity={0.95} />;
          })}
        </g>,
      );
      break;
    }
    case "assemble": {
      art = armorArt(tArt, e < 0 ? 0 : k);
      if (e >= len && e < len + 10) { const q = Math.sin(((e - len) / 10) * Math.PI) * 0.05; sx = 1 + q; sy = 1 - q; }
      break;
    }
    case "count": {
      // Zeiger beschleunigt (ease-in), Zähler läuft mit: 100.000 $ pro Minute
      const turns = e < 0 ? 0 : Easing.in(Easing.quad)(k) * 6;
      art = watchArt(tArt, turns, e < 0 || !/\$/.test(p.label ?? "") ? 0 : 100000 * Easing.in(Easing.quad)(k)); // Geldschild nur, wenn es um Geld geht
      if (e > len && e < len + 10) x += Math.sin(t * 2.6) * 6; // klingelt
      break;
    }
    case "switch_on": {
      art = tvArt(tArt, e < 0 ? 0 : Easing.out(Easing.quad)(k));
      if (e >= 0 && e < 8) { const q = Math.sin((e / 8) * Math.PI) * 0.04; sx = 1 + q; sy = 1 - q; }
      break;
    }
    case "vanish": {
      const v = e < 0 ? 0 : k;
      alpha = 1 - Easing.in(Easing.quad)(v);
      if (e >= 0) { fxFlat.push(<Pixels key="px" e={e} k={v} />); sx = sy = 1 + 0.06 * Math.sin(v * Math.PI); }
      break;
    }
    case "fly": {
      const other = cast.find((c) => c.who !== p.holder);
      const B = to ?? (other && !anchor ? propSpot({ ...p, holder: other.who }, slot, setting, cast) : { x: 1080 - sp.x, y: sp.y });
      const q = e < 0 ? 0 : Easing.bezier(0.3, 0, 0.7, 1)(k);
      const dir = B.x >= sp.x ? 1 : -1;
      x += ((B.x - sp.x) / sp.s) * q;
      y += ((B.y - sp.y) / sp.s) * q - (Math.sin(Math.PI * q) * 300) / sp.s;
      rot += 360 * q * dir;
      if (e > 0 && e < len) sy = 1 - 0.18 * Math.abs(Math.sin(t / 2)); // Seiten flattern
      const tau = e - len; // Fangen: kurzer Squash und Nachwackeln
      if (tau > 0 && tau < 12) { const w = 1 - tau / 12; sx = 1 + 0.12 * w; sy = 1 - 0.1 * w; rot += Math.sin(tau * 1.3) * 10 * w; }
      break;
    }
    default: // appear: kleines Nachfedern
      break;
  }

  // Stempel: Papier liegt darunter, roter YES-Abdruck bleibt nach dem Aufprall
  if (p.kind === "stamp" && (p.place === "ground" || p.place === "hand")) {
    under.push(
      <g key="paper">
        <path d="M-200 170 L200 170 L168 104 L-168 104 Z" fill="#FFFFFF" {...o} strokeWidth={6} />
        <path d="M-120 120 H-40 M60 156 H150" stroke="#C9C9C9" strokeWidth={6} strokeLinecap="round" />
      </g>,
    );
    if ((act === "stamp" || act === "deny") && e >= 6) {
      const deny = act === "deny";
      const ink = interpolate(e, [6, 10], [1.12, 1], { extrapolateRight: "clamp" });
      under.push(
        <g key="ink" transform={`translate(0 138) scale(${ink} ${ink * 0.5}) rotate(-6)`} opacity={0.92}>
          <rect x={deny ? -150 : -104} y={-46} width={deny ? 300 : 208} height={92} rx={12} fill="none" stroke="#D7263D" strokeWidth={9} />
          <text x={0} y={deny ? 26 : 30} textAnchor="middle" fontFamily="Arial Black" fontSize={deny ? 64 : 84} fill="#D7263D">{deny ? "DENIED" : "YES"}</text>
        </g>,
      );
      if (e < 16) fxFlat.push(
        <g key="hit" opacity={1 - (e - 6) / 10}>
          {[-1, 1].flatMap((d) => [0, 1, 2].map((i) => <path key={`${d}${i}`} d={`M${d * (150 + i * 10)} ${150 - i * 34} l${d * (24 + (e - 6) * 4)} ${-10 + i * 10}`} stroke={OUT} strokeWidth={7} strokeLinecap="round" />))}
        </g>,
      );
    }
  }

  const S = sp.s * pop;
  const body = (
    <g transform={`translate(0 ${lift}) rotate(${rot}) translate(0 ${bottom}) scale(${flip * sx * (mirror ? -1 : 1)} ${sy}) translate(0 ${-bottom})`} opacity={alpha}>
      {art ?? ART[p.kind](tArt)}
      {fx}
    </g>
  );
  // Farbeimer hängt immer am Seil von oben (Drehpunkt über dem Bildrand)
  const sw = swing ?? (p.kind === "paint_can" ? { a: Math.sin(t / 20) * 3, L: (sp.y + 160) / sp.s, lag: 0 } : null);
  const inner = sw ? (
    <g transform={`rotate(${sw.a} 0 ${-sw.L})`}>
      <path d={`M0 ${-sw.L} V-150`} stroke="#8B6B43" strokeWidth={9} />
      <path d={`M0 ${-sw.L} V-150`} stroke="#C9A066" strokeWidth={4} strokeDasharray="10 8" />
      <g transform={`rotate(${sw.lag} 0 -150)`}>{body}</g>
    </g>
  ) : body;
  // Schatten auf dem Boden (wird beim Fallen kleiner, je höher)
  const shadow = p.place === "ground" && (
    <ellipse cx={sp.x + x * S} cy={FLOOR_Y - 6} rx={150 * S * (act === "fall" ? 0.4 + 0.6 * k : 1)} ry={20 * S} fill="#000" opacity={0.22 * pop} />
  );
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {water && (
        <defs>
          <clipPath id={`pclip${slot}`}><rect x={-600} y={-2000} width={2400} height={FLOOR_Y + 2000} /></clipPath>
        </defs>
      )}
      {shadow}
      <g clipPath={water ? `url(#pclip${slot})` : undefined}>
        <g transform={`translate(${sp.x} ${sp.y}) scale(${S}) translate(${x} ${y})`}>{under}{inner}</g>
        {water && <WaterFront y={wy} t={t} />}
        <g transform={`translate(${sp.x} ${sp.y}) scale(${S}) translate(${x} ${y})`}>{fxFlat}</g>
      </g>
    </svg>
  );
};

/** KI-Requisite: Einsprung beim Stichwort (appear) oder kurz nach Szenenbeginn, Ruhebewegung je Ort, Zeichnung aus gen/<kind>.tsx */
const GenActor: React.FC<PropActorProps> = ({ p, slot, setting = "studio", cast = [], start = 0, anchor }) => {
  const t = useCurrentFrame();
  const mirror = React.useContext(MirrorCtx);
  const g = GEN[p.kind];
  const sp = anchor ? spotAt(p, slot, anchor) : propSpot(p, slot, setting, cast);
  const act = g.actions[p.action] ? p.action : "appear";
  const k = cl((t - start) / g.actions[act]);
  const popAt = act === "appear" ? start : 4 + slot * 6;
  const pop = interpolate(t, [popAt, popAt + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: POP });
  const y = p.place === "hand" ? Math.sin(t / 10) * 4 : p.place === "air" ? Math.sin(t / 14) * 14 : 0;
  const S = sp.s * pop * (p.place === "hand" ? g.hand ?? 1 : 1);
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {p.place === "ground" && <ellipse cx={sp.x} cy={FLOOR_Y - 6} rx={150 * S} ry={20 * S} fill="#000" opacity={0.22 * pop} />}
      <g transform={`translate(${sp.x} ${sp.y}) scale(${S * (mirror ? -1 : 1)} ${S}) translate(0 ${y})`}>{g.art(t, act, t < start ? 0 : k, p.place)}</g>
    </svg>
  );
};
