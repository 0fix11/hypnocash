import React from "react";
import { OUT } from "../../characters/parts";
import type { GenProp } from "./types";

// Ranglisten-Tafel (Schnitt, Jumanji): Platz 1 bis 3, nur Text in eigener Schrift, keine Logos.
// appear = Stand Startwochenende (STAR WARS 1, JUMANJI 2), swap = JUMANJI und STAR WARS tauschen die Plätze,
// top = JUMANJI auf 1 leuchtet, slide = STAR WARS rutscht auf Platz 3.
const o = { stroke: OUT, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const J = "JUMANJI", S = "STAR WARS", X = "OTHER MOVIE";
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const prop: GenProp = {
  kind: "ranking_board",
  desc: "Big box-office ranking board with places 1 to 3 (JUMANJI, STAR WARS, OTHER MOVIE); swap = the two swap places, top = place 1 glows, slide = STAR WARS slides to third.",
  bottom: 300,
  places: ["ground"],
  actions: { appear: 12, swap: 36, top: 40, slide: 36 },
  art: (t, act, k) => {
    const e = ease(Math.min(1, k * 1.4));
    // Zeile je Name (0 = Platz 1); während swap/slide gleiten die Namen
    const row: Record<string, number> =
      act === "swap" ? { [S]: e, [J]: 1 - e, [X]: 2 } :
      act === "top" ? { [J]: 0, [S]: 1, [X]: 2 } :
      act === "slide" ? { [J]: 0, [S]: 1 + e, [X]: 2 - e } :
      { [S]: 0, [J]: 1, [X]: 2 };
    const jOn = (act === "swap" && k > 0.75) || act === "top" || act === "slide";
    const glow = jOn ? 0.55 + 0.45 * Math.sin(t / 4) : 0;
    return (
      <g>
        <path d="M-200 290 L-170 120 M200 290 L170 120" stroke="#3A3A40" strokeWidth={16} strokeLinecap="round" />
        <rect x={-300} y={-300} width={600} height={430} rx={22} fill="#1C1C26" {...o} />
        <text x={0} y={-240} textAnchor="middle" fontSize={44} fontWeight={900} fill="#FFD23F" fontFamily="Arial Black, sans-serif" letterSpacing={4}>BOX OFFICE</text>
        {[0, 1, 2].map((i) => <g key={i}><rect x={-270} y={-200 + i * 105} width={540} height={90} rx={12} fill="#2C2C3A" stroke="#444" strokeWidth={3} /><text x={-235} y={-140 + i * 105} fontSize={56} fontWeight={900} fill={["#FFD23F", "#D0D0D8", "#C88A50"][i]} fontFamily="Arial Black, sans-serif">{i + 1}</text></g>)}
        {glow > 0 && <rect x={-276} y={-206} width={552} height={102} rx={14} fill="none" stroke="#FFE36B" strokeWidth={10} opacity={glow} />}
        {[J, S, X].map((n) => (
          <text key={n} x={-170} y={-138 + row[n] * 105} fontSize={n === X ? 40 : 50} fontWeight={900} fill={n === J ? "#6BE36B" : n === S ? "#FFFFFF" : "#9A9AA8"} fontFamily="Arial Black, sans-serif">{n}</text>
        ))}
        {glow > 0 && [0, 1, 2, 3].map((i) => <path key={i} d={`M${200 + i * 18} ${-190 + (i % 2) * 40} l10 -24 l10 24 l-10 24 Z`} fill="#FFE36B" opacity={glow} />)}
      </g>
    );
  },
};
export default prop;
