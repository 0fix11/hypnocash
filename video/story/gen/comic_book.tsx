import React from "react";
import { OUT, Part, ell } from "../../characters/parts";
import type { GenProp } from "./types";

const cl = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (k: number) => 1 - (1 - k) ** 3;
const easeInOut = (k: number) => k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
const overshoot = (k: number) => { const c = 1.70158; return k === 1 ? 1 : 2 ** (-10 * k) * ((k * 10 - 0.75) * (c + 1) + 1) + 1; };

const W = 260;
const H = 360;
const THICK = 36;

const comic_book: GenProp = {
  kind: "comic_book",
  desc: "Thick dusty comic with obscure animal hero; executive blows dust, flips cover open, shrugs while suits shake heads over money bag.",
  bottom: 40,
  places: ["ground"],
  actions: { appear: 12, flip: 48 },
  art: (t, act, k) => {
    const idleY = Math.sin(t / 12) * 2;
    const dustPhase = (t / 8) % (Math.PI * 2);
    const isFlip = act === "flip";
    const fk = isFlip ? k : 0;

    // ---------- DUST LAYER (on top when closed) ----------
    const dustOpacity = isFlip ? 1 - cl(fk / 0.25) : 1;
    const dustClouds = isFlip && fk < 0.35 ? cl(fk / 0.35) : 0;
    const blowDust = isFlip && fk < 0.35 ? (
      <g opacity={1 - dustClouds} transform={`translate(0, ${-40 * easeOut(dustClouds)})`}>
        {[-1, 0, 1].map((dx, i) => (
          <g key={i} transform={`translate(${dx * 60 * dustClouds}, ${-20 * dustClouds * (i % 2 ? 1 : -1)}) scale(${0.7 + 0.6 * dustClouds})`}>
            <circle cx={0} cy={0} r={28} fill="#7A6E62" opacity={0.6 * (1 - dustClouds)} />
            <circle cx={-18} cy={-10} r={18} fill="#8A7E72" opacity={0.5 * (1 - dustClouds)} />
            <circle cx={18} cy={-12} r={16} fill="#8A7E72" opacity={0.5 * (1 - dustClouds)} />
            <circle cx={0} cy={-22} r={14} fill="#9A8E82" opacity={0.4 * (1 - dustClouds)} />
          </g>
        ))}
      </g>
    ) : null;

    // ---------- EXECUTIVE HAND ----------
    const handEnters = isFlip && fk < 0.4 ? easeOut(cl(fk / 0.4)) : (isFlip && fk >= 0.4 ? 1 : 0);
    const hand = isFlip ? (
      <g transform={`translate(${180 * (1 - handEnters)} ${-120 * handEnters}) scale(${handEnters})`}>
        {/* Arm sleeve */}
        <path d="M-10 -80 L-10 0 Q-10 20 10 20 L10 80 Q10 100 -10 100 L-10 180" fill="#2D2D3A" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
        <path d="M10 -80 L10 0 Q10 20 -10 20 L-10 80 Q-10 100 10 100 L10 180" fill="#2D2D3A" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
        <rect x={-30} y={-80} width={40} height={20} rx={10} fill="#1A1A2E" stroke={OUT} strokeWidth={5} />
        {/* Hand */}
        <g transform="translate(0, 80)">
          <ellipse cx={0} cy={20} rx={32} ry={28} fill="#E8C5A0" stroke={OUT} strokeWidth={6} />
          <path d="M-32 20 Q-45 0 -40 -20 Q-30 -30 -20 -25" fill="#E8C5A0" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
          <path d="M-20 -25 Q-15 -45 0 -50 Q15 -45 20 -25" fill="#E8C5A0" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
          <path d="M20 -25 Q30 -45 40 -40 Q48 -28 32 20" fill="#E8C5A0" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
          {/* Fingers curled for blowing then flip */}
          {fk < 0.3 ? (
            <>
              <ellipse cx={-35} cy={-30} rx={8} ry={18} fill="#E8C5A0" stroke={OUT} strokeWidth={5} transform="rotate(-30 -35 -30)" />
              <ellipse cx={-15} cy={-45} rx={8} ry={22} fill="#E8C5A0" stroke={OUT} strokeWidth={5} transform="rotate(-10 -15 -45)" />
              <ellipse cx={10} cy={-42} rx={8} ry={20} fill="#E8C5A0" stroke={OUT} strokeWidth={5} transform="rotate(10 10 -42)" />
              <ellipse cx={30} cy={-28} rx={8} ry={16} fill="#E8C5A0" stroke={OUT} strokeWidth={5} transform="rotate(30 30 -28)" />
            </>
          ) : (
            <>
              <ellipse cx={-35} cy={-10} rx={8} ry={22} fill="#E8C5A0" stroke={OUT} strokeWidth={5} transform="rotate(-60 -35 -10)" />
              <ellipse cx={-10} cy={-20} rx={8} ry={28} fill="#E8C5A0" stroke={OUT} strokeWidth={5} transform="rotate(-40 -10 -20)" />
              <ellipse cx={15} cy={-15} rx={8} ry={24} fill="#E8C5A0" stroke={OUT} strokeWidth={5} transform="rotate(-20 15 -15)" />
              <ellipse cx={35} cy={5} rx={8} ry={18} fill="#E8C5A0" stroke={OUT} strokeWidth={5} transform="rotate(10 35 5)" />
            </>
          )}
          {/* Thumb */}
          <ellipse cx={-40} cy={15} rx={12} ry={20} fill="#E8C5A0" stroke={OUT} strokeWidth={5} transform={`rotate(${-20 + fk * 40} -40 15)`} />
        </g>
      </g>
    ) : null;

    // ---------- COMIC BOOK BASE (spine + pages) ----------
    const spineX = -W / 2 + 8;
    const coverAngle = isFlip ? -Math.PI / 2 * easeInOut(cl((fk - 0.3) / 0.5)) : 0;
    const coverOpen = coverAngle < -0.1;
    const squash = Math.sin(t / 12) * 0.02;
    const currentH = H * (1 + squash);
    const currentW = W * (1 - squash * 0.5);

    return (
      <g transform={`translate(0, ${idleY})`}>
        {/* SHADOW */}
        <ellipse cx={0} cy={currentH / 2 + 40} rx={currentW / 2 - 20} ry={14} fill="#000" opacity={0.18} />

        {/* SPINE + PAGES (always visible) */}
        <Part d={`M${-currentW/2} ${-currentH/2} L${spineX} ${-currentH/2} L${spineX} ${currentH/2} L${-currentW/2} ${currentH/2} Z`} fill="#3D2B1F" />
        <path d={`M${spineX} ${-currentH/2} L${spineX} ${currentH/2}`} stroke="#2A1D14" strokeWidth={4} opacity={0.6} />
        {/* Page edges */}
        {[-1, 1].map((s) =>
          Array.from({ length: 6 }, (_, i) => (
            <path key={`${s}${i}`} d={`M${s * (currentW/2 - 4)} ${-currentH/2 + 40 + i * 48} L${s * (currentW/2 - 20)} ${-currentH/2 + 40 + i * 48}`} stroke="#E8DCC8" strokeWidth={2} opacity={0.5} />
          ))
        )}

        {/* COVER (rotates open) */}
        <g transform={`translate(${spineX} 0) rotate(${coverAngle * 180 / Math.PI})`}>
          {/* Cover back (inside) */}
          <Part d={`M0 ${-currentH/2} L${currentW - 16} ${-currentH/2} L${currentW - 16} ${currentH/2} L0 ${currentH/2} Z`} fill="#4A3B2A" />
          <rect x={10} y={-currentH/2 + 10} width={currentW - 36} height={currentH - 20} rx={8} fill="#F5E6D0" stroke={OUT} strokeWidth={3} />
          {/* Interior art: obscure hero */}
          <g transform="translate(0, -40)">
            <circle cx={currentW/2 - 18} cy={0} r={80} fill="#2E3A4A" stroke={OUT} strokeWidth={4} />
            <ellipse cx={currentW/2 - 18} cy={-10} rx={40} ry={35} fill="#C8A878" stroke={OUT} strokeWidth={3} />
            <ellipse cx={currentW/2 - 18} cy={-10} rx={18} ry={14} fill="#FFFFFF" opacity={0.3} />
            <ellipse cx={currentW/2 - 35} cy={-20} rx={10} ry={8} fill="#1A1A2E" />
            <ellipse cx={currentW/2 + 0} cy={-20} rx={10} ry={8} fill="#1A1A2E" />
            <path d={`M${currentW/2 - 35} 10 Q${currentW/2 - 18} 30 ${currentW/2 - 0} 10`} stroke="#1A1A2E" strokeWidth={5} fill="none" strokeLinecap="round" />
            <text x={currentW/2 - 18} y={80} textAnchor="middle" fontFamily="Arial Black" fontSize={22} fill="#FFD700" stroke={OUT} strokeWidth={3} paintOrder="stroke fill">CAPTAIN</text>
            <text x={currentW/2 - 18} y={108} textAnchor="middle" fontFamily="Arial Black" fontSize={22} fill="#FFD700" stroke={OUT} strokeWidth={3} paintOrder="stroke fill">CAPIBARA</text>
          </g>
          {/* Price tag */}
          <rect x={currentW - 70} y={currentH/2 - 50} width={50} height={30} rx={4} fill="#FFD700" stroke={OUT} strokeWidth={3} />
          <text x={currentW - 45} y={currentH/2 - 28} textAnchor="middle" fontFamily="Arial Black" fontSize={16} fill="#1A1A2E">$0.10</text>

          {/* Cover front (dusty) - only when closed or closing */}
          {dustOpacity > 0 && (
            <g opacity={dustOpacity} transform="scale(1, -1)">
              <Part d={`M0 ${-currentH/2} L${currentW - 16} ${-currentH/2} L${currentW - 16} ${currentH/2} L0 ${currentH/2} Z`} fill="#2D2520" />
              <rect x={10} y={-currentH/2 + 10} width={currentW - 36} height={currentH - 20} rx={8} fill="#3A3028" stroke={OUT} strokeWidth={4} />
              {/* Title banner */}
              <rect x={20} y={-currentH/2 + 30} width={currentW - 56} height={60} rx={10} fill="#8B0000" stroke="#FFD700" strokeWidth={4} />
              <text x={currentW/2 - 8} y={-currentH/2 + 62} textAnchor="middle" fontFamily="Arial Black" fontSize={28} fill="#FFD700" stroke={OUT} strokeWidth={2} paintOrder="stroke fill">MYSTERY</text>
              <text x={currentW/2 - 8} y={-currentH/2 + 88} textAnchor="middle" fontFamily="Arial Black" fontSize={24} fill="#FFD700" stroke={OUT} strokeWidth={2} paintOrder="stroke fill">HEROES</text>
              {/* Obscure animal hero art */}
              <g transform={`translate(${currentW/2 - 8}, ${-20})`}>
                <ellipse cx={0} cy={0} rx={70} ry={80} fill="#4A5D42" stroke={OUT} strokeWidth={4} />
                <ellipse cx={0} cy={-15} rx={38} ry={32} fill="#7A946E" stroke={OUT} strokeWidth={3} />
                <ellipse cx={-18} cy={-25} rx={12} ry={10} fill="#FFFFFF" />
                <ellipse cx={18} cy={-25} rx={12} ry={10} fill="#FFFFFF" />
                <ellipse cx={-18} cy={-25} rx={5} ry={5} fill="#1A1A2E" />
                <ellipse cx={18} cy={-25} rx={5} ry={5} fill="#1A1A2E" />
                <ellipse cx={0} cy={5} rx={18} ry={10} fill="#5A6D4E" />
                <path d="M-20 20 Q0 35 20 20" stroke="#3A4D2E" strokeWidth={4} fill="none" strokeLinecap="round" />
                {/* Ears */}
                <path d="M-42 -50 Q-50 -80 -35 -60 Q-30 -45 -42 -50" fill="#4A5D42" stroke={OUT} strokeWidth={3} />
                <path d="M42 -50 Q50 -80 35 -60 Q30 -45 42 -50" fill="#4A5D42" stroke={OUT} strokeWidth={3} />
                {/* Cape */}
                <path d="M-40 -10 L-70 -60 L-20 -40 Z" fill="#8B0000" stroke={OUT} strokeWidth={2} opacity={0.8} />
                <path d="M40 -10 L70 -60 L20 -40 Z" fill="#8B0000" stroke={OUT} strokeWidth={2} opacity={0.8} />
              </g>
              {/* Issue number */}
              <text x={currentW/2 - 8} y={currentH/2 - 40} textAnchor="middle" fontFamily="Arial Black" fontSize={20} fill="#FFD700" stroke={OUT} strokeWidth={2} paintOrder="stroke fill">#1</text>
              {/* Dust specks */}
              {Array.from({ length: 24 }, (_, i) => {
                const ang = (i / 24) * Math.PI * 2 + dustPhase;
                const r = 60 + (i % 3) * 40;
                return (
                  <circle key={i}
                    cx={currentW/2 - 8 + Math.cos(ang) * r}
                    cy={-20 + Math.sin(ang) * r * 0.6}
                    r={2 + (i % 3)}
                    fill="#7A6E62"
                    opacity={0.4 + 0.3 * Math.sin(dustPhase * 2 + i)}
                  />
                );
              })}
            </g>
          )}
        </g>

        {/* HIGHLIGHT on cover edge */}
        <path d={`M${spineX} ${-currentH/2} L${spineX} ${currentH/2}`} stroke="#FFFFFF" strokeWidth={3} opacity={0.3} />

        {/* DUST CLOUDS FROM BLOWING */}
        {blowDust}

        {/* EXECUTIVE HAND */}
        {hand}

        {/* EXECUTIVE SHRUG (appears after flip) */}
        {isFlip && fk > 0.65 && (
          <g opacity={cl((fk - 0.65) / 0.15)} transform="translate(200, -180)">
            <path d="M-60 60 L-20 20 M-20 20 L20 60" stroke={OUT} strokeWidth={6} strokeLinecap="round" fill="none" />
            <circle cx={0} cy={-50} r={35} fill="#E8C5A0" stroke={OUT} strokeWidth={5} />
            <ellipse cx={-12} cy={-55} rx={6} ry={5} fill="#1A1A2E" />
            <ellipse cx={12} cy={-55} rx={6} ry={5} fill="#1A1A2E" />
            <path d="M-15 -30 Q0 -20 15 -30" stroke="#1A1A2E" strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M-40 20 Q-60 10 -80 30" stroke="#2D2D3A" strokeWidth={8} strokeLinecap="round" fill="none" />
            <path d="M40 20 Q60 10 80 30" stroke="#2D2D3A" strokeWidth={8} strokeLinecap="round" fill="none" />
            <text x={0} y={-100} textAnchor="middle" fontFamily="Arial Black" fontSize={20} fill="#FF4444" stroke={OUT} strokeWidth={2} paintOrder="stroke fill">WHO?</text>
          </g>
        )}

        {/* SUITS SHAKING HEADS OVER MONEY BAG (far right) */}
        {isFlip && fk > 0.75 && (
          <g opacity={cl((fk - 0.75) / 0.15)} transform="translate(380, 40)">
            {/* Money bag */}
            <path d="M-40 80 Q-40 40 0 20 Q40 40 40 80 L40 140 L-40 140 Z" fill="#7CB342" stroke={OUT} strokeWidth={5} />
            <path d="M-20 40 L-20 120 M0 30 L0 120 M20 40 L20 120" stroke="#5A9225" strokeWidth={3} opacity={0.5} />
            <text x={0} y={95} textAnchor="middle" fontFamily="Arial Black" fontSize={24} fill="#FFFFFF" stroke={OUT} strokeWidth={2} paintOrder="stroke fill">$$$</text>
            <circle cx={0} cy={10} r={8} fill="#FFD700" stroke={OUT} strokeWidth={3} />
            {/* Suit 1 */}
            <g transform="translate(-90, -60)">
              <circle cx={0} cy={-40} r={28} fill="#E8C5A0" stroke={OUT} strokeWidth={4} />
              <ellipse cx={-10} cy={-45} rx={5} ry={4} fill="#1A1A2E" />
              <ellipse cx={10} cy={-45} rx={5} ry={4} fill="#1A1A2E" />
              <path d="M-12 -28 Q0 -22 12 -28" stroke="#1A1A2E" strokeWidth={3} fill="none" strokeLinecap="round" />
              <path d="M-25 -10 Q-40 -30 -50 -10" stroke="#1A1A2E" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />
              <rect x={-30} y={10} width={60} height={50} rx={5} fill="#1A1A2E" stroke={OUT} strokeWidth={3} />
            </g>
            {/* Suit 2 */}
            <g transform="translate(90, -60)">
              <circle cx={0} cy={-40} r={28} fill="#E8C5A0" stroke={OUT} strokeWidth={4} />
              <ellipse cx={-10} cy={-45} rx={5} ry={4} fill="#1A1A2E" />
              <ellipse cx={10} cy={-45} rx={5} ry={4} fill="#1A1A2E" />
              <path d="M-12 -28 Q0 -22 12 -28" stroke="#1A1A2E" strokeWidth={3} fill="none" strokeLinecap="round" />
              <path d="M25 -10 Q40 -30 50 -10" stroke="#1A1A2E" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />
              <rect x={-30} y={10} width={60} height={50} rx={5} fill="#1A1A2E" stroke={OUT} strokeWidth={3} />
            </g>
            {/* Head shake lines */}
            {[-90, 90].map((x, i) => (
              <g key={i} transform={`translate(${x}, -100)`}>
                <path d="M-15 -10 L-5 0 M5 -10 L15 0 M-15 10 L-5 0 M5 10 L15 0" stroke="#FF4444" strokeWidth={3} strokeLinecap="round" opacity={0.8 + 0.2 * Math.sin(t / 3 + i)} />
              </g>
            ))}
          </g>
        )}

        {/* SPINE TITLE (always visible on side) */}
        <g transform={`translate(${-W/2 + 4} 0) rotate(-90)`}>
          <text x={0} y={0} textAnchor="middle" fontFamily="Arial Black" fontSize={18} fill="#FFD700" stroke={OUT} strokeWidth={2} paintOrder="stroke fill">MYSTERY HEROES #1</text>
        </g>
      </g>
    );
  },
};
export default comic_book;