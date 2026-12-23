import React from "react";
import { OUT } from "../../characters/parts";
import type { GenProp } from "./types";

// Kinosessel-Reihe (Schnitt, Jumanji): rote Sessel mit Zuschauern; empty = Zuschauer stehen nacheinander auf und gehen, die Sitze klappen hoch, Reihe bleibt fast leer.
const o = { stroke: OUT, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const prop: GenProp = {
  kind: "empty_seats",
  desc: "Row of red cinema seats with viewers; empty = the viewers get up one after another and leave, seats flip up, the row ends almost empty.",
  bottom: 160,
  places: ["ground"],
  actions: { appear: 12, empty: 75 },
  art: (t, act, k) => (
    <g>
      {Array.from({ length: 6 }, (_, i) => {
        const x = -375 + i * 150, leave = act === "empty" && i !== 4 ? Math.min(1, Math.max(0, k * 1.6 - i * 0.12)) : 0;
        const up = leave > 0.5;
        return (
          <g key={i} transform={`translate(${x} 0)`}>
            {leave < 1 && <g transform={`translate(${leave * 260 * (i % 2 ? 1 : -1)} ${-60 * Math.sin(leave * Math.PI) - leave * 30})`} opacity={1 - leave}>
              <circle cx={0} cy={-150} r={42} fill={["#C68E5E", "#F1C9A0", "#8D5A3B"][i % 3]} {...o} />
              <path d="M-50 -100 Q0 -120 50 -100 L46 -20 L-46 -20 Z" fill={["#3E5C8A", "#8A3E3E", "#5C7A3E"][i % 3]} {...o} />
            </g>}
            <rect x={-62} y={-140} width={124} height={150} rx={18} fill="#B0202E" {...o} />
            <rect x={-62} y={up ? -10 : 10} width={124} height={up ? 26 : 50} rx={10} fill="#8A1822" {...o} />
            <rect x={-70} y={40} width={140} height={120} fill="#5A1A20" {...o} />
          </g>
        );
      })}
    </g>
  ),
};
export default prop;
