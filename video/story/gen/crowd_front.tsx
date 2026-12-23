import React from "react";
import { OUT } from "../../characters/parts";
import type { GenProp } from "./types";

// Menge im Vordergrund (Schnitt, Miracle): Reihe Zuschauer mit Mützen und Wollschals, ganz vorn unten im Bild; cheer = Arme hoch, hüpfen, winken.
const o = { stroke: OUT, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const COAT = ["#3E5C8A", "#8A3E3E", "#5C7A3E", "#7A5C3E", "#4A4A6A", "#8A6A2E", "#3E7A7A"];
const HAT = ["#C8102E", "#FFD23F", "#2E8B4A", "#E8E8F0", "#FF8AE2", "#4DD0FF", "#F2C230"];
const prop: GenProp = {
  kind: "crowd_front",
  desc: "Front row of cheering parade spectators in winter hats filling the bottom of the frame; cheer = arms up, hopping and waving.",
  bottom: 0,
  places: ["ground"],
  actions: { appear: 10, cheer: 90 },
  art: (t, act) => {
    const on = act === "cheer";
    return (
      <g transform="scale(1.7)">
        {Array.from({ length: 9 }, (_, i) => {
          const x = -720 + i * 180 + (i % 2) * 30, hop = on ? -Math.abs(Math.sin(t / 5 + i * 1.3)) * 40 : 0, wave = on ? Math.sin(t / 3 + i) * 25 : 0;
          return (
            <g key={i} transform={`translate(${x} ${(i % 2) * 40 + hop})`}>
              <path d={`M-60 -20 L${-110 + wave} ${on ? -260 : -40}`} stroke={COAT[i % 7]} strokeWidth={34} strokeLinecap="round" />
              <path d={`M60 -20 L${110 - wave} ${on ? -260 : -40}`} stroke={COAT[i % 7]} strokeWidth={34} strokeLinecap="round" />
              {on && <><circle cx={-110 + wave} cy={-270} r={22} fill="#F1C9A0" {...o} /><circle cx={110 - wave} cy={-270} r={22} fill="#F1C9A0" {...o} /></>}
              <path d="M-80 0 Q-80 -60 0 -60 Q80 -60 80 0 L80 300 L-80 300 Z" fill={COAT[i % 7]} {...o} />
              <circle cx={0} cy={-120} r={62} fill={["#F1C9A0", "#C68E5E", "#8D5A3B", "#E8B98F"][i % 4]} {...o} />
              <path d="M-64 -140 Q0 -230 64 -140 Z" fill={HAT[i % 7]} {...o} />
              <circle cx={0} cy={-200} r={16} fill="#FFFFFF" stroke={OUT} strokeWidth={4} />
              <circle cx={-20} cy={-118} r={7} fill={OUT} /><circle cx={20} cy={-118} r={7} fill={OUT} />
              <path d={on ? "M-22 -92 Q0 -62 22 -92 Z" : "M-18 -92 Q0 -82 18 -92"} fill={on ? "#7A2030" : "none"} stroke={OUT} strokeWidth={5} />
              <rect x={-70} y={-62} width={140} height={22} rx={10} fill={HAT[(i + 3) % 7]} {...o} />
            </g>
          );
        })}
      </g>
    );
  },
};
export default prop;
