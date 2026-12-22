import React from "react";
import { OUT, Part, ell } from "../../characters/parts";
import type { GenProp } from "./types";

const cl = (v: number) => Math.min(1, Math.max(0, v));

const prop: GenProp = {
  kind: "gift_box",
  desc: "A Christmas gift box that pops open to reveal a spring-themed snow globe with a 'MAY' label.",
  bottom: 150,
  places: ["ground"],
  actions: { appear: 12, pop_open: 40 },
  art: (t, act, k) => {
    const isPop = act === "pop_open";
    const progress = isPop ? k : 0;
    
    // Easing for the pop effect
    const easeOutBack = (x: number) => {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    };
    const popVal = easeOutBack(progress);
    const lidY = popVal * -250;
    const lidRot = popVal * -15;
    const globeScale = cl(progress * 1.2);
    const idle = Math.sin(t / 12) * 3;

    return (
      <g transform={`translate(0, ${idle})`}>
        {/* Shadow */}
        <ellipse cx={0} cy={0} rx={140} ry={20} fill="#000" opacity={0.15} />

        {/* Box Body */}
        <Part 
          d={`M-120 0 H120 V-180 H-120 Z`} 
          fill="#E63946" 
        />
        {/* Body Ribbon */}
        <Part 
          d={`M-30 0 V-180 H30 V0 Z`} 
          fill="#FFD166" 
        />
        <path 
          d="M-120 -100 H120" 
          stroke="#FFD166" 
          strokeWidth={12} 
          strokeLinecap="round" 
        />
        <path 
          d="M-100 -110 Q0 -120 100 -110" 
          stroke="#fff" 
          strokeWidth={6} 
          opacity={0.4} 
          fill="none" 
        />

        {/* Inside Content (Globe) - only shows when popping */}
        {progress > 0 && (
          <g transform={`translate(0, -180) scale(${globeScale})`} opacity={cl(progress * 2)}>
            {/* Globe Base */}
            <Part d={ell(0, 20, 60, 20)} fill="#5C3A1E" />
            <Part d={`M-40 20 V0 H40 V20 Z`} fill="#8B5E3C" />
            
            {/* Globe Glass */}
            <Part d={ell(0, -40, 70, 70)} fill="#A8DADC" />
            
            {/* Spring Scene Inside */}
            <path d={`M-50 -20 Q0 -40 50 -20 Z`} fill="#70E000" stroke={OUT} strokeWidth={4} />
            <circle cx={-20} cy={-30} r={6} fill="#FFB703" stroke={OUT} strokeWidth={3} />
            <circle cx={15} cy={-35} r={6} fill="#FB8500" stroke={OUT} strokeWidth={3} />
            <circle cx={0} cy={-25} r={5} fill="#FF006E" stroke={OUT} strokeWidth={3} />
            
            <text 
              x={0} 
              y={-10} 
              textAnchor="middle" 
              fontFamily="Arial Black" 
              fontSize={28} 
              fill="#fff" 
              stroke={OUT} 
              strokeWidth={4} 
              paintOrder="stroke fill"
            >
              MAY
            </text>
            
            {/* Glass Highlight */}
            <path 
              d="M-30 -70 Q-50 -70 -50 -40" 
              stroke="#fff" 
              strokeWidth={8} 
              strokeLinecap="round" 
              opacity={0.5} 
              fill="none" 
            />
          </g>
        )}

        {/* Box Lid */}
        <g transform={`translate(0, ${lidY}) rotate(${lidRot})`}>
          <Part 
            d={`M-130 -20 H130 V20 H-130 Z`} 
            fill="#E63946" 
          />
          {/* Lid Ribbon */}
          <Part d={`M-35 -20 V20 H35 V-20 Z`} fill="#FFD166" />
          <Part d={`M-130 0 H130`} fill="#FFD166" />
          
          {/* Bow */}
          <g transform="translate(0, 0)">
            <Part d={ell(-40, -20, 30, 20)} fill="#FFD166" />
            <Part d={ell(40, -20, 30, 20)} fill="#FFD166" />
            <Part d={ell(0, -20, 15, 15)} fill="#FFD166" />
            <path 
              d="M-40 -20 Q-20 -40 0 -20" 
              stroke="#fff" 
              strokeWidth={6} 
              opacity={0.4} 
              fill="none" 
            />
          </g>
          
          {/* Lid Highlight */}
          <path 
            d="M-110 -10 H110 -10" 
            stroke="#fff" 
            strokeWidth={6} 
            opacity={0.3} 
            fill="none" 
          />
        </g>

        {/* Pop Effect Lines */}
        {progress > 0 && progress < 0.6 && (
          <g stroke={OUT} strokeWidth={8} strokeLinecap="round">
            <line x1="-150" y1="-180" x2="-180" y2="-220" />
            <line x1="150" y1="-180" x2="180" y2="-220" />
            <line x1="0" y1="-200" x2="0" y2="-250" />
          </g>
        )}
      </g>
    );
  },
};

export default prop;