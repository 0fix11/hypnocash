// Generische Rig-Laufzeit: eine Figur = Rig-Daten (Teile, Drehpunkte, Grenzen, Ebenen) + Zeichnung pro Teil.
// Transformationen werden entlang der Eltern-Kette zusammengesetzt, gezeichnet wird flach nach Ebene.
import React from "react";
import type { Expr, Hat, MouthShape, Outfit } from "./parts";

export type RigPart = {
  id: string;
  parent?: string;
  layer: number;
  pivot: [number, number]; // im selben Koordinatenraum wie die Zeichnung
  rotation?: [number, number]; // erlaubter Bereich in Grad
  scale?: number; // feste Skalierung um den Drehpunkt (z. B. Comic-Kopf)
};

export type Rig = { character_id: string; rig_type: "svg_rig"; parts: RigPart[] };

export type Pose = {
  expr?: Expr;
  mouth?: MouthShape; // überschreibt den Mund des Ausdrucks (Sprechen)
  gaze?: [number, number]; // -1..1
  blink?: number; // 0 offen .. 1 zu
  hat?: Hat;
  sick?: boolean; // krank: grünlicher Schleier im Gesicht, Schweiß
  frozen?: boolean; // Kälte Stufe 2 (winter_frozen): Eiszapfen, bläulich (Schnitt)
  back?: boolean; // Rückansicht (z. B. Schulter im Gegenschuss): Hinterkopf ohne Gesicht, Kostüm von hinten
  holsterEmpty?: boolean; // Revolver ist gezogen: Holster leer
  glasses?: boolean; // Brille, sitzt im Kopf-Teil und bewegt sich mit
  outfit?: Outfit; // Kostüm; "winter"/"santa" setzen ohne Hut automatisch Mütze bzw. Weihnachtsmütze
  prop?: "mic" | "none";
  point?: boolean;
  rot?: Record<string, number>;
  shift?: Record<string, [number, number]>;
};

export type PartArt = Record<string, React.FC<{ pose: Pose }>>;

const clamp = (v: number, r?: [number, number]) => (r ? Math.min(r[1], Math.max(r[0], v)) : v);

export const partTransform = (rig: Rig, id: string, pose: Pose) => {
  const byId = Object.fromEntries(rig.parts.map((p) => [p.id, p]));
  const out: string[] = [];
  for (let p: RigPart | undefined = byId[id]; p; p = p.parent ? byId[p.parent] : undefined) {
    const [px, py] = p.pivot;
    const a = clamp(pose.rot?.[p.id] ?? 0, p.rotation);
    const [sx, sy] = pose.shift?.[p.id] ?? [0, 0];
    out.unshift(`translate(${px + sx} ${py + sy}) rotate(${a}) scale(${p.scale ?? 1}) translate(${-px} ${-py})`);
  }
  return out.join(" ");
};

export const RigRenderer: React.FC<{ rig: Rig; art: PartArt; pose?: Pose; size?: number; style?: React.CSSProperties }> = ({
  rig,
  art,
  pose = {},
  size = 400,
  style,
}) => (
  <svg viewBox="-20 -20 440 680" width={size} height={(size * 680) / 440} style={{ overflow: "visible", ...style }}>
    {[...rig.parts]
      .sort((a, b) => a.layer - b.layer)
      .map((p) => {
        const Art = art[p.id];
        return Art ? (
          <g key={p.id} transform={partTransform(rig, p.id, pose)}>
            <Art pose={pose} />
          </g>
        ) : null;
      })}
  </svg>
);

/** Weltpunkt (Rig-Koordinaten) eines Punktes auf einem Teil nach der Pose, z. B. die Pfote, damit Requisiten in der Hand liegen */
export const partPoint = (rig: Rig, id: string, pose: Pose, [x, y]: [number, number]): [number, number] => {
  const byId = Object.fromEntries(rig.parts.map((p) => [p.id, p]));
  let px0 = x, py0 = y;
  for (let p: RigPart | undefined = byId[id]; p; p = p.parent ? byId[p.parent] : undefined) {
    const [px, py] = p.pivot;
    const a = (clamp(pose.rot?.[p.id] ?? 0, p.rotation) * Math.PI) / 180;
    const s = p.scale ?? 1;
    const [sx, sy] = pose.shift?.[p.id] ?? [0, 0];
    const dx = (px0 - px) * s, dy = (py0 - py) * s;
    px0 = px + sx + dx * Math.cos(a) - dy * Math.sin(a);
    py0 = py + sy + dx * Math.sin(a) + dy * Math.cos(a);
  }
  return [px0, py0];
};
