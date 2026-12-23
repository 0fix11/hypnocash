import React from "react";
import { OUT } from "../../characters/parts";
import type { GenProp } from "./types";

// Kopf-Brett (Schnitt, Nightmare): Holzbrett mit vielen Ersatzköpfen, jeder ein anderes Gesicht; pickup hebt einen Kopf heraus.
const o = { stroke: OUT, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const MOUTHS = ["M-14 12 Q0 26 14 12", "M-14 18 Q0 6 14 18", "M-12 14 L12 14", "M-10 10 Q0 30 10 10 Z", "M-14 12 Q-7 20 0 12 Q7 20 14 12", "M-8 14 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0"];
const prop: GenProp = {
  kind: "head_tray",
  desc: "Wooden tray full of spare puppet heads, each with a different face; pickup lifts one head out.",
  bottom: 70,
  places: ["ground"],
  actions: { appear: 12, pickup: 30 },
  art: (t, act, k) => {
    const up = act === "pickup" ? Math.sin(Math.min(1, k * 1.4) * Math.PI / 2) * 110 : 0;
    return (
      <g>
        <ellipse cx={0} cy={70} rx={220} ry={14} fill="rgba(0,0,0,0.25)" />
        <rect x={-210} y={0} width={420} height={66} rx={10} fill="#8A5A34" {...o} />
        {Array.from({ length: 12 }, (_, i) => {
          const r = Math.floor(i / 6), c = i % 6, x = -170 + c * 68, y = -10 - r * 44 + (i === 2 ? -up : 0);
          const eye = i % 3;
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r={30} fill="#F6F2E8" {...o} />
              <ellipse cx={-10} cy={-4} rx={6} ry={eye === 1 ? 3 : 8} fill={OUT} />
              <ellipse cx={10} cy={-4} rx={6} ry={eye === 2 ? 3 : 8} fill={OUT} />
              <path d={MOUTHS[i % 6]} stroke={OUT} strokeWidth={4} fill="none" />
            </g>
          );
        }).reverse()}
        <rect x={-210} y={20} width={420} height={46} rx={8} fill="#9C6A40" {...o} />
      </g>
    );
  },
};
export default prop;
