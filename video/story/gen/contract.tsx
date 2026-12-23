import React from "react";
import { OUT } from "../../characters/parts";
import type { GenProp } from "./types";

// Vertrag (Schnitt, Miracle): Papier mit Siegel, leere Unterschriftslinie. wait = Füller schwebt, nichts passiert, „?“ blinkt; sign = Unterschrift zieht sich über die Linie.
const o = { stroke: OUT, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const prop: GenProp = {
  kind: "contract",
  desc: "A contract with an empty signature line; wait = the pen hovers and nothing gets signed, a question mark blinks; sign = a signature is written on the line.",
  bottom: 170,
  places: ["hand", "ground"],
  actions: { appear: 12, wait: 60, sign: 36 },
  art: (t, act, k) => {
    const pen = act === "sign" ? -110 + 220 * k : -60 + Math.sin(t / 9) * 20;
    return (
      <g transform="rotate(-6)">
        <rect x={-150} y={-180} width={300} height={350} rx={8} fill="#FBF7EC" {...o} />
        <text x={0} y={-130} textAnchor="middle" fontSize={34} fontWeight={900} fill={OUT} fontFamily="Georgia, serif">AGREEMENT</text>
        {[-90, -60, -30, 0, 30].map((y) => <path key={y} d={`M-110 ${y} L${y === 30 ? 40 : 110} ${y}`} stroke="#B8B0A0" strokeWidth={6} />)}
        <path d="M-110 110 L110 110" stroke={OUT} strokeWidth={4} />
        <text x={-110} y={136} fontSize={18} fill="#6A6050" fontFamily="Georgia, serif">SIGNATURE</text>
        <circle cx={100} cy={60} r={28} fill="#C8102E" {...o} />
        {act === "sign" && <path d={`M-110 100 ${Array.from({ length: Math.ceil(12 * k) }, (_, i) => `q9 ${i % 2 ? 22 : -26} 18 0`).join(" ")}`} stroke="#1A3A8A" strokeWidth={6} fill="none" />}
        {act === "wait" && Math.floor(t / 10) % 2 === 0 && <text x={0} y={95} textAnchor="middle" fontSize={90} fontWeight={900} fill="#C8102E" stroke={OUT} strokeWidth={4}>?</text>}
        <g transform={`translate(${pen} ${act === "sign" ? 70 : 20 + Math.sin(t / 7) * 8}) rotate(35)`}>
          <rect x={-10} y={-90} width={20} height={90} rx={8} fill="#1A1A22" {...o} />
          <path d="M-10 0 L0 26 L10 0 Z" fill="#F2C230" {...o} />
        </g>
      </g>
    );
  },
};
export default prop;
