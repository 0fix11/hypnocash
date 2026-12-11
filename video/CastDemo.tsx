// 6-Sekunden-Test: alle drei Figuren atmen, blinzeln und sprechen nacheinander.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Bruno, Pip, Tim } from "./characters/Cast";
import { blink, breathe, ease, swing, viseme } from "./characters/animate";

export const castDemoFrames = 180;

const Caption: React.FC<{ t: string }> = ({ t }) => (
  <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center", fontFamily: "Arial Black, sans-serif", fontSize: 64, color: "#161616" }}>{t}</div>
);

export const CastDemo: React.FC = () => {
  const f = useCurrentFrame();
  const talking = (a: number, b: number) => f >= a && f < b;
  const b = (s: number) => breathe(f, s);

  const timPoint = ease(f, 30, 42, 0, 1) - ease(f, 70, 82, 0, 1);
  const tim = {
    expr: f < 30 ? ("smug" as const) : ("happy" as const),
    mouth: talking(0, 75) ? viseme(f, 1) : undefined,
    blink: blink(f, 1),
    point: timPoint > 0.5,
    gaze: [0, 0] as [number, number],
    rot: { arm_back: -125 * timPoint, head: ease(f, 0, 20, 0, -6), tail: swing(f, 10, 50) },
    shift: { head: [0, b(1)] as [number, number] },
  };
  // Bruno: wippt immer leicht, beim Satz Hüpfer vor Schreck, "Was?!"-Arme, dann Zeigefinger-Stoß
  const up = ease(f, 84, 94, 0, 1) - ease(f, 112, 122, 0, 1);
  const jump = ease(f, 80, 86, 0, -24) - ease(f, 86, 94, 0, -24);
  const bruno = {
    expr: talking(80, 130) ? ("shocked" as const) : ("smug" as const),
    mouth: talking(84, 126) ? viseme(f, 2) : undefined,
    blink: blink(f, 2),
    gaze: [ease(f, 0, 10, 0, -1) + ease(f, 80, 90, 0, 1), 0] as [number, number],
    rot: {
      body: swing(f, 2.5, 60, 2),
      head: -swing(f, 3, 60, 2) + ease(f, 80, 92, 0, 10) - ease(f, 118, 130, 0, 10),
      arm_l: 60 * up + swing(f, 4, 60),
      forearm_l: 80 * up,
      arm_r: -60 * up - swing(f, 4, 60, 5),
      forearm_r: -80 * up,
      ear_l: swing(f, 6, 24) - 20 * up,
      ear_r: -swing(f, 6, 24, 4) + 20 * up,
    },
    shift: { body: [0, jump] as [number, number], head: [0, b(2)] as [number, number] },
  };
  const pip = {
    expr: talking(130, 180) ? ("happy" as const) : ("smug" as const),
    mouth: talking(134, 178) ? viseme(f, 3) : undefined,
    blink: blink(f, 3),
    gaze: [ease(f, 0, 10, 0, -1), 0] as [number, number],
    rot: {
      ear_l: swing(f, 8, 30) + (talking(130, 140) ? -15 : 0),
      ear_r: swing(f, 8, 30, 3),
      tail: swing(f, 18, 30),
      arm_r: -ease(f, 134, 146, 0, 120),
      head: ease(f, 130, 140, 0, 8),
    },
    shift: { head: [0, b(3)] as [number, number] },
  };

  const line = f < 80 ? "Tim: \"True story!\"" : f < 130 ? "Bruno: \"No way!\"" : "Pip: \"Yes way!\"";
  return (
    <AbsoluteFill style={{ background: "#FFF6E5" }}>
      <Caption t={line} />
      <div style={{ position: "absolute", bottom: 180, width: "100%", display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 10 }}>
        <Bruno pose={bruno} size={380} />
        <Tim pose={tim} size={400} />
        <Pip pose={pip} size={300} />
      </div>
    </AbsoluteFill>
  );
};
