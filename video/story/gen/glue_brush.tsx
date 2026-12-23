import React from "react";
import { OUT } from "../../characters/parts";
import type { GenProp } from "./types";

// Kleberpinsel (Schnitt, Maskenwagen): Pinsel mit glänzendem Kleber, tropft; "dab" tupft dreimal und zieht Fäden.
const o = { stroke: OUT, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const prop: GenProp = {
  kind: "glue_brush",
  desc: "Make-up glue brush dripping with shiny glue; dab action dabs it three times, stretching sticky strings.",
  bottom: 190,
  places: ["hand", "ground"],
  actions: { appear: 12, dab: 36 },
  art: (t, act, k) => {
    const d = act === "dab" ? Math.abs(Math.sin(k * Math.PI * 3)) : 0.15 + 0.1 * Math.sin(t / 10);
    const drip = 20 + ((t * 2) % 60);
    return (
      <g transform={`rotate(${-20 + 18 * d})`}>
        <rect x={-150} y={-22} width={200} height={44} rx={18} fill="#C0392B" {...o} />
        <rect x={40} y={-28} width={44} height={56} rx={6} fill="#C8C8D0" {...o} />
        <path d={`M84 -30 Q150 -36 190 -8 Q200 0 190 8 Q150 36 84 30 Z`} fill="#3A2A20" {...o} />
        <path d={`M120 -24 Q170 -24 196 0 Q170 24 120 24 Z`} fill="#F2F6E8" opacity={0.85} />
        <ellipse cx={150} cy={-10} rx={18} ry={5} fill="#FFFFFF" />
        <path d={`M170 20 Q174 ${20 + drip * 0.6} 172 ${24 + drip}`} stroke="#F2F6E8" strokeWidth={10} strokeLinecap="round" fill="none" />
        <circle cx={172} cy={30 + drip} r={9} fill="#F2F6E8" stroke={OUT} strokeWidth={3} />
        {d > 0.5 && <path d="M196 0 Q240 30 230 80 M190 10 Q220 50 200 90" stroke="#F2F6E8" strokeWidth={5} fill="none" />}
      </g>
    );
  },
};
export default prop;
