import React from "react";
import { OUT, Part, ell } from "../../characters/parts";
import type { GenProp } from "./types";

const cl = (v: number) => Math.min(1, Math.max(0, v));

const prop: GenProp = {
  kind: "fabric_swatch",
  desc: "A square of purple cloth that is lifted and draped to check its quality.",
  bottom: 50,
  places: ["ground"],
  actions: { appear: 12, compare: 40 },
  art: (t, act, k) => {
    const isCompare = act === "compare";
    const ease = k * k * (3 - 2 * k); // smoothstep
    
    // Motion: move up, then subtle tilt and sway
    const lift = isCompare ? 350 * ease : 0;
    const tilt = isCompare ? Math.sin(t / 10) * 2 + (ease * 5) : Math.sin(t / 12) * 2;
    const sway = isCompare ? Math.cos(t / 15) * 5 * ease : Math.sin(t / 12) * 3;
    
    // Drape effect: the bottom edge sags when lifted
    const sag = isCompare ? 40 * Math.sin(ease * Math.PI) : 0;
    const scaleY = isCompare ? 1 - 0.1 * ease : 1;

    return (
      <g transform={`translate(${sway} ${50 - lift}) rotate(${tilt})`}>
        {/* Shadow on ground - fades as it lifts */}
        {!isCompare || ease < 0.2 ? (
          <ellipse 
            cx={0} cy={50} rx={110} ry={20} 
            fill="#000" opacity={0.15 * (1 - ease)} 
            transform={`scale(${1 - 0.2 * ease} 1)`}
          />
        ) : null}

        <g transform={`scale(1 ${scaleY})`}>
          {/* Main Fabric Body */}
          <Part 
            d={`M-100 -150 
               L100 -150 
               Q100 50 ${100 - 20} ${50 + sag} 
               Q0 ${50 + sag * 1.5} ${-100 + 20} ${50 + sag} 
               Q-100 50 -100 -150 Z`} 
            fill="#B15EEA" 
          />
          
          {/* Fold details for texture */}
          <path 
            d={`M-60 -150 Q-50 -50 -70 50 M20 -150 Q30 -50 10 50`} 
            stroke="#8A44C8" 
            strokeWidth={6} 
            strokeLinecap="round" 
            opacity={0.6} 
          />

          {/* White Highlight */}
          <path 
            d="M-80 -140 Q0 -150 80 -140" 
            stroke="#fff" 
            strokeWidth={8} 
            strokeLinecap="round" 
            opacity={0.55} 
          />

          {/* Frayed edges effect (small strokes) */}
          <path 
            d={`M-100 -150 L-105 -140 M-80 -150 L-82 -155 M0 -150 L2 -158 M80 -150 L78 -155 M100 -150 L105 -140`} 
            stroke={OUT} 
            strokeWidth={4} 
            fill="none" 
          />
        </g>

        {/* Action: Approval Sparkles when fully draped */}
        {isCompare && ease > 0.8 && (
          <g opacity={(ease - 0.8) * 5}>
            {[...Array(4)].map((_, i) => {
              const angle = (i * 90) * (Math.PI / 180);
              const dist = 120 + Math.sin(t / 5 + i) * 10;
              return (
                <path 
                  key={i} 
                  d={`M${Math.cos(angle)*dist} ${-100 + Math.sin(angle)*dist} L${Math.cos(angle)*dist} ${-100 + Math.sin(angle)*dist}`} 
                  stroke="#FFD700" 
                  strokeWidth={12} 
                  strokeLinecap="round" 
                />
              );
            })}
            <text 
              x={0} y={-180} 
              textAnchor="middle" 
              fontFamily="Arial Black" 
              fontSize={32} 
              fill="#FFD700" 
              stroke={OUT} 
              strokeWidth={6} 
              paintOrder="stroke fill"
              transform={`scale(${0.5 + 0.5 * ease})`}
            >
              PERFECT!
            </text>
          </g>
        )}
      </g>
    );
  },
};

export default prop;