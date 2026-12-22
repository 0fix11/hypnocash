import React from "react";
import { OUT, Part, ell } from "../../characters/parts";
import type { GenProp } from "./types";

const cl = (v: number) => Math.min(1, Math.max(0, v));
const o = { stroke: OUT, strokeWidth: 8, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const thin = { stroke: OUT, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const hl = (d: string, w = 6) => (
  <path d={d} stroke="#fff" strokeWidth={w} strokeLinecap="round" fill="none" opacity={0.55} />
);

const prop: GenProp = {
  kind: "memo_pad",
  desc: "A yellow memo pad with a funny executive title; action drop: it slams down and flips open in embarrassment.",
  bottom: 150,
  places: ["ground", "hand"],
  actions: { appear: 12, drop: 45 },
  art: (t, act, k) => {
    // k goes 0..1 during drop action
    const dropProg = act === "drop" ? k : 0;
    // Easing with overshoot for the slam impact
    const easeDrop = dropProg < 1 
      ? Math.sin(dropProg * Math.PI * 0.5) 
      : 1 + Math.sin((dropProg - 1) * Math.PI * 3) * 0.1 * (1 - dropProg);
    
    const rot = (1 - easeDrop) * -35 + Math.sin(t / 8) * 2;
    const yOffset = (1 - easeDrop) * -180;
    const openCover = act === "drop" ? cl((dropProg - 0.4) / 0.6) : 0;

    return (
      <g transform={`translate(0, ${yOffset}) rotate(${rot})`}>
        {/* Shadow on ground when close */}
        <ellipse cx={0} cy={140} rx={120 * (0.5 + 0.5 * easeDrop)} ry={18} fill="#000" opacity={0.25 * easeDrop} />

        {/* Desk / Surface line */}
        <path d="M-220 148 H220" stroke="#333" strokeWidth={12} strokeLinecap="round" />

        {/* Flying pages / debris on impact */}
        {dropProg > 0.7 && dropProg < 1 && (
          <g>
            <path d="M-100 40 L-140 -20 L-80 -40 Z" fill="#FFFDF0" {...thin} transform="rotate(-20 -100 40)" />
            <path d="M90 60 L150 10 L110 -20 Z" fill="#FFFDF0" {...thin} transform="rotate(35 90 60)" />
            <circle cx={-120} cy={80} r={12} fill="#FFD23F" opacity={0.8} />
            <circle cx={140} cy={60} r={8} fill="#FFD23F" opacity={0.8} />
          </g>
        )}

        {/* Main Notepad Backing / Board */}
        <Part d="M-140 -120 H140 Q156 -120 156 -104 V130 Q156 146 140 146 H-140 Q-156 146 -156 130 V-104 Q-156 -120 -140 -120 Z" fill="#B23A3A" />
        {hl("M-130 -110 H130", 8)}

        {/* Spiral binding at top */}
        {[-110, -70, -30, 10, 50, 90].map((sx) => (
          <g key={sx}>
            <path d={`M${sx} -136 V-120`} stroke="#D0D0D0" strokeWidth={8} strokeLinecap="round" />
            <circle cx={sx} cy={-138} r={8} fill="#E8E8E8" {...thin} strokeWidth={4} />
          </g>
        ))}

        {/* Yellow Paper Sheet */}
        <g transform={`rotate(${openCover * -25} -140 -120)`}>
          <Part d="M-130 -100 H130 Q142 -100 142 -88 V120 Q142 132 130 132 H-130 Q-142 132 -142 120 V-88 Q-142 -100 -130 -100 Z" fill="#FFF9C4" />
          {/* Blue horizontal notepad lines */}
          {[-60, -20, 20, 60, 100].map((ly) => (
            <path key={ly} d={`M-120 ${ly} H120`} stroke="#90CAF9" strokeWidth={3} opacity={0.7} />
          ))}
          {/* Red vertical margin line */}
          <path d="M-90 -100 V132" stroke="#EF9A9A" strokeWidth={4} />

          {/* Ridiculous Title Handwritten */}
          <text x={-20} y={-55} fontFamily="Arial Black" fontSize={26} fill="#1A1A1A" transform="rotate(-4)">
            CEO OF
          </text>
          <text x={-45} y={-10} fontFamily="Arial Black" fontSize={28} fill="#D32F2F" transform="rotate(2)">
            BAD VIBES
          </text>

          {/* Silly Doodle on Notepad */}
          <circle cx={70} cy={60} r={28} fill="#FFE0B2" {...thin} strokeWidth={4} />
          <path d="M58 52 Q70 44 82 52" stroke={OUT} strokeWidth={4} fill="none" />
          <path d="M62 70 Q70 60 78 70" stroke={OUT} strokeWidth={4} fill="none" />
          <circle cx={62} cy={55} r={3} fill={OUT} />
          <circle cx={78} cy={55} r={3} fill={OUT} />
        </g>

        {/* Impact dust cloud when action hits */}
        {dropProg > 0.8 && (
          <g>
            <ellipse cx={-110} cy={138} rx={35 * easeDrop} ry={16 * easeDrop} fill="#FFF" opacity={0.8} />
            <ellipse cx={110} cy={138} rx={40 * easeDrop} ry={18 * easeDrop} fill="#FFF" opacity={0.8} />
          </g>
        )}
      </g>
    );
  },
};

export default prop;