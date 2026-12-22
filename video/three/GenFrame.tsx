// Fester Rahmen für KI-gebaute Drehorte (pipeline/build-set.ts): Boden, Himmel rundum, Licht nach Stimmung,
// Filmteam im Gegenschuss (+z) und Statisten. Die KI liefert nur die Szenerie (GenSet.Scenery).
// Freie Zonen (Kameras): |x| < 1,6 bei z −3 bis +3,5; das Filmteam steht bei z +4 bis +6.
import React from "react";
import { B, Key, Snow } from "./Sets3D";
import { Glow, Orb } from "./Dioramas";
import { Crate, DirectorChair, DollyCamera, FilmLight, SkyDome } from "./Crew3D";
import { CREW, Extra, LOCALS, WINTER, type ExtraKind } from "./Extras2D";
import type { GenSet } from "./gen/types";

const LIGHT = {
  day: { hemi: ["#E8F0FF", "#8A7A60", 1.0], key: ["#FFE8C8", 2.2] },
  dusk: { hemi: ["#D6E2F2", "#6A6058", 0.9], key: ["#FFD6A8", 1.4] },
  night: { hemi: ["#5A6E9E", "#1E2230", 0.55], key: ["#B8C8FF", 0.7] },
  indoor: { hemi: ["#FFF4E0", "#6A5A48", 1.15], key: ["#FFF0D8", 1.3] },
} as const;

const SIDE: [number, number, ExtraKind][] = [[-2.6, -2.6, "amazed"], [2.7, -2.8, "point"], [-3.6, -1.4, "watch"], [3.7, -1.2, "recoil"]];
const FAR: [number, number, ExtraKind][] = [[-3.6, -8, "watch"], [-1.8, -8.4, "amazed"], [0.4, -8.2, "point"], [2.2, -8.5, "watch"], [4.0, -8.1, "amazed"]];
const CREW_POS: [number, number, ExtraKind][] = [[-0.4, 5.4, "point"], [1.9, 5.8, "watch"]];

export const genSetC = (g: GenSet): React.FC<{ f: number }> => {
  const C: React.FC<{ f: number }> = ({ f }) => {
    const L = LIGHT[g.mood];
    const look = g.extras === "winter" ? WINTER : g.extras === "crew" ? CREW : LOCALS;
    const S = g.Scenery;
    return (
      <>
        <color attach="background" args={[g.sky[1]]} />
        <fog attach="fog" args={[g.sky[1], g.mood === "indoor" ? 20 : 16, g.mood === "night" ? 45 : 70]} />
        <SkyDome stops={g.sky} />
        <hemisphereLight args={[L.hemi[0], L.hemi[1], L.hemi[2]]} />
        <Key c={L.key[0]} i={L.key[1]} />
        {g.mood === "night" && <><Orb p={[-14, 20, -50]} r={2.4} c="#F4F1E0" e="#F4F1E0" ei={1.4} /><Glow p={[-14, 20, -49]} r={7} c="#C8D4FF" o={0.2} /></>}
        <B p={[0, -0.05, 0]} s={[140, 0.1, 140]} c={g.ground} floor={0} />
        <S f={f} />
        {/* Filmteam im Gegenschuss */}
        <DollyCamera p={[0.9, 0, 4.9]} ry={Math.PI - 0.15} f={f} rails={3} />
        <FilmLight p={[3.4, 0, 5.2]} ry={Math.PI + 0.5} h={2.4} />
        <FilmLight p={[-2.8, 0, 5.0]} ry={Math.PI - 0.5} h={2.2} />
        <DirectorChair p={[-2.0, 0, 4.4]} ry={Math.PI - 0.3} />
        <Crate p={[2.5, 0, 5.8]} ry={0.2} />
        {CREW_POS.map(([x, z, k], i) => <Extra key={`c${i}`} p={[x, 0, z]} kind={k} l={CREW[i]} f={f} i={50 + i} />)}
        {/* Zuschauer seitlich und weiter hinten */}
        {[...SIDE, ...FAR].map(([x, z, k], i) => <Extra key={`e${i}`} p={[x, 0, z]} kind={k} l={look[i % look.length]} f={f} i={60 + i} />)}
        {g.snow && <Snow f={f} n={380} box={[-12, 12, 0, 9, -14, 9]} />}
      </>
    );
  };
  return C;
};
