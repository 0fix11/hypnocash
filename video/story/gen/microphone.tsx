import React from "react";
import { OUT, Part, ell } from "../../characters/parts";
import type { GenProp } from "./types";

const cl = (v: number) => Math.min(1, Math.max(0, v));

const prop: GenProp = {
  kind: "microphone",
  desc: "vintage studio vocal microphone on a stand vibrating and blasting comic burp sound waves",
  bottom: 185,
  places: ["ground"],
  actions: { appear: 12, vibrate: 40 },
  art: (t, act, k) => {
    const isVib = act === "vibrate" && k > 0;
    const prog = cl(k);

    // Idle subtle sway vs violent vibrating shake
    const idleSway = Math.sin(t / 12) * 1.5;
    const vibIntensity = isVib ? 0.35 + 0.65 * prog : 0;
    const shakeX = isVib ? Math.sin(t * 4.2) * 10 * vibIntensity : 0;
    const shakeY = isVib ? Math.cos(t * 4.8) * 4 * vibIntensity : 0;
    const tiltDeg = isVib ? Math.sin(t * 3.5) * 8 * vibIntensity : idleSway;

    // Distinct staged scale & impact for 35%, 70%, 100% keyframes
    const burstScale = isVib ? 0.45 + 0.8 * Math.pow(prog, 1.15) : 0;
    const waveRadius1 = isVib ? 55 + prog * 155 + Math.sin(t * 1.2) * 8 : 0;
    const waveRadius2 = isVib && prog >= 0.3 ? 40 + (prog - 0.3) * 180 + Math.cos(t * 1.2) * 8 : 0;
    const waveRadius3 = isVib && prog >= 0.6 ? 30 + (prog - 0.6) * 210 : 0;

    return (
      <g id="vintage-microphone">
        {/* Floor shadow */}
        <ellipse cx={0} cy={180} rx={84} ry={12} fill="#000" opacity={0.22} />

        {/* Heavy cast-iron circular base */}
        <Part
          d="M-80 172 C-80 158 -44 150 0 150 C44 150 80 158 80 172 L72 181 C72 184 38 186 0 186 C-38 186 -72 184 -72 181 Z"
          fill="#333A44"
        />
        {/* Base top tier & rim highlight */}
        <ellipse cx={0} cy={168} rx={66} ry={9} fill="#4E5866" stroke={OUT} strokeWidth={4} />
        <path
          d="M-52 168 Q0 160 52 168"
          stroke="#fff"
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.5}
        />

        {/* Base collar */}
        <Part d="M-18 152 L-13 138 H13 L18 152 Z" fill="#252A32" />

        {/* Lower Chrome Pole */}
        <Part d="M-9 140 V42 H9 V140 Z" fill="#BCC8D4" />
        <path d="M-3 138 V44" stroke="#fff" strokeWidth={3.5} opacity={0.65} />

        {/* Height Adjustment Clutch / Locking Ring */}
        <Part d="M-16 42 H16 V26 H-16 Z" fill="#252A32" />
        {/* Clutch Wing Knob */}
        <Part d="M16 30 Q28 26 32 32 Q27 38 16 38 Z" fill="#7C8B9C" />
        <circle cx={25} cy={33} r={3.5} fill="#485360" stroke={OUT} strokeWidth={2.5} />

        {/* Coiled studio mic cable */}
        <path
          d="M-8 126 Q14 104 7 82 Q-14 62 -7 40 Q12 12 5 -12 Q-8 -32 0 -50"
          stroke="#181B20"
          strokeWidth={7}
          strokeLinecap="round"
          fill="none"
        />

        {/* Upper Chrome Stem */}
        <Part d="M-7 26 V-52 H7 V26 Z" fill="#DCE5ED" />
        <path d="M-2 24 V-50" stroke="#fff" strokeWidth={3} opacity={0.65} />

        {/* Swivel Yoke Base Mount */}
        <Part d="M-14 -52 H14 V-64 H-14 Z" fill="#323B44" />

        {/* Motion Ghost / Vibration Blur (during vibrate action) */}
        {isVib && (
          <g
            opacity={0.3}
            transform={`translate(${shakeX * -1.2} ${-64 + shakeY * -1.2}) rotate(${tiltDeg * -0.8} 0 -50)`}
          >
            <path
              d="M-52 -50 C-52 -108 -32 -124 0 -124 C32 -124 52 -108 52 -50 C52 4 36 34 0 40 C-36 34 -52 4 -52 -50 Z"
              fill="#5294E2"
            />
          </g>
        )}

        {/* Shaking & Tilting Head Assembly */}
        <g transform={`translate(${shakeX} ${-64 + shakeY}) rotate(${tiltDeg} 0 0)`}>
          {/* U-shaped Heavy Chrome Yoke */}
          <path
            d="M-50 -54 C-50 4 -40 12 0 12 C40 12 50 4 50 -54"
            fill="none"
            stroke={OUT}
            strokeWidth={14}
            strokeLinecap="round"
          />
          <path
            d="M-50 -54 C-50 4 -40 12 0 12 C40 12 50 4 50 -54"
            fill="none"
            stroke="#9EAFBF"
            strokeWidth={8}
            strokeLinecap="round"
          />
          {/* Yoke Pivots & Knurled Screws */}
          <circle cx={-50} cy={-54} r={10} fill="#505E6D" stroke={OUT} strokeWidth={5} />
          <circle cx={50} cy={-54} r={10} fill="#505E6D" stroke={OUT} strokeWidth={5} />
          <circle cx={-50} cy={-54} r={4} fill="#DCE5ED" />
          <circle cx={50} cy={-54} r={4} fill="#DCE5ED" />

          {/* LARGE VINTAGE MICROPHONE HEAD (Classic 50s Shure 'Elvis' Ribbed Shield) */}
          <g id="mic-head">
            {/* Outer Chrome Body Shell */}
            <Part
              d="M-46 -54 C-46 -112 -28 -126 0 -126 C28 -126 46 -112 46 -54 C46 2 32 32 0 38 C-32 32 -46 2 -46 -54 Z"
              fill="#C2D1DE"
            />

            {/* Dark inner acoustic cavity behind grille */}
            <path
              d="M-36 -52 C-36 -100 -22 -114 0 -114 C22 -114 36 -100 36 -52 C36 -4 24 22 0 26 C-24 22 -36 -4 -36 -52 Z"
              fill="#1C2128"
              stroke={OUT}
              strokeWidth={5}
            />

            {/* Horizontal Chrome Grille Ribs */}
            {[-98, -84, -70, -56, -42, -28, -14, 0, 14].map((yRib, idx) => {
              const span = 32 - Math.abs(yRib + 42) * 0.38;
              return (
                <g key={idx}>
                  <line
                    x1={-span}
                    y1={yRib}
                    x2={span}
                    y2={yRib}
                    stroke="#8699AA"
                    strokeWidth={5.5}
                    strokeLinecap="round"
                  />
                  <line
                    x1={-span + 3}
                    y1={yRib - 1.2}
                    x2={span - 3}
                    y2={yRib - 1.2}
                    stroke="#FFFFFF"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

            {/* Center Vertical Chrome Spine */}
            <line
              x1={0}
              y1={-122}
              x2={0}
              y2={34}
              stroke={OUT}
              strokeWidth={8}
              strokeLinecap="round"
            />
            <line
              x1={0}
              y1={-120}
              x2={0}
              y2={32}
              stroke="#FFFFFF"
              strokeWidth={3}
              strokeLinecap="round"
            />

            {/* Red Vintage Badge */}
            <Part d="M-26 -48 H26 V-32 H-26 Z" fill="#D62828" />
            <circle cx={-18} cy={-40} r={2.5} fill="#FFF" />
            <circle cx={18} cy={-40} r={2.5} fill="#FFF" />
            <line x1={-11} y1={-40} x2={11} y2={-40} stroke="#FFF" strokeWidth={3} strokeLinecap="round" />

            {/* Outer Shell White Sheen */}
            <path
              d="M-38 -92 C-42 -60 -36 -8 -4 28"
              fill="none"
              stroke="#FFF"
              strokeWidth={4.5}
              strokeLinecap="round"
              opacity={0.65}
            />
          </g>
        </g>

        {/* COMIC SOUND BLAST & VIBRATION EFFECTS */}
        {isVib && (
          <g transform={`translate(${shakeX * 0.4} -120)`}>
            {/* Concentric soundwaves expanding outward - scalable progression */}
            {/* Wave 1: visible from start (35%+) */}
            {waveRadius1 > 0 && (
              <g opacity={cl(prog * 2)}>
                <path
                  d={`M${-waveRadius1 * 0.65} ${-waveRadius1 * 0.8} Q${-waveRadius1 * 1.15} 0 ${-waveRadius1 * 0.65} ${waveRadius1 * 0.8}`}
                  fill="none"
                  stroke="#7CE524"
                  strokeWidth={9 + prog * 4}
                  strokeLinecap="round"
                />
                <path
                  d={`M${waveRadius1 * 0.65} ${-waveRadius1 * 0.8} Q${waveRadius1 * 1.15} 0 ${waveRadius1 * 0.65} ${waveRadius1 * 0.8}`}
                  fill="none"
                  stroke="#FFE524"
                  strokeWidth={9 + prog * 4}
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Wave 2: builds up distinctly at 70% */}
            {waveRadius2 > 0 && (
              <g opacity={cl((prog - 0.25) * 2)}>
                <path
                  d={`M${-waveRadius2 * 0.75} ${-waveRadius2 * 0.9} Q${-waveRadius2 * 1.25} 0 ${-waveRadius2 * 0.75} ${waveRadius2 * 0.9}`}
                  fill="none"
                  stroke="#4ED014"
                  strokeWidth={10}
                  strokeLinecap="round"
                />
                <path
                  d={`M${waveRadius2 * 0.75} ${-waveRadius2 * 0.9} Q${waveRadius2 * 1.25} 0 ${waveRadius2 * 0.75} ${waveRadius2 * 0.9}`}
                  fill="none"
                  stroke="#FFCE00"
                  strokeWidth={10}
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Wave 3: huge final impact shockwave at 100% */}
            {waveRadius3 > 0 && (
              <g opacity={cl((prog - 0.55) * 2.5)}>
                <path
                  d={`M${-waveRadius3 * 0.85} ${-waveRadius3} Q${-waveRadius3 * 1.35} 0 ${-waveRadius3 * 0.85} ${waveRadius3}`}
                  fill="none"
                  stroke="#7CE524"
                  strokeWidth={11}
                  strokeLinecap="round"
                />
                <path
                  d={`M${waveRadius3 * 0.85} ${-waveRadius3} Q${waveRadius3 * 1.35} 0 ${waveRadius3 * 0.85} ${waveRadius3}`}
                  fill="none"
                  stroke="#FFDD00"
                  strokeWidth={11}
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Toxic sound vapor squiggles at 70% and 100% */}
            {prog >= 0.4 && (
              <g opacity={cl((prog - 0.35) * 2)}>
                <path
                  d="M-85 -30 Q-120 -60 -140 -25 Q-160 5 -125 15"
                  fill="none"
                  stroke="#57C916"
                  strokeWidth={7}
                  strokeLinecap="round"
                />
                <path
                  d="M85 -30 Q120 -60 140 -25 Q160 5 125 15"
                  fill="none"
                  stroke="#72DE1D"
                  strokeWidth={7}
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Vibration Jitter Marks around mic body */}
            <g stroke={OUT} strokeWidth={4.5} strokeLinecap="round" opacity={vibIntensity}>
              <path d="M-58 -32 L-72 -24 L-62 -14" />
              <path d="M-58 14 L-74 22 L-64 32" />
              <path d="M58 -32 L72 -24 L62 -14" />
              <path d="M58 14 L74 22 L64 32" />
            </g>

            {/* Impact Explosion Stars (scale with progress) */}
            {prog >= 0.5 && (
              <g opacity={cl((prog - 0.45) * 2.2)}>
                {/* Left Star */}
                <polygon
                  points="-130,-72 -118,-64 -112,-48 -124,-52 -138,-40 -134,-56 -150,-64 -134,-68"
                  fill="#FFE024"
                  stroke={OUT}
                  strokeWidth={4.5}
                />
                {/* Right Star */}
                <polygon
                  points="130,-72 144,-64 150,-48 138,-52 126,-40 130,-56 114,-64 130,-68"
                  fill="#72DE1D"
                  stroke={OUT}
                  strokeWidth={4.5}
                />
              </g>
            )}

            {/* BIG COMIC SOUND BURST: "BURP!" Banner */}
            {/* Clearly scales: small burst at 35%, full at 70%, massive at 100% */}
            <g
              transform={`translate(${Math.sin(t * 4.5) * (4 + prog * 4)} ${-60 - prog * 28}) scale(${burstScale})`}
            >
              {/* Outer spiky comic burst bubble */}
              <path
                d="M-115 -18 L-90 -38 L-44 -30 L0 -46 L44 -28 L90 -38 L115 -18 L96 6 L120 26 L80 32 L48 24 L0 38 L-48 24 L-84 32 L-118 16 L-94 -2 Z"
                fill="#4DC916"
                stroke={OUT}
                strokeWidth={8}
                strokeLinejoin="round"
              />
              {/* Inner electric yellow burst highlight */}
              <path
                d="M-102 -14 L-80 -30 L-40 -24 L0 -38 L40 -24 L80 -30 L102 -14 L86 4 L105 20 L72 26 L42 20 L0 30 L-42 20 L-74 26 L-104 12 L-84 -2 Z"
                fill="#FFE82E"
              />

              {/* "BURP!" Comic typography */}
              <text
                x={0}
                y={14}
                textAnchor="middle"
                fontFamily="Arial Black"
                fontSize={38}
                fill="#1D6007"
                stroke={OUT}
                strokeWidth={7}
                paintOrder="stroke fill"
              >
                BURP!
              </text>
              <text
                x={0}
                y={14}
                textAnchor="middle"
                fontFamily="Arial Black"
                fontSize={38}
                fill="#FFFFFF"
                stroke="none"
              >
                BURP!
              </text>
            </g>
          </g>
        )}
      </g>
    );
  },
};

export default prop;