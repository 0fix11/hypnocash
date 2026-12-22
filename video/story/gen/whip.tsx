// Von Hand gebaut (Szenerie, Raiders 21.12.2026) im Format der KI-Requisiten. Eigene Gestaltung.
import React from "react";
import { OUT, Part, ell } from "../../characters/parts";
import type { GenProp } from "./types";

const cl = (v: number) => Math.min(1, Math.max(0, v));
const ss = (v: number) => v * v * (3 - 2 * v);

const prop: GenProp = {
  kind: "whip",
  desc: "A long brown leather bullwhip with a wrapped handle; appear = coiled whip held ready, crack = it uncoils in a wide arc and snaps at the tip with a white CRACK! burst.",
  bottom: 150,
  places: ["hand", "ground"],
  actions: { appear: 12, crack: 30 },
  art: (t, act, k) => {
    const on = act === "crack" ? cl(k) : 0;
    const wind = ss(cl(on / 0.3)); // ausholen
    const lash = ss(cl((on - 0.3) / 0.35)); // ausrollen
    const snap = cl((on - 0.62) / 0.25); // Knall
    const back = ss(cl((on - 0.85) / 0.15)); // zurückfallen
    const sway = Math.sin(t / 10) * 3 * (1 - cl(on * 4));
    // Griff unten links, Peitsche als Kurve; ausgerollt reicht sie weit nach rechts
    const hx = -110, hy = 90;
    const reach = 60 + 320 * lash * (1 - 0.35 * back);
    const lift = -140 * wind + 160 * lash - 40 * back;
    const tipX = hx + reach, tipY = hy - 80 + lift * 0.4 - 40 * (1 - lash);
    const c1x = hx + reach * 0.35, c1y = hy - 160 * (1 - lash) - 120 * wind;
    const c2x = hx + reach * 0.75, c2y = tipY + 90 * (1 - lash) - 60 * Math.sin(lash * Math.PI);
    const coiled = on === 0 || lash < 0.02;
    const burst = Math.sin(snap * Math.PI);
    return (
      <g transform={`rotate(${sway} ${hx} ${hy})`}>
        <ellipse cx={0} cy={134} rx={110} ry={14} fill="#000" opacity={0.15} />
        {coiled ? (
          <g>
            {[0, 1, 2].map((i) => <ellipse key={i} cx={10 + i * 6} cy={40 - i * 4} rx={78 - i * 12} ry={60 - i * 10} fill="none" stroke={OUT} strokeWidth={22} />)}
            {[0, 1, 2].map((i) => <ellipse key={`c${i}`} cx={10 + i * 6} cy={40 - i * 4} rx={78 - i * 12} ry={60 - i * 10} fill="none" stroke="#7A4A22" strokeWidth={12} />)}
            <path d="M74 60 Q120 110 150 104" fill="none" stroke={OUT} strokeWidth={14} strokeLinecap="round" />
            <path d="M74 60 Q120 110 150 104" fill="none" stroke="#7A4A22" strokeWidth={6} strokeLinecap="round" />
          </g>
        ) : (
          <g fill="none" strokeLinecap="round">
            <path d={`M${hx} ${hy} C${c1x} ${c1y} ${c2x} ${c2y} ${tipX} ${tipY}`} stroke={OUT} strokeWidth={20} />
            <path d={`M${hx} ${hy} C${c1x} ${c1y} ${c2x} ${c2y} ${tipX} ${tipY}`} stroke="#7A4A22" strokeWidth={10} />
            {lash > 0.2 && <path d={`M${hx + 30} ${hy - 30} C${c1x} ${c1y - 30} ${c2x} ${c2y - 30} ${tipX - 20} ${tipY - 24}`} stroke="#FFFFFF" strokeWidth={5} opacity={0.5 * (1 - snap)} />}
          </g>
        )}
        {/* Griff */}
        <g transform={`rotate(${-30 - 40 * wind + 70 * lash - 30 * back} ${hx} ${hy})`}>
          <Part d={`M${hx - 16} ${hy} L${hx - 12} ${hy + 110} Q${hx} ${hy + 122} ${hx + 12} ${hy + 110} L${hx + 16} ${hy} Z`} fill="#5A3A1E" />
          {[20, 44, 68, 92].map((y) => <path key={y} d={`M${hx - 14} ${hy + y} L${hx + 14} ${hy + y - 10}`} stroke="#3A2410" strokeWidth={5} />)}
          <Part d={ell(hx, hy + 118, 18, 12)} fill="#C9A050" />
        </g>
        {/* Knall an der Spitze */}
        {burst > 0.02 && (
          <g transform={`translate(${tipX} ${tipY})`}>
            <path d={Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, r = (i % 2 ? 40 : 90) * burst; return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join(" ") + " Z"} fill="#FFFFFF" stroke={OUT} strokeWidth={5} />
            <text x={0} y={-100 * burst} textAnchor="middle" fontFamily="Arial Black, Arial" fontWeight={900} fontSize={64 * (0.6 + 0.4 * burst)} fill="#FFD23F" stroke={OUT} strokeWidth={6} paintOrder="stroke">CRACK!</text>
          </g>
        )}
      </g>
    );
  },
};
export default prop;
