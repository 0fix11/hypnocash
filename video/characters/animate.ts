// Frame-gesteuerte Bewegungs-Bausteine (deterministisch, kein requestAnimationFrame).
import { Easing, interpolate } from "remotion";
import type { MouthShape } from "./parts";

const hash = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** 0 = offen, 1 = zu. Blinzelt etwa alle 2,5 s, je Figur versetzt. */
export const blink = (frame: number, seed = 0, every = 75) => [0.6, 1, 0.6][(frame + seed * 29) % every] ?? 0;

/** Atmen: kleine Auf-ab-Bewegung in Pixeln */
export const breathe = (frame: number, seed = 0) => Math.sin((frame + seed * 11) / 16) * 3;

const VISEMES: MouthShape[] = ["closed", "open", "o", "wide", "open", "smile"];
/** shortcut: zufällige Mundformen alle 3 Frames, später aus words.json (Kokoro/WhisperX) ableiten */
export const viseme = (frame: number, seed = 0): MouthShape => VISEMES[Math.floor(hash(Math.floor(frame / 3) + seed * 101) * VISEMES.length)];

/** Weicher Wert von a nach b zwischen Frame f0 und f1 */
export const ease = (frame: number, f0: number, f1: number, a: number, b: number) =>
  interpolate(frame, [f0, f1], [a, b], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

/** Pendeln, z. B. Schwanz */
export const swing = (frame: number, amp: number, period = 40, seed = 0) => Math.sin(((frame + seed * 7) / period) * Math.PI * 2) * amp;
