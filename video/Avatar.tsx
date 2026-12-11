import React from "react";
import { AbsoluteFill } from "remotion";
import { Bruno, Pip, Tim } from "./characters/Cast";

// Kanal-Profilbild (800x800, wird von YouTube rund beschnitten)
const OUT = "#161616";
const Corn: React.FC<{ x: number; y: number; r: number; a: number }> = ({ x, y, r, a }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${r / 30})`}>
    <path d="M-26 6 C-34 -10 -18 -26 -6 -18 C-2 -34 22 -32 22 -14 C36 -12 34 12 18 14 C14 30 -12 30 -14 16 C-28 22 -34 12 -26 6Z" fill="#FFF8E1" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-8 14 C0 20 10 18 14 10" fill="none" stroke="#F4B400" strokeWidth={6} strokeLinecap="round" />
  </g>
);

export const Avatar: React.FC = () => (
  <AbsoluteFill style={{ background: "#FFD23F", overflow: "hidden" }}>
    <svg width={800} height={800} style={{ position: "absolute" }}>
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d="M400 400 L1200 330 L1200 470 Z" fill={i % 2 ? "#FFB300" : "#FFD23F"} transform={`rotate(${i * 22.5 + 8} 400 400)`} />
      ))}
      <circle cx={400} cy={400} r={260} fill="#FFE27A" opacity={0.6} />
    </svg>
    <div style={{ position: "absolute", left: 400 - 390, top: 95, width: 780, rotate: "-6deg" }}>
      <Tim pose={{ expr: "shocked", mouth: "wide", hat: "beret", prop: "none", point: true, gaze: [0.3, -0.4], rot: { arm_back: -135, head: -8 } }} size={780} />
    </div>
    <svg width={800} height={800} style={{ position: "absolute" }}>
      <Corn x={140} y={200} r={34} a={-20} />
      <Corn x={660} y={170} r={30} a={25} />
      <Corn x={690} y={420} r={26} a={60} />
      <Corn x={110} y={470} r={24} a={-50} />
      <Corn x={560} y={80} r={22} a={10} />
    </svg>
  </AbsoluteFill>
);

// Kanalbanner 2560x1440. Sicher sichtbar auf allen Geräten: Mitte 1546x423 (x 507–2053, y 508–931)
const FONT = "Arial Black, Impact, sans-serif";
export const Banner: React.FC = () => (
  <AbsoluteFill style={{ background: "#FFD23F", overflow: "hidden" }}>
    <svg width={2560} height={1440} style={{ position: "absolute" }}>
      {Array.from({ length: 24 }, (_, i) => (
        <path key={i} d="M1280 720 L4000 560 L4000 880 Z" fill={i % 2 ? "#FFB300" : "#FFD23F"} transform={`rotate(${i * 15} 1280 720)`} />
      ))}
      <Corn x={420} y={560} r={40} a={-20} /><Corn x={2150} y={600} r={36} a={25} />
      <Corn x={2230} y={860} r={30} a={60} /><Corn x={360} y={880} r={28} a={-50} />
    </svg>
    <div style={{ position: "absolute", left: 470, top: 470, width: 330, rotate: "-6deg" }}>
      <Tim pose={{ expr: "shocked", mouth: "wide", hat: "beret", prop: "none", point: true, gaze: [0.6, -0.2], rot: { arm_back: -135, head: -8 } }} size={330} />
    </div>
    <div style={{ position: "absolute", left: 1770, top: 540, width: 280, rotate: "5deg" }}>
      <Pip pose={{ expr: "happy", mouth: "wide", rot: { arm_r: -120, ear_l: -15 } }} size={280} />
    </div>
    <div style={{ position: "absolute", left: 760, right: 760, top: 528, textAlign: "center", fontFamily: FONT, color: "#fff", WebkitTextStroke: `14px ${OUT}`, paintOrder: "stroke fill" }}>
      <div style={{ fontSize: 128, lineHeight: 1, rotate: "-2deg" }}>THE MOVIE<br /><span style={{ color: "#C0392B" }}>MEERKAT</span></div>
      <div style={{ display: "inline-block", marginTop: 26, fontSize: 40, whiteSpace: "nowrap", color: "#FFD23F", background: OUT, padding: "10px 34px", borderRadius: 18, WebkitTextStroke: "0" }}>
        THE TRUE STORIES BEHIND FAMOUS MOVIES
      </div>
    </div>
  </AbsoluteFill>
);
