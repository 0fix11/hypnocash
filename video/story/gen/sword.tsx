import React from "react";
import { OUT, Part, ell } from "../../characters/parts";
import type { GenProp } from "./types";

const cl = (v: number) => Math.min(1, Math.max(0, v));
const ss = (v: number) => v * v * (3 - 2 * v);
const star = (x: number, y: number, r: number) =>
  `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`;

const prop: GenProp = {
  kind: "sword",
  desc: "A showy villain saber planted in a dirt mound; appear = gentle planted sway, swing = a flashy gold double twirl that ends slamming back with a squash, dust, flying pebbles and a smug glint.",
  bottom: 150,
  places: ["ground", "hand"],
  hand: 2.4, // in der Hand: Griff in der Faust, Klinge nach oben, ohne Erdhügel (Szenerie 21.12.2026)
  actions: { appear: 12, swing: 50 },
  art: (t, act, k, place) => {
    const on = act === "swing" ? cl(k) : 0;
    const sway = Math.sin(t / 12) * 3 * (1 - cl(on * 6));
    const ant = cl(on / 0.12); // wind-up
    const s = cl((on - 0.1) / 0.72); // twirl progress
    const se = ss(s);
    const spd = Math.sin(s * Math.PI); // spin speed envelope
    const drop = cl((on - 0.82) / 0.1); // falling back
    const imp = cl((on - 0.92) / 0.08); // impact / settle
    const lift = 44 * cl(s * 5) * (1 - drop * drop);
    const sq = Math.sin(cl((on - 0.92) / 0.07) * Math.PI); // landing squash
    const ang =
      sway - 20 * Math.sin(ant * Math.PI * 0.5) + 740 * se + 10 * ss(imp) + 8 * Math.sin(imp * 14) * (1 - imp);
    const g = cl((on - 0.93) / 0.07); // finishing glint
    const dd = cl((on - 0.915) / 0.085); // dust
    const qb = cl((on - 0.93) / 0.07); // pebbles
    const holeO = cl(on * 25) * (1 - cl((on - 0.84) / 0.14));
    const rf = cl((s - 0.78) / 0.22); // flourish flash burst
    const arcO = cl(s * 7) * cl((1 - s) * 7); // motion arcs
    const py = -70 - lift;
    const P = Math.PI / 180;
    const arc = (r: number, a: number, sp: number) => {
      const x1 = r * Math.cos(a * P),
        y1 = py + r * Math.sin(a * P);
      const x2 = r * Math.cos((a + sp) * P),
        y2 = py + r * Math.sin((a + sp) * P);
      return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    };
    const SWORD = (
      <>
        <Part d="M-20 -118 L-14 -250 Q0 -262 14 -250 L20 -118 Z" fill="#D7263D" />
        <path
          d="M-16 -150 L16 -164 M-15 -186 L15 -200 M-14 -222 L14 -236"
          stroke="#8F1B2B"
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
        />
        <Part d={ell(0, -268, 26, 26)} fill="#F5A623" />
        <circle cx={0} cy={-268} r={9} fill="#D7263D" stroke={OUT} strokeWidth={4} />
        <Part d="M10 140 Q-16 10 -32 -116 Q0 -136 34 -116 Q54 12 10 140 Z" fill="#DDE6EF" />
        <path d="M4 108 Q-8 10 -12 -100" stroke="#9FB2C4" strokeWidth={5} strokeLinecap="round" fill="none" />
        <path d="M24 -96 Q42 8 10 108" stroke="#fff" strokeWidth={6} opacity={0.55} strokeLinecap="round" fill="none" />
        <Part d="M-130 -174 Q0 -142 130 -174 L130 -142 Q0 -110 -130 -142 Z" fill="#F5A623" />
        <Part d={ell(-130, -158, 16, 16)} fill="#F5A623" />
        <Part d={ell(130, -158, 16, 16)} fill="#F5A623" />
        <path d="M-108 -164 Q-50 -148 -8 -144" stroke="#fff" strokeWidth={5} opacity={0.55} strokeLinecap="round" fill="none" />
        {g > 0.02 && (
          <g>
            <path d={star(8, -34, 30 * g * (1 + 0.12 * Math.sin(t / 3)))} fill="#fff" stroke={OUT} strokeWidth={4} />
            <path d={star(26, -76, 12 * g * (1 + 0.2 * Math.sin(t / 4 + 2)))} fill="#FFD23F" />
          </g>
        )}
      </>
    );
    if (place === "hand") {
      // gehalten: Griffmitte (0,-200) in der Hand, Klinge zeigt nach oben; swing = Ausholen und Hieb
      const cut = act === "swing" ? cl(k) : 0;
      const a = -35 * ss(cl(cut / 0.35)) + 120 * ss(cl((cut - 0.35) / 0.3)) - 85 * ss(cl((cut - 0.7) / 0.3));
      return (
        <g transform={`rotate(${(a + Math.sin(t / 14) * 3).toFixed(2)}) rotate(180) translate(0 200)`}>
          {cut > 0.35 && cut < 0.8 && <path d="M-200 -260 A300 300 0 0 1 200 -260" transform="rotate(180) translate(0 -200)" fill="none" stroke="#fff" strokeWidth={14} opacity={0.5} strokeLinecap="round" />}
          {SWORD}
        </g>
      );
    }
    return (
      <g>
        {/* ground shadow */}
        <ellipse cx={0} cy={134} rx={92 - lift * 0.5} ry={16} fill="#000" opacity={0.18 - lift * 0.0015} />
        {/* dirt mound the saber is stuck in */}
        <Part d="M-62 141 Q0 90 62 141 Z" fill="#8A5A33" />
        <path
          d="M-34 124 l-8 -16 M-28 126 l1 -18 M38 124 l8 -15"
          stroke="#5E8C3A"
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
        />
        {holeO > 0.02 && <ellipse cx={9} cy={118} rx={13} ry={6} fill="#4A2E17" opacity={holeO} />}
        {/* flourish flash burst at the end of the twirl */}
        {rf > 0.01 && rf < 1 && (
          <g>
            <circle cx={0} cy={py} r={46 + 150 * (1 - (1 - rf) ** 3)} fill="none" stroke="#FFD23F" strokeWidth={10} opacity={1 - rf} />
            <circle cx={0} cy={py} r={30 + 100 * (1 - (1 - rf) ** 3)} fill="none" stroke="#fff" strokeWidth={5} opacity={0.6 * (1 - rf)} />
            <path d={star(0, py, 120 * Math.sin(rf * Math.PI))} fill="#FFD23F" opacity={0.9 * (1 - rf)} />
          </g>
        )}
        {/* the saber (with landing squash) */}
        <g transform={`translate(0 140) scale(${(1 + 0.1 * sq).toFixed(3)} ${(1 - 0.1 * sq).toFixed(3)}) translate(0 -140)`}>
          <g transform={`translate(0 ${(-lift).toFixed(1)})`}>
            {on > 0.05 && spd > 0.12 && (
              <g opacity={0.18}>
                <g transform={`rotate(${(ang - 26 * spd).toFixed(2)} 0 -70)`}>{SWORD}</g>
              </g>
            )}
            {on > 0.05 && spd > 0.25 && (
              <g opacity={0.09}>
                <g transform={`rotate(${(ang - 52 * spd).toFixed(2)} 0 -70)`}>{SWORD}</g>
              </g>
            )}
            <g transform={`rotate(${ang.toFixed(2)} 0 -70)`}>{SWORD}</g>
          </g>
        </g>
        {/* twirl motion arcs */}
        {arcO > 0.02 && (
          <g strokeLinecap="round" fill="none">
            <path d={arc(118, se * 540 - 40, 46)} stroke="#FFD23F" strokeWidth={9} opacity={arcO} />
            <path d={arc(152, se * 540 + 80, 60)} stroke="#F5A623" strokeWidth={7} opacity={arcO * 0.85} />
            <path d={arc(186, se * 540 + 200, 74)} stroke="#fff" strokeWidth={6} opacity={arcO * 0.7} />
          </g>
        )}
        {/* orbiting sparkles */}
        {s > 0.02 &&
          Array.from({ length: 5 }, (_, i) => {
            const p = cl(s * 1.4 - i * 0.12);
            const pulse = Math.sin(p * Math.PI);
            if (p <= 0 || p >= 1 || pulse <= 0.03) return null;
            const a = (i * 77 + se * 520) * P;
            const rad = 128 + (i % 3) * 42;
            return (
              <path
                key={i}
                d={star(Math.cos(a) * rad, py + Math.sin(a) * rad, (9 + (i % 2) * 5) * (0.7 + 0.3 * pulse))}
                fill={i % 2 ? "#FFD23F" : "#fff"}
                opacity={pulse}
              />
            );
          })}
        {/* landing dust puffs */}
        {dd > 0.02 &&
          [0, 1, 2, 3].map((j) => (
            <circle
              key={j}
              cx={(j % 2 ? 1 : -1) * (36 + 100 * dd * (0.5 + j * 0.25))}
              cy={134 - j * 9 - 16 * dd}
              r={(7 + j * 2.5) * (0.7 + 0.5 * dd)}
              fill="#C9B18A"
              opacity={0.8 * (1 - dd)}
            />
          ))}
        {/* flying pebbles that come to rest on the floor */}
        {qb > 0.02 &&
          [1, -1].map((sd, i) => (
            <Part
              key={i}
              d={ell(sd * (14 + (i ? 74 : 58) * qb), (i ? 139 : 137) - 56 * Math.sin(qb * Math.PI), i ? 7 : 9, i ? 7 : 9)}
              fill="#9C7A50"
            />
          ))}
      </g>
    );
  },
};
export default prop;