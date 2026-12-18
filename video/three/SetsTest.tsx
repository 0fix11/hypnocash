// Prüfbild für die 3D-Sets: Tim und Bruno in der Totale, wie in einer Story-Szene
import React from "react";
import { AbsoluteFill } from "remotion";
import { Use3D } from "./Sets3D";
import { Bruno, Tim } from "../characters/Cast";
import { Camera, FEET_Y, LAYOUT, type ShotKind } from "../story/Camera";
import type { Scene } from "../../pipeline/story-schema";

export const SetsTest: React.FC<{ setting: Scene["setting"]; kind?: ShotKind }> = ({ setting, kind = "wide" }) => {
  const { x, size } = LAYOUT[2], h = (size * 680) / 440;
  return (
    <Use3D.Provider value>
      <AbsoluteFill>
        <Camera setting={setting} shot={{ kind, from: 0, who: "tim" }} next={120} cast={[{ who: "tim" }, { who: "bruno" }] as never} bg={null}>
          {[Tim, Bruno].map((C, i) => (
            <div key={i} style={{ position: "absolute", left: x[i] - size / 2, top: FEET_Y - h * 0.97, width: size }}><C size={size} /></div>
          ))}
        </Camera>
      </AbsoluteFill>
    </Use3D.Provider>
  );
};
