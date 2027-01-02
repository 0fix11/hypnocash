import React from "react";
import { OUT, Part, ell } from "../../characters/parts";
import type { GenProp } from "./types";

const cl = (v: number) => Math.min(1, Math.max(0, v));

const prop: GenProp = {
  kind: "balloon_cluster",
  desc: "A cluster of colorful balloons that lifts a small house model off the ground",
  bottom: 150,
  places: ["ground"],
  actions: { appear: 12, lift: 45 },
  art: (t, act, k) => {
    const isLift = act === "lift";
    const ease = k * k * (3 - 2 * k); // smoothstep
    const liftY = isLift ? -600 * ease : 0;
    const sway = Math.sin(t / 15) * 8;
    const bounce = isLift ? Math.sin(k * Math.PI * 2) * 10 : 0;

    const balloons = [
      { cx: -60, cy: -320, color: "#FF5252", rx: 50, ry: 60 },
      { cx: 60, cy: -310, color: "#448AFF", rx: 55, ry: 65 },
      { cx: 0, cy: -380, color: "#FFEB3B", rx: 50, ry: 60 },
      { cx: -80, cy: -250, color: "#4CAF50", rx: 45, ry: 55 },
      { cx: 80, cy: -260, color: "#E040FB", rx: 48, ry: 58 },
      { cx: 0, cy: -240, color: "#FF9800", rx: 52, ry: 62 },
    ];

    return (
      <g>
        {/* Shadow on ground */}
        <ellipse 
          cx={0} 
          cy={140} 
          rx={100 * (1 - ease * 0.8)} 
          ry={20 * (1 - ease * 0.8)} 
          fill="#000" 
          opacity={0.15 * (1 - ease)} 
        />

        {/* House Group */}
        <g transform={`translate(0, ${liftY + bounce})`}>
          {/* House Body */}
          <Part d="M-70 140 V30 H70 V140 Z" fill="#F5E6C8" />
          {/* Roof */}
          <Part d="M-90 30 L0 -30 L90 30 Z" fill="#D32F2F" />
          {/* Door */}
          <Part d="M-20 140 V80 H20 V140 Z" fill="#5D4037" />
          {/* Window */}
          <Part d="M-45 60 H-20 V90 H-45 Z" fill="#B3E5FC" />
          <Part d="M20 60 H45 V90 H20 Z" fill="#B3E5FC" />
          {/* Highlight on roof */}
          <path d="M-50 10 L0 -15" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.4} />
          
          {/* Strings connecting to house top */}
          {balloons.map((b, i) => (
            <path 
              key={`s${i}`}
              d={`M0 30 Q${(b.cx + sway) / 2} ${-100 + liftY / 2} ${b.cx + sway} ${b.cy + liftY}`} 
              stroke={OUT} 
              strokeWidth={4} 
              fill="none" 
            />
          ))}
        </g>

        {/* Balloons Group */}
        <g transform={`translate(0, ${liftY})`}>
          {balloons.map((b, i) => (
            <g key={`b${i}`} transform={`translate(${sway}, ${Math.sin(t / 12 + i) * 5})`}>
              <Part d={ell(b.cx, b.cy, b.rx, b.ry)} fill={b.color} />
              {/* Balloon Highlight */}
              <path 
                d={`M${b.cx - b.rx * 0.3} ${b.cy - b.ry * 0.4} Q${b.cx - b.rx * 0.1} ${b.cy - b.ry * 0.6} ${b.cx + b.rx * 0.2} ${b.cy - b.ry * 0.3}`} 
                stroke="#fff" 
                strokeWidth={6} 
                strokeLinecap="round" 
                opacity={0.55} 
                fill="none" 
              />
              {/* Knot */}
              <Part d={`M${b.cx - 5} ${b.cy + b.ry} L${b.cx + 5} ${b.cy + b.ry} L${b.cx} ${b.cy + b.ry + 8} Z`} fill={b.color} />
            </g>
          ))}
        </g>

        {/* Action Effect: Wind lines during lift */}
        {isLift && k > 0.1 && k < 0.9 && (
          <g stroke="#B0BEC5" strokeWidth={8} strokeLinecap="round">
            <line x1={-120} y1={-100 + liftY} x2={-120} y2={-200 + liftY} opacity={0.6} />
            <line x1={120} y1={-50 + liftY} x2={120} y2={-150 + liftY} opacity={0.6} />
            <line x1={-180} y1={0 + liftY} x2={-180} y2={-100 + liftY} opacity={0.4} />
          </g>
        )}
      </g>
    );
  },
};
export default prop;