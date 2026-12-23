import React from "react";
import { OUT } from "../../characters/parts";
import type { GenProp } from "./types";

// Weihnachtsmann-Wagen (Schnitt, Miracle): Thron mit hoher roter Lehne steht direkt hinter der Hauptfigur (StoryVideo.anchorOf),
// darunter der geschmückte Wagen bis aus dem Bild. Die Figur sitzt mit Haltung "sit" auf dem Thron (kein Maskenstuhl).
// move: Wagen fährt (schaukelt, Räder drehen, Girlanden schwingen).
const o = { stroke: OUT, strokeWidth: 8, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const prop: GenProp = {
  kind: "santa_float",
  desc: "Macy's-style parade float with a red-and-gold Santa throne the main character sits on; move = the float rolls along, swaying.",
  bottom: 0,
  places: ["ground"],
  actions: { appear: 12, move: 90 },
  art: (t, act, _k, place) => {
    const mv = act === "move";
    const rock = mv ? Math.sin(t / 7) * 6 : 0, sway = Math.sin(t / (mv ? 6 : 18)) * (mv ? 14 : 5);
    if (place === "front") return ( // Schlittenfront: verdeckt die Beine der sitzenden Figur, so sitzt sie sichtbar im Schlitten
      <g transform={`translate(0 ${rock})`}>
        <path d="M-330 -330 Q-380 -150 -300 0 L300 0 Q380 -150 330 -330 Q0 -260 -330 -330 Z" fill="#C8102E" {...o} />
        <path d="M-300 -300 Q0 -235 300 -300" stroke="#F2C230" strokeWidth={16} fill="none" />
        <text x={0} y={-90} textAnchor="middle" fontSize={96} fontWeight={900} fill="#FFD23F" stroke={OUT} strokeWidth={5} fontFamily="Arial Black, sans-serif">SANTA</text>
        {[-200, 0, 200].map((x, i) => <circle key={x} cx={x} cy={-200 + Math.sin(t / 8 + i) * 4} r={16} fill={["#4DD0FF", "#FFD23F", "#6BE36B"][i]} stroke={OUT} strokeWidth={4} />)}
      </g>
    );
    return (
      <g transform={`translate(0 ${rock})`}>
        {/* Thron: hohe Lehne, Goldrahmen, Stern oben */}
        <path d="M-260 -60 L-260 -820 Q-260 -1010 0 -1060 Q260 -1010 260 -820 L260 -60 Z" fill="#C8102E" {...o} />
        <path d="M-210 -90 L-210 -800 Q-210 -950 0 -990 Q210 -950 210 -800 L210 -90 Z" fill="#E0303F" stroke="#F2C230" strokeWidth={12} />
        <path d="M0 -1150 l26 60 64 4 -50 40 18 62 -58 -36 -58 36 18 -62 -50 -40 64 -4 Z" fill="#FFD23F" {...o} />
        {[-300, 300].map((x) => <rect key={x} x={x - 50} y={-360} width={100} height={300} rx={30} fill="#F2C230" {...o} />)}
        {/* Deck */}
        <rect x={-560} y={-60} width={1120} height={70} rx={16} fill="#F2C230" {...o} />
        {/* Wagen-Schürze mit Girlanden bis aus dem Bild */}
        <rect x={-540} y={10} width={1080} height={300} fill="#1F6B3A" {...o} />
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${-540 + i * 216} 40 q108 ${90 + sway} 216 0`} stroke="#E8F2E0" strokeWidth={22} fill="none" />)}
        {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={-432 + i * 216} cy={100 + sway * 0.6} r={18} fill={["#FF4D4D", "#FFD23F", "#4DD0FF", "#FF8AE2", "#6BE36B"][i]} stroke={OUT} strokeWidth={4} />)}
        {/* Weihnachtsbäumchen auf dem Deck */}
        {[-470, 470].map((x) => <g key={x} transform={`translate(${x} -60) rotate(${sway * 0.3})`}><path d="M0 -260 L80 0 L-80 0 Z" fill="#2E8B4A" {...o} /><circle cy={-270} r={16} fill="#FFD23F" stroke={OUT} strokeWidth={4} /></g>)}
        {/* Räder */}
        {[-380, 380].map((x) => <g key={x} transform={`translate(${x} 300) rotate(${mv ? t * 6 : 0})`}><circle r={80} fill="#3A2A20" {...o} /><path d="M-80 0 L80 0 M0 -80 L0 80" stroke="#F2C230" strokeWidth={12} /></g>)}
      </g>
    );
  },
};
export default prop;
