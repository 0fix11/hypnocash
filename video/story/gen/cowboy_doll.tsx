import React from "react";
import { OUT } from "../../characters/parts";
import type { GenProp } from "./types";

// Cowboy-Stoffpuppe (Schnitt, Toy Story): eigenes Design, Flachkrempen-Hut in Schwarz, Wollhaar, Knopfaugen, rotes Halstuch, Jeansjacke, Lederfransen.
// Kein Nachbau: keine Kuh-Weste, kein Stern, kein Karohemd. frown = grimmig, smile = lächelt, fall = kippt um.
const o = { stroke: OUT, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const prop: GenProp = {
  kind: "cowboy_doll",
  desc: "Floppy cowboy rag doll (flat black hat, yarn hair, button eyes, red neckerchief, denim jacket); frown = it scowls, smile = it smiles warmly, fall = it tips over.",
  bottom: 230,
  places: ["hand", "ground"],
  hand: 1.6,
  actions: { appear: 12, frown: 30, smile: 30, fall: 24 },
  art: (t, act, k) => {
    const fr = act === "frown" ? Math.min(1, k * 3) : 0, sm = act === "smile" ? Math.min(1, k * 3) : 0;
    const tip = act === "fall" ? Math.min(1, k * k * 1.4) * 85 : 0, sway = Math.sin(t / 14) * 3;
    return (
      <g transform={`rotate(${tip + sway} 0 230)`}>
        <path d="M-30 120 L-46 225 M30 120 L46 225" stroke="#3E5C8A" strokeWidth={30} strokeLinecap="round" />
        <ellipse cx={-48} cy={226} rx={26} ry={12} fill="#6B4A2E" {...o} /><ellipse cx={48} cy={226} rx={26} ry={12} fill="#6B4A2E" {...o} />
        <path d="M-62 -20 L62 -20 L56 130 L-56 130 Z" fill="#4A78B8" {...o} />
        {[-50, 50].map((x) => <path key={x} d={`M${x} -10 Q${x * 1.7} 40 ${x * 1.6} 100`} stroke="#4A78B8" strokeWidth={26} fill="none" strokeLinecap="round" />)}
        {[-1, 1].map((s) => Array.from({ length: 4 }, (_, i) => <path key={`${s}${i}`} d={`M${s * (40 + i * 6)} ${20 + i * 22} l${s * 22} 6`} stroke="#B07A40" strokeWidth={5} />))}
        <path d="M-40 -24 L0 20 L40 -24 Z" fill="#D8322B" {...o} />
        <circle cx={0} cy={-90} r={66} fill="#F1D3B0" {...o} />
        {[-50, -30, 30, 50].map((x) => <path key={x} d={`M${x} -132 q${x > 0 ? 18 : -18} 30 ${x > 0 ? 8 : -8} 60`} stroke="#B5651D" strokeWidth={9} fill="none" />)}
        <circle cx={-24} cy={-94} r={10} fill={OUT} /><circle cx={24} cy={-94} r={10} fill={OUT} />
        <circle cx={-21} cy={-97} r={3} fill="#fff" /><circle cx={27} cy={-97} r={3} fill="#fff" />
        <path d={`M-38 ${-118 + fr * 10} L-12 ${-112 - fr * 4} M38 ${-118 + fr * 10} L12 ${-112 - fr * 4}`} stroke={OUT} strokeWidth={6} />
        <path d={sm ? "M-26 -62 Q0 -34 26 -62" : fr ? "M-24 -52 Q0 -68 24 -52" : "M-20 -58 L20 -58"} stroke={OUT} strokeWidth={6} fill="none" />
        {sm > 0 && <><circle cx={-40} cy={-66} r={9} fill="#F49A9A" opacity={0.7} /><circle cx={40} cy={-66} r={9} fill="#F49A9A" opacity={0.7} /></>}
        <path d="M-120 -140 Q0 -120 120 -140 Q110 -128 80 -126 L64 -170 Q0 -190 -64 -170 L-80 -126 Q-110 -128 -120 -140 Z" fill="#26262C" {...o} />
        <rect x={-64} y={-156} width={128} height={12} fill="#8A3E3E" />
      </g>
    );
  },
};
export default prop;
