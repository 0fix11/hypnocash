import React from "react";
import { OUT } from "../../characters/parts";
import type { GenProp } from "./types";

// Fahnenmast (Schnitt, Christmas-Story-Prototyp): verschneiter, eisig glänzender Mast vom Boden bis aus dem Bild.
// suck: kleines Loch auf Mundhöhe saugt (Luftwirbel), Schlauch läuft zu einem brummenden Kästchen im Schnee.
// Steht immer direkt neben dem Gesicht der Hauptfigur (StoryVideo.anchorOf).
const o = { stroke: OUT, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
export const POLE_HOLE_Y = -560; // Lochhöhe über der Unterkante (Mundhöhe der Figur in Art-Einheiten)

const prop: GenProp = {
  kind: "flagpole",
  desc: "Frozen, icy flagpole from the snow up out of frame; suck action shows a tiny hole sucking air and a humming vacuum box in the snow.",
  bottom: 0,
  places: ["ground"],
  actions: { appear: 10, suck: 60 },
  art: (t, act) => {
    const on = act === "suck";
    const hum = on ? Math.sin(t * 2.2) * 3 : 0;
    const H = 3600, W = 54;
    return (
      <g>
        <ellipse cx={0} cy={0} rx={70} ry={12} fill="rgba(0,0,0,0.2)" />
        {/* Mast: Stahl, eisig, Glanzstreifen, Reifkragen */}
        <rect x={-W / 2} y={-H} width={W} height={H} fill="#7F8DA0" {...o} />
        <rect x={-W / 2 + 6} y={-H} width={7} height={H} fill="#EAF4FF" />
        <rect x={W / 2 - 12} y={-H} width={8} height={H} fill="#5E6A7C" />
        {[-1500, -1000, -300].map((y) => <path key={y} d={`M${-W / 2 - 6} ${y} q${W / 2 + 6} 14 ${W + 12} 0 l-4 14 q-${W / 2} 10 -${W + 4} 0 Z`} fill="#F4FAFF" stroke={OUT} strokeWidth={3} />)}
        {[-1480, -980, -280].map((y) => [0, 1, 2].map((k) => <path key={`${y}${k}`} d={`M${-W / 2 + 6 + k * 11} ${y + 12} l4 ${16 + k * 6} l4 -${16 + k * 6}`} fill="#DDEEFF" stroke={OUT} strokeWidth={2} />))}
        {/* Loch auf Mundhöhe, saugt */}
        <ellipse cx={-W / 2 + 2} cy={POLE_HOLE_Y} rx={4} ry={6} fill="#1A1A1E" />
        {on && [0, 1, 2].map((k) => { const ph = ((t * 0.08 + k / 3) % 1); return <path key={k} d={`M${-W / 2 - 60 * (1 - ph)} ${POLE_HOLE_Y - 20 + k * 12} q${-20} ${-10} ${-30 * (1 - ph)} 0`} stroke="#CFE6F5" strokeWidth={4} fill="none" opacity={1 - ph} />; })}
        {/* Sockel im Schnee, Schlauch zum Kästchen */}
        <path d="M-60 0 Q0 -40 60 0 Z" fill="#F4F8FC" stroke={OUT} strokeWidth={4} />
        <path d={`M${W / 2} -40 Q120 -10 150 -6`} stroke="#2A2A30" strokeWidth={12} fill="none" />
        <g transform={`translate(${190 + hum} 0)`}>
          <rect x={-44} y={-64} width={88} height={60} rx={8} fill="#3E4C5E" {...o} />
          <circle cx={-16} cy={-34} r={12} fill="#2A2A30" stroke="#888" strokeWidth={3} />
          <circle cx={22} cy={-44} r={6} fill={on && Math.floor(t / 6) % 2 ? "#FF4D4D" : "#5A1A1A"} />
          <path d="M-70 -4 Q-20 -24 70 -4 L70 4 L-70 4 Z" fill="#F4F8FC" stroke={OUT} strokeWidth={4} />
          {on && [0, 1].map((k) => <path key={k} d={`M${50 + k * 12} -70 q8 -10 0 -20 q-8 -10 0 -20`} stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.6 + 0.4 * Math.sin(t / 3 + k)} />)}
        </g>
      </g>
    );
  },
};
export default prop;
