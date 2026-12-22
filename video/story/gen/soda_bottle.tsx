import React from "react";
import { OUT, Part, ell } from "../../characters/parts";
import type { GenProp } from "./types";

const cl = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (k: number) => 1 - (1 - k) ** 3;
const easeIn = (k: number) => k ** 2;
const easeOutElastic = (k: number) => {
  const c4 = (2 * Math.PI) / 3;
  return k === 0 ? 0 : k === 1 ? 1 : 2 ** (-10 * k) * Math.sin((k * 10 - 0.75) * c4) + 1;
};

const BOTTLE_H = 420;
const BOTTLE_W = 160;
const CAP_H = 40;
const CAP_W = 70;
const LABEL_TOP = -60;
const LABEL_H = 140;
const LIQUID_TOP_IDLE = -140;
const LIQUID_BOTTOM = 160;

const thin = { stroke: OUT, strokeWidth: 5, strokeLinejoin: "round", strokeLinecap: "round" };
const o = { ...thin, strokeWidth: 8 };

const prop: GenProp = {
  kind: "soda_bottle",
  desc: "Large plastic soda bottle with fizzy liquid; chugs action drains the liquid, bottle crumples, then a massive cartoon burp erupts.",
  bottom: 210,
  places: ["ground", "hand"],
  actions: { appear: 12, chugs: 40 },
  art: (t, act, k) => {
    const idleSway = Math.sin(t / 12) * 2;
    const idleSquash = Math.sin(t / 12) * 0.02;
    const isChugs = act === "chugs";
    const kd = isChugs ? k : 0;

    // Liquid drain progress
    const drain = easeOut(kd);
    const liquidTop = LIQUID_TOP_IDLE + (LIQUID_BOTTOM - LIQUID_TOP_IDLE) * drain;

    // Bottle crumple (starts after half drained)
    const crumpleProg = cl((kd - 0.5) / 0.5);
    const crumple = easeIn(crumpleProg) * 0.35;

    // Burp effect (last 20% of action)
    const burpProg = cl((kd - 0.8) / 0.2);
    const burpScale = easeOutElastic(burpProg);

    // Bottle shape with dynamic width for crumple
    const w = BOTTLE_W * (1 + crumple * 0.3);
    const neckW = 48 * (1 - crumple * 0.5);
    const neckTop = -BOTTLE_H / 2 + CAP_H;
    const shoulderY = neckTop + 30;

    // Shadow
    const shadow = (
      <ellipse
        cx={0 + idleSway * 0.5}
        cy={BOTTLE_H / 2 + 10}
        rx={BOTTLE_W * 0.6 * (1 - crumple * 0.2)}
        ry={18 * (1 - crumple * 0.3)}
        fill="#000"
        opacity={0.18}
      />
    );

    // Bottle body path
    const bodyPath = `M${-w} ${shoulderY}
      Q${-w} ${BOTTLE_H / 2} ${-w * 0.6} ${BOTTLE_H / 2}
      H${w * 0.6}
      Q${w} ${BOTTLE_H / 2} ${w} ${shoulderY}
      V${neckTop + 10}
      Q${w} ${neckTop} ${neckW} ${neckTop}
      H${-neckW}
      Q${-w} ${neckTop} ${-w} ${neckTop + 10}
      Z`;

    // Liquid path (clipped to bottle interior)
    const liquidPath = `M${-w * 0.9} ${liquidTop}
      H${w * 0.9}
      V${BOTTLE_H / 2 - 10}
      H${-w * 0.9}
      Z`;

    // Cap
    const capY = neckTop - CAP_H / 2;
    const capPath = `M${-CAP_W} ${capY - CAP_H / 2}
      H${CAP_W}
      Q${CAP_W + 6} ${capY - CAP_H / 2} ${CAP_W + 6} ${capY}
      V${capY + CAP_H / 2}
      Q${CAP_W + 6} ${capY + CAP_H / 2 + 6} ${CAP_W} ${capY + CAP_H / 2 + 6}
      H${-CAP_W}
      Q${-CAP_W - 6} ${capY + CAP_H / 2 + 6} ${-CAP_W - 6} ${capY + CAP_H / 2}
      V${capY}
      Q${-CAP_W - 6} ${capY - CAP_H / 2} ${-CAP_W} ${capY - CAP_H / 2}
      Z`;

    // Label path
    const labelPath = `M${-w * 0.7} ${LABEL_TOP}
      H${w * 0.7}
      V${LABEL_TOP + LABEL_H}
      H${-w * 0.7}
      Z`;

    // Bubbles in liquid (idle)
    const bubbles = Array.from({ length: 8 }, (_, i) => {
      const bx = (i % 4 - 1.5) * (w * 0.3);
      const byBase = LIQUID_TOP_IDLE + 30 + (i / 8) * (LIQUID_BOTTOM - LIQUID_TOP_IDLE - 60);
      const by = byBase + Math.sin(t / 8 + i) * 15;
      const show = by < liquidTop + 10 && by > LIQUID_TOP_IDLE - 10 && !isChugs;
      return show ? (
        <circle
          key={i}
          cx={bx + idleSway * 0.3}
          cy={by}
          r={3 + (i % 3) * 2}
          fill="#fff"
          opacity={0.6}
        />
      ) : null;
    });

    // Fizz particles during chugs
    const fizz = isChugs && kd > 0.1 && kd < 0.9
      ? Array.from({ length: 12 }, (_, i) => {
          const angle = (i / 12) * Math.PI * 2 + t * 0.1;
          const r = (neckW + 10) + kd * 30;
          const fx = Math.cos(angle) * r;
          const fy = neckTop - 10 - kd * 60 + Math.sin(t / 4 + i) * 8;
          return (
            <circle
              key={i}
              cx={fx}
              cy={fy}
              r={2 + Math.sin(t / 3 + i) * 1.5}
              fill="#fff"
              opacity={0.8 * (1 - kd)}
            />
          );
        })
      : null;

    // Burp cloud
    const burpCloud = burpProg > 0
      ? (
          <g opacity={burpProg * (1 - burpProg * 0.5)}>
            <ellipse
              cx={0}
              cy={neckTop - 80 * burpScale}
              rx={60 * burpScale}
              ry={40 * burpScale}
              fill="#FFF8E7"
              stroke={OUT}
              strokeWidth={6}
            />
            <ellipse
              cx={-30 * burpScale}
              cy={neckTop - 100 * burpScale}
              rx={35 * burpScale}
              ry={28 * burpScale}
              fill="#FFF8E7"
              stroke={OUT}
              strokeWidth={5}
            />
            <ellipse
              cx={35 * burpScale}
              cy={neckTop - 95 * burpScale}
              rx={30 * burpScale}
              ry={24 * burpScale}
              fill="#FFF8E7"
              stroke={OUT}
              strokeWidth={5}
            />
            <text
              x={0}
              y={neckTop - 60 * burpScale + 12}
              textAnchor="middle"
              fontFamily="Arial Black"
              fontSize={36 * burpScale}
              fill="#D7263D"
              stroke={OUT}
              strokeWidth={4}
              paintOrder="stroke fill"
              transform={`scale(${1 + 0.2 * Math.sin(t / 2)})`}
            >
              BURP
            </text>
          </g>
        )
      : null;

    // Burp lines (radial)
    const burpLines = burpProg > 0
      ? Array.from({ length: 8 }, (_, i) => {
          const angle = (i / 8) * Math.PI * 2;
          const len = 40 * burpScale + 20 * Math.sin(t / 2 + i);
          return (
            <path
              key={i}
              d={`M${Math.cos(angle) * 60 * burpScale} ${neckTop - 80 * burpScale + Math.sin(angle) * 40 * burpScale}
                 L${Math.cos(angle) * (60 + len) * burpScale} ${neckTop - 80 * burpScale + Math.sin(angle) * (40 + len) * burpScale}`}
              stroke="#FFD23F"
              strokeWidth={5 * burpScale}
              strokeLinecap="round"
              opacity={0.8 * (1 - burpProg)}
            />
          );
        })
      : null;

    return (
      <g transform={`translate(${idleSway}, 0) scale(${1 - idleSquash}, ${1 + idleSquash})`}>
        {shadow}

        {/* Bottle body */}
        <Part d={bodyPath} fill="#E8F4FD" />

        {/* Liquid */}
        <clipPath id="bottleClip">
          <path d={bodyPath} />
        </clipPath>
        <g clipPath="url(#bottleClip)">
          <Part d={liquidPath} fill="#FF6B35" />
          {bubbles}
        </g>

        {/* Label */}
        <Part d={labelPath} fill="#FFD235" />
        <path d={labelPath} stroke="#E8B800" strokeWidth={3} fill="none" />
        <text
          x={0}
          y={LABEL_TOP + LABEL_H / 2 + 8}
          textAnchor="middle"
          fontFamily="Arial Black"
          fontSize={32}
          fill="#D7263D"
          stroke={OUT}
          strokeWidth={3}
          paintOrder="stroke fill"
        >
          COLA
        </text>
        <text
          x={0}
          y={LABEL_TOP + LABEL_H / 2 + 42}
          textAnchor="middle"
          fontFamily="Arial Black"
          fontSize={18}
          fill="#333"
        >
          2 LITER
        </text>

        {/* Label highlight */}
        <path
          d={`M${-w * 0.65} ${LABEL_TOP + 8} Q0 ${LABEL_TOP - 4} ${w * 0.65} ${LABEL_TOP + 8}`}
          stroke="#fff"
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
          opacity={0.4}
        />

        {/* Cap */}
        <Part d={capPath} fill="#1A5C2E" />
        <path
          d={`M${-CAP_W * 0.5} ${capY + 4} H${CAP_W * 0.5}`}
          stroke="#2E8B4A"
          strokeWidth={3}
          strokeLinecap="round"
        />

        {/* Bottle highlight */}
        <path
          d={`M${-w * 0.3} ${shoulderY} Q${-w * 0.1} ${shoulderY - 30} ${w * 0.1} ${shoulderY} Q${w * 0.3} ${shoulderY + 30} ${w * 0.3} ${LABEL_TOP + LABEL_H}`}
          stroke="#fff"
          strokeWidth={10}
          strokeLinecap="round"
          fill="none"
          opacity={0.25}
        />

        {/* Neck highlight */}
        <path
          d={`M${-neckW * 0.4} ${neckTop} V${shoulderY}`}
          stroke="#fff"
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
          opacity={0.3}
        />

        {fizz}
        {burpCloud}
        {burpLines}
      </g>
    );
  },
};

export default prop;