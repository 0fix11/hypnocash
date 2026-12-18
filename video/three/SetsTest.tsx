// Prüfbild für die 3D-Sets: Set + Tim und Bruno in der 2D-Totale (Füße auf FEET_Y)
import React from "react";
import { AbsoluteFill } from "remotion";
import { Set3D } from "./Sets3D";
import { Bruno, Tim } from "../characters/Cast";
import { FEET_Y, LAYOUT } from "../story/Camera";
import type { Scene } from "../../pipeline/story-schema";

export const SetsTest: React.FC<{ setting: Scene["setting"] }> = ({ setting }) => {
  const { x, size } = LAYOUT[2], h = (size * 680) / 440;
  return (
    <AbsoluteFill>
      <Set3D setting={setting} />
      {[Tim, Bruno].map((C, i) => (
        <div key={i} style={{ position: "absolute", left: x[i] - size / 2, top: FEET_Y - h * 0.97, width: size }}><C size={size} /></div>
      ))}
    </AbsoluteFill>
  );
};
