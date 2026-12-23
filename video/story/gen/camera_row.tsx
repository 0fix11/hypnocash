import React from "react";
import { OUT } from "../../characters/parts";
import type { GenProp } from "./types";

// Kamerareihe (Schnitt, Miracle): drei Filmkameras auf Stativen, hintereinander entlang der Strecke (vorn groß, hinten klein); roll = Spulen drehen, REC blinkt.
const o = { stroke: OUT, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const Cam: React.FC<{ t: number; on: boolean }> = ({ t, on }) => (
  <g>
    <path d="M0 40 L-90 320 M0 40 L90 320 M0 40 L0 320" stroke="#3A3A40" strokeWidth={12} strokeLinecap="round" />
    <rect x={-110} y={-70} width={200} height={120} rx={14} fill="#2A2A30" {...o} />
    <path d="M90 -40 L170 -70 L170 50 L90 20 Z" fill="#4A4A55" {...o} />
    {[-60, 30].map((x) => <g key={x} transform={`translate(${x} -120) rotate(${on ? t * 8 : 0})`}><circle r={52} fill="#3A3A40" {...o} /><path d="M-40 0 L40 0 M0 -40 L0 40" stroke="#888" strokeWidth={6} /></g>)}
    <circle cx={-70} cy={20} r={12} fill={on && Math.floor(t / 8) % 2 ? "#FF3030" : "#5A1A1A"} />
  </g>
);
const prop: GenProp = {
  kind: "camera_row",
  desc: "A row of several film cameras on tripods along the route, big in front and smaller behind; roll = reels spin, REC lights blink.",
  bottom: 320, // mit scale(1.5) und translate(0 -160) steht das vordere Stativ auf dem Boden
  places: ["ground"],
  actions: { appear: 14, roll: 60 },
  art: (t, act) => (
    <g transform="translate(0 -160) scale(1.5)">
      {[[420, -140, 0.45], [230, -70, 0.65], [0, 0, 1]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><Cam t={t + i * 5} on={act === "roll"} /></g>)}
      <text x={430} y={-330} textAnchor="middle" fontSize={64} fontWeight={900} fill="#FFD23F" stroke={OUT} strokeWidth={5} fontFamily="Arial Black, sans-serif">×9</text>
    </g>
  ),
};
export default prop;
