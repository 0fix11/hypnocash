import React from "react";
import { OUT, Part, ell } from "../../characters/parts";
import type { GenProp } from "./types";

const cl = (v: number) => Math.min(1, Math.max(0, v));

const prop: GenProp = {
  kind: "pistol",
  desc: "a heavy cartoon revolver; action fires: instant snappy bang with muzzle flash and smoke",
  bottom: 150,
  places: ["hand", "ground", "air"],
  actions: { appear: 12, fires: 40 },
  art: (t, act, k) => {
    const isFires = act === "fires" && k > 0;

    // Weary idle animation
    const idleTremor = Math.sin(t / 8) * 2;
    const idleRot = Math.sin(t / 14) * 2.5;

    // Keyframes for "fires" action
    let gunRot = idleRot;
    let gunX = 0;
    let gunY = idleTremor;
    let hammerCock = 0; // 0 = rest, 1 = cocked back
    let flashScale = 0;
    let smokeProgress = 0;

    if (isFires) {
      if (k < 0.15) {
        // Weary cocking motion
        const p = k / 0.15;
        hammerCock = p;
        gunRot = idleRot - p * 8 + Math.sin(k * 60) * 2;
        gunY += -p * 10;
      } else if (k < 0.22) {
        // BANG! Recoil snap back and up
        const p = (k - 0.15) / 0.07;
        hammerCock = 0;
        const snap = Math.sin(p * Math.PI);
        gunRot = -8 - snap * 42;
        gunX = -p * 32;
        gunY = -10 - p * 12;
        flashScale = Math.sin(p * Math.PI);
      } else if (k < 0.55) {
        // Heavy recoil recovery, dropping down weary
        const p = (k - 0.22) / 0.33;
        gunRot = -50 + p * 70; // sinks to +20 deg weary droop
        gunX = -32 * (1 - p);
        gunY = -22 + p * 38;
        smokeProgress = (k - 0.20) / 0.80;
      } else {
        // Weary limp dangle at the end
        const p = (k - 0.55) / 0.45;
        gunRot = 20 + Math.sin(p * Math.PI * 2) * 2;
        gunX = 0;
        gunY = 16 + Math.sin(t / 10) * 2;
        smokeProgress = (k - 0.20) / 0.80;
      }
    }

    return (
      <g>
        {/* Contact Shadow on ground */}
        <ellipse
          cx={gunX * 0.5 + 30}
          cy={145}
          rx={150 + (gunY > 0 ? 15 : -gunY * 0.4)}
          ry={16}
          fill="#1b212c"
          opacity={0.35}
        />
        <ellipse
          cx={gunX - 95}
          cy={148}
          rx={35}
          ry={6}
          fill="#111111"
          opacity={0.4}
        />

        {/* Main Revolver Group */}
        <g transform={`translate(${gunX}, ${gunY}) rotate(${gunRot})`}>
          {/* Hammer (behind frame, rotates back when cocked) */}
          <g transform={`translate(-75, -35) rotate(${hammerCock * -26}) translate(75, 35)`}>
            <Part
              d="M -85 -30 C -95 -42 -108 -45 -115 -40 C -118 -34 -110 -22 -104 -18 L -82 -18 Z"
              fill="#4a5563"
            />
          </g>

          {/* Large Wooden Grip */}
          <Part
            d="M -45 15 C -35 35 -35 75 -50 120 C -60 145 -85 155 -115 150 C -145 140 -155 110 -140 70 C -120 30 -85 15 -45 15 Z"
            fill="#a25828"
          />
          {/* Grip wood grain details */}
          <g stroke="#6e3914" strokeWidth="5" strokeLinecap="round" opacity={0.65}>
            <path d="M -115 50 Q -95 85 -105 130" />
            <path d="M -98 42 Q -78 80 -88 122" />
          </g>
          {/* Grip screw */}
          <circle cx="-95" cy="88" r="6.5" fill="#353e4a" stroke={OUT} strokeWidth="3.5" />

          {/* Trigger Guard */}
          <path
            d="M -40 25 C -40 85 30 85 25 25"
            fill="none"
            stroke={OUT}
            strokeWidth="10"
            strokeLinecap="round"
          />
          {/* Trigger */}
          <path
            d="M -15 25 C -15 52 -5 56 5 50"
            fill="none"
            stroke="#353e4a"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* Revolver Main Frame */}
          <Part
            d="M -80 -45 L 60 -45 L 60 20 L -45 20 C -60 20 -70 5 -80 -15 Z"
            fill="#7a8898"
          />

          {/* Revolver Cylinder */}
          <Part
            d="M -30 -42 L 50 -42 C 58 -42 58 15 50 15 L -30 15 C -38 15 -38 -42 -30 -42 Z"
            fill="#526070"
          />
          {/* Cylinder Flutes */}
          <g stroke="#303844" strokeWidth="7" strokeLinecap="round">
            <line x1="-22" y1="-28" x2="42" y2="-28" />
            <line x1="-22" y1="-13" x2="42" y2="-13" />
            <line x1="-22" y1="2" x2="42" y2="2" />
          </g>

          {/* Thick Barrel */}
          <Part
            d="M 50 -45 L 235 -45 C 245 -45 245 -5 235 -5 L 50 -5 Z"
            fill="#7a8898"
          />
          {/* Under-barrel Ejector Shroud */}
          <Part
            d="M 50 -5 L 160 -5 C 168 -5 168 15 160 15 L 50 15 Z"
            fill="#5f6d7d"
          />

          {/* Front Sight */}
          <Part d="M 210 -45 L 220 -60 L 232 -45 Z" fill="#3a4450" />

          {/* Sticker Style White Highlights */}
          <path
            d="M 55 -38 L 225 -38"
            fill="none"
            stroke="#ffffff"
            strokeWidth="6"
            strokeLinecap="round"
            opacity={0.55}
          />
          <path
            d="M -22 -35 L 42 -35"
            fill="none"
            stroke="#ffffff"
            strokeWidth="5"
            strokeLinecap="round"
            opacity={0.55}
          />
          <path
            d="M -135 65 C -148 95 -138 128 -115 140"
            fill="none"
            stroke="#ffffff"
            strokeWidth="6"
            strokeLinecap="round"
            opacity={0.55}
          />

          {/* Muzzle Opening */}
          <ellipse cx="240" cy="-25" rx="5" ry="14" fill="#1b212c" stroke={OUT} strokeWidth="4" />

          {/* Action Effects (Muzzle Flash, Sparks & Text at tip: 240, -25) */}
          {flashScale > 0.05 && (
            <g transform="translate(240, -25)">
              {/* Outer Starburst */}
              <path
                d="M 0 0 L 55 -45 L 75 -12 L 140 -40 L 95 15 L 160 45 L 90 40 L 105 85 L 60 45 L 25 90 L 20 32 L -25 50 L -8 12 Z"
                fill="#ffcc00"
                stroke={OUT}
                strokeWidth="8"
                transform={`scale(${flashScale * 1.4})`}
              />
              {/* Inner Bright Flash */}
              <path
                d="M 0 0 L 40 -25 L 65 -8 L 95 -20 L 70 12 L 110 30 L 65 25 L 40 50 L 20 20 Z"
                fill="#ffffff"
                transform={`scale(${flashScale * 1.2})`}
              />
              {/* Sparks */}
              <circle cx={flashScale * 150} cy={-30} r="8" fill="#ff4411" stroke={OUT} strokeWidth="4" />
              <circle cx={flashScale * 135} cy={55} r="7" fill="#ffee33" stroke={OUT} strokeWidth="4" />
              <circle cx={flashScale * 175} cy={15} r="6" fill="#ff4411" stroke={OUT} strokeWidth="4" />

              {/* Comic "BANG!" Pop Bubble */}
              <g
                transform={`translate(${70 + flashScale * 40}, -55) rotate(${flashScale * -10}) scale(${cl(
                  flashScale * 1.3
                )})`}
              >
                <text
                  x="0"
                  y="0"
                  textAnchor="middle"
                  fontFamily="Arial Black"
                  fontWeight="900"
                  fontSize="46"
                  fill="#ffffff"
                  stroke={OUT}
                  strokeWidth="12"
                  paintOrder="stroke fill"
                  letterSpacing="2"
                >
                  BANG!
                </text>
                <text
                  x="0"
                  y="0"
                  textAnchor="middle"
                  fontFamily="Arial Black"
                  fontWeight="900"
                  fontSize="46"
                  fill="#ff2200"
                  letterSpacing="2"
                >
                  BANG!
                </text>
              </g>
            </g>
          )}

          {/* Drifting Smoke Puffs */}
          {smokeProgress > 0 && smokeProgress < 1 && (
            <g transform="translate(240, -25)">
              {/* Smoke Puff 1 */}
              {smokeProgress < 0.6 && (
                <circle
                  cx={smokeProgress * 180}
                  cy={-15 - smokeProgress * 50}
                  r={15 + smokeProgress * 35}
                  fill="#e5e9ee"
                  stroke={OUT}
                  strokeWidth="7"
                  opacity={cl((0.6 - smokeProgress) * 2.5)}
                />
              )}
              {/* Smoke Puff 2 */}
              {smokeProgress > 0.15 && smokeProgress < 0.85 && (
                <circle
                  cx={40 + (smokeProgress - 0.15) * 140}
                  cy={-30 - (smokeProgress - 0.15) * 70}
                  r={12 + (smokeProgress - 0.15) * 40}
                  fill="#d0d7e2"
                  stroke={OUT}
                  strokeWidth="6"
                  opacity={cl((0.85 - smokeProgress) * 2)}
                />
              )}
              {/* Lingering Barrel Tip Smoke Curl */}
              {smokeProgress >= 0.35 && (
                <g opacity={cl((1 - smokeProgress) * 1.8)}>
                  <path
                    d={`M 0 -5 Q ${12 + Math.sin(t / 4) * 10} ${-25 - (smokeProgress - 0.35) * 50} ${
                      Math.sin(t / 5) * 15
                    } ${-55 - (smokeProgress - 0.35) * 75}`}
                    fill="none"
                    stroke="#bcc6d4"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={Math.sin(t / 5) * 15}
                    cy={-58 - (smokeProgress - 0.35) * 75}
                    r="11"
                    fill="#cfd7e3"
                    stroke={OUT}
                    strokeWidth="5"
                  />
                </g>
              )}
            </g>
          )}
        </g>
      </g>
    );
  },
};

export default prop;