// Von Hand gebaut (Szenerie, Raiders 21.12.2026) im Format der KI-Requisiten. Eigene Gestaltung.
import React from "react";
import { OUT, Part, ell } from "../../characters/parts";
import type { GenProp } from "./types";

const cl = (v: number) => Math.min(1, Math.max(0, v));
const ss = (v: number) => v * v * (3 - 2 * v);
const back = (v: number) => { const c = 1.7; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };

const prop: GenProp = {
  kind: "lunch_box",
  desc: "A dented green tin lunch box packed with food brought from home (tins of beans, a tea tin, a sandwich, a teapot); appear = it pops in, open = the lid springs up and the tins hop out with a little steam from the tea.",
  bottom: 120,
  places: ["hand", "ground"],
  actions: { appear: 14, open: 40 },
  art: (t, act, k) => {
    const on = act === "open" ? cl(k) : act === "appear" ? 0 : 0;
    const lid = ss(cl(on / 0.3));
    const items = cl((on - 0.2) / 0.6);
    const hop = (i: number) => { const v = cl(items * 1.6 - i * 0.22); return v <= 0 ? 0 : back(v); };
    const steam = cl((on - 0.6) / 0.4);
    const BOX = "#4E7A52";
    return (
      <g>
        <ellipse cx={0} cy={116} rx={150} ry={14} fill="#000" opacity={0.16} />
        {/* Inhalt hinter der Vorderwand: hüpft heraus */}
        <g transform={`translate(-80 ${20 - 120 * hop(0)}) rotate(${-14 * hop(0)})`}>
          <Part d="M-34 -50 H34 V50 H-34 Z" fill="#E9E1D0" />
          <rect x={-34} y={-24} width={68} height={40} fill="#C0392B" stroke={OUT} strokeWidth={4} />
          <text x={0} y={4} textAnchor="middle" fontFamily="Arial Black, Arial" fontSize={20} fill="#FFF">BEANS</text>
        </g>
        <g transform={`translate(0 ${10 - 150 * hop(1)})`}>
          <Part d="M-38 -56 H38 V56 H-38 Z" fill="#2E4E8C" />
          <rect x={-38} y={-14} width={76} height={30} fill="#E8C547" stroke={OUT} strokeWidth={4} />
          <text x={0} y={9} textAnchor="middle" fontFamily="Arial Black, Arial" fontSize={22} fill="#161616">TEA</text>
          {steam > 0 && [0, 1, 2].map((i) => <path key={i} d={`M${-16 + i * 16} -62 q-10 -18 0 -34 t0 -34`} fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" opacity={0.85 * Math.sin(steam * Math.PI) } transform={`translate(0 ${-14 * steam - ((t / 3 + i * 6) % 12)})`} />)}
        </g>
        <g transform={`translate(82 ${24 - 110 * hop(2)}) rotate(${16 * hop(2)})`}>
          <Part d="M-44 10 L0 -40 L44 10 Z" fill="#F3E2B8" />
          <path d="M-36 4 L0 -32 L36 4" fill="none" stroke="#6FA34A" strokeWidth={8} />
          <Part d="M-44 10 H44 V22 H-44 Z" fill="#E8D2A0" />
        </g>
        {/* Dose (Wand vorne) */}
        <Part d="M-150 -10 H150 L140 110 H-140 Z" fill={BOX} />
        <path d="M-140 30 H140 M-136 70 H136" stroke="#3A5E3E" strokeWidth={5} />
        <path d="M-60 0 l12 18 l-16 10" stroke="#2F4A32" strokeWidth={5} fill="none" />
        <Part d={ell(0, 46, 42, 22)} fill="#E8E2D4" />
        <text x={0} y={54} textAnchor="middle" fontFamily="Arial Black, Arial" fontSize={20} fill="#161616">LUNCH</text>
        {/* Deckel mit Griff, klappt nach hinten auf */}
        <g transform={`rotate(${-118 * lid} -150 -10)`}>
          <Part d="M-156 -40 Q0 -64 156 -40 L150 -10 H-150 Z" fill="#5E9262" />
          <path d="M-40 -56 Q0 -96 40 -56" fill="none" stroke={OUT} strokeWidth={12} strokeLinecap="round" />
          <path d="M-40 -56 Q0 -96 40 -56" fill="none" stroke="#B9C0C8" strokeWidth={5} strokeLinecap="round" />
        </g>
      </g>
    );
  },
};
export default prop;
