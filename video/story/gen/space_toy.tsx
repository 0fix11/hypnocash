import React from "react";
import { OUT } from "../../characters/parts";
import type { GenProp } from "./types";

// Weltraum-Spielfigur (Schnitt, Toy Story): eigenes Design, kantiger Raumfahrer in Orange und Marineblau, runder Glashelm, Antenne, Rückentank. Keine Flügel.
// toss: wird aus einem offenen Fenster geworfen (Fenster gehört zur Requisite), fliegt im Bogen hinaus und wird kleiner.
const o = { stroke: OUT, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const Toy: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-58} y={-40} width={36} height={120} rx={10} fill="#5A6878" {...o} />
    <path d="M-30 110 L-34 200 M30 110 L34 200" stroke="#1E2E5A" strokeWidth={34} strokeLinecap="round" />
    <rect x={-60} y={186} width={56} height={26} rx={8} fill="#F07A1E" {...o} /><rect x={4} y={186} width={56} height={26} rx={8} fill="#F07A1E" {...o} />
    <rect x={-56} y={-40} width={112} height={160} rx={18} fill="#F07A1E" {...o} />
    <rect x={-34} y={0} width={68} height={50} rx={8} fill="#1E2E5A" {...o} />
    {[0, 1, 2].map((i) => <circle key={i} cx={-18 + i * 18} cy={25} r={6} fill={["#FF3B3B", "#FFD23F", "#3BD16F"][i]} opacity={Math.floor(t / 8 + i) % 3 ? 1 : 0.35} />)}
    {[-1, 1].map((s) => <path key={s} d={`M${s * 56} -20 L${s * 92} 60`} stroke="#F07A1E" strokeWidth={28} strokeLinecap="round" />)}
    <circle cx={0} cy={-100} r={64} fill="#F1C9A0" {...o} />
    <circle cx={-20} cy={-104} r={8} fill={OUT} /><circle cx={20} cy={-104} r={8} fill={OUT} />
    <path d="M-16 -74 Q0 -64 16 -74" stroke={OUT} strokeWidth={5} fill="none" />
    <circle cx={0} cy={-100} r={86} fill="#BFE6FF" opacity={0.35} {...o} />
    <path d="M-50 -150 Q-30 -170 -10 -168" stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.8} />
    <path d="M30 -180 L48 -240" stroke={OUT} strokeWidth={5} /><circle cx={48} cy={-244} r={12} fill="#FF3B3B" {...o} />
  </g>
);
const prop: GenProp = {
  kind: "space_toy",
  desc: "Chunky orange-and-navy toy astronaut with a round glass helmet and antenna (no wings); toss = it is thrown out of an open window and arcs away.",
  bottom: 212,
  places: ["ground", "hand"],
  actions: { appear: 12, toss: 60 },
  art: (t, act, k) => {
    if (act !== "toss") return <Toy t={t} />;
    const e = Math.min(1, k * 1.1), x = 210 * e, y = -330 * e - 120 * Math.sin(e * Math.PI), s = 1 - 0.7 * e;
    return (
      <g>
        {/* offenes Fenster rechts: Himmel, Rahmen, aufgeklappter Flügel */}
        <g transform="translate(210 -330) scale(0.62)">
          <rect x={-170} y={-260} width={340} height={440} fill="#9FD3F5" {...o} />
          <circle cx={90} cy={-170} r={36} fill="#FFE36B" />
          <path d="M-170 100 Q-60 60 40 100 T170 90 L170 180 L-170 180 Z" fill="#7CC26A" />
          <path d="M-170 -260 L170 -260 L170 180 L-170 180 Z M0 -260 L0 180" fill="none" stroke="#F4F0E6" strokeWidth={22} />
          <path d="M170 -250 L280 -200 L280 150 L170 175 Z" fill="#CFE9FA" stroke={OUT} strokeWidth={6} opacity={0.9} />
        </g>
        <g transform={`translate(${x} ${y}) rotate(${e * 540}) scale(${s})`} opacity={k > 0.92 ? 0 : 1}><Toy t={t} /></g>
        {e < 0.9 && [0.15, 0.3].map((d) => <path key={d} d={`M${x - 140 * (1 + d)} ${y + 40} q60 -20 110 0`} stroke="#FFFFFF" strokeWidth={10} opacity={0.7 - d} fill="none" />)}
      </g>
    );
  },
};
export default prop;
