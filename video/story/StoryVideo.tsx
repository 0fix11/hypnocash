// "The true stories behind famous movies": Hook → Szenen (Figuren + Requisiten spielen nach) → Outro.
// Muss ohne Ton verständlich sein: ganzer Satz im Textfeld, Film-Badge, Requisiten zeigen das Thema.
// Schnitt/Kamera (editing-montage, shot-composition): Hook = Detail-Spannungsbild + J-Cut auf Tim im Close-up;
// jede Szene 2–3 Einstellungen auf Wortgrenzen (Totale/Halbnah/OTS/Detail/Reaktion), harte Schnitte, Parallaxe.
// Bewegungs-Stil: Playful. Ebenen: Figuren/Requisiten (primär), Text (sekundär), Hintergrund-Treiben (ambient).
import React from "react";
import { AbsoluteFill, Easing, Sequence, Series, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction } from "remotion";
import { Audio } from "@remotion/media";
import { Bruno, Pip, Tim, brunoRig, pipRig, timRig } from "../characters/Cast";
import { blink, breathe, swing, viseme } from "../characters/animate";
import { partPoint, type Pose } from "../characters/rig";
import { OUT, type MouthShape } from "../characters/parts";
import { mouthAt, wordIndexAt } from "../characters/lipsync";
import { Background, FLOOR_Y, Use3D, WeatherFront, waterY } from "./Backgrounds";
import { ROULETTE_F, Roulette3D } from "../three/Roulette3D";
import { ACTION_LEN, PICKUP_ARRIVE, PICKUP_LOAD, PropActor, actionFocus, spotAt } from "./Props";
import { Camera, FEET_Y, GAP, OtsForeground, actorSpot, planShots, stage, type Beat, type Shot } from "./Camera";
import { SoundLayer } from "./SoundLayer";
import { cueWord, sceneSeconds, type CastInScene, type PropInScene, type Scene, type Story, type VoiceClip } from "../../pipeline/story-schema";

export const HOOK_S = 3.5;
export const OUTRO_S = 3.5;
const FADE = 0; // harte Schnitte zwischen Szenen (editing-montage: Straight Cut als Standard)
const FONT = "Arial Black, Impact, sans-serif";
const POP = Easing.bezier(0.175, 0.885, 0.32, 1.275); // Signatur-Easing: leichtes Überschwingen

const LEAD = 8; // Frames, bevor die Stimme einsetzt (Figuren springen erst ins Bild)
/** Abschnittslängen: mit Stimme = Sprechdauer + Atempause + Überblendung, ohne Stimme = geschätzte Lesezeit */
const frames = (story: Story, fps: number) => {
  const silent = [HOOK_S, ...story.scenes.map(sceneSeconds), OUTRO_S];
  return silent.map((s, i) => {
    const v = story.voice?.[i];
    if (!v) return Math.round(s * fps);
    const voiced = LEAD + Math.round((v.duration + 0.45) * fps) + FADE;
    return i === 0 || i === silent.length - 1 ? Math.max(Math.round(s * fps), voiced) : voiced;
  });
};

/** Wer spricht die Erzählung? Tim, wenn er mitspielt, sonst wer redet oder zeigt. */
const speakerOf = (cast: CastInScene[]) => (cast.find((c) => c.who === "tim") ?? cast.find((c) => c.action === "talk" || c.action === "point") ?? cast[0])?.who;

const VoiceTrack: React.FC<{ clip?: VoiceClip }> = ({ clip }) =>
  clip ? (
    <Sequence from={LEAD} layout="none">
      <Audio src={staticFile(clip.file)} />
    </Sequence>
  ) : null;

/** Mundform des Sprechers aus den Wort-Zeiten; null = Video hat Stimme, diese Figur schweigt */
const useLip = (clip: VoiceClip | undefined, speaking: boolean): MouthShape | undefined | null => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!clip) return undefined;
  return speaking ? mouthAt(clip.words, (f - LEAD) / fps) : null;
};
export const calculateStoryMetadata: CalculateMetadataFunction<{ story: Story }> = ({ props }) => {
  const f = frames(props.story, 30);
  return { durationInFrames: f.reduce((a, b) => a + b, 0) - FADE * (f.length - 1) + (props.story.roulette !== false ? ROULETTE_F : 0) };
};

/* ---------- Figuren ---------- */
const CHAR = { tim: Tim, bruno: Bruno, pip: Pip };
const SEED = { tim: 1, bruno: 2, pip: 3 };

/** Bezug zur Requisite: ab t0 (Frame des Stichworts) schauen alle hin (dx = Richtung); wer sie hält, hebt sie
 *  auf der Seite zur Bildmitte auf der Pfote hoch (Präsentier-Pose, ganze Szene lang). */
type Side = "L" | "R";
type Look = { t0: number; dx: number; hold?: Side; cue?: number };
const PRESENT: Record<CastInScene["who"], Record<Side, Record<string, number>>> = {
  tim: { R: { arm_back: -100 }, L: { arm_front: 70 } },
  bruno: { R: { arm_r: -100 }, L: { arm_l: 100 } },
  pip: { R: { arm_r: -100 }, L: { arm_l: 100 } },
};
const PAW: Record<CastInScene["who"], Record<Side, [string, [number, number]]>> = {
  tim: { R: ["arm_back", [264, 486]], L: ["arm_front", [136, 486]] },
  bruno: { R: ["forearm_r", [327, 510]], L: ["forearm_l", [73, 510]] },
  pip: { R: ["arm_r", [262, 536]], L: ["arm_l", [138, 536]] },
};
const RIG = { tim: timRig, bruno: brunoRig, pip: pipRig };
const sideOf = (x: number): Side => (x <= 540 ? "R" : "L"); // Arm zur Bildmitte heben, nie aus dem Bild

const posePlan = (c: CastInScene, f: number, fps: number, lip?: MouthShape | null, look?: Look): Pose => {
  const s = SEED[c.who];
  const t0 = look ? look.t0 / fps : 0.3; // Schreck kommt beim Stichwort, nicht irgendwann
  // ohne Stimme: zufällige Mundformen; mit Stimme: nur der Sprecher bewegt den Mund, synchron
  const talk = lip === undefined ? viseme(f, s) : lip ?? undefined;
  const inT = (sec: number, dur = 0.4) => interpolate(f, [sec * fps, (sec + dur) * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: POP });
  const base: Pose = {
    expr: "smug",
    hat: c.hat,
    outfit: c.outfit,
    glasses: c.glasses,
    blink: blink(f, s),
    rot: { tail: swing(f, 12, 40, s), ear_l: swing(f, 6, 26, s), ear_r: -swing(f, 6, 26, s + 2), body: c.who === "bruno" ? swing(f, 2.5, 60) : 0 },
    shift: { head: [0, breathe(f, s)] },
  };
  if (look && (f >= look.t0 || look.hold)) base.gaze = [Math.sign(look.dx) * 0.9, 0.15];
  const r = base.rot!;
  if (look?.hold) {
    const k = interpolate(f, [look.t0, look.t0 + 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: POP }); // Arm hebt sich mit Überschwingen
    const arm = Object.fromEntries(Object.entries(PRESENT[c.who][look.hold]).map(([id, v]) => [id, v * k]));
    // Gefühl der Rolle bleibt beim Halten sichtbar (z. B. Schreck, wenn die Rechnung wächst)
    const expr = c.action === "shocked" && f >= (look.cue ?? 0) ? "shocked" : c.action === "celebrate" ? "happy" : base.expr;
    return { ...base, expr, mouth: talk, prop: "none", rot: { ...r, ...arm, head: 5 * Math.sign(look.dx) } };
  }
  const gesture = Math.max(0, Math.sin(f / 22));
  switch (c.action) {
    case "talk":
      return { ...base, mouth: talk, rot: { ...r, head: swing(f, 4, 30, s), arm_back: -45 * gesture, arm_r: -50 * gesture, forearm_r: -40 * gesture } };
    case "point": {
      const p = inT(0.4);
      return { ...base, point: p > 0.5, gaze: [0, -1], mouth: talk, rot: { ...r, arm_back: -140 * p, arm_r: -140 * p, forearm_r: -30 * p, head: -4 * p } };
    }
    case "shocked": {
      const p = inT(t0, 0.25);
      const jump = -40 * Math.sin(Math.min(1, Math.max(0, f - t0 * fps) / (0.4 * fps)) * Math.PI);
      return { ...base, expr: "shocked", rot: { ...r, arm_l: 70 * p, forearm_l: 80 * p, arm_r: -70 * p, forearm_r: -80 * p, arm_back: -60 * p, ear_l: -25 * p, ear_r: 25 * p }, shift: { ...base.shift, body: [0, jump] } };
    }
    case "celebrate": {
      const p = inT(0.3);
      return { ...base, expr: "happy", mouth: lip ?? "wide", prop: "none", rot: { ...r, arm_back: -150 * p, arm_front: 40 * p, arm_l: 150 * p, forearm_l: 30 * p, arm_r: -150 * p, forearm_r: -30 * p }, shift: { ...base.shift, body: [0, -Math.abs(Math.sin(f / 9)) * 24 * p] } };
    }
    default:
      return base;
  }
};


const Actor: React.FC<{ c: CastInScene; i: number; n: number; clip?: VoiceClip; speaking?: boolean; gap?: boolean; beats?: Beat[]; hold?: Span; still?: boolean }> = ({ c, i, n, clip, speaking = false, gap = false, beats = [], hold, still = false }) => {
  const lip = useLip(clip, speaking);
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { x, size } = stage(n, gap);
  const side = sideOf(x[i]);
  // Blick: auf die jüngste Handlung (die gerade läuft), vorher auf die erste
  const beat = [...beats].reverse().find((b) => b.frame <= f) ?? beats[0];
  const look: Look | undefined = hold && f >= hold[0] && f < hold[1]
    ? { t0: hold[0], dx: side === "R" ? 1 : -1, hold: side, cue: hold[2] } // schaut auf das, was er hält
    : beat && { t0: beat.frame, dx: beat.at[0] - x[i] };
  const enter = still ? 1 : spring({ frame: f - 6 - i * 4, fps, config: { damping: 13, stiffness: 110 } }); // still: steht schon da (Hook)
  const h = (size * 680) / 440;
  const C = CHAR[c.who];
  return (
    <>
      <div style={{ position: "absolute", left: x[i] - size * 0.32, top: FEET_Y - 22, width: size * 0.64, height: 44, borderRadius: "50%", background: "rgba(0,0,0,0.25)", scale: String(enter) }} />
      <div style={{ position: "absolute", left: x[i] - size / 2, top: FEET_Y - h * 0.92, width: size, translate: `0px ${(1 - enter) * 700}px` }}>
        <C pose={posePlan(c, f, fps, lip, look)} size={size} />
      </div>
    </>
  );
};

/* ---------- Text-Ebene ---------- */
const Slam: React.FC<{ text: string; top: number; size: number; color?: string; delay?: number }> = ({ text, top, size, color = "#FFD23F", delay = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        // Sicherer Rand: links/rechts mindestens 60 px. Einsprung von klein (Pop mit leichtem Überschwingen),
        // nie größer als ~1.1, sonst ragen lange Zeilen beim Einsprung aus dem Bild.
        position: "absolute", top, left: 90, right: 90, textAlign: "center", fontFamily: FONT, fontSize: size, lineHeight: 1.05, color,
        WebkitTextStroke: `${Math.round(size / 8)}px ${OUT}`, paintOrder: "stroke fill",
        scale: String(interpolate(f, [delay, delay + 10], [0.55, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: POP })),
        opacity: interpolate(f, [delay, delay + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        rotate: "-2deg",
      }}
    >
      {text}
    </div>
  );
};

/** Shorts-Untertitel: immer nur 2–4 Wörter (eine Zeile, max. zwei), groß, weiß mit Kontur, gesprochenes Wort gelb.
 *  Kein Kasten, der Figuren verdeckt. Mit Stimme nach echten Wort-Zeiten, sonst geschätzt. */
const Captions: React.FC<{ text: string; seconds: number; clip?: VoiceClip }> = ({ text, seconds, clip }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(/\s+/).filter(Boolean);
  const cur = clip
    ? Math.floor(((wordIndexAt(clip.words, (f - LEAD) / fps) + 1) * words.length) / Math.max(1, clip.words.length)) - 1
    : Math.floor(interpolate(f, [0.5 * fps, (seconds - 1) * fps], [0, words.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  if (cur < 0) return null;
  // Gruppen: höchstens 4 Wörter, nach Satzzeichen neu anfangen
  const groups: number[][] = [[]];
  words.forEach((w, i) => {
    const g = groups[groups.length - 1];
    g.push(i);
    if (g.length >= 4 || /[.,!?;:]$/.test(w)) groups.push([]);
  });
  const k = Math.min(cur, words.length - 1);
  const g = groups.find((x) => x.includes(k))!;
  const since = f - (clip ? Math.round((clip.words[Math.floor((g[0] * clip.words.length) / words.length)]?.start ?? 0) * fps) + LEAD : 0);
  const pop = interpolate(since, [0, 4], [0.8, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: POP });
  return (
    <div
      style={{
        position: "absolute", top: 1365, left: 70, right: 70, textAlign: "center", // über der unteren UI-Zone (9:16: unten ~18 % frei)
        fontFamily: FONT, fontSize: 82, lineHeight: 1.1, color: "#fff", WebkitTextStroke: `14px ${OUT}`, paintOrder: "stroke fill",
        textShadow: `0 8px 0 ${OUT}`, scale: String(pop),
      }}
    >
      {g.map((i) => (
        <span key={i} style={{ color: i === k ? "#FFD23F" : "#fff" }}>
          {words[i]}{" "}
        </span>
      ))}
    </div>
  );
};

/** Kapitel-Tag statt Dauer-Titel: schwarzes Klebeband mit Szenennummer gleitet rein (Playful, ease-out-back),
 *  steht ~1,8 s und fliegt dann nach oben raus, damit das Bild frei wird. Zahlen im Titel zählen groß in Gelb hoch. */
const SceneTag: React.FC<{ text: string; n: number; total: number }> = ({ text, n, total }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const IN = 4, HOLD = Math.round(1.8 * fps);
  const enter = interpolate(f, [IN, IN + 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: POP });
  const exit = interpolate(f, [IN + HOLD, IN + HOLD + 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  if (f < IN || exit >= 1) return null;
  const m = text.match(/^(.*?)(\$?)(\d[\d,]*)(.*)$/);
  // Jahreszahlen (1970s, 2013) nicht hochzählen und nie mit Tausenderkomma schreiben
  const num = m && !(!m[2] && /^(19|20)\d\d$/.test(m[3])) ? Number(m[3].replace(/,/g, "")) : NaN;
  const count = Math.round(num * interpolate(f, [IN + 4, IN + 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }));
  const wobble = Math.sin(f / 14) * 0.6; // Ambient: Band "atmet" leicht
  return (
    <div
      style={{
        position: "absolute", top: 250, left: 60, display: "flex", alignItems: "center", gap: 0, fontFamily: FONT,
        translate: `${(1 - enter) * -700}px ${exit * -160}px`, opacity: 1 - exit, rotate: `${-3 + wobble}deg`,
      }}
    >
      <div style={{ background: "#FFD23F", color: OUT, fontSize: 38, padding: "14px 16px", border: `6px solid ${OUT}`, borderRadius: "14px 0 0 14px" }}>
        {String(n).padStart(2, "0")}<span style={{ fontSize: 22, opacity: 0.6 }}>/{total}</span>
      </div>
      <div
        style={{
          background: OUT, color: "#fff", fontSize: 58, lineHeight: 1, padding: "16px 26px 16px 22px", borderRadius: "0 14px 14px 0",
          boxShadow: `0 10px 0 rgba(0,0,0,0.25)`, maxWidth: 820,
        }}
      >
        {m && !Number.isNaN(num) ? (
          <>
            {m[1]}
            <span style={{ color: "#FFD23F", fontSize: 76 }}>{m[2]}{m[2] || m[3].includes(",") ? count.toLocaleString("en-US") : count}</span>
            {m[4]}
          </>
        ) : (
          text
        )}
      </div>
    </div>
  );
};

/** Fortschritt als Filmstreifen oben: Perforation + gelbe Füllung, Filmtitel klein im Streifen (ersetzt das Badge links oben) */
const FilmStrip: React.FC<{ story: Story }> = ({ story }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = f / durationInFrames;
  const holes = Array.from({ length: 28 }, (_, i) => i);
  return (
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 46, background: OUT, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: `${p * 100}%`, background: "#FFD23F" }} />
      {holes.map((i) => (
        <div key={i} style={{ position: "absolute", top: 6, left: i * 40 + 8 - ((f * 2) % 40), width: 20, height: 9, borderRadius: 3, background: "#FFF6E5", opacity: 0.9 }} />
      ))}
      {holes.map((i) => (
        <div key={`b${i}`} style={{ position: "absolute", bottom: 6, left: i * 40 + 8 - ((f * 2) % 40), width: 20, height: 9, borderRadius: 3, background: "#FFF6E5", opacity: 0.9 }} />
      ))}
      <div style={{ position: "absolute", top: 14, right: 18, fontFamily: FONT, fontSize: 16, letterSpacing: 2, color: "#fff", mixBlendMode: "difference" }}>
        {story.movie.toUpperCase()} · {story.year}
      </div>
    </div>
  );
};

/* ---------- Requisiten: Ort, Stichwort, Handlung ---------- */
const placeOf = (p: PropInScene) => p.place ?? "air"; // alte Storys ohne Ort
/** Steht die Haupt-Requisite am Boden oder im Wasser, rücken die Figuren zur Seite, sonst verdecken sie sie in der Totale */
/** Höhepunkt-Requisiten am Boden: volle Größe, frei in der Lücke zwischen den Figuren (nie dahinter) */
const isHero = (p: PropInScene) => placeOf(p) === "ground" && ((p.kind === "car" && p.action === "pickup") || (p.kind === "armor" && p.action === "assemble"));
const hasGap = (scene: Scene) =>
  ["ground", "water"].includes(placeOf((scene.props ?? [])[0] ?? ({} as PropInScene))) || (scene.props ?? []).slice(0, 2).some(isHero);

/** Frame der Szene, an dem Tim das Stichwort sagt (Wort-Zeiten der Stimme; ohne Stimme geschätzt) */
const cueFrame = (scene: Scene, p: PropInScene, clip: VoiceClip | undefined, fps: number) => {
  const cue = cueWord(p.cue);
  const w = clip?.words.find((x) => cueWord(x.word) === cue);
  if (w) return LEAD + Math.round(w.start * fps);
  const words = scene.narration.split(/\s+/);
  const i = words.findIndex((x) => cueWord(x) === cue);
  // Stimme hat das Wort anders erkannt (z. B. "strapped" -> "struck"): Wort an derselben Stelle nehmen
  const same = clip && i >= 0 ? clip.words[Math.round((i * clip.words.length) / words.length)] : undefined;
  if (same) return LEAD + Math.round(same.start * fps);
  return Math.round(((i < 0 ? 0 : i) / 2.1 + 0.5) * fps);
};

/** Pfote der haltenden Figur in Weltkoordinaten (Rig-Punkt nach Präsentier-Pose) */
const handPoint = (scene: Scene, who: CastInScene["who"]): [number, number] => {
  const n = scene.cast.length, i = Math.max(0, scene.cast.findIndex((c) => c.who === who));
  const { x, size } = stage(n, hasGap(scene));
  const side = sideOf(x[i]);
  const [rx, ry] = partPoint(RIG[who], PAW[who][side][0], { rot: PRESENT[who][side] }, PAW[who][side][1]);
  const k = size / 440, top = FEET_Y - ((size * 680) / 440) * 0.92;
  return [x[i] - size / 2 + (rx + 20) * k, top + (ry + 20) * k];
};

/** Weltpunkt der Requisite: Wasserlinie, Bodenlücke zwischen den Figuren, Hand der Figur oder frei */
const anchorOf = (scene: Scene, p: PropInScene, slot: number): [number, number] => {
  const g = GAP[scene.cast.length] ?? GAP[3];
  switch (placeOf(p)) {
    case "water": return [slot ? (g.spot > 540 ? 260 : 820) : g.spot, waterY(scene.setting) ?? 960];
    case "ground":
      if (isHero(p)) return [g.spot, FLOOR_Y + 6]; // Höhepunkt (Auto beim Computer, Rüstung) steht in der Lücke
      return slot ? [g.spot > 540 ? 300 : 800, FLOOR_Y + 120] : [g.spot, FLOOR_Y + 6]; // Unterkante steht auf der Bodenkante
    case "hand": {
      const [x, y] = handPoint(scene, p.holder ?? scene.cast[0].who);
      return [x, y - 55]; // Mitte der Requisite sitzt auf der Pfote
    }
    default: {
      if (p.holder && scene.cast.some((c) => c.who === p.holder)) {
        const a = actorSpot(scene.cast, p.holder, hasGap(scene));
        return [a.x, a.head - 230]; // z. B. Fragezeichen über dem Kopf
      }
      if (p.action === "swing") return [540, 730]; // Farbeimer schwingt am Seil durch die Bildmitte, über den Köpfen
      return slot ? [860, 470] : [540, 600];
    }
  }
};

/** Größe der Requisite: das abholende Auto ist Hauptrequisite (volle Größe), sonst Slot 1 = kleines Extra */
const slotOf = (p: PropInScene, i: number): 0 | 1 => (isHero(p) ? 0 : (i as 0 | 1));

/** Auto holt den Computer ab (pickup): der Computer-Prop verschwindet genau, wenn das Auto ihn selbst zeichnet,
 *  und das Auto bekommt seinen Startpunkt (to), damit der Hüpfer nahtlos dort beginnt. */
const pickupOf = (scene: Scene, clip: VoiceClip | undefined, fps: number) => {
  const props = (scene.props ?? []).slice(0, 2);
  const car = props.findIndex((p) => p.kind === "car" && p.action === "pickup");
  const comp = props.findIndex((p) => p.kind === "computer");
  if (car < 0 || comp < 0) return undefined;
  const [x, y] = anchorOf(scene, props[comp], comp);
  const sp = spotAt(props[comp], comp as 0 | 1, { x, y });
  return { car, comp, hideAt: cueFrame(scene, props[car], clip, fps) + PICKUP_LOAD, to: { x: sp.x, y: sp.y } };
};

/** Wer fängt beim Werfen (fly)? Eine andere Figur, möglichst nicht der Erzähler */
const catcherOf = (scene: Scene, p: PropInScene) => {
  if (p.action !== "fly") return undefined;
  const sp = speakerOf(scene.cast);
  return (scene.cast.find((c) => c.who !== p.holder && c.who !== sp) ?? scene.cast.find((c) => c.who !== p.holder))?.who;
};
/** Ziel beim Werfen: Pfote der fangenden Figur (Mitte der Requisite) */
const flyTo = (scene: Scene, p: PropInScene) => {
  const w = catcherOf(scene, p);
  if (!w) return undefined;
  const [x, y] = handPoint(scene, w);
  return { x, y: y - 55 };
};

/** Alle Requisiten-Handlungen einer Szene, nach Stichwort sortiert: jede bekommt ihren eigenen Schnitt */
const beatsOf = (scene: Scene, clip: VoiceClip | undefined, fps: number): Beat[] =>
  (scene.props ?? []).slice(0, 2).map((p, i) => {
    const [x, y] = anchorOf(scene, p, i);
    const to = flyTo(scene, p);
    const c = actionFocus(p, { x, y }, 0, slotOf(p, i), fps, to); // Mitte der Requisite zu Beginn der Handlung
    const catcher = catcherOf(scene, p);
    const show = [placeOf(p) === "hand" ? p.holder : undefined, catcher].filter(Boolean) as CastInScene["who"][];
    // Schwingen und Werfen gehen quer durchs Bild: Totale, damit Werfer, Flug und Fänger ganz drin sind
    const view: Beat["view"] = p.action === "swing" || p.action === "fly" || p.action === "pickup" ? "wide" : placeOf(p) === "hand" && p.action === "appear" ? "medium" : "insert";
    // pickup: Auto fährt schon PICKUP_ARRIVE Frames vor dem Stichwort vor, also Totale ab dann (sonst fährt es durch die Nahaufnahme)
    const early = p.action === "pickup" ? PICKUP_ARRIVE : 0;
    return { frame: cueFrame(scene, p, clip, fps) - early, len: (ACTION_LEN[p.action] ?? 30) + early, at: [isHero(p) && p.action === "assemble" ? x : c.x, c.y] as [number, number], prop: i, view, holder: placeOf(p) === "hand" ? p.holder : undefined, show, hero: isHero(p) };
  }).sort((a, b) => a.frame - b.frame);

/** Wann hält eine Figur etwas in der erhobenen Pfote? [von, bis, Stichwort-Frame]
 *  appear: ab dem Stichwort; fly: Werfer bis kurz nach dem Wurf, Fänger ab dem Fangen; sonst die ganze Szene. */
type Span = [number, number, number];
const holdSpan = (scene: Scene, who: CastInScene["who"], clip: VoiceClip | undefined, fps: number): Span | undefined => {
  for (const p of (scene.props ?? []).slice(0, 2)) {
    const cue = cueFrame(scene, p, clip, fps), len = ACTION_LEN[p.action] ?? 30;
    if (placeOf(p) === "hand" && p.holder === who) return p.action === "fly" ? [0, cue + 3, cue] : [p.action === "appear" ? Math.max(0, cue - 4) : 0, Infinity, cue];
    if (catcherOf(scene, p) === who) return [cue + len - 6, Infinity, cue];
  }
  return undefined;
};

/** Kamera folgt der Handlung (sinkender Hai, fliegendes Drehbuch, wachsende Rechnung) */
const followAt = (scene: Scene, shot: Shot, f: number, clip: VoiceClip | undefined, fps: number): [number, number] | undefined => {
  if (shot.kind !== "insert" || shot.beat === undefined) return undefined;
  const p = (scene.props ?? [])[shot.beat];
  if (!p) return undefined;
  const [x, y] = anchorOf(scene, p, shot.beat);
  const c = actionFocus(p, { x, y }, f - cueFrame(scene, p, clip, fps), slotOf(p, shot.beat), fps, flyTo(scene, p));
  return [isHero(p) && p.action === "assemble" ? x : c.x, c.y]; // Rüstung: Kamera bleibt mittig drauf, fährt nur mit nach oben
};

/** Requisiten einer Ebene: Wasser gehört zur Hintergrund-Ebene (Parallaxe passt zum Meer), Hand vor den Figuren, Rest dahinter */
const SceneProps: React.FC<{ scene: Scene; clip?: VoiceClip; layer: "bg" | "back" | "front"; shot?: Shot; start0?: boolean }> = ({ scene, clip, layer, shot, start0 }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {(scene.props ?? []).slice(0, 2).map((p, i) => {
        const place = placeOf(p);
        const want = place === "water" ? "bg" : place === "hand" || (place === "air" && p.holder) ? "front" : "back";
        if (want !== layer) return null;
        // Boden/Luft nur in Totale und Detail (sonst am Rand angeschnitten); Hand immer mit der Figur; Wasser gehört zum Hintergrund
        if (shot && (place === "ground" || place === "air") && !p.holder && shot.kind !== "wide" && shot.kind !== "insert") return null;
        // Hand-Requisite nie ohne die Figur, die sie hält (oder fängt)
        const people = [p.holder, catcherOf(scene, p)];
        if (shot && place === "hand" && shot.kind !== "wide" && !people.some((w) => w && (shot.who === w || shot.show?.includes(w)))) return null;
        const [x, y] = anchorOf(scene, p, i);
        const pu = pickupOf(scene, clip, fps);
        return (
          <PropActor key={i} p={p} slot={slotOf(p, i)} setting={scene.setting} cast={scene.cast} start={start0 ? 0 : cueFrame(scene, p, clip, fps)} anchor={{ x, y }}
            to={pu?.car === i ? pu.to : flyTo(scene, p)} hideAt={pu?.comp === i && !start0 ? pu.hideAt : undefined} />
        );
      })}
    </>
  );
};

/* ---------- Szenen ---------- */
/** Wer ist in der Einstellung zu sehen? Totale: alle. Detail: niemand (nur die Requisite). Sonst nur die Figur im Fokus,
 *  damit keine angeschnittenen Nachbarn am Bildrand stören. */
const inShot = (shot: Shot, who: CastInScene["who"]) => shot.kind === "wide" || (shot.kind !== "insert" && shot.who === who) || !!shot.show?.includes(who);

const current = (shots: Shot[], f: number, dur: number) => {
  let k = 0;
  shots.forEach((sh, i) => { if (sh.from <= f) k = i; });
  return { shot: shots[k], next: shots[k + 1]?.from ?? dur };
};

const StoryScene: React.FC<{ scene: Scene; story: Story; idx: number; dur: number; clip?: VoiceClip }> = ({ scene, story, idx, dur, clip }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const speaker = speakerOf(scene.cast);
  const beats = beatsOf(scene, clip, fps);
  const gap = hasGap(scene);
  const cur = current(planShots(scene, idx, speaker, clip, dur, LEAD, fps, beats), f, dur);
  const follow = followAt(scene, cur.shot, f, clip, fps);
  const shot = follow ? { ...cur.shot, at: follow } : cur.shot;
  const next = cur.next;
  const other = scene.cast.find((c) => c.who !== speaker);
  const sx = speaker ? actorSpot(scene.cast, speaker, gap).x : 540;
  const O = other ? CHAR[other.who] : null;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <VoiceTrack clip={clip} />
      <Camera setting={scene.setting} shot={shot} next={next} cast={scene.cast} gap={gap} bg={<><Background setting={scene.setting} /><SceneProps scene={scene} clip={clip} layer="bg" /></>} fg={<WeatherFront setting={scene.setting} />}>
        <SceneProps scene={scene} clip={clip} layer="back" shot={shot} />
        {scene.cast.map((c, i) => inShot(shot, c.who) && <Actor key={c.who} c={c} i={i} n={scene.cast.length} clip={clip} speaking={c.who === speaker} gap={gap} beats={beats} hold={holdSpan(scene, c.who, clip, fps)} />)}
        <SceneProps scene={scene} clip={clip} layer="front" shot={shot} />
      </Camera>
      {shot.kind === "ots" && other && O && (
        <OtsForeground side={sx < 540 ? "right" : "left"} from={shot.from}>
          <O pose={posePlan({ ...other, action: "idle" }, f, fps, clip ? null : undefined)} size={900} />
        </OtsForeground>
      )}
      {scene.caption && <SceneTag text={scene.caption} n={idx + 1} total={story.scenes.length} />}
      <Captions text={scene.narration} seconds={sceneSeconds(scene)} clip={clip} />
    </AbsoluteFill>
  );
};

/** Hook: erst das Spannungsbild (Detail auf die Requisite, schräg, wackelnd), Tims Stimme läuft schon (J-Cut), dann Schnitt auf Tim im Close-up */
const HookScene: React.FC<{ story: Story; clip?: VoiceClip }> = ({ story, clip }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cut = Math.round(0.85 * fps);
  const ps = story.scenes.find((s) => (s.props ?? []).length) ?? story.scenes[0];
  const hookProp = (ps.props ?? [])[0];
  const hookScene: Scene = { ...ps, props: hookProp ? [{ ...hookProp, cue: "" }] : [] }; // Spannungsbild: nur die Haupt-Requisite, Handlung sofort
  const holder = hookProp && placeOf(hookProp) === "hand" ? hookProp.holder : undefined; // Requisite in der Hand: Halbnah auf die Figur
  const tim: CastInScene[] = [{ who: "tim", role: "Movie Meerkat", hat: "none", action: "talk" }];
  const shake = f < cut ? Math.sin(f * 1.7) * 10 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <VoiceTrack clip={clip} />
      {f < cut ? (
        <div style={{ position: "absolute", inset: 0, translate: `${shake}px ${shake * 0.6}px` }}>
          <Camera setting={ps.setting} shot={holder ? { kind: "medium", from: 0, who: holder, dutch: -5, snap: true } : { kind: "insert", from: 0, at: hookProp ? anchorOf(ps, hookProp, 0) : undefined, dutch: -5, snap: true }} next={cut} cast={ps.cast} gap={hasGap(ps)} bg={<><Background setting={ps.setting} /><SceneProps scene={hookScene} layer="bg" start0 /></>}>
            <SceneProps scene={hookScene} layer="back" start0 />
            {ps.cast.map((c, i) => c.who === holder && <Actor key={c.who} c={c} i={i} n={ps.cast.length} clip={clip} gap={hasGap(ps)} hold={[0, Infinity, 0]} still />)}
            <SceneProps scene={hookScene} layer="front" start0 />
          </Camera>
        </div>
      ) : (
        <Camera setting="studio" shot={{ kind: "close", from: cut, who: "tim", snap: true }} next={cut + 3 * fps} cast={tim} bg={<Background setting="studio" />}>
          <Actor c={tim[0]} i={0} n={1} clip={clip} speaking />
        </Camera>
      )}
      <Slam text={story.hook} top={210} size={78} delay={3} />
      {f >= cut && (
        <div
          style={{
            position: "absolute", top: 1330, left: 0, right: 0, textAlign: "center", fontFamily: FONT, color: "#FFD23F", fontSize: 44,
            WebkitTextStroke: `6px ${OUT}`, paintOrder: "stroke fill",
            scale: String(interpolate(f, [cut, cut + 10], [0.4, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: POP })),
          }}
        >
          {(story as { lang?: string }).lang === "de" ? "DIE WAHRE GESCHICHTE HINTER" : "THE TRUE STORY BEHIND"}
          {/* Filmtitel schrumpft bei langen Namen (min. 64 px, dann Umbruch), damit er im sicheren Rand bleibt (Arial Black ~0.75 em je Großbuchstabe) */}
          <div style={{ fontSize: Math.max(64, Math.min(120, Math.floor(900 / (story.movie.length * 0.75)))), lineHeight: 1, color: "#fff", padding: "0 60px" }}>{story.movie.toUpperCase()}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/** Outro: Tim im Close-up stellt die Frage, dann Rückzug in die Totale, alle jubeln */
const Outro: React.FC<{ story: Story; clip?: VoiceClip; dur: number }> = ({ story, clip, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cast: CastInScene[] = (["bruno", "tim", "pip"] as const).map((w) => ({ who: w, role: w, hat: "none", action: "celebrate" }));
  const wideAt = clip ? LEAD + Math.round(clip.duration * 0.55 * fps) : Math.round(dur * 0.5);
  const shots: Shot[] = [{ kind: "close", from: 0, who: "tim" }, { kind: "wide", from: wideAt }];
  const { shot, next } = current(shots, f, dur);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <VoiceTrack clip={clip} />
      <Camera setting="film_set" shot={shot} next={next} cast={cast} bg={<Background setting="film_set" />}>
        {cast.map((c, i) => inShot(shot, c.who) && <Actor key={c.who} c={c} i={i} n={3} clip={clip} speaking={c.who === "tim"} />)}
      </Camera>
      <Slam text={story.outro} top={230} size={80} color="#fff" />
    </AbsoluteFill>
  );
};

export const StoryVideo: React.FC<{ story: Story }> = ({ story }) => {
  const { fps } = useVideoConfig();
  const segs = frames(story, fps);
  const [hookF, ...rest] = segs;
  const outroF = rest.pop()!;
  return (
    <Use3D.Provider value={story.three !== false}>
    <AbsoluteFill style={{ background: "#000" }}>
      {story.roulette !== false && <Sequence durationInFrames={ROULETTE_F} name="Roulette"><Roulette3D story={story} /></Sequence>}
      <Sequence from={story.roulette !== false ? ROULETTE_F : 0} name="Story">
      <Series>
        <Series.Sequence durationInFrames={hookF} name="Hook">
          <HookScene story={story} clip={story.voice?.[0]} />
        </Series.Sequence>
        {story.scenes.map((s, i) => (
          <Series.Sequence key={i} durationInFrames={rest[i]} name={`Szene ${i + 1}`}>
            <StoryScene scene={s} story={story} idx={i} dur={rest[i]} clip={story.voice?.[i + 1]} />
          </Series.Sequence>
        ))}
        <Series.Sequence durationInFrames={outroF} name="Outro">
          <Outro story={story} clip={story.voice?.[story.scenes.length + 1]} dur={outroF} />
        </Series.Sequence>
      </Series>
      <FilmStrip story={story} />
      <SoundLayer story={story} segs={segs} lead={LEAD} />
      </Sequence>
    </AbsoluteFill>
    </Use3D.Provider>
  );
};
