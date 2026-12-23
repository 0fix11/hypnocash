// Schnitt-Tempo nach der Stimme (ofix 23.12.: „wo sind die schnellen cuts, mehr Perspektiven und mehr Detail“).
// fillCuts(story): Aus den echten Wortzeiten jede Einstellung teilen, bis der Schnitt im Mittel <= 2,0 s und nie > 3 s liegt (Raiders: 1,9 s).
// Rein im Code, kein KI-Aufruf. Neue Einstellungen bekommen auto: true und die Schnittzeit t (Sekunden ab Clip-Anfang).
//   npx tsx pipeline/cuts.ts <story.json> [--write]   -> Mittel/längste Einstellung vorher/nachher
import { readFileSync, writeFileSync } from "node:fs";
import type { Story, Scene, ScriptedShot } from "./story-schema";

type Word = { word: string; start: number; end: number };
type Shot = ScriptedShot & { t?: number; auto?: boolean };
const LEAD = 8 / 30, MIN = 0.8; // wie StoryVideo: Stimme setzt nach 8 Frames ein, kürzere Schnitte werden zusammengelegt

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
/** Szenenlänge in s (wie frames() in StoryVideo für mode you/cast; sonst +0,45 s) */
const sceneLen = (story: Story, words: Word[], duration: number, pause = false) =>
  LEAD + (story.mode === "you" || story.mode === "cast" ? (pause ? duration : Math.min(duration, (words.at(-1)?.end ?? duration) + 0.3)) : duration + 0.45);

/** Schnittzeiten der Einstellungen (s ab Szenenanfang): erste bei 0, sonst am Stichwort; doppelte Wörter: nächstes Vorkommen nach dem letzten Schnitt */
const cutTimes = (shots: Shot[], words: Word[]) => {
  const out: number[] = [];
  let after = -1;
  shots.forEach((s, k) => {
    if (k === 0) { out.push(0); return; }
    let t = s.t;
    if (t === undefined) {
      const w = words.find((x) => norm(x.word) === norm(s.cue) && x.start > after) ?? words.find((x) => norm(x.word) === norm(s.cue));
      t = w ? w.start : (out.at(-1) ?? 0) + 1;
    }
    after = t;
    const at = LEAD + t - 0.1;
    if (at - (out.at(-1) ?? 0) < MIN) return; // StoryVideo legt zu kurze zusammen
    out.push(at);
  });
  return out;
};
const lengths = (cuts: number[], len: number) => cuts.map((c, i) => (cuts[i + 1] ?? len) - c);

/** Zielwerte nach Spannung: Steigerung schneller, Höhepunkt harte kurze Schnitte, Wende mit kurzem Halt davor */
// Ziel gesamt 1,8–2,0 s (Raiders 1,9 s): Ruhe am Anfang und in Wende/Twist, schnell nur in Steigerung (1,5 s) und Höhepunkt (1,3 s)
const target = (beat?: string) => (beat === "payoff" ? { mean: 1.45, max: 2.4 } : beat === "escalation" ? { mean: 1.75, max: 2.5 } : beat === "complication" ? { mean: 2.0, max: 2.7 } : { mean: 2.6, max: 3.0 });

/** Nächste Einstellung: immer andere Größe/Art als davor, reihum Gesicht, Reaktion, Detail, über die Schulter, eigene Sicht */
const nextShot = (scene: Scene, prev: Shot, k: number, beat?: string, recent: Shot[] = [prev]): Omit<Shot, "cue"> => {
  const cast = scene.cast.map((c) => c.who);
  const props = scene.props ?? [];
  const lead = (prev.on && cast.includes(prev.on as never) ? prev.on : cast[0]) as Shot["on"];
  const other = (cast.find((w) => w !== lead) ?? lead) as Shot["on"];
    const pool: Omit<Shot, "cue">[] = beat === "payoff"
    ? [{ kind: "extreme", on: lead }, { kind: "reaction", on: other }, { kind: "close", on: other, angle: "low" }, { kind: "medium", on: lead, angle: "low" }]
    : cast.length === 1
    ? // allein: Gesicht, Detail, Rücken mit Statisten (Gegenschuss), ganz nah, Detail 2 – nie zweimal dasselbe
      [
        { kind: "close", on: lead, angle: "side" },
        ...(props.length ? [{ kind: "insert" as const, on: "prop0" as const, angle: "high" as const }] : []),
        { kind: "wide", angle: "reverse" },
        { kind: "extreme", on: lead, angle: "eye" },
        ...(props.length > 1 ? [{ kind: "insert" as const, on: "prop1" as const, angle: "eye" as const }] : []),
        { kind: "medium", on: lead, angle: "low" },
      ]
    : [
        { kind: "close", on: lead, angle: "side" },
        { kind: "reaction" as const, on: other },
        ...(props.length ? [{ kind: "insert" as const, on: "prop0" as const, angle: "high" as const }] : []),
        { kind: "ots" as const, on: other },
        ...(props.length > 1 ? [{ kind: "insert" as const, on: "prop1" as const, angle: "eye" as const }] : []),
        { kind: "medium", on: lead, angle: "low" },
        { kind: "wide", angle: "side" },
      ];
  // dieselbe Kamera (Art + Ziel) erst nach 4 anderen Einstellungen wieder; notfalls nur anders als die direkt davor
  const seen = (c: Omit<Shot, "cue">, list: Shot[]) => list.some((r) => r.kind === c.kind && r.on === c.on);
  for (const list of [recent.slice(-4), [prev]])
    for (let i = 0; i < pool.length; i++) { const c = pool[(k + i) % pool.length]; if (!seen(c, list)) return c; }
  return pool[0];
};

/** Eine Szene: lange Einstellungen an der Wortgrenze nahe der Mitte teilen, bis Mittel und Maximum passen */
const fillScene = (story: Story, scene: Scene, words: Word[], duration: number, nextBeat?: string): Shot[] => {
  const len = sceneLen(story, words, duration, nextBeat === "turn" || nextBeat === "twist");
  const base: Shot[] = ((scene.shots ?? []) as Shot[]).filter((s) => !s.auto).map((s) => ({ ...s }));
  if (!base.length) base.push({ cue: words[0]?.word.replace(/[^\w']/g, "") || "x", kind: "establish", angle: "side" });
  // Stichwörter auflösen (t), damit doppelte Wörter stimmen
  let after = -1;
  base.forEach((s, k) => {
    if (k === 0) { s.t = 0; return; }
    let w = words.find((x) => norm(x.word) === norm(s.cue) && x.start > after);
    // Stimme hat das Wort anders erkannt: Wort an derselben Stelle im Text nehmen (wie cueFrame in StoryVideo)
    if (!w) { const nar = scene.narration.split(/\s+/), i = nar.findIndex((x) => norm(x) === norm(s.cue)); if (i >= 0) w = words[Math.round((i * words.length) / nar.length)]; }
    if (w) { s.t = w.start; after = w.start; }
  });
  base.splice(1, base.length, ...base.slice(1).filter((s) => s.t !== undefined).sort((x, y) => x.t! - y.t!)); // nicht auffindbare Stichwörter: Einstellung fällt weg (sonst 1-s-Rest am Ende)
  const goal = target(scene.beat);
  const hold = nextBeat === "turn" ? 1 : 0; // vor der Wende: letzte Einstellung bleibt stehen (kurzer Halt)
  let shots = base;
  for (let guard = 0; guard < 40; guard++) {
    const cuts = cutTimes(shots, words), ls = lengths(cuts, len);
    const mean = len / cuts.length;
    const order = ls.map((l, i) => [l, i] as const).filter(([l, i]) => !(hold && i === ls.length - 1 && l <= 3)).sort((a, b) => b[0] - a[0]);
    const [l, i] = order[0] ?? [0, 0];
    if (l <= goal.max && mean <= goal.mean) break;
    if (l < 2 * MIN + 0.1) break;
    // Wortgrenze nahe der Mitte der Einstellung, mit Abstand zu beiden Rändern
    // so wenige Stücke wie nötig: bei L > max das erste Stück L/ceil(L/max) lang (sonst Halbieren -> zu viele kurze Schnitte)
    const a = cuts[i], b = cuts[i + 1] ?? len, mid = a + (b - a) / Math.max(2, Math.ceil((b - a) / goal.max));
    const cand = words.filter((w) => LEAD + w.start - 0.1 - a >= MIN && b - (LEAD + w.start - 0.1) >= MIN).sort((x, y) => Math.abs(LEAD + x.start - mid) - Math.abs(LEAD + y.start - mid))[0];
    // keine passende Wortgrenze (lange Pause): mitten in der Pause schneiden, Stichwort = letztes Wort davor
    const tc = cand ? cand.start : mid - LEAD + 0.1;
    const cw = cand ?? [...words].reverse().find((w) => w.start <= tc) ?? words[0];
    if (!cw) break;
    const k = shots.findIndex((_, j) => j > 0 && (shots[j].t ?? Infinity) > tc);
    const at = k < 0 ? shots.length : k;
    const prev = shots[at - 1];
    const ns: Shot = { ...nextShot(scene, prev, at + shots.length, scene.beat, shots.slice(Math.max(0, at - 4), at)), cue: cw.word.replace(/[^\w']/g, ""), t: tc, auto: true };
    shots = [...shots.slice(0, at), ns, ...shots.slice(at)];
  }
  return shots;
};

export const fillCuts = (story: Story): Story => {
  if (!story.voice?.length) return story;
  story.scenes.forEach((s, i) => {
    const v = story.voice![i + 1];
    if (v) s.shots = fillScene(story, s, v.words as Word[], v.duration, story.scenes[i + 1]?.beat) as Scene["shots"];
  });
  return story;
};

/** Messung: Mittel und längste Einstellung über alle Szenen */
export const cutStats = (story: Story) => {
  const all: number[] = [];
  story.scenes.forEach((s, i) => {
    const v = story.voice?.[i + 1];
    if (!v) return;
    const len = sceneLen(story, v.words as Word[], v.duration, ["turn", "twist"].includes(story.scenes[i + 1]?.beat ?? ""));
    const shots = ((s.shots ?? []) as Shot[]).length ? (s.shots as Shot[]) : [{ cue: "", kind: "wide" } as Shot];
    all.push(...lengths(cutTimes(shots, v.words as Word[]), len));
  });
  return { n: all.length, mean: +(all.reduce((a, b) => a + b, 0) / all.length).toFixed(2), max: +Math.max(...all).toFixed(2) };
};

if (process.argv[1]?.endsWith("cuts.ts")) {
  const file = process.argv[2];
  const story = JSON.parse(readFileSync(file, "utf8")) as Story;
  const before = cutStats(story);
  fillCuts(story);
  const after = cutStats(story);
  console.log(`${story.movie}: vorher ${before.n} Einstellungen, Mittel ${before.mean} s, längste ${before.max} s | nachher ${after.n}, Mittel ${after.mean} s, längste ${after.max} s`);
  if (process.argv.includes("--write")) writeFileSync(file, JSON.stringify(story, null, 1));
}
