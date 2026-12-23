import React from "react";
import { OUT } from "../../characters/parts";
import type { GenProp } from "./types";

// Papiertüte (Schnitt, Grinch-Prototyp): braune Tüte mit Knitterfalten; "breathe" = bläht sich zweimal auf und fällt zusammen.
const thin = { stroke: OUT, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const prop: GenProp = {
  kind: "paper_bag",
  desc: "Brown paper bag; breathe action puffs it up and sucks it in twice, like breathing into it to calm down.",
  bottom: 170,
  places: ["ground", "hand"],
  actions: { appear: 12, breathe: 90 },
  art: (t, act, k) => {
    const b = act === "breathe" ? Math.sin(k * Math.PI * 4) : Math.sin(t / 14) * 0.15; // + aufgebläht, − eingesogen
    const w = 150 * (1 + 0.16 * b), top = -170 - 10 * b, mid = 40 * b;
    const body = `M${-w} 160 L${-w * 0.92} ${top + 40} Q${-w * 0.95 - mid} 0 ${-w} 160 Z`;
    return (
      <g>
        <ellipse cx={0} cy={172} rx={150} ry={16} fill="rgba(0,0,0,0.18)" />
        <path d={`M${-w} 160 Q${-w - mid} 0 ${-w * 0.9} ${top + 40} L${-w * 0.95} ${top} L${w * 0.95} ${top} L${w * 0.9} ${top + 40} Q${w + mid} 0 ${w} 160 Z`} fill="#C89B62" {...thin} />
        <path d={`M${-w * 0.95} ${top} l24 -14 l24 14 l24 -14 l24 14 l24 -14 l24 14 l24 -14 l24 14 l24 -14 l24 14 l24 -14 L${w * 0.95} ${top}`} fill="#B5874E" {...thin} />
        <path d={`M${-w * 0.45} ${top + 40} L${-w * 0.5} 150 M${w * 0.3} ${top + 30} L${w * 0.38} 150 M${-w * 0.1} ${top + 80} l20 30 l-14 30`} stroke="#9A7040" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={body} fill="none" />
      </g>
    );
  },
};
export default prop;
