// Ton-Ebene über dem ganzen Story-Video: Musikbett (unter der Stimme abgesenkt) + Soundeffekte an Schnitten und Aktionen.
// Regeln (editing-montage): Whoosh kurz VOR dem Schnitt (zieht ins nächste Bild), Treffer auf dem Bild-Ereignis,
// sparsam (ofix 04.12.2026: "zu viele, zu laut"): leiser Whoosh an Szenenschnitten, Boing höchstens 2x, Fanfare im Outro.
import React from "react";
import { Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { cueWord, type Story } from "../../pipeline/story-schema";

type Cue = { at: number; sfx: string; vol: number };

// Musik-Brief: agents/music-brief.md. Nur noch die ruhige "bed"-Spur ohne Motiv (−16.8 LUFS), Stimme −19.4 LUFS.
// Unter der Stimme 0.095 = ca. 18 dB leiser (18.12.: 2,7 dB mehr Ducking, Stimme klar vorn), in Pausen 0.28 = ca. 8 dB leiser (ofix 09.12.: Musik soll unauffällig sein).
// Das fertige Video wird danach auf −14 LUFS gemastert (pipeline/master.py). DUCK_RAMP = Frames für den Übergang.
const MUSIC_UP = 0.28, MUSIC_DUCK = 0.095, DUCK_RAMP = 10;
// Kanal-Loop "quirky" (ofix 18.12.2026): lauter, wie in der freigegebenen Hörprobe: ca. 12 dB unter Tim, in Pausen ca. 6 dB
const LEVELS: Record<string, readonly [number, number]> = { quirky: [0.74, 0.30] }; // lauter (ofix 21.12., Freigabe-Seite "bei jedem Video"): Pausen +6 dB, unter der Stimme +4 dB (ca. 8 dB unter Tim)

const MAX_BOINGS = 2;

// Musik pro Video: story.music ("adventure" = Standard, "christmas" = Weihnachten, "tense" = Spannung mit Erleichterung, "epic" = Weltraum), Dateien aus pipeline/sfx.py
// Seit 18.12.2026 läuft in jedem Video der Kanal-Loop "quirky" (pipeline/music_loop.py); story.music wird nicht mehr beachtet
const musicOf = (_story: Story) => "quirky";

// Requisiten-Aktion -> Soundeffekt, genau auf dem Stichwort (cue) im gesprochenen Satz
// off = Frames nach dem Stichwort, an denen das Ereignis passiert (Werte von der Szenerie-Sitzung, 16.12.)
const PROP_SFX: Record<string, { sfx: string; vol: number; off?: number }> = {
  stamp: { sfx: "stamp", vol: 0.45 }, tear_off: { sfx: "tear_off", vol: 0.35 }, swing: { sfx: "swing", vol: 0.3 }, fly: { sfx: "fly", vol: 0.3 },
  delete: { sfx: "delete", vol: 0.35 }, vanish: { sfx: "vanish", vol: 0.35 }, wrap: { sfx: "wrap", vol: 0.3 }, drive: { sfx: "drive", vol: 0.25 },
  pickup: { sfx: "drive", vol: 0.25, off: -30 }, // Auto fährt 30 Frames vor dem Stichwort vor
  drop: { sfx: "drop", vol: 0.45, off: 16 }, switch_on: { sfx: "switch_on", vol: 0.35 }, slam: { sfx: "slam", vol: 0.45, off: 10 },
  count: { sfx: "count", vol: 0.35 }, deny: { sfx: "stamp", vol: 0.45, off: 6 }, assemble: { sfx: "assemble", vol: 0.4 },
  spray: { sfx: "spray", vol: 0.3 },
  // Requisite:Aktion geht vor reiner Aktion (spill: Flocken knirschen, Geld klimpert, Rest bleibt still)
  "cereal_box:spill": { sfx: "spill", vol: 0.35 }, "money_bag:spill": { sfx: "coins", vol: 0.25 },
};

// Spannungs-Geräusche aus pipeline/sfx.py, die ein Skript per scene.sounds anfordern darf
const TENSION_SFX = new Set(["bells", "knock", "chains", "wind", "door", "glass", "heartbeat", "lights_out", "stamp", "slam", "count", "swoosh", "gunshot", "crowd", "traffic", "burp", "camera", "phone", "crickets", "train", "ice", "steps_snow", "riser", "thud", "hum"]);

/** Alle Soundeffekte mit absoluten Frames. segs = Länge jedes Abschnitts (Hook, Szenen, Outro). */
export const planCues = (story: Story, segs: number[], fps: number, lead: number): Cue[] => {
  const starts = segs.map((_, i) => segs.slice(0, i).reduce((a, b) => a + b, 0));
  const cues: Cue[] = [];
  // Hook: ein Treffer auf den Titel
  cues.push({ at: 2, sfx: "boom", vol: 0.3 });
  let boings = 0;
  story.scenes.forEach((sc, i) => {
    const s = starts[i + 1];
    cues.push({ at: s - 6, sfx: "whoosh", vol: 0.12 });
    if (sc.cast.some((c) => c.action === "shocked") && boings < MAX_BOINGS) {
      boings++;
      cues.push({ at: s + Math.round(0.3 * fps), sfx: "boing", vol: 0.2 });
    }
  });
  // Requisiten: Effekt auf dem Wort, bei dem die Requisite handelt
  story.scenes.forEach((sc, i) => {
    const clip = story.voice?.[i + 1];
    for (const p of sc.props ?? []) {
      const fx = PROP_SFX[`${p.kind}:${p.action}`] ?? PROP_SFX[p.action as string];
      const w = fx && clip?.words.find((x) => cueWord(x.word) === cueWord(p.cue ?? ""));
      if (fx && w) cues.push({ at: starts[i + 1] + lead + Math.round(w.start * fps) + (fx.off ?? 0), sfx: fx.sfx, vol: fx.vol });
    }
  });
  // Geräusch-Sätze (Storytelling 21.12.): scene.sounds = [{ sfx, cue }] -> Effekt auf dem Wort ("Glocken. Ganz nah.")
  story.scenes.forEach((sc, i) => {
    const clip = story.voice?.[i + 1];
    const used = new Set<object>(); // gleiches Stichwort zweimal ("Hit. Wait. Click. Hit.") -> nächstes Vorkommen
    for (const s of (sc as { sounds?: { sfx: string; cue: string; vol?: number }[] }).sounds ?? []) {
      const w = clip?.words.find((x) => !used.has(x) && cueWord(x.word) === cueWord(s.cue ?? ""));
      if (w) used.add(w);
      if (w && TENSION_SFX.has(s.sfx)) cues.push({ at: starts[i + 1] + lead + Math.round(w.start * fps), sfx: s.sfx, vol: s.vol ?? 0.35 });
    }
  });
  // Spannung automatisch aus beat (ofix 23.12.): Herzschlag in der Steigerung, steigender Klang bis zur Wende, Schlag auf der Auflösung
  story.scenes.forEach((sc, i) => {
    const first = story.voice?.[i + 1]?.words[0];
    const at = starts[i + 1] + (first ? lead + Math.round(first.start * fps) : 0);
    const own = (sc as { sounds?: unknown[] }).sounds?.length; // Autor hat selbst Geräusche gesetzt: nichts dazu
    if (sc.beat === "escalation" && !own) cues.push({ at, sfx: "heartbeat", vol: 0.22 });
    if (sc.beat === "turn" || sc.beat === "twist") cues.push({ at: starts[i + 1] - Math.round(4 * fps), sfx: "riser", vol: 0.25 });
    if (sc.beat === "payoff") cues.push({ at, sfx: "boom", vol: 0.35 });
  });
  // Outro: Whoosh hinein, Schlussakkord der Musik (Cue M02), wenn alle in der Totale feiern; der Loop blendet davor aus
  const o = starts[starts.length - 1];
  const oClip = story.voice?.[segs.length - 1];
  cues.push({ at: o - 6, sfx: "whoosh", vol: 0.12 }, { at: o + (oClip ? lead + Math.round(oClip.duration * 0.55 * fps) : Math.round(segs[segs.length - 1] / 2)), sfx: "button", vol: 0.6 });
  return cues.filter((c) => c.at >= 0);
};

/** Musik fällt kurz vor der Wende weg (0,5 s vor der turn/twist-Szene) und kommt nach höchstens 2,5 s (spätestens mit der nächsten Szene) zurück */
export const musicDrops = (story: Story, segs: number[], fps: number) => {
  const starts = segs.map((_, i) => segs.slice(0, i).reduce((a, b) => a + b, 0));
  return story.scenes.flatMap((sc, i) => (sc.beat === "turn" || sc.beat === "twist" ? [[starts[i + 1] - Math.round(0.5 * fps), Math.min(starts[i + 2], starts[i + 1] + Math.round(2.5 * fps))] as const] : []));
};

/** Zeiträume (absolute Frames), in denen Tim spricht */
const voiceSpans = (story: Story, segs: number[], fps: number, lead: number) =>
  (story.voice ?? []).flatMap((v, i) => {
    if (!v.words.length) return [];
    const s = segs.slice(0, i).reduce((a, b) => a + b, 0) + lead;
    return [[s + v.words[0].start * fps, s + v.words[v.words.length - 1].end * fps] as const];
  });

const Music: React.FC<{ spans: (readonly [number, number])[]; drops: (readonly [number, number])[]; end: number; cue: string }> = ({ spans, drops, end, cue }) => {
  const f = useCurrentFrame();
  // Abstand zum nächsten Sprech-Abschnitt -> weich zwischen "oben" und "abgesenkt"
  const d = Math.min(...spans.map(([a, b]) => (f < a ? a - f : f > b ? f - b : 0)), Infinity);
  const x = Math.min(1, d / DUCK_RAMP); // 0 = Tim spricht, 1 = Pause
  const [up, duck] = LEVELS[cue] ?? [MUSIC_UP, MUSIC_DUCK];
  const gap = Math.min(...drops.map(([a, b]) => (f < a ? a - f : f > b ? f - b : 0)), Infinity); // 0 = Musik weg (Wende)
  const level = Math.min(1, gap / 6) * (duck + (up - duck) * x) * interpolate(f, [0, 20, end - 12, end + 2], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <Audio src={staticFile(`music/${cue}-bed.wav`)} loop volume={level} />;
};

export const SoundLayer: React.FC<{ story: Story; segs: number[]; lead: number }> = ({ story, segs, lead }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const cues = planCues(story, segs, fps, lead);
  return (
    <>
      <Music cue={musicOf(story)} spans={voiceSpans(story, segs, fps, lead)} drops={musicDrops(story, segs, fps)} end={cues.find((c) => c.sfx === "button")?.at ?? durationInFrames} />
      {cues.map((c, i) => (
        <Sequence key={i} from={c.at} layout="none" name={`SFX ${c.sfx}`}>
          <Audio src={staticFile(`sfx/${c.sfx}.wav`)} volume={c.vol} />
        </Sequence>
      ))}
    </>
  );
};
