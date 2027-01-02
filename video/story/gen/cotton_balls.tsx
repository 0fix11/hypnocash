import React from "react";
import { OUT, Part, ell } from "../../characters/parts";
import type { GenProp } from "./types";

const cl = (v: number) => Math.min(1, Math.max(0, v));

const COTTON = "#FFFFFF";
const SHADOW = "#D0D0D0";

const prop: GenProp = {
  kind: "cotton_balls",
  desc: "A fluffy pile of white cotton balls on the floor; during stuff the pile shrinks as balls are plucked upward into cheeks.",
  bottom: 120,
  places: ["ground"],
  actions: { appear: 12, stuff: 40 },
  art: (t, act, k) => {
    const idleBob = Math.sin(t / 12) * 2;
    const progress = act === "stuff" ? k : 0;
    const eased = 1 - (1 - progress) ** 3;

    // Base pile positions (cx, cy, rx, ry) - roughly a rounded mound
    const baseBalls = [
      { cx: 0, cy: 40, rx: 48, ry: 36 },
      { cx: -55, cy: 55, rx: 40, ry: 32 },
      { cx: 55, cy: 55, rx: 40, ry: 32 },
      { cx: -20, cy: 10, rx: 36, ry: 30 },
      { cx: 20, cy: 10, rx: 36, ry: 30 },
      { cx: -80, cy: 75, rx: 34, ry: 28 },
      { cx: 80, cy: 75, rx: 34, ry: 28 },
      { cx: 0, cy: -20, rx: 32, ry: 26 },
      { cx: -40, cy: -15, rx: 28, ry: 24 },
      { cx: 40, cy: -15, rx: 28, ry: 24 },
      { cx: -100, cy: 90, rx: 26, ry: 22 },
      { cx: 100, cy: 90, rx: 26, ry: 22 },
    ];

    // Determine which balls remain in pile (removed from top first as progress increases)
    const total = baseBalls.length;
    const removedCount = Math.floor(eased * (total - 3)); // always leave at least 3
    const remaining = baseBalls.slice(0, total - removedCount);

    // Flying balls being "stuffed" - appear only during action
    const flyingBalls = [];
    if (progress > 0) {
      const flyingCount = Math.min(removedCount, 4);
      for (let i = 0; i < flyingCount; i++) {
        const sourceIdx = total - 1 - i;
        if (sourceIdx < 0) continue;
        const source = baseBalls[sourceIdx];
        // Each ball flies up at slightly different timing
        const delay = i * 0.15;
        const localK = cl((progress - delay) / (1 - delay));
        if (localK <= 0) continue;
        const flyEased = localK * localK * (3 - 2 * localK); // smoothstep
        const cx = source.cx + (Math.sin(i) * 60 - source.cx) * flyEased;
        const cy = source.cy + (-200 - source.cy) * flyEased - Math.sin(flyEased * Math.PI) * 30;
        const scale = 1 - 0.3 * flyEased;
        flyingBalls.push({ cx, cy, rx: source.rx * scale, ry: source.ry * scale, opacity: 1 - 0.6 * flyEased });
      }
    }

    return (
      <g transform={`translate(0, ${idleBob})`}>
        {/* Ground shadow */}
        <ellipse cx={0} cy={118} rx={110} ry={14} fill="#000" opacity={0.15} />

        {/* Remaining pile balls */}
        {remaining.map((b, i) => (
          <g key={i}>
            <Part d={ell(b.cx, b.cy + 2, b.rx, b.ry)} fill={SHADOW} />
            <Part d={ell(b.cx, b.cy, b.rx, b.ry)} fill={COTTON} />
            <path d={ell(b.cx - b.rx * 0.3, b.cy - b.ry * 0.3, b.rx * 0.35, b.ry * 0.25)} stroke="#fff" strokeWidth={3} opacity={0.6} fill="none" />
          </g>
        ))}

        {/* Flying balls during stuff action */}
        {flyingBalls.map((b, i) => (
          <g key={i} opacity={b.opacity}>
            <Part d={ell(b.cx, b.cy + 2, b.rx, b.ry)} fill={SHADOW} />
            <Part d={ell(b.cx, b.cy, b.rx, b.ry)} fill={COTTON} />
            <path d={ell(b.cx - b.rx * 0.3, b.cy - b.ry * 0.3, b.rx * 0.35, b.ry * 0.25)} stroke="#fff" strokeWidth={3} opacity={0.6} fill="none" />
            {/* Motion lines */}
            {b.cy < 80 && (
              <path d={`M${b.cx} ${b.cy + b.ry} Q${b.cx + 15} ${b.cy + b.ry + 20} ${b.cx} ${b.cy + b.ry + 40}`} stroke={OUT} strokeWidth={4} opacity={0.5} fill="none" />
            )}
          </g>
        ))}

        {/* Puff indicator at top when stuffing */}
        {progress > 0.35 && (
          <g opacity={cl((progress - 0.35) / 0.2)}>
            <text x={0} y={-40} textAnchor="middle" fontFamily="Arial Black" fontSize={28} fill="#FF6B6B" stroke={OUT} strokeWidth={3} paintOrder="stroke fill">→ cheeks</text>
            <path d="M-20 -30 Q0 -50 20 -30" stroke="#FF6B6B" strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray="8 4" />
          </g>
        )}
      </g>
    );
  },
};

export default prop;