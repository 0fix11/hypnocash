import React from "react";
import { OUT, Part, ell } from "../../characters/parts";
import type { GenProp } from "./types";

const cl = (v: number) => Math.min(1, Math.max(0, v));

const CAN_H = 400;
const CAN_W = 140;
const RIM_RY = 20;

const prop: GenProp = {
  kind: "soda_can",
  desc: "A red soda can that gets crushed as the character chugs it, with a stopwatch ticking and a giant burp bubble erupting from the top.",
  bottom: CAN_H,
  places: ["ground", "hand"],
  actions: { appear: 12, chug: 40 },
  art: (t, act, k) => {
    const isChug = act === "chug";
    const chugK = isChug ? k : 0;

    // Squash dimensions
    const h = CAN_H * (1 - 0.6 * chugK);
    const w = CAN_W * (1 + 0.3 * chugK);
    const sideX = w / 2;
    const rimRy = RIM_RY * (1 + 0.2 * chugK);

    // Fixed bottom at CAN_H
    const baseY = CAN_H;
    const topY = baseY - h;
    const bottomY = baseY;
    const topCurveY = topY + rimRy;
    const bottomCurveY = bottomY - rimRy;

    // Can side path
    const sidePath = `M${-sideX} ${bottomY}
      L${-sideX} ${topCurveY}
      Q${-sideX} ${topY} ${0} ${topY}
      Q${sideX} ${topY} ${sideX} ${topCurveY}
      L${sideX} ${bottomCurveY}
      Q${sideX} ${bottomY} ${0} ${bottomY}
      Q${-sideX} ${bottomY} ${-sideX} ${bottomCurveY} Z`;

    // Highlight stripe
    const highlightPath = `M${-sideX + 10} ${topCurveY} L${-sideX + 10} ${bottomCurveY}`;

    // Stopwatch rotation
    const watchAngle = (t * 0.5) % (Math.PI * 2);

    // Burp bubble
    const burpProgress = cl((chugK - 0.4) / 0.6);
    const burpSize = 80 + 200 * burpProgress;
    const burpY = topY - 40 - 100 * burpProgress;

    return (
      <g>
        {/* Can body */}
        <Part d={sidePath} fill="#E84D4D" />

        {/* White highlight */}
        <path d={highlightPath} stroke="#fff" strokeWidth={6} opacity={0.55} strokeLinecap="round" />

        {/* Top lid */}
        <ellipse cx={0} cy={topY} rx={sideX} ry={rimRy} fill="#C0392B" stroke={OUT} strokeWidth={5} />

        {/* Bottom rim */}
        <ellipse cx={0} cy={bottomY} rx={sideX} ry={rimRy} fill="#C0392B" stroke={OUT} strokeWidth={5} />

        {/* Label */}
        <rect x={-sideX + 20} y={topY + 40} width={w - 40} height={100} rx={10} fill="#FFEB3B" stroke={OUT} strokeWidth={5} />
        <text x={0} y={topY + 100} textAnchor="middle" fontFamily="Arial Black" fontSize={36} fill="#E84D4D" stroke={OUT} strokeWidth={2} paintOrder="stroke fill">FIZZ</text>

        {/* Stopwatch */}
        <g transform={`translate(${-sideX + 30} ${topY + 80})`}>
          <circle cx={0} cy={0} r={28} fill="#1A1A2E" stroke={OUT} strokeWidth={5} />
          <circle cx={0} cy={0} r={24} fill="#0F0F1A" />
          <line x1={0} y1={0} x2={18 * Math.cos(watchAngle)} y2={18 * Math.sin(watchAngle)} stroke="#FFD700" strokeWidth={4} strokeLinecap="round" />
          <circle cx={0} cy={0} r={4} fill="#FFD700" />
        </g>

        {/* Burp bubble */}
        {burpProgress > 0 && (
          <g opacity={burpProgress}>
            <circle cx={0} cy={burpY} r={burpSize * 0.6} fill="#FFF8E1" stroke={OUT} strokeWidth={6} />
            <circle cx={-burpSize * 0.4} cy={burpY + burpSize * 0.1} r={burpSize * 0.5} fill="#FFF8E1" stroke={OUT} strokeWidth={6} />
            <circle cx={burpSize * 0.4} cy={burpY + burpSize * 0.1} r={burpSize * 0.5} fill="#FFF8E1" stroke={OUT} strokeWidth={6} />
            <circle cx={0} cy={burpY - burpSize * 0.3} r={burpSize * 0.45} fill="#FFF8E1" stroke={OUT} strokeWidth={6} />
            <text x={0} y={burpY + 10} textAnchor="middle" fontFamily="Arial Black" fontSize={burpSize * 0.4} fill="#E84D4D" stroke={OUT} strokeWidth={3} paintOrder="stroke fill" opacity={0.8}>BUUURP</text>
          </g>
        )}
      </g>
    );
  },
};

export default prop;