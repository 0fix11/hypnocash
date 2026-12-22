import React from "react";
import { OUT, Part, ell } from "../../characters/parts";
import type { GenProp } from "./types";

const cl = (v: number) => Math.min(1, Math.max(0, v));

const prop: GenProp = {
  kind: "gift_box",
  desc: "A wrapped gift box that pops open to reveal a spring-loaded May calendar",
  bottom: 150,
  places: ["ground"],
  actions: { appear: 12, open: 40 },
  art: (t, act, k) => {
    const idle = Math.sin(t / 12) * 3;
    const isOpening = act === "open";
    
    // Easing for the "pop" effect
    const popK = isOpening ? 1 - (1 - k) ** 3 : 0;
    const overshoot = Math.sin(popK * Math.PI * 2) * 10 * (1 - popK);
    
    const boxW = 240;
    const boxH = 180;
    const lidH = 40;
    const bottomY = 0; // Relative to (0,0), but bottom prop value is 150
    const topY = -boxH;
    
    const lidY = topY - (popK * 300) + overshoot;
    const lidRot = popK * 15;
    
    // Calendar spring and card
    const springH = popK * 160;
    const cardY = topY - springH - 80;
    const cardOpacity = cl((popK - 0.3) / 0.2);

    return (
      <g transform={`translate(0, ${idle})`}>
        {/* Shadow */}
        <ellipse cx={0} cy={bottomY + 10} rx={boxW / 2 + 20} ry={15} fill="#000" opacity={0.15} />

        {/* Box Base */}
        <Part 
          d={`M${-boxW / 2} ${bottomY} H${boxW / 2} V${topY} H${-boxW / 2} Z`} 
          fill="#D7263D" 
        />
        {/* Base Ribbons */}
        <Part 
          d={`M${-30} ${bottomY} V${topY} H${30} V${bottomY} Z`} 
          fill="#FFD23F" 
        />
        <path d={`M${-boxW / 2 + 10} ${topY + 90} H${boxW / 2 - 10}`} stroke={OUT} strokeWidth={8} strokeLinecap="round" opacity={0.2} />
        
        {/* Interior / Spring */}
        {isOpening && popK > 0 && (
          <g>
            {/* Spring */}
            <path 
              d={`M0 ${topY} ${Array.from({length: 6}, (_, i) => `L${i % 2 ? 20 : -20} ${topY - (i + 1) * (springH / 6)}`).join(" ")}`} 
              stroke="#888" 
              strokeWidth={8} 
              fill="none" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
            />
            {/* Calendar Card */}
            <g transform={`translate(0, ${cardY}) opacity=${cardOpacity}`}>
              <Part 
                d={`M-70 -60 H70 V60 H-70 Z`} 
                fill="#fff" 
              />
              {/* Calendar Header */}
              <rect x={-70} y={-60} width={140} height={30} fill="#2E86DE" stroke={OUT} strokeWidth={5} />
              <text x={0} y={-38} textAnchor="middle" fontFamily="Arial Black" fontSize={22} fill="#fff">MAY</text>
              {/* Calendar Grid Dots */}
              {Array.from({ length: 21 }).map((_, i) => (
                <circle 
                  key={i} 
                  cx={-50 + (i % 5) * 25} 
                  cy={-15 + Math.floor(i / 5) * 20} 
                  r={4} 
                  fill="#CCC" 
                />
              ))}
              <path d="M-50 -15 H50" stroke="#2E86DE" strokeWidth={3} opacity={0.3} />
              {/* Highlight */}
              <path d="M-60 -50 Q-50 -55 -40 -50" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.55} />
            </g>
          </g>
        )}

        {/* Lid */}
        <g transform={`translate(0, ${lidY}) rotate(${lidRot})`}>
          <Part 
            d={`M${-boxW / 2 - 10} 0 H${boxW / 2 + 10} V${lidH} H${-boxW / 2 - 10} Z`} 
            fill="#D7263D" 
          />
          {/* Lid Ribbon Cross */}
          <Part 
            d={`M${-30} 0 V${lidH} H${30} V0 Z`} 
            fill="#FFD23F" 
          />
          <Part 
            d={`M${-boxW / 2 - 10} ${lidH / 2 - 10} H${boxW / 2 + 10} V${lidH / 2 + 10} H${-boxW / 2 - 10} Z`} 
            fill="#FFD23F" 
          />
          {/* Bow */}
          <g transform={`translate(0, 0)`}>
            <Part d={ell(-40, -10, 30, 20)} fill="#FFD23F" />
            <Part d={ell(40, -10, 30, 20)} fill="#FFD23F" />
            <circle cx={0} cy={-10} r={15} fill="#FFD23F" stroke={OUT} strokeWidth={6} />
          </g>
          <path d="M-100 5 Q-80 -10 -60 5" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.55} />
        </g>
      </g>
    );
  },
};

export default prop;