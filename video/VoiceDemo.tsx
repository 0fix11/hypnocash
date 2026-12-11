// Test: Tim erzählt mit Kokoro-Stimme, Mund synchron zu words.json, Untertitel Wort für Wort.
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Bruno, Tim } from "./characters/Cast";
import { blink, breathe, ease, swing } from "./characters/animate";
import { Words, mouthAt, wordIndexAt } from "./characters/lipsync";
import data from "../public/voice-demo/words.json";

const words = (data as Words).words;
export const voiceDemoFrames = Math.ceil((data as Words).duration * 30) + 20;

/** Startzeit (s) des ersten Worts, das mit `w` beginnt */
const at = (w: string) => words.find((x) => x.word.toLowerCase().startsWith(w))?.start ?? 0;

export const VoiceDemo: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const fJaws = at("jaws") * fps, fSank = at("sank") * fps;

  const point = ease(f, fJaws - 6, fJaws + 4, 0, 1) - ease(f, fJaws + 30, fJaws + 40, 0, 1);
  const tim = {
    expr: f > fSank ? ("shocked" as const) : ("smug" as const),
    mouth: mouthAt(words, t),
    blink: blink(f, 1),
    point: point > 0.5,
    gaze: [0.4, 0] as [number, number],
    rot: { arm_back: -125 * point, head: swing(f, 3, 70) + ease(f, fSank, fSank + 8, 0, -8), tail: swing(f, 10, 50) },
    shift: { head: [0, breathe(f, 1)] as [number, number] },
  };
  const scare = ease(f, fSank, fSank + 8, 0, 1);
  const bruno = {
    expr: scare > 0.5 ? ("shocked" as const) : ("smug" as const),
    blink: blink(f, 2),
    gaze: [-0.8, 0] as [number, number],
    rot: { body: swing(f, 2.5, 60, 2), head: -swing(f, 3, 60, 2), arm_l: 60 * scare, forearm_l: 80 * scare, arm_r: -60 * scare, forearm_r: -80 * scare, ear_l: -20 * scare, ear_r: 20 * scare },
    shift: { body: [0, -20 * (ease(f, fSank, fSank + 5, 0, 1) - ease(f, fSank + 5, fSank + 12, 0, 1))] as [number, number], head: [0, breathe(f, 2)] as [number, number] },
  };

  // Untertitel: Dreiergruppe um das aktuelle Wort, aktuelles Wort rot
  const i = wordIndexAt(words, t);
  const g = Math.max(0, Math.floor(i / 3) * 3);
  return (
    <AbsoluteFill style={{ background: "#FFF6E5" }}>
      <Audio src={staticFile("voice-demo/voice.wav")} />
      <div style={{ position: "absolute", top: 260, width: "100%", textAlign: "center", fontFamily: "Arial Black, sans-serif", fontSize: 84, lineHeight: 1.1, padding: "0 60px" }}>
        {i >= 0 &&
          words.slice(g, g + 3).map((w, k) => (
            <span key={g + k} style={{ color: g + k === i ? "#C0392B" : "#161616" }}>
              {w.word.toUpperCase()}{" "}
            </span>
          ))}
      </div>
      <div style={{ position: "absolute", bottom: 160, width: "100%", display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
        <Tim pose={tim} size={520} />
        <Bruno pose={bruno} size={420} />
      </div>
    </AbsoluteFill>
  );
};
