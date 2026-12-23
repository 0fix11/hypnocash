import React from "react";
import { OUT } from "../../characters/parts";
import type { GenProp } from "./types";

// Linsendose (Schnitt, Maskenwagen): offene Dose mit großen gelben Effekt-Linsen; "pop" hebt eine Linse heraus, sie glänzt.
const o = { stroke: OUT, strokeWidth: 7, strokeLinejoin: "round" as const };

const prop: GenProp = {
  kind: "contact_lens",
  desc: "Open case with big yellow special-effect contact lenses; pop action lifts one lens out with a shine.",
  bottom: 120,
  places: ["ground", "hand"],
  actions: { appear: 12, pop: 30 },
  art: (t, act, k) => {
    const up = act === "pop" ? Math.sin(Math.min(1, k * 1.4) * Math.PI * 0.5) : 0;
    const lens = (x: number, y: number, s = 1) => (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <ellipse cx={0} cy={0} rx={62} ry={40} fill="#E8C230" {...o} />
        <ellipse cx={0} cy={0} rx={22} ry={16} fill="#2A2A2A" />
        {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${Math.cos(i * 0.63) * 26} ${Math.sin(i * 0.63) * 18} L${Math.cos(i * 0.63) * 52} ${Math.sin(i * 0.63) * 34}`} stroke="#B8860B" strokeWidth={4} />)}
        <ellipse cx={-24} cy={-16} rx={14} ry={6} fill="#FFFFFF" opacity={0.8} />
      </g>
    );
    return (
      <g>
        <ellipse cx={0} cy={122} rx={190} ry={16} fill="rgba(0,0,0,0.18)" />
        {[-90, 90].map((x) => <g key={x}><ellipse cx={x} cy={70} rx={80} ry={50} fill="#5EA0D8" {...o} /><ellipse cx={x} cy={58} rx={70} ry={38} fill="#CFE6F5" /></g>)}
        <rect x={-14} y={56} width={28} height={30} fill="#5EA0D8" {...o} />
        {lens(-90, 58)}
        {lens(90, 58 - 150 * up, 1 + 0.25 * up)}
        {up > 0.6 && [0, 1, 2, 3].map((i) => <path key={i} d={`M${90 + Math.cos(i * 1.57 + t / 6) * 90} ${-90 + Math.sin(i * 1.57 + t / 6) * 70} l10 -24 l10 24 l-10 24 Z`} fill="#FFF4B0" stroke={OUT} strokeWidth={3} />)}
      </g>
    );
  },
};
export default prop;
