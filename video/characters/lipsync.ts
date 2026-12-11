// Lippensync aus words.json (Kokoro-Zeitstempel): Buchstabe an der aktuellen Stelle im Wort -> Mundform.
import type { MouthShape } from "./parts";

export type Word = { word: string; start: number; end: number };
export type Words = { voice: string; duration: number; words: Word[] };

const shapeFor = (ch: string): MouthShape =>
  /[mbp]/.test(ch) ? "closed" : /[ouwq]/.test(ch) ? "o" : /[eiy]/.test(ch) ? "wide" : /[a]/.test(ch) ? "open" : /[fv]/.test(ch) ? "smile" : "open";

/** Mundform zur Zeit t (Sekunden); undefined = nicht am Sprechen, Ausdrucks-Mund zeigen */
export const mouthAt = (words: Word[], t: number): MouthShape | undefined => {
  const tq = Math.floor(t * 15) / 15; // max. 15 Wechsel pro Sekunde, sonst flackert der Mund
  const w = words.find((w) => tq >= w.start && tq < w.end);
  if (!w) {
    const next = words.find((w) => w.start > tq);
    const prev = [...words].reverse().find((w) => w.end <= tq);
    return prev && next && next.start - prev.end < 0.35 ? "closed" : undefined; // kurze Pause zwischen Wörtern: Mund zu
  }
  const letters = w.word.toLowerCase().replace(/[^a-z]/g, "") || "a";
  const p = (tq - w.start) / Math.max(0.01, w.end - w.start);
  return shapeFor(letters[Math.min(letters.length - 1, Math.floor(p * letters.length))]);
};

/** Index des Worts, das gerade gesprochen wird (oder zuletzt gesprochen wurde) */
export const wordIndexAt = (words: Word[], t: number) => {
  let i = -1;
  for (let k = 0; k < words.length && words[k].start <= t; k++) i = k;
  return i;
};
