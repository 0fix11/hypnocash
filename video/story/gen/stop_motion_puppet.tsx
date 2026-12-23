import React from "react";
import { OUT } from "../../characters/parts";
import type { GenProp } from "./types";

// Stop-Motion-Puppe (Schnitt, Nightmare): eigenes Design, dünnes Skelett mit rundem weißem Kopf, schlichter schwarzer Anzug, kleiner Ständer.
// shake: zittert hart; swap_head: Kopf hebt ab, neuer Kopf mit anderem Gesicht; fall: kippt um.
const o = { stroke: OUT, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const Face: React.FC<{ v: number }> = ({ v }) => ( // eigenes Gesicht: kleine Knopfaugen, Knubbelnase, schlichter Mund (kein Nähte-Grinsen)
  <g>
    <circle cx={-18} cy={-8} r={v === 1 ? 5 : 8} fill={OUT} />
    <circle cx={18} cy={-8} r={v === 1 ? 5 : 8} fill={OUT} />
    <circle cx={-15} cy={-11} r={2.5} fill="#fff" />
    <circle cx={21} cy={-11} r={2.5} fill="#fff" />
    <ellipse cx={0} cy={8} rx={6} ry={4} fill="#E8B4A0" stroke={OUT} strokeWidth={2} />
    <path d={v === 1 ? "M-14 28 Q0 20 14 28" : "M-14 24 Q0 34 14 24"} stroke={OUT} strokeWidth={5} fill="none" />
    <path d="M-34 -40 q10 -14 22 -6" stroke={OUT} strokeWidth={4} fill="none" />
  </g>
);
const prop: GenProp = {
  kind: "stop_motion_puppet",
  desc: "Skinny stop-motion skeleton puppet on a small stand (round white head, plain black suit); shake = it trembles, swap_head = head swaps for another face, fall = it tips over, blur = for a moment it smears into a visible motion blur.",
  bottom: 200,
  places: ["ground", "hand"],
  actions: { appear: 12, shake: 40, swap_head: 30, fall: 24, blur: 70 },
  hand: 2.2,
  art: (t, act, k) => { // blur: erst steht sie still, dann kurz verwischt (auf „blur“)
    const sh = act === "shake" ? Math.sin(t * 2.9) * 9 * (1 - k * 0.5) : 0;
    const fall = act === "fall" ? Math.min(1, k * k * 1.3) * 80 : 0;
    const lift = act === "swap_head" ? Math.sin(k * Math.PI) * 70 : 0;
    const face = act === "swap_head" && k > 0.5 ? 1 : 0;
    return (
      <g>
        <ellipse cx={0} cy={196} rx={80} ry={10} fill="rgba(0,0,0,0.25)" />
        <rect x={-70} y={180} width={140} height={18} rx={6} fill="#6B4A2E" {...o} />
        {act === "blur" ? (() => { const b = Math.sin(Math.max(0, Math.min(1, (k - 0.45) / 0.45)) * Math.PI); return [-3, -2, -1, 1, 2, 3].map((j) => <g key={j} opacity={0.22 * b} transform={`translate(${j * 16 * b} ${-Math.abs(j) * 3 * b})`}>{body(0, 0, 0, 0)}</g>).concat(<g key={0} opacity={1 - 0.55 * b}>{body(0, 0, 0, 0)}</g>); })() : body(sh, fall, lift, face)}
      </g>
    );
  },
};
const body = (sh: number, fall: number, lift: number, face: number) => (
        <g transform={`translate(${sh} 0) rotate(${fall} 40 186)`}>
          <path d="M-8 180 L-14 70 M8 180 L14 70" stroke="#EDE8DC" strokeWidth={10} {...{ strokeLinecap: "round" as const }} />
          <path d="M-8 180 L-14 70 M8 180 L14 70" stroke={OUT} strokeWidth={3} fill="none" opacity={0.4} />
          <path d="M-30 -60 L30 -60 L22 80 L-22 80 Z" fill="#1E1E24" {...o} />
          <path d="M-30 -50 Q-70 10 -56 70 M30 -50 Q72 0 60 60" stroke="#1E1E24" strokeWidth={14} fill="none" strokeLinecap="round" />
          <circle cx={-56} cy={74} r={8} fill="#EDE8DC" stroke={OUT} strokeWidth={3} />
          <circle cx={60} cy={64} r={8} fill="#EDE8DC" stroke={OUT} strokeWidth={3} />
          <path d="M0 -60 L0 -76" stroke="#EDE8DC" strokeWidth={8} />
          <g transform={`translate(0 ${-130 - lift}) rotate(${sh * 0.6})`}>
            <circle r={56} fill="#F6F2E8" {...o} />
            <Face v={face} />
          </g>
        </g>
);
export default prop;
