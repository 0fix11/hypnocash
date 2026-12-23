// "The true stories behind famous movies": Hook → Szenen (Figuren + Requisiten spielen nach) → Outro.
// Muss ohne Ton verständlich sein: ganzer Satz im Textfeld, Film-Badge, Requisiten zeigen das Thema.
// Schnitt/Kamera (editing-montage, shot-composition): Hook = Detail-Spannungsbild + J-Cut auf Tim im Close-up;
// jede Szene 2–3 Einstellungen auf Wortgrenzen (Totale/Halbnah/OTS/Detail/Reaktion), harte Schnitte, Parallaxe.
// Bewegungs-Stil: Playful. Ebenen: Figuren/Requisiten (primär), Text (sekundär), Hintergrund-Treiben (ambient).
import React from "react";
import { ExtrasCtx } from "../three/Extras2D";
import { AbsoluteFill, Easing, Sequence, Series, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction } from "remotion";
import { Audio } from "@remotion/media";
import { Bruno, Pip, Tim, brunoRig, pipRig, timRig } from "../characters/Cast";
import { blink, breathe, swing, viseme } from "../characters/animate";
import { partPoint, type Pose } from "../characters/rig";
import { OUT, type MouthShape } from "../characters/parts";
import { mouthAt, wordIndexAt } from "../characters/lipsync";
import { Background, FLOOR_Y, Use3D, WeatherFront, waterY } from "./Backgrounds";
import { P3, ROULETTE_F, Roulette3D } from "../three/Roulette3D";
import { ACTION_LEN, PICKUP_ARRIVE, PICKUP_LOAD, MirrorCtx, PropActor, actionFocus, spotAt } from "./Props";
import { Camera, FEET_Y, GAP, LIE, OtsForeground, actorSpot, onScreen, planShots, stage, type Beat, type Gesture, type Shot } from "./Camera";
import { has3D } from "../three/Sets3D";
import { SoundLayer } from "./SoundLayer";
import { cueWord, sceneSeconds, type CastInScene, type PropInScene, type Scene, type Story, type VoiceClip } from "../../pipeline/story-schema";
import { GEN_SET_NAMES } from "../three/gen/names";
import { MoodCtx } from "../three/MakeupTrailer3D";
import { QuakeCtx } from "../three/StopMotion3D";
import { GEN } from "./gen";

export const HOOK_S = 3.5;
export const OUTRO_S = 3.5;
const FADE = 0; // harte Schnitte zwischen Szenen (editing-montage: Straight Cut als Standard)
const FONT = "Arial Black, Impact, sans-serif";
const POP = Easing.bezier(0.175, 0.885, 0.32, 1.275); // Signatur-Easing: leichtes Überschwingen

const LEAD = 8; // Frames, bevor die Stimme einsetzt (Figuren springen erst ins Bild)
/** Abschnittslängen: mit Stimme = Sprechdauer + Atempause + Überblendung, ohne Stimme = geschätzte Lesezeit */
export const frames = (story: Story, fps: number) => {
  const silent = [HOOK_S, ...story.scenes.map(sceneSeconds), OUTRO_S];
  const tight = story.mode === "you" || story.mode === "cast"; // Storytelling: Tempo, Pause am Segmentende kürzen (ab letztem Wort)
  return silent.map((s, i) => {
    if (i === silent.length - 1 && !story.outro) return 0; // Prototyp ohne Outro
    const v = story.voice?.[i];
    if (!v) return Math.round(s * fps);
    const pause = ["turn", "twist"].includes(story.scenes[i]?.beat ?? ""); // vor Wende/Twist: Spannungspause der Stimme (Stimme setzt sie ans Clipende) bleibt stehen
    const end = tight && v.words.length && !pause ? Math.min(v.duration, v.words[v.words.length - 1].end + 0.3) : tight ? v.duration : v.duration + 0.45;
    const voiced = LEAD + Math.round(end * fps) + FADE;
    return !tight && (i === 0 || i === silent.length - 1) ? Math.max(Math.round(s * fps), voiced) : voiced;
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
/** Mund: Erzähltext (who fehlt/narrator) bewegt den Mund des Erzählers (speaking), Dialogzeilen nur den der Figur (who) */
const useLip = (clip: VoiceClip | undefined, speaking: boolean, who?: CastInScene["who"]): MouthShape | undefined | null => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!clip) return undefined;
  const mine = clip.words.filter((w) => ((w.who ?? "narrator") === "narrator" ? speaking : w.who === who));
  return mine.length ? mouthAt(mine, (f - LEAD) / fps) ?? null : null;
};
/* ---------- Roulette mit Stimmen (story.intro: Skript, story.introVoice: Stimme) ----------
 * spin läuft ab 0,3 s, während es dreht; reveal startet beim Einrasten (P3), sonst direkt nach spin.
 * Roulette so lang wie nötig, höchstens 6,5 s. Ohne introVoice wie bisher (ROULETTE_F). */
type IntroVoice = { spin?: VoiceClip; reveal?: VoiceClip };
type Intro = { spin?: { who: string; text: string }[]; reveal?: { who: string; text: string } };
const SPIN0 = 9;
export const introPlan = (story: Story, fps = 30) => {
  if (story.roulette === false) return { len: 0 };
  const iv = (story as { introVoice?: IntroVoice }).introVoice;
  if (!iv?.spin && !iv?.reveal) return { len: ROULETTE_F };
  const spinEnd = iv.spin ? SPIN0 + Math.round(iv.spin.duration * fps) : 0;
  const reveal0 = Math.max(P3, spinEnd + 4);
  const end = iv.reveal ? reveal0 + Math.round(iv.reveal.duration * fps) + 8 : reveal0 + 12;
  return { len: Math.min(Math.round(6.5 * fps), Math.max(ROULETTE_F, end)), iv, reveal0 };
};

/** Ein Satz im Roulette: Ton, wortweise Untertitel, Sprecher groß unten angeschnitten (Mund nach Wortzeiten) */
const IntroLine: React.FC<{ clip: VoiceClip; text: string; who: CastInScene["who"]; side: "left" | "right"; cast: CastInScene[] }> = ({ clip, text, who, side, cast }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (f - LEAD) / fps;
  const cur = clip.words.find((w) => t >= w.start - 0.05 && t <= w.end + 0.25)?.who;
  const speaker = (cur && cur !== "narrator" ? cur : who) as CastInScene["who"];
  const C = CHAR[speaker] ?? Tim;
  const lip = useLip(clip, true, speaker);
  const c = cast.find((x) => x.who === speaker) ?? ({ who: speaker } as CastInScene); // Kostüm aus der ersten Szene mit dieser Figur
  const pose = { ...posePlan({ ...c, action: "talk" }, f, fps, lip), prop: "none" as const }; // im Roulette kein Moderatoren-Mikro
  const enter = interpolate(f, [0, 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <>
      <VoiceTrack clip={clip} />
      <div style={{ position: "absolute", bottom: -700, [side]: -150, width: 900, height: 1390, translate: `${(side === "left" ? -1 : 1) * enter * 500}px 0`, rotate: `${side === "left" ? 4 : -4}deg` }}>
        <C pose={pose} size={900} />
      </div>
      <PunchCaptions scene={{ narration: text } as Scene} clip={clip} />
    </>
  );
};

const IntroVoices: React.FC<{ story: Story }> = ({ story }) => {
  const { iv, reveal0 } = introPlan(story);
  const intro = (story as { intro?: Intro }).intro;
  if (!iv) return null;
  const whoOf = (w?: string) => (w && w in CHAR ? w : "tim") as CastInScene["who"];
  const spinText = intro?.spin?.map((l) => l.text).join(" ") ?? iv.spin?.words.map((w) => w.word).join(" ") ?? "";
  const revealText = intro?.reveal?.text ?? iv.reveal?.words.map((w) => w.word).join(" ") ?? "";
  const spinWho = whoOf(intro?.spin?.[0]?.who), revealWho = whoOf(intro?.reveal?.who);
  const cast = story.scenes.flatMap((s) => s.cast);
  return (
    <>
      {iv.spin && <Sequence from={SPIN0 - LEAD} durationInFrames={(reveal0 ?? P3) - SPIN0 + LEAD} name="Roulette spin"><IntroLine clip={iv.spin} text={spinText} who={spinWho} side="right" cast={cast} /></Sequence>}
      {iv.reveal && <Sequence from={(reveal0 ?? P3) - LEAD} name="Roulette reveal"><IntroLine clip={iv.reveal} text={revealText} who={revealWho} side={revealWho === spinWho ? "right" : "left"} cast={cast} /></Sequence>}
    </>
  );
};

export const calculateStoryMetadata: CalculateMetadataFunction<{ story: Story }> = ({ props }) => {
  const f = frames(props.story, 30);
  return { durationInFrames: f.reduce((a, b) => a + b, 0) - FADE * (f.length - 1) + introPlan(props.story).len };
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

const posePlan = (c: CastInScene, f: number, fps: number, lip?: MouthShape | null, look?: Look, act0?: number): Pose => {
  const s = SEED[c.who];
  // Schreck kommt beim Stichwort, nicht irgendwann; mit Drehbuch-Shot (act) genau ab dessen Schnitt
  const t0 = act0 !== undefined ? act0 / fps : look ? look.t0 / fps : 0.3;
  // ohne Stimme: zufällige Mundformen; mit Stimme: nur der Sprecher bewegt den Mund, synchron
  const talk = lip === undefined ? viseme(f, s) : lip ?? undefined;
  const inT = (sec: number, dur = 0.4) => interpolate(f, [sec * fps, (sec + dur) * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: POP });
  const base: Pose = {
    expr: "smug",
    hat: c.hat,
    outfit: c.outfit,
    glasses: c.glasses,
    sick: c.sick,
    ...(c.outfit === "explorer" || (c.role && !/meerkat|host|presenter|moderator/i.test(c.role)) ? { prop: "none" as const } : {}), // in einer Filmrolle kein Moderatoren-Mikro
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
    case "sick": {
      // übel: müde Lider, Kopf hängt und schwankt, leicht eingesunken (Tönung + Schweiß macht Actor)
      const p = inT(t0, 0.5);
      return { ...base, sick: true, expr: "smug", mouth: talk, rot: { ...r, head: (7 + swing(f, 3, 34, s)) * p, ear_l: -12 * p, ear_r: 12 * p }, shift: { ...base.shift, body: [0, 10 * p] } };
    }
    case "sit": // sitzt im Maskenstuhl (Stuhl zeichnet Actor): leicht eingesunken, Kopf ruhig
      return { ...base, sick: c.sick || c.outfit === "grinch_full", mouth: talk, rot: { ...r, head: swing(f, 2, 50, s), arm_back: -10, arm_front: 10 }, shift: { ...base.shift, body: [0, SIT_DY] } };
    case "lie": // liegt am Boden (Actor dreht die Figur), atmet schwer, müde
      return { ...base, sick: true, mouth: talk, rot: { ...r, head: -6 + swing(f, 3, 40, s) }, shift: { ...base.shift, body: [0, 4 * Math.sin(f / 9)] } };
    case "punch_leg": {
      // Faust aufs Bein: holt aus (Vorwegnahme), schlägt zu, zuckt zusammen; alle 16 Frames
      const t = (f - (act0 ?? 0)) % 16, up = t < 6 ? interpolate(t, [0, 6], [0, 1], { easing: Easing.out(Easing.cubic) }) : t < 9 ? interpolate(t, [6, 9], [1, -0.25], { easing: Easing.in(Easing.cubic) }) : interpolate(t, [9, 16], [-0.25, 0]);
      const hit = t >= 9 && t < 13;
      return { ...base, expr: hit ? "shocked" : "smug", sick: c.sick, mouth: hit ? "wide" : talk, rot: { ...r, arm_front: up > 0 ? 65 * up : 150 * up /* holt seitlich aus, schlägt quer aufs Bein */, arm_back: -20 * Math.max(0, up), head: hit ? 8 : -4 * Math.max(0, up), ear_l: hit ? -18 : 0, ear_r: hit ? 18 : 0 }, shift: { ...base.shift, body: [0, hit ? 14 : 0] } };
    }
    case "tongue": {
      // Zunge klebt am Mast (Actor zeichnet Zunge): vorgebeugt zum Mast, Augen weit, zittert, zieht zurück und die Zunge dehnt sich
      const pull = Math.max(0, Math.sin(f / 13)) ** 2; // zieht immer wieder
      const shiver = Math.sin(f * 2.7) * 2.5;
      return { ...base, expr: "shocked", mouth: "wide", gaze: [0.6, 0], sick: c.sick, rot: { ...r, body: 6 - 5 * pull, head: 12 - 6 * pull + shiver * 0.6, arm_front: 25 + 10 * pull, arm_back: -35 - 25 * pull, ear_l: -18, ear_r: 18 }, shift: { ...base.shift, body: [shiver - 18 * pull, 0] } };
    }
    case "animate": {
      // Trickfilmer: vorgebeugt, beide Hände vorsichtig an der kleinen Puppe (Actor zeichnet Puppe + Zungenspitze), Blick nach unten
      const nudge = Math.max(0, Math.sin(f / 9)) ** 3; // winzige Schubser
      return { ...base, expr: "smug", mouth: "closed", gaze: [0.2, 0.9], rot: { ...r, body: 9, head: 16 + swing(f, 1.5, 40, s), arm_front: 38 + 6 * nudge, arm_back: -48 - 6 * nudge, ear_l: -6, ear_r: 6 } };
    }
    case "stand_up": {
      // springt vom Stuhl auf: sitzt, holt Schwung, steht mit Sprung und Überschwingen
      const t = f - (act0 ?? 0);
      const dy = t < 3 ? SIT_DY + 8 * (t / 3) : t < 14 ? interpolate(t, [3, 9, 14], [SIT_DY + 8, -60, 0], { easing: Easing.out(Easing.quad) }) : 0;
      const p = interpolate(t, [3, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return { ...base, expr: t > 3 && t < 20 ? "shocked" : base.expr, mouth: talk, rot: { ...r, arm_back: -130 * p, arm_front: 50 * p, arm_l: 120 * p, arm_r: -120 * p }, shift: { ...base.shift, body: [0, dy] } };
    }
    case "celebrate": {
      const p = inT(0.3);
      return { ...base, expr: "happy", mouth: lip ?? "wide", prop: "none", rot: { ...r, arm_back: -150 * p, arm_front: 40 * p, arm_l: 150 * p, forearm_l: 30 * p, arm_r: -150 * p, forearm_r: -30 * p }, shift: { ...base.shift, body: [0, -Math.abs(Math.sin(f / 9)) * 24 * p] } };
    }
    default:
      return base;
  }
};


/* ---------- Haltungen (motion-design: Vorwegnahme, Aktion, Nachschwingen) ----------
 * k: 0 -> kurz gegen die Richtung (-0,25, 4 Frames) -> Aktion mit Überschwingen (1,12) -> setzt sich (1) -> lebt leicht weiter. */
const gestK = (t: number) => (t < 0 ? 0 : t < 4 ? -0.25 * (t / 4) : t < 10 ? interpolate(t, [4, 10], [-0.25, 1.12], { easing: Easing.out(Easing.cubic) }) : t < 18 ? interpolate(t, [10, 18], [1.12, 1], { easing: Easing.inOut(Easing.sin) }) : 1 + 0.04 * Math.sin(t / 9));
const gesturePose = (p: Pose, g: { kind: Gesture; from: number; dir: number }, f: number): Pose => {
  const t = f - g.from, k = gestK(t), d = g.dir;
  const r = { ...p.rot };
  const sh = { ...p.shift };
  const body = (sh.body ?? [0, 0]) as [number, number];
  const add = (o: Record<string, number>) => { for (const [id, v] of Object.entries(o)) r[id as keyof typeof r] = ((r[id as keyof typeof r] as number) ?? 0) + v * k; };
  switch (g.kind) {
    case "flinch": add({ arm_l: 60, forearm_l: 70, arm_r: -60, forearm_r: -70, head: -8, ear_l: -20, ear_r: 20 }); sh.body = [body[0], body[1] + 18 * k]; return { ...p, rot: r, shift: sh, expr: t > 2 ? "shocked" : p.expr };
    case "recoil": add({ arm_l: 35, forearm_l: 50, arm_r: -35, forearm_r: -50, head: -10 * d, body: -6 * d }); sh.body = [body[0] - 34 * d * k, body[1] + 6 * k]; return { ...p, rot: r, shift: sh, expr: t > 2 ? "shocked" : p.expr };
    case "hunch": add({ head: 14, arm_l: 18, arm_r: -18, ear_l: -14, ear_r: 14 }); sh.body = [body[0], body[1] + 22 * k]; return { ...p, rot: r, shift: sh };
    case "jump": { const air = t < 4 ? 8 * (t / 4) : -64 * Math.sin(Math.min(1, (t - 4) / 12) * Math.PI); add({ arm_l: 120, arm_r: -120, forearm_l: 20, forearm_r: -20, ear_l: -10, ear_r: 10 }); sh.body = [body[0], body[1] + air]; return { ...p, rot: r, shift: sh, expr: "happy" }; }
    case "point": add({ arm_back: -140, arm_r: -140, forearm_r: -30, head: -4 }); return { ...p, rot: r, point: k > 0.5 };
    case "lean": add({ head: 8 * d, body: 5 * d, arm_back: -45, forearm_r: -40 }); sh.body = [body[0] + 16 * d * k, body[1] + 4 * k]; return { ...p, rot: r, shift: sh };
    case "nod": r.head = (r.head ?? 0) + 9 * Math.sin(Math.max(0, t) / 4) * Math.min(1, Math.max(0, t) / 6); return { ...p, rot: r };
    case "shrug": add({ arm_l: 50, forearm_l: -60, arm_r: -50, forearm_r: 60, head: 6 * d, ear_l: 10, ear_r: -10 }); sh.body = [body[0], body[1] - 6 * k]; return { ...p, rot: r, shift: sh };
    case "listen": add({ head: 9 * d, ear_l: -12, ear_r: -12 }); return { ...p, rot: r, gaze: [d * 0.9, 0.1] };
  }
};

const STATUE = "grayscale(1) sepia(1) saturate(2.4) hue-rotate(-14deg) brightness(0.82) contrast(1.25)"; // Bronze
const POLE_DX = 0.3; // Mast steht so weit rechts der Figur (Anteil der Figurbreite), Zunge reicht bis dorthin
const ANIM_PUP: [number, number] = [215, 420]; // Puppe bei "animate" in Rig-Einheiten (vor dem Bauch, auf Handhöhe)
const SIT_DY = 30; // so weit sinkt eine sitzende Figur ein (Rig-Einheiten)
const SEATED = ["sit", "stand_up"];
/** Requisiten, die direkt bei der Hauptfigur stehen und in jeder Einstellung mit im Bild sind (Mast neben dem Gesicht, Thron-Wagen hinter ihr) */
const AT_HERO = new Set(["flagpole", "santa_float"]);
/** Sitzt die Figur auf einem Thron-Wagen? Dann kein Maskenstuhl */
const ThroneCtx = React.createContext(false);
const onThrone = (scene: Scene) => (scene.setting as string) === "nyc_float" || (scene.props ?? []).some((p) => (p.kind as string) === "santa_float");

/** Maskenstuhl hinter (back) bzw. vor (front) der Figur, gleiche Koordinaten wie das Rig */
const ChairArt: React.FC<{ size: number; front: boolean; away?: number }> = ({ size, front, away = 0 }) => (
  <svg viewBox="-20 -20 440 680" width={size} height={(size * 680) / 440} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", translate: `${away * size * 0.9}px 0` }}>
    {front ? (
      <g stroke={OUT} strokeWidth={6} strokeLinejoin="round">
        <rect x={108} y={500} width={184} height={92} rx={18} fill="#7A1E2A" />
        <path d="M118 512 H282" stroke="#9A2E3A" strokeWidth={8} />
        {[86, 288].map((x) => <rect key={x} x={x} y={470} width={26} height={74} rx={10} fill="#C8C8D0" />)}
        <rect x={188} y={588} width={24} height={14} fill="#B8B8C0" />
        <ellipse cx={200} cy={604} rx={88} ry={12} fill="#B8B8C0" />
      </g>
    ) : (
      <g stroke={OUT} strokeWidth={6} strokeLinejoin="round">
        <rect x={124} y={300} width={152} height={220} rx={22} fill="#7A1E2A" />
        <rect x={150} y={232} width={100} height={64} rx={20} fill="#7A1E2A" />
        <rect x={192} y={292} width={16} height={12} fill="#C8C8D0" />
      </g>
    )}
  </svg>
);

const Actor: React.FC<{ c: CastInScene; i: number; n: number; clip?: VoiceClip; speaking?: boolean; gap?: boolean; beats?: Beat[]; hold?: Span; still?: boolean; act0?: number; drawn?: Span; hit?: Reaction; gest?: { kind: Gesture; from: number } }> = ({ c, i, n, clip, speaking = false, gap = false, beats = [], hold, still = false, act0, drawn, hit, gest }) => {
  const lip = useLip(clip, speaking, c.who);
  const f = useCurrentFrame();
  const hop = React.useContext(QuakeCtx).reduce((a, t0) => { const d = f - t0; return d >= 0 && d < 10 ? a - 26 * Math.sin((d / 10) * Math.PI) * Math.exp(-d / 6) : a; }, 0); // hüpft beim Einschlag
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
  const react = reactPose(hit, f, fps);
  const sick = c.action === "sick" ? interpolate(f, [act0 ?? 0, (act0 ?? 0) + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0; // wird grün
  const throne = React.useContext(ThroneCtx);
  const seated = SEATED.includes(c.action) && !throne, lying = c.action === "lie";
  // Kälte (winter/winter_frozen + krank): bläulich statt grün; Statue: Bronze, steht still (kein Atmen, kein Blinzeln)
  const cold = c.outfit === "winter_frozen" ? 2 : c.outfit === "winter" && (c.sick || c.action === "sick") ? 1 : 0;
  const fp = c.outfit === "statue" ? 0 : f;
  const cw: CastInScene = c.outfit === "winter_frozen" ? { ...c, outfit: "winter", sick: true } : c;
  // aufgesprungen: Stuhl bleibt stehen, rutscht ein Stück zur Seite, damit man ihn hinter der Figur sieht
  const chairAway = c.action === "stand_up" ? interpolate(f - (act0 ?? 0), [6, 14], [0, x[i] < 540 ? -0.55 : 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  return (
    <>
      <div style={{ position: "absolute", left: x[i] - size * 0.32, top: FEET_Y - 22, width: size * 0.64, height: 44, borderRadius: "50%", background: "rgba(0,0,0,0.25)", scale: String(enter) }} />
      {seated && <div style={{ position: "absolute", left: x[i] - size / 2, top: FEET_Y - h * 0.92, width: size }}><ChairArt size={size} front={false} away={chairAway} /></div>}
      <div style={{ position: "absolute", left: x[i] - size / 2, top: FEET_Y - h * 0.92, width: size, translate: `${react.dx + (lying ? LIE.dx * h : 0)}px ${(1 - enter) * 700 + react.dy + hop + (lying ? -LIE.dy * size : 0)}px`, rotate: `${react.rot + (lying ? -90 : 0)}deg`, transformOrigin: "50% 92%", filter: c.outfit === "statue" ? STATUE : cold ? `saturate(0.85) hue-rotate(${cold > 1 ? -18 : -8}deg) brightness(1.04)` : sick > 0 ? `sepia(${0.15 * sick}) hue-rotate(${20 * sick}deg) saturate(${1 - 0.15 * sick})` : undefined }}>
        <C pose={{ ...(gest && !look?.hold && !["shocked", "celebrate", "point", "punch_leg", "stand_up", "lie", "sit", "animate"].includes(c.action) /* diese bewegen sich schon selbst */ ? gesturePose({ ...posePlan(cw, fp, fps, c.outfit === "statue" ? undefined : lip, look, act0), ...(cold > 1 ? { frozen: true } : {}) }, { ...gest, dir: x[i] < 540 ? 1 : -1 }, fp) : { ...posePlan(cw, fp, fps, c.outfit === "statue" ? undefined : lip, look, act0), ...(cold > 1 ? { frozen: true } : {}) }), ...(drawn && f >= drawn[0] ? { holsterEmpty: true } : {}) /* Revolver gezogen: Holster leer */ }} size={size} />
      </div>
      {seated && <div style={{ position: "absolute", left: x[i] - size / 2, top: FEET_Y - h * 0.92, width: size }}><ChairArt size={size} front away={chairAway} /></div>}
      {c.action === "tongue" && (() => { // lange rosa Zunge vom Mund bis zum Mast, dehnt sich beim Ziehen
        const pull = Math.max(0, Math.sin((c.outfit === "statue" ? 0 : f) / 13)) ** 2;
        const mx = 236 - 18 * pull * 2.2, my = 262, px = 200 + POLE_DX * 440;
        return (
          <svg viewBox="-20 -20 440 680" width={size} height={h} style={{ position: "absolute", left: x[i] - size / 2, top: FEET_Y - h * 0.92, overflow: "visible", filter: c.outfit === "statue" ? STATUE : undefined }}>
            <path d={`M${mx} ${my - 9} Q${(mx + px) / 2} ${my - 6 - 4 * pull} ${px - 6} ${my - 12} L${px - 4} ${my + 12} Q${(mx + px) / 2} ${my + 10 + 4 * pull} ${mx} ${my + 9} Z`} fill="#F07A9A" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
            <path d={`M${mx + 8} ${my} Q${(mx + px) / 2} ${my + 2} ${px - 10} ${my}`} stroke="#C8506E" strokeWidth={3} fill="none" />
            <ellipse cx={px - 6} cy={my} rx={7} ry={13} fill="#DDEEFF" stroke={OUT} strokeWidth={3} />
          </svg>
        );
      })()}
      {c.action === "animate" && ( // kleine Puppe zwischen den Händen (springt in Stop-Motion-Schritten) und Zungenspitze im Mundwinkel
        <svg viewBox="-20 -20 440 680" width={size} height={h} style={{ position: "absolute", left: x[i] - size / 2, top: FEET_Y - h * 0.92, overflow: "visible" }}>
          <path d="M250 280 q14 4 12 16 q-10 4 -14 -8 Z" fill="#F07A9A" stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
          <g transform={`translate(${ANIM_PUP[0] + (Math.floor(f / 12) % 3) * 3} ${ANIM_PUP[1]}) scale(0.45) rotate(${(Math.floor(f / 12) % 3) * 4 - 4})`}>{GEN.stop_motion_puppet.art(0, "idle", 1)}</g>
        </svg>
      )}
      {c.action === "punch_leg" && (f - (act0 ?? 0)) % 16 >= 9 && (f - (act0 ?? 0)) % 16 < 13 && ( // Treffer: Aufprall-Stern am Oberschenkel
        <svg viewBox="-20 -20 440 680" width={size} height={h} style={{ position: "absolute", left: x[i] - size / 2, top: FEET_Y - h * 0.92, overflow: "visible" }}>
          <path d={`M170 540 ${Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * Math.PI * 2, rr = k % 2 ? 34 : 78 + 8 * ((f % 16) - 8); return `L${170 + Math.cos(a) * rr} ${540 + Math.sin(a) * rr * 0.8}`; }).join(" ")} Z`} fill="#FFE14D" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
          <path d="M150 520 l40 40 M190 520 l-40 40" stroke="#E8322B" strokeWidth={10} strokeLinecap="round" />
        </svg>
      )}
    </>
  );
};

/** Hitzeflimmern (Wüste): leichte Verzerrung der ganzen Einstellung per SVG-Turbulenz, wabert mit der Zeit */
const HeatHaze: React.FC<{ on: boolean; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  if (!on) return <>{children}</>;
  const id = "heat";
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.004 0.03" numOctaves={2} seed={Math.floor(f / 2)} />
          <feDisplacementMap in="SourceGraphic" scale={7} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div style={{ position: "absolute", inset: 0, filter: `url(#${id})` }}>{children}</div>
      {/* Sonnenglut von oben */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 70% 0%, rgba(255,220,140,0.35), transparent 55%)", mixBlendMode: "screen", pointerEvents: "none" }} />
    </div>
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

/** Du-Form (mode "you"): feste Einblendung oben wie bei Roulette-Storys. Format-Leiste, darunter Ort/Zeit-Badge
 *  (bleibt stehen, bis eine Szene ein neues hud.place hat) und ein roter Zähler (hud.counter, z. B. "CREW SICK: 150+").
 *  Ein neuer Wert springt kurz auf (Pop), damit man die Änderung sieht. */
const lastHud = (story: Story, idx: number, key: "place" | "counter") => {
  for (let i = idx; i >= 0; i--) {
    const sc = story.scenes[i];
    const v = key === "place" ? sc.where ?? sc.hud?.place : sc.counter ? `${sc.counter.label}: ${sc.counter.value}` : sc.hud?.counter;
    if (v) return { v, fresh: i === idx, source: key === "counter" ? sc.counter?.source : undefined };
    if (key === "counter" && (sc.where ?? sc.hud?.place)) return undefined; // neuer Ort ohne eigenen Zähler: alter Kasten verschwindet
  }
  return undefined;
};
const RED = "#E8322B";
/** Kurzname für die Leiste: story.short, sonst erstes Wort ohne Füllwörter ("How the Grinch…" -> THE GRINCH, "Finding Nemo" -> NEMO) */
const FILLER = new Set(["how", "the", "a", "an", "finding", "of", "in", "on", "to", "my", "when", "who", "what", "and"]);
export const shortTitle = (story: Story) => {
  if (story.short) return story.short.toUpperCase();
  const w = story.movie.replace(/[^\w\s'-]/g, "").split(/\s+/).filter(Boolean);
  const i = w.findIndex((x) => !FILLER.has(x.toLowerCase()));
  if (i < 0) return story.movie.toUpperCase();
  return (i > 0 && w[i - 1].toLowerCase() === "the" ? `THE ${w[i]}` : w[i]).toUpperCase();
};
const StoryHud: React.FC<{ story: Story; idx: number; tight?: boolean }> = ({ story, idx, tight = false }) => {
  const f = useCurrentFrame();
  const pop = (fresh: boolean) => (fresh ? interpolate(f, [2, 12], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: POP }) : 1);
  const place = lastHud(story, idx, "place"), counter = lastHud(story, idx, "counter");
  const m = counter?.v.match(/^(.*?):\s*(.+)$/); // "CREW SICK: 150+" -> Zahl groß, Text klein
  const pill: React.CSSProperties = { fontFamily: FONT, color: "#fff", background: "rgba(20,14,10,0.86)", border: "4px solid #FFD23F", borderRadius: 999, textAlign: "center" };
  return (
    // tight (Nah, Groß, Reaktion): Kasten kleiner und höher, damit er nicht in Haare, Hut oder Ohren ragt
    <div style={{ position: "absolute", top: tight ? 96 : 120, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, scale: tight ? "0.72" : undefined, transformOrigin: "50% 0" }}>
      <div style={{ ...pill, fontSize: 30, padding: "8px 26px", letterSpacing: 1 }}>MOVIE ROULETTE · {shortTitle(story)}</div>
      {place && <div style={{ ...pill, fontSize: 34, padding: "8px 24px", border: "none", background: "#FFD23F", color: OUT, scale: String(pop(place.fresh)) }}>{place.v}</div>}
      {counter && (
        <div style={{ marginTop: 10, background: "rgba(20,14,10,0.9)", border: `5px solid ${RED}`, borderRadius: 18, padding: "10px 28px", textAlign: "center", fontFamily: FONT, color: "#fff", scale: String(pop(counter.fresh)) }}>
          <div style={{ fontSize: 76, lineHeight: 1, color: "#fff" }}><span style={{ color: RED }}>● </span>{m ? m[2] : counter.v}</div>
          {m && <div style={{ fontSize: 28, marginTop: 4 }}>{m[1]}</div>}
          {counter.source && <div style={{ fontSize: 18, marginTop: 4, opacity: 0.7, fontFamily: "Arial, sans-serif" }}>SOURCE: {counter.source.toUpperCase()}</div>}
        </div>
      )}
    </div>
  );
};

/** Du-Form-Untertitel: 1–2 Wörter, groß, Großbuchstaben, mitten im unteren Bilddrittel; Schlüsselwörter rot
 *  (Stichwörter der Requisiten/Geräusche/Shots, Zahlen). Wortzeiten der Stimme, sonst geschätzt. */
const PunchCaptions: React.FC<{ scene: Scene; clip?: VoiceClip }> = ({ scene, clip }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = scene.narration.split(/\s+/).filter(Boolean);
  const seconds = sceneSeconds(scene);
  const cur = clip
    ? Math.floor(((wordIndexAt(clip.words, (f - LEAD) / fps) + 1) * words.length) / Math.max(1, clip.words.length)) - 1
    : Math.floor(interpolate(f, [0.3 * fps, (seconds - 0.8) * fps], [0, words.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  if (cur < 0) return null;
  const k = Math.min(cur, words.length - 1);
  // Paare: kurzes Wort zieht das nächste mit (YOU ARE / ON YOUR), nach Satzzeichen neu
  const groups: number[][] = [[]];
  words.forEach((w, i) => { const g = groups[groups.length - 1]; g.push(i); if (g.length >= 2 || /[.,!?;:…]$/.test(w) || w.length > 6) groups.push([]); });
  const g = groups.find((x) => x.includes(k))!;
  // rot: Schlüsselwort der Szene (key), sonst Stichwörter der Requisiten/Geräusche
  const hot = new Set(scene.key ? [cueWord(scene.key)] : [...(scene.props ?? []).map((p) => cueWord(p.cue)), ...(scene.sounds ?? []).map((s) => cueWord(s.cue))]);
  const since = f - (clip ? Math.round((clip.words[Math.floor((g[0] * clip.words.length) / words.length)]?.start ?? 0) * fps) + LEAD : 0);
  const pop = clip ? interpolate(since, [0, 4], [0.75, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: POP }) : 1;
  return (
    <div style={{ position: "absolute", top: 1180, left: 70, right: 70, textAlign: "center", fontFamily: "Impact, Arial Black, sans-serif", fontSize: 116, lineHeight: 1.02, color: "#fff", WebkitTextStroke: `16px ${OUT}`, paintOrder: "stroke fill", textShadow: `0 9px 0 ${OUT}`, scale: String(pop) }}>
      {g.filter((i) => i <= k).map((i) => {
        const w = words[i];
        const red = hot.has(cueWord(w)) || (!scene.key && /\d/.test(w));
        return <span key={i} style={{ color: red ? RED : "#fff" }}>{w.toUpperCase()} </span>;
      })}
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
const hasGap = (scene: Scene) => (scene.setting as string) !== "nyc_float" /* Thron in der Bildmitte: Hauptfigur bleibt mittig darauf */ && (
  ["ground", "water"].includes(placeOf((scene.props ?? [])[0] ?? ({} as PropInScene))) || (scene.props ?? []).slice(0, 2).some(isHero));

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
  const me = scene.cast[i];
  if (me?.action === "lie") { const a = actorSpot(scene.cast, who, hasGap(scene)); return [a.x + size * 0.18, a.head + 55 - size * 0.02]; } // liegt: Requisite vor dem Mund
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
      if ((p.kind as string) === "santa_float") { const w = scene.cast.find((c) => c.who === "tim") ?? scene.cast[0]; return [actorSpot(scene.cast, w.who, hasGap(scene)).x, FLOOR_Y + 6]; } // Thron genau hinter der Figur
      if ((p.kind as string) === "flagpole") { const w = scene.cast.find((c) => c.who === "tim") ?? scene.cast[0]; const a = actorSpot(scene.cast, w.who, hasGap(scene)); return [a.x + stage(scene.cast.length, hasGap(scene)).size * POLE_DX, FLOOR_Y + 6]; } // Mast direkt neben dem Gesicht
      if ((p.kind as string) === "crowd_front") return [540, FLOOR_Y + 300]; // Menge ganz vorn unten, über die ganze Breite
      if (slot && AT_HERO.has((scene.props?.[0]?.kind ?? "") as string)) return [g.spot, FLOOR_Y + 6]; // neben dem Wagen/Mast frei: in die Lücke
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
        const sleigh = layer === "front" && (p.kind as string) === "santa_float"; // Thron-Wagen: Schlittenfront vor den Beinen der sitzenden Figur
        if (want !== layer && !sleigh) return null;
        // Boden/Luft nur in Totale und Detail (sonst am Rand angeschnitten); Hand immer mit der Figur; Wasser gehört zum Hintergrund
        if (shot && (place === "ground" || place === "air") && !p.holder && shot.kind !== "wide" && shot.kind !== "insert" && !AT_HERO.has(p.kind as string)) return null; // Mast steht neben dem Gesicht: in jeder Einstellung
        // Hand-Requisite nie ohne die Figur, die sie hält (oder fängt)
        const people = [p.holder, catcherOf(scene, p)];
        if (shot && place === "hand" && shot.kind !== "wide" && !people.some((w) => w && (shot.who === w || shot.show?.includes(w)))) return null;
        const [x, y] = anchorOf(scene, p, i);
        const pu = pickupOf(scene, clip, fps);
        return (
          <PropActor key={i} p={sleigh ? ({ ...p, place: "front" } as unknown as PropInScene) : p} slot={slotOf(p, i)} setting={scene.setting} cast={scene.cast} start={start0 ? 0 : cueFrame(scene, p, clip, fps)} anchor={{ x, y }}
            to={pu?.car === i ? pu.to : flyTo(scene, p)} hideAt={pu?.comp === i && !start0 ? pu.hideAt : undefined} />
        );
      })}
    </>
  );
};

/* ---------- Szenen ---------- */
/** Wer ist in der Einstellung zu sehen? Totale: alle. Detail: niemand (nur die Requisite). Sonst nur die Figur im Fokus,
 *  damit keine angeschnittenen Nachbarn am Bildrand stören. */
const inShot = (shot: Shot, who: CastInScene["who"]) => shot.kind === "wide" || shot.kind === "establish" || (shot.kind !== "insert" && shot.who === who) || !!shot.show?.includes(who);

/** Drehbuch-Shots der Szene (scene.shots): jede Zeile ein Moment, Schnitt 3 Frames vor dem Stichwort.
 *  Zu dicht (< 0,8 s) folgende Shots ersetzen den vorigen, der erste beginnt immer bei 0. */
const scriptedShots = (scene: Scene, clip: VoiceClip | undefined, fps: number, beats: Beat[]): Shot[] => {
  const out: Shot[] = [];
  const minLen = Math.round(0.8 * fps);
  (scene.shots ?? []).forEach((s, k) => {
    const tt = (s as { t?: number }).t; // pipeline/cuts.ts: Schnittzeit aus den Wortzeiten (trifft auch doppelte Stichwörter)
    const from = out.length ? Math.max(0, (tt !== undefined && clip ? LEAD + Math.round(tt * fps) : cueFrame(scene, { cue: s.cue } as PropInScene, clip, fps)) - 3) : 0;
    const prop = s.on === "prop0" ? 0 : s.on === "prop1" ? 1 : undefined;
    const who = prop === undefined ? (s.on as CastInScene["who"] | undefined) : undefined;
    const b = beats.find((x) => x.prop === prop);
    // pov: die eigene Pfote groß von oben (Blick an sich herunter), leicht gekippt
    const sh: Shot = s.kind === "pov" && who
      ? { kind: "pov", from, at: (() => { const k = (scene.props ?? []).findIndex((p) => placeOf(p) === "hand" && p.holder === who); if (k >= 0) return anchorOf(scene, scene.props[k], k) as [number, number]; const a = actorSpot(scene.cast, who, hasGap(scene)); const sz = (a.chest - a.head) / 0.15 * 440 / 680; const out = scene.cast.find((c) => c.who === who)?.outfit === "explorer"; return (out ? [a.x + 0.43 * sz - 175, a.chest + (a.chest - a.head) * 1.3 + 40] : [a.x, (a.chest + FEET_Y) / 2]) as [number, number]; })() /* explorer: Holster rechte Hüfte (Szenerie) */, show: [who], dutch: -6 }
      : s.kind === "insert" && b
      ? { kind: "insert", from, at: b.at, beat: prop, show: b.show, dutch: k % 2 ? -3 : 3 }
      : { kind: s.kind === "insert" ? "wide" : s.kind, from, who: who ?? (s.kind === "establish" || s.kind === "wide" ? undefined : scene.cast[0].who), snap: s.kind === "extreme" || s.act === "shocked" || scene.beat === "payoff", dutch: s.kind === "extreme" ? 3 : 0 }; // Höhepunkt: jeder Schnitt mit kurzem Ranfahren
    Object.assign(sh, angleOf(scene, s.angle, k, sh));
    const last = out[out.length - 1];
    if (last && from - last.from < minLen) out[out.length - 1] = { ...sh, from: last.from };
    else out.push(sh);
  });
  return out;
};

/** Blickwinkel im 3D-Set (shot-composition): nie dauernd frontal. angle aus dem Drehbuch, sonst je Einstellung:
 *  Ort schräg von oben, Halbnah leicht von unten (Präsenz), Close/Reaktion seitlich im Wechsel, Spannung von unten, eigene Sicht steil von oben. */
const angleOf = (scene: Scene, angle: NonNullable<Scene["shots"]>[number]["angle"], k: number, sh: Shot): { yaw: number; pitch: number } => {
  const fx = sh.who ? actorSpot(scene.cast, sh.who, hasGap(scene)).x : 540;
  const toward = fx < 540 ? 1 : -1; // seitlich von der Bildmitte her, Blickraum bleibt offen
  const alt = k % 2 ? 1 : -1;
  const total = sh.kind === "establish" || sh.kind === "wide"; // Totalen: flach, Horizont oben, Ort im Bild (nie steil auf den Sand)
  switch (sh.kind === "pov" ? undefined : angle) {
    case "reverse": return { yaw: (sh.who ? 170 * toward : 168), pitch: total ? -2 : 2 }; // Gegenschuss: andere Seite des Sets (z. B. Filmteam/kranke Crew)
    case "eye": return { yaw: 0, pitch: 0 };
    case "low": return { yaw: 8 * alt, pitch: -16 };
    case "high": return total ? { yaw: 18 * alt, pitch: 6 } : { yaw: 10 * alt, pitch: 14 }; // nie steil von oben: Figur würde klein und rutscht an den Rand (ofix 23.12.)
    case "side": return total ? { yaw: 22, pitch: 4 } : { yaw: 60 * toward, pitch: 2 }; // Totale seitlich von rechts: kranke Crew links hinten frei (Szenerie)
  }
  switch (sh.kind) {
    case "establish": return { yaw: -22, pitch: -2 };
    case "wide": return { yaw: 16 * alt, pitch: -2 };
    case "medium": return { yaw: 10 * alt, pitch: -10 };
    case "close": return { yaw: 20 * toward, pitch: -4 };
    case "reaction": return { yaw: 26 * toward, pitch: 0 };
    case "extreme": return { yaw: 0, pitch: -9 };
    case "ots": return { yaw: 165 * toward, pitch: 2 }; // Gegenschuss: zeigt die andere Seite des Sets
    case "insert": return { yaw: 12 * alt, pitch: 12 };
    case "pov": return { yaw: 28, pitch: 16 }; // vorne-seitlich auf das Holster (rechte Hüfte = Bildseite rechts)
    default: return { yaw: 0, pitch: 0 };
  }
};

/** Blickwinkel für Einstellungen ohne Vorgabe (z. B. von Gemini geschriebene Stories): nach Einstellungsgröße, im Wechsel,
 *  je Szene versetzt, und nie zweimal fast gleich hintereinander (Raiders-Standard, ofix 22.12.). */
/* ---------- Höhepunkt (ofix 22.12.): Aktion und Reaktion in einem Bild, Kamerastoß, Gegner reagiert sichtbar ---------- */
const IMPACT: Record<string, "fall" | "recoil"> = { fires: "fall", swing: "recoil", crack: "recoil", explode: "recoil", crash: "recoil" };
type Hit = { frame: number; by?: CastInScene["who"]; kind: "fall" | "recoil" };
type Reaction = Hit & { dir: number };
const impactsOf = (scene: Scene, clip: VoiceClip | undefined, fps: number): Hit[] =>
  (scene.props ?? []).flatMap((p) => {
    const kind = IMPACT[p.action as string];
    return kind ? [{ frame: cueFrame(scene, p, clip, fps), by: placeOf(p) === "hand" ? p.holder : undefined, kind }] : [];
  });
/** Treffer: Einstellung, die Täter und Ziel zusammen zeigt (Halbtotale, leicht von unten), ab kurz vor dem Stichwort ~1,3 s, ersetzt Schnitte darin */
const withImpacts = (shots: Shot[], hits: Hit[], scene: Scene, fps: number): Shot[] => {
  if (!hits.length || scene.cast.length < 2) return shots;
  let out = shots;
  for (const h of hits) {
    const a = h.frame - 5, b = h.frame + Math.round(1.3 * fps);
    const before = out.filter((s) => s.from < a), after = out.filter((s) => s.from >= b);
    const resume = out.filter((s) => s.from < b).pop();
    out = [...before, { kind: "wide", from: Math.max(0, a), yaw: 12, pitch: -6, snap: true } as Shot, ...(resume && !after.some((s) => s.from === b) ? [{ ...resume, from: b }] : []), ...after];
  }
  return out;
};
const reactionOf = (hits: Hit[], who: CastInScene["who"], cast: CastInScene[], gap: boolean): Reaction | undefined => {
  const h = hits.find((x) => x.by && x.by !== who);
  if (!h || !h.by) return undefined;
  const dir = actorSpot(cast, who, gap).x >= actorSpot(cast, h.by, gap).x ? 1 : -1; // weg vom Täter
  return { ...h, dir };
};
const reactPose = (hit: Reaction | undefined, f: number, fps: number) => {
  if (!hit) return { dx: 0, dy: 0, rot: 0 };
  const d = f - hit.frame - 2;
  if (d < 0) return { dx: 0, dy: 0, rot: 0 };
  if (hit.kind === "fall") {
    const p = Math.min(1, (d / 12) ** 2); // fällt beschleunigt um
    return { dx: hit.dir * 40 * p, dy: 30 * p, rot: hit.dir * 84 * p };
  }
  const s = spring({ frame: d, fps, config: { damping: 9, stiffness: 160 } }); // weicht zurück, federt
  return { dx: hit.dir * 70 * s, dy: 0, rot: hit.dir * 9 * s };
};

/** 3D-Sets, die rundum gebaut sind (Gegenschuss möglich). Szenerie meldet neue. */
const ROUND_SETS = new Set<string>(["desert_location", "nyc_street_winter", "nyc_parade", "nyc_float", "makeup_trailer", "stop_motion_stage", "construction_site", "film_set", "office", "living_room_xmas", "snowy_street", "city_night", "jungle", "ocean", ...GEN_SET_NAMES]);
const autoAngles = (scene: Scene, idx: number, shots: Shot[]): Shot[] => {
  let prev: Shot | undefined;
  return shots.map((sh, k) => {
    let a = sh.yaw === undefined ? angleOf(scene, undefined, k + idx, sh) : { yaw: sh.yaw, pitch: sh.pitch ?? 0 };
    if (prev && Math.abs((prev.yaw ?? 0) - a.yaw) < 12 && Math.abs((prev.pitch ?? 0) - a.pitch) < 8)
      a = { yaw: a.yaw === 0 ? (k % 2 ? 24 : -24) : -a.yaw, pitch: a.pitch + (a.pitch > 10 ? -8 : 8) }; // Spiegelseite statt Wiederholung
    if (!ROUND_SETS.has(scene.setting)) a = { yaw: Math.max(-35, Math.min(35, a.yaw)), pitch: a.pitch }; // Kulisse nur nach vorn gebaut: kein Blick auf die leere Rückseite
    prev = { ...sh, ...a };
    return prev;
  });
};

/** Was tut die Figur gerade laut Drehbuch? Letzter Shot mit act auf sie, der schon läuft */
const actOf = (scene: Scene, who: CastInScene["who"], shots: Shot[], f: number): { action: CastInScene["action"]; from: number } | undefined => {
  let r: { action: CastInScene["action"]; from: number } | undefined;
  (scene.shots ?? []).forEach((s, k) => {
    const sh = shots[Math.min(k, shots.length - 1)];
    if (s.act && s.on === who && sh && sh.from <= f) r = { action: s.act, from: sh.from };
  });
  return r;
};

const current = (shots: Shot[], f: number, dur: number) => {
  let k = 0;
  shots.forEach((sh, i) => { if (sh.from <= f) k = i; });
  return { shot: shots[k], next: shots[k + 1]?.from ?? dur };
};

/* ---------- Bildprüfung (ofix 23.12.): jede Einstellung muss ihr Ziel zeigen ----------
 * Gesicht (bzw. Requisite) projiziert im sicheren Bereich: nicht unter der HUD, nicht unter den Untertiteln (ab y 1180), nicht am Rand.
 * Sonst nächste Variante: gerader Winkel, Halbnah, Nah, zuletzt Totale. Dieselbe Kamera erst nach 4 anderen Einstellungen wieder. */
const SAFE = { x0: 90, x1: 990, y0: 300, mouth: 1120 };
const isTotal = (sh: Shot) => sh.kind === "wide" || sh.kind === "establish";
export const shotOk = (scene: Scene, sh: Shot, three: boolean) => {
  const gap = hasGap(scene);
  if (isTotal(sh)) // Totale: keine Figur halb am Rand
    return scene.cast.every((c) => { const a = actorSpot(scene.cast, c.who, gap); const [hx] = onScreen(sh, scene.cast, gap, three, [a.x, a.chest]); return hx >= 70 && hx <= 1010; });
  if (sh.kind === "pov" && scene.cast.find((c) => c.who === sh.show?.[0])?.outfit !== "explorer") return false; // eigene Sicht nur mit Holster (Raiders); sonst sieht man Bauch und Schwanz
  if (sh.kind === "insert" || sh.kind === "pov") {
    if (!sh.at) return false;
    const [x, y] = onScreen(sh, scene.cast, gap, three, sh.at);
    return x >= SAFE.x0 && x <= SAFE.x1 && y >= SAFE.y0 && y <= SAFE.mouth;
  }
  if (!sh.who) return false;
  const a = actorSpot(scene.cast, sh.who, gap);
  const [hx, hy] = onScreen(sh, scene.cast, gap, three, [a.x, a.head]);
  const [, my] = onScreen(sh, scene.cast, gap, three, [a.x, a.head + (a.chest - a.head) * 0.5]);
  const [, cy] = onScreen(sh, scene.cast, gap, three, [a.x, a.chest]);
  // Größe: Kopf bis Brust im Bild mindestens so groß wie in einer geraden Halbnah (steile Aufsicht macht die Figur winzig)
  const big = cy - hy >= (a.chest - a.head) * (sh.kind === "medium" || sh.kind === "ots" ? 1.6 : 2.2);
  return hx >= SAFE.x0 && hx <= SAFE.x1 && hy >= SAFE.y0 && my <= SAFE.mouth && big;
};
const sameCam = (a: Shot, b: Shot) => a.kind === b.kind && a.who === b.who && Math.abs((a.yaw ?? 0) - (b.yaw ?? 0)) < 12 && Math.abs((a.pitch ?? 0) - (b.pitch ?? 0)) < 8;
const LIE_ROLL = 70;
export const guardShots = (scene: Scene, shots: Shot[], three: boolean, speaker?: CastInScene["who"], beats: Beat[] = []): Shot[] => {
  const out: Shot[] = [];
  shots.forEach((sh0) => {
    const hp = sh0.kind === "insert" && sh0.beat !== undefined ? scene.props?.[sh0.beat] : undefined;
    // Detail auf eine Requisite in der Hand: lieber die ganze haltende Figur halbnah als eine halb angeschnittene
    const sh1 = hp && placeOf(hp) === "hand" && hp.holder && scene.cast.some((c) => c.who === hp.holder && c.action !== "lie") ? { ...sh0, kind: "medium" as const, who: hp.holder, at: undefined, beat: undefined, yaw: 0, pitch: 0 } : sh0;
    const sh = isTotal(sh1) ? sh1 : { ...sh1, pitch: Math.min(18, sh1.pitch ?? 0) }; // keine steile Aufsicht außer in Totalen
    // Detail auf eine Requisite erst, wenn sie im Bild ist (sonst kleine Figur von oben ohne Ding)
    const b = sh.kind === "insert" ? beats.find((x) => x.prop === sh.beat) : undefined;
    const early = sh.kind === "insert" && (!b || b.frame > sh.from + 24); // darf im Bild auftauchen (Pop), aber nicht erst später
    const who = sh.who ?? speaker ?? scene.cast[0]?.who;
    const recent = out.slice(-4);
    const tries: Shot[] = [
      sh,
      { ...sh, yaw: -(sh.yaw ?? 0) || 24, pitch: sh.pitch },
      { ...sh, yaw: 0, pitch: 0 },
      { ...sh, kind: "medium", who, at: undefined, beat: undefined, yaw: 10, pitch: -6 },
      { ...sh, kind: "close", who, at: undefined, beat: undefined, yaw: -16, pitch: -2 },
      { ...sh, kind: "medium", who, at: undefined, beat: undefined, yaw: 0, pitch: 0 },
    ];
    if (early) tries.splice(0, 3);
    const pick = tries.find((t) => shotOk(scene, t, three) && !recent.some((r) => sameCam(r, t))) ?? tries.find((t) => shotOk(scene, t, three)) ?? { ...sh, kind: "wide", who: undefined, at: undefined, yaw: (sh.yaw ?? 0) > 0 ? -14 : 14, pitch: -2 };
    // liegt: in der Nähe kippt die Kamera mit (Blick wie von oben), das Gesicht steht nur ~20° schräg; die Totale zeigt ihn flach
    const lying = !isTotal(pick) && scene.cast.some((c) => c.who === (pick.who ?? who) && c.action === "lie");
    out.push(lying ? { ...pick, dutch: LIE_ROLL } : pick);
  });
  return out;
};
/** Haltung je Einstellung nach Szene (beat), Vortrag (delivery), Krankheit und Rolle (Sprecher/Zuhörer); nie zweimal gleich hintereinander */
const GEST: Record<string, Gesture[]> = {
  setup: ["lean", "nod", "shrug", "point"], plant: ["point", "lean", "nod"], rule: ["nod", "point", "shrug"],
  complication: ["flinch", "recoil", "hunch"], escalation: ["recoil", "flinch", "hunch"],
  turn: ["jump", "point"], payoff: ["recoil", "jump", "flinch"], twist: ["shrug", "lean", "jump"],
};
export const withGestures = (scene: Scene, shots: Shot[], speaker?: CastInScene["who"]): Shot[] => {
  const last: Partial<Record<string, Gesture>> = {};
  return shots.map((sh, k) => {
    const who = sh.kind === "insert" || sh.kind === "pov" ? undefined : sh.who ?? speaker;
    if (!who) return sh;
    const c = scene.cast.find((x) => x.who === who);
    const tense = ["complication", "escalation", "payoff"].includes(scene.beat ?? "");
    let pool: Gesture[] = c?.sick || c?.action === "sick" ? ["hunch", "flinch"]
      : sh.kind === "reaction" && who !== speaker ? (tense ? ["flinch", "recoil", "listen"] : ["listen", "nod", "shrug"])
      : scene.delivery === "whisper" ? ["lean", "listen", "nod"]
      : GEST[scene.beat ?? "setup"] ?? GEST.setup;
    if (scene.delivery === "loud" && !pool.includes("point")) pool = [...pool, "point"];
    const pick = (() => { for (let i = 0; i < pool.length; i++) { const x = pool[(k + i) % pool.length]; if (x !== last[who]) return x; } return pool[0]; })();
    last[who] = pick;
    return { ...sh, gest: pick };
  });
};

const scenePlan = (story: Story, scene: Scene, idx: number, dur: number, clip: VoiceClip | undefined, fps: number, three: boolean, guard = true) => {
  const speaker = speakerOf(scene.cast);
  const beats = beatsOf(scene, clip, fps);
  const scripted = scriptedShots(scene, clip, fps, beats);
  const hits = impactsOf(scene, clip, fps);
  const raw = autoAngles(scene, idx, scripted.length ? scripted : planShots(scene, idx, speaker, clip, dur, LEAD, fps, beats));
  const plan = withGestures(scene, withImpacts(guard ? guardShots(scene, raw, three && has3D(scene.setting), speaker, beats) : raw, hits, scene, fps), speaker);
  return { plan, scripted, hits, beats, speaker };
};
/** QA: alle Einstellungen einer Story mit Prüfergebnis (out/qa) */
export const storyShots = (story: Story, fps = 30, guard = true) => {
  const segs = frames(story, fps);
  return story.scenes.flatMap((s, i) => {
    const three = story.three !== false && has3D(s.setting);
    return scenePlan(story, s, i, segs[i + 1], story.voice?.[i + 1], fps, three, guard).plan.map((sh) => ({ scene: i, sh, ok: shotOk(s, sh, three), from: sh.from }));
  });
};

/** Stimmung für Sets, die sie nutzen (makeup_trailer): Steigerung = eng und dunkel, nach dem Trainer wärmer */
const moodOf = (story: Story, idx: number) => {
  const b = story.scenes[idx].beat ?? "";
  const tr = story.scenes.findIndex((s) => s.cast.some((c) => /trainer|coach/i.test(c.role ?? "") || c.outfit === "trainer"));
  const warm = tr >= 0 && idx > tr ? 1 : 0;
  const tight = (b === "escalation" ? 1 : b === "turn" ? 0.7 : b === "complication" ? 0.5 : 0) * (warm ? 0.4 : 1);
  return { tight, warm };
};

const StoryScene: React.FC<{ scene: Scene; story: Story; idx: number; dur: number; clip?: VoiceClip }> = ({ scene, story, idx, dur, clip }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gap = hasGap(scene);
  const three = React.useContext(Use3D);
  const { plan, scripted, hits, beats, speaker } = scenePlan(story, scene, idx, dur, clip, fps, three);
  const cur = current(plan, f, dur);
  // Beben: jedes Wort, auf dem ein thud liegt (auch mehrfach im Satz), stößt Kamera und Figuren
  const thuds = [...new Set((scene.sounds ?? []).filter((s) => s.sfx === "thud").flatMap((s) => (clip?.words ?? []).filter((x) => cueWord(x.word) === cueWord(s.cue)).map((x) => LEAD + Math.round(x.start * fps))))].sort((a, b) => a - b);
  const quake = thuds.reduce((k, t0) => { const d = f - t0; return d >= 0 && d < 10 ? k + 34 * Math.exp(-d / 2.5) : k; }, 0);
  const kick = quake + hits.reduce((k, h) => { const d = f - h.frame; return d >= 0 && d < 12 ? k + 22 * Math.exp(-d / 3.5) : k; }, 0); // Kamerastoß beim Treffer
  const follow = followAt(scene, cur.shot, f, clip, fps);
  const shot = follow ? { ...cur.shot, at: follow } : cur.shot;
  const next = cur.next;
  // Über die Schulter: Kamera auf shot.who, im Vordergrund eine andere Figur
  const focus = shot.who ?? speaker;
  const other = scene.cast.find((c) => c.who !== focus);
  const sx = focus ? actorSpot(scene.cast, focus, gap).x : 540;
  const O = other ? CHAR[other.who] : null;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <VoiceTrack clip={clip} />
      <HeatHaze on={story.mode === "you" && scene.setting.startsWith("desert")}>
      <ExtrasCtx.Provider value={scene.extras}>
      <MoodCtx.Provider value={moodOf(story, idx)}>
      <QuakeCtx.Provider value={thuds}>
      <ThroneCtx.Provider value={onThrone(scene)}>
      <MirrorCtx.Provider value={three && has3D(scene.setting) && Math.abs(shot.yaw ?? 0) > 90}>
      <div style={{ position: "absolute", inset: 0, translate: `${Math.sin(f * 2.3) * kick}px ${Math.cos(f * 1.9) * kick * 0.7}px`, scale: String(1 + kick / 400) }}>
      <Camera setting={scene.setting} shot={shot} next={next} cast={scene.cast} gap={gap} bg={<><Background setting={scene.setting} /><SceneProps scene={scene} clip={clip} layer="bg" /></>} fg={<WeatherFront setting={scene.setting} />}>
        <SceneProps scene={scene} clip={clip} layer="back" shot={shot} />
        {scene.cast.map((c, i) => {
          if (!inShot(shot, c.who)) return null;
          const act = actOf(scene, c.who, scripted, f);
          const keep = (c.action === "sit" || c.action === "lie") && act && act.action !== "stand_up" && act.action !== c.action; // Haltung bleibt, auch wenn die Einstellung nur Gefühl setzt
          return <Actor key={c.who} c={act && !keep ? { ...c, action: act.action } : c} i={i} n={scene.cast.length} clip={clip} still={story.mode === "you" || (!!scripted.length && !["establish", "wide"].includes(scripted[0].kind))} /* Du-Form: Figuren stehen schon da, kein Hochspringen bei jedem Szenenstart */ speaking={c.who === speaker && story.mode !== "you"} gap={gap} beats={beats} hold={holdSpan(scene, c.who, clip, fps)} act0={act?.from} hit={reactionOf(hits, c.who, scene.cast, gap)} gest={cur.shot.gest && (cur.shot.who ?? speaker) === c.who ? { kind: cur.shot.gest, from: cur.shot.from + 2 } : undefined} drawn={c.outfit === "explorer" && (scene.props ?? []).some((p) => (p.kind as string) === "pistol" && placeOf(p) === "hand" && p.holder === c.who) ? holdSpan(scene, c.who, clip, fps) : undefined} />;
        })}
        <SceneProps scene={scene} clip={clip} layer="front" shot={shot} />
      </Camera>
      </div>
      </MirrorCtx.Provider>
      {(() => { // lights_out: auf dem Stichwort geht das Licht aus (dunkel, nur ein schwacher Schein in der Mitte bleibt)
        const s = (scene.sounds ?? []).find((x) => x.sfx === "lights_out");
        if (!s) return null;
        const d = interpolate(f, [cueFrame(scene, { cue: s.cue } as PropInScene, clip, fps) - 1, cueFrame(scene, { cue: s.cue } as PropInScene, clip, fps) + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return d > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 38% at 50% 42%, rgba(10,10,20,0.35), rgba(5,5,12,0.92) 75%)", opacity: d, pointerEvents: "none" }} /> : null;
      })()}
      </ThroneCtx.Provider>
      </QuakeCtx.Provider>
      </MoodCtx.Provider>
      </ExtrasCtx.Provider>
      </HeatHaze>
      {shot.kind === "ots" && other && O && (
        <OtsForeground side={sx < 540 ? "right" : "left"} from={shot.from}>
          <O pose={{ ...posePlan({ ...other, action: "idle" }, f, fps, clip ? null : undefined), back: true }} size={900} />
        </OtsForeground>
      )}
      {story.mode === "you" ? (
        <>
          <StoryHud story={story} idx={idx} tight={["close", "reaction", "extreme"].includes(shot.kind)} />
          <PunchCaptions scene={scene} clip={clip} />
        </>
      ) : (
        <>
          {scene.caption && <SceneTag text={scene.caption} n={idx + 1} total={story.scenes.length} />}
          <Captions text={scene.narration} seconds={sceneSeconds(scene)} clip={clip} />
        </>
      )}
    </AbsoluteFill>
  );
};

/** Hook: erst das Spannungsbild (Detail auf die Requisite, schräg, wackelnd), Tims Stimme läuft schon (J-Cut), dann Schnitt auf Tim im Close-up */
const HookScene: React.FC<{ story: Story; clip?: VoiceClip }> = ({ story, clip }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Du-Form-Prototyp ohne Roulette: keine Namens-Enthüllung, das Spannungsbild steht den ganzen Hook (ofix 21.12.)
  const cut = story.mode === "you" ? Infinity : Math.round(0.85 * fps); // Du-Form: der Filmname kam schon im Roulette, kein zweites Enthüllen
  // Requisite zum Hook-Inhalt (Stichwort oder Name kommt im Hook vor, z. B. "million" -> Geldsack), sonst die erste
  const hk = story.hook.toLowerCase();
  const said = story.scenes.find((s) => (s.props ?? []).some((p) => [p.cue, p.label, p.kind.replace(/_/g, " ")].some((w) => w && hk.includes(w.toLowerCase()))));
  const ps = said ?? story.scenes.find((s) => (s.props ?? []).length) ?? story.scenes[0];
  const hookProp = said ? (ps.props ?? []).find((p) => [p.cue, p.label, p.kind.replace(/_/g, " ")].some((w) => w && hk.includes(w.toLowerCase()))) : (ps.props ?? [])[0];
  const hookScene: Scene = { ...ps, props: hookProp ? [{ ...hookProp, cue: "" }] : [] }; // Spannungsbild: nur die Haupt-Requisite, Handlung sofort
  const holder = hookProp && placeOf(hookProp) === "hand" ? hookProp.holder : undefined; // Requisite in der Hand: Halbnah auf die Figur
  // Du-Form: nach dem Spannungsbild steht "du" (Tim in seiner Rolle) am ersten Ort, kein Moderator im Studio
  const you = story.mode === "you";
  const first = story.scenes[0];
  const role = you ? first.cast.find((c) => c.who === "tim") : undefined;
  const tim: CastInScene[] = [role ? { ...role, action: "idle" } : { who: "tim", role: "Movie Meerkat", hat: "none", action: "talk" }];
  const set2 = you ? first.setting : "studio";
  const shake = f < Math.min(cut, Math.round(0.85 * fps)) ? Math.sin(f * 1.7) * 10 : 0;
  // Du-Form: Hook in Einstellungen je Satz (Schnitt, Koordination 23.12.): 1. Satz = Bild zum Inhalt (Requisite),
  // 2. Satz = dein Gesicht mit Reaktion, am Ende kurz ein Vorgeschmack auf dein späteres Aussehen (ohne Auflösung)
  const words = clip?.words ?? [];
  const satz1 = story.hook.split(/(?<=[.!?])\s+/)[0].split(/\s+/).filter(Boolean).length;
  const n1 = satz1 < words.length ? satz1 : Math.ceil(words.length / 2); // nur ein Satz: in der Mitte schneiden
  const s2 = you && hookProp && words.length > n1 ? Math.round(words[n1].start * fps) + LEAD - 2 : Infinity;
  const end = frames(story, fps)[0]; // echte Hook-Länge
  const later = you ? [...story.scenes].reverse().find((s) => s.cast.some((c) => c.who === "tim" && (c.outfit ?? "default") !== (role?.outfit ?? "default"))) : undefined;
  const lateTim = later?.cast.find((c) => c.who === "tim");
  const teaseAt = lateTim && Number.isFinite(s2) && end - s2 >= 1.1 * fps ? s2 + Math.max(Math.round(0.6 * fps), Math.round((end - s2) / 2)) : Infinity; // Reaktion und Vorgeschmack je mindestens ~0,6 s
  const tease = later ? story.scenes.find((s) => s.cast.some((c) => c.who === "tim" && c.outfit === lateTim?.outfit)) ?? later : undefined;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <VoiceTrack clip={clip} />
      {you && Number.isFinite(s2) && f < s2 ? (
        // Du-Form, 1. Satz: Bild zum Inhalt (Geldsack in der Hand: Halbnah auf den Halter, Requisite spielt sofort)
        <Camera setting={ps.setting} shot={holder ? { kind: "medium", from: 0, who: holder, dutch: -4, snap: true } : { kind: "insert", from: 0, at: hookProp ? anchorOf(ps, hookProp, 0) : undefined, dutch: -4, snap: true }} next={s2} cast={ps.cast} gap={hasGap(ps)} bg={<><Background setting={ps.setting} /><SceneProps scene={hookScene} layer="bg" start0 /></>}>
          <SceneProps scene={hookScene} layer="back" start0 />
          {ps.cast.map((c, i) => c.who === holder && <Actor key={c.who} c={{ ...c, action: c.action === "sit" || c.action === "lie" ? "idle" : c.action }} i={i} n={ps.cast.length} clip={clip} gap={hasGap(ps)} hold={[0, Infinity, 0]} still />)}
          <SceneProps scene={hookScene} layer="front" start0 />
        </Camera>
      ) : you && f >= teaseAt && tease && lateTim ? (
        // Vorgeschmack: kurz, ganz nah, dunkel und schräg – wie du später aussiehst, ohne zu zeigen, wie es ausgeht
        <Camera setting={tease.setting} shot={{ kind: "extreme", from: teaseAt, who: "tim", pitch: -12, yaw: 14, dutch: 6, snap: true }} next={end + 6} cast={[{ ...lateTim, action: "idle" }]} bg={<Background setting={tease.setting} />}>
          <Actor c={{ ...lateTim, action: "idle" }} i={0} n={1} clip={clip} still />
        </Camera>
      ) : you ? (
        // Du-Form: starker erster Shot am Drehort. "Du" von tief unten, Augen unter der Hutkrempe, Kamera kriecht ran (Spannung)
        <HeatHaze on={set2.startsWith("desert")}>
          <Camera setting={set2} shot={Number.isFinite(s2) ? { kind: "close", from: s2, who: "tim", pitch: -6, yaw: -8, snap: true } : { kind: "extreme", from: 0, who: "tim", pitch: -14, yaw: -8, snap: true }} next={Number.isFinite(teaseAt) ? teaseAt : 4 * fps} cast={tim} bg={<Background setting={set2} />}>
            <Actor c={Number.isFinite(s2) ? { ...tim[0], action: "shocked" } : tim[0]} i={0} n={1} clip={clip} still act0={Number.isFinite(s2) ? s2 + 3 : undefined} />
          </Camera>
        </HeatHaze>
      ) : f < cut ? (
        <div style={{ position: "absolute", inset: 0, translate: `${shake}px ${shake * 0.6}px` }}>
          <Camera setting={ps.setting} shot={holder ? { kind: "medium", from: 0, who: holder, dutch: -5, snap: true } : { kind: "insert", from: 0, at: hookProp ? anchorOf(ps, hookProp, 0) : undefined, dutch: -5, snap: true }} next={Number.isFinite(cut) ? cut : 4 * fps} cast={ps.cast} gap={hasGap(ps)} bg={<><Background setting={ps.setting} /><SceneProps scene={hookScene} layer="bg" start0 /></>}>
            <SceneProps scene={hookScene} layer="back" start0 />
            {ps.cast.map((c, i) => c.who === holder && <Actor key={c.who} c={c} i={i} n={ps.cast.length} clip={clip} gap={hasGap(ps)} hold={[0, Infinity, 0]} still />)}
            <SceneProps scene={hookScene} layer="front" start0 />
          </Camera>
        </div>
      ) : (
        <Camera setting={set2} shot={{ kind: you ? "medium" : "close", from: cut, who: "tim", snap: true }} next={cut + 3 * fps} cast={tim} bg={<Background setting={set2} />}>
          <Actor c={tim[0]} i={0} n={1} clip={clip} speaking={!you} />
        </Camera>
      )}
      <Slam text={story.hook} top={210} size={78} delay={3} />
      {f >= cut && you && (
        // Enthüllung wie beim Roulette: der Name groß, rot/weiß, springt auf
        <div style={{ position: "absolute", top: 1180, left: 70, right: 70, textAlign: "center", fontFamily: "Impact, Arial Black, sans-serif", lineHeight: 0.95, WebkitTextStroke: `16px ${OUT}`, paintOrder: "stroke fill", textShadow: `0 9px 0 ${OUT}`, scale: String(interpolate(f, [cut, cut + 10], [0.4, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: POP })) }}>
          {(() => { const [a, ...rest] = story.movie.toUpperCase().split(/\s+/); return (<>
            <div style={{ fontSize: 170, color: RED }}>{a}</div>
            {rest.length > 0 && <div style={{ fontSize: Math.min(110, Math.floor(1500 / rest.join(" ").length)), color: "#fff" }}>{rest.join(" ")}</div>}
          </>); })()}
        </div>
      )}
      {f >= cut && !you && (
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
  if (story.mode === "you") {
    // Du-Form: kein Studio. Schleife zurück an den Anfang: am letzten Drehort, Tim krank (extreme), dann der Schwertkämpfer von unten
    const ride = [...story.scenes].reverse().find(onThrone); // Schleife: zurück auf den Wagen, er fährt los
    const echo = story.scenes.find((x) => !!story.outro && x.narration.includes(story.outro)); // Outro wiederholt eine Szene wörtlich: genau dieses Bild
    const last = ride ? { ...ride, props: (ride.props ?? []).filter((p) => (p.kind as string) === "santa_float").map((p) => ({ ...p, action: "move" as PropInScene["action"] })), extras: ride.extras } : echo ?? story.scenes[story.scenes.length - 1];
    const wasSick = story.scenes.some((x) => x.cast.some((c) => c.who === "tim" && (c.sick || c.action === "sick"))); // krank nur, wenn er es in der Story war
    const lc: CastInScene[] = ride ? last.cast.filter((c) => c.who === "tim").map((c) => ({ ...c, action: "sit" })) : last.cast.map((c) => ({ ...c, action: echo ? c.action : c.who === "tim" && wasSick ? "sick" : c.who === "tim" ? "shocked" : "idle" }));
    const foe = lc.find((c) => c.who !== "tim")?.who;
    const thing = echo && (echo.props ?? [])[0];
    const ys: Shot[] = thing ? [{ kind: "medium", from: 0, who: "tim", yaw: 0, pitch: -6 }, { kind: "insert", from: wideAt, at: beatsOf(echo, undefined, fps).find((b) => b.prop === 0)?.at }] : [{ kind: "extreme", from: 0, who: "tim", yaw: 0, pitch: -9 }, ...(foe ? [{ kind: "medium" as const, from: wideAt, who: foe, yaw: -14, pitch: -16 }] : [])];
    const cs = current(ride ? [{ kind: "close", from: 0, who: "tim", yaw: 0, pitch: -6 }, { kind: "wide", from: wideAt, yaw: -12, pitch: 4 }] : ys, f, dur);
    const sword = story.scenes.flatMap((x) => x.props ?? []).find((p) => (p.kind as string) === "sword" && placeOf(p) === "hand");
    const sc: Scene = { ...last, cast: lc, narration: story.outro, key: "sword", props: ride || echo ? last.props : sword ? [{ ...sword, action: "appear", cue: "" }] : [], shots: undefined };
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <VoiceTrack clip={clip} />
        <HeatHaze on={last.setting.startsWith("desert")}>
          <ThroneCtx.Provider value={!!ride}>
          <Camera setting={last.setting} shot={cs.shot} next={cs.next} cast={lc} gap={ride || echo ? hasGap(sc) : false} bg={<Background setting={last.setting} />}>
            <SceneProps scene={sc} clip={clip} layer="back" start0={!echo} />
            {lc.map((c, i) => inShot(cs.shot, c.who) && <Actor key={c.who} c={c} i={i} n={lc.length} clip={clip} gap={ride || echo ? hasGap(sc) : false} still hold={sword && c.who === sword.holder ? [0, Infinity, 0] : undefined} />)}
            <SceneProps scene={sc} clip={clip} layer="front" start0={!echo} />
          </Camera>
          </ThroneCtx.Provider>
        </HeatHaze>
        <StoryHud story={story} idx={ride || echo ? story.scenes.findIndex((x) => x.setting === last.setting) : story.scenes.length - 1} />
        <PunchCaptions scene={sc} clip={clip} />
      </AbsoluteFill>
    );
  }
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
      {story.roulette !== false && <Sequence durationInFrames={introPlan(story, fps).len} name="Roulette"><Roulette3D story={story} /><IntroVoices story={story} /></Sequence>}
      <Sequence from={introPlan(story, fps).len} name="Story">
      <Series>
        <Series.Sequence durationInFrames={hookF} name="Hook">
          <HookScene story={story} clip={story.voice?.[0]} />
        </Series.Sequence>
        {story.scenes.map((s, i) => (
          <Series.Sequence key={i} durationInFrames={rest[i]} name={`Szene ${i + 1}`}>
            <StoryScene scene={s} story={story} idx={i} dur={rest[i]} clip={story.voice?.[i + 1]} />
          </Series.Sequence>
        ))}
        {outroF > 0 && (
          <Series.Sequence durationInFrames={outroF} name="Outro">
            <Outro story={story} clip={story.voice?.[story.scenes.length + 1]} dur={outroF} />
          </Series.Sequence>
        )}
      </Series>
      <FilmStrip story={story} />
      <SoundLayer story={story} segs={segs} lead={LEAD} />
      </Sequence>
    </AbsoluteFill>
    </Use3D.Provider>
  );
};
