// Virtuelle 2D-Kamera und Einstellungs-Planung (Skills: editing-montage, shot-composition).
// Jede Szene wird in 2–3 Einstellungen geschnitten, Schnitte liegen auf Wortgrenzen der Stimme.
import React, { useContext } from "react";
import { has3D, Stage3D, stageToScreen, Use3D } from "../three/Sets3D";
import { groundOf } from "./Backgrounds";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import type { CastInScene, Scene, VoiceClip } from "../../pipeline/story-schema";

export const W = 1080, H = 1920;
export const FEET_Y = 1330;
export const LAYOUT: Record<number, { x: number[]; size: number }> = { 1: { x: [540], size: 480 }, 2: { x: [300, 760], size: 420 }, 3: { x: [190, 530, 870], size: 340 } };
/** Steht eine Requisite auf dem Boden, rücken die Figuren zur Seite und lassen ihr eine Lücke (spot = x der Requisite) */
export const GAP: Record<number, { x: number[]; size: number; spot: number }> = { 1: { x: [330], size: 460, spot: 800 }, 2: { x: [210, 870], size: 360, spot: 540 }, 3: { x: [140, 350, 950], size: 290, spot: 640 } };
export const stage = (n: number, gap: boolean) => (gap ? GAP[n] ?? GAP[3] : LAYOUT[n] ?? LAYOUT[3]);

export type ShotKind = "wide" | "medium" | "close" | "reaction" | "insert" | "ots" | "establish" | "extreme" | "pov";
/** beat = Index der Requisite, deren Handlung die Kamera verfolgt; show = Figuren, die im Detail mit im Bild sind (Halter, Fänger) */
export type Shot = { yaw?: number; pitch?: number; kind: ShotKind; from: number; who?: CastInScene["who"]; at?: [number, number]; dutch?: number; snap?: boolean; beat?: number; show?: CastInScene["who"][]; gest?: Gesture };
/** Haltung der Figur in der Einstellung (Schnitt wählt sie nach Szene und Satz) */
export type Gesture = "flinch" | "recoil" | "hunch" | "jump" | "point" | "lean" | "nod" | "shrug" | "listen";
/** Requisiten-Handlung: Startframe (Stichwort), Dauer, Weltpunkt, Einstellung dafür, beteiligte Figuren */
export type Beat = { frame: number; len: number; at: [number, number]; prop: number; view: "insert" | "medium" | "wide"; holder?: CastInScene["who"]; show: CastInScene["who"][]; hero?: boolean };

const SET = { wide: 1.6, establish: 1.6, medium: 2.0, ots: 1.8, close: 2.8, reaction: 3.0, extreme: 4.2, insert: 2.6, pov: 5.4 } as const;
const IO = Easing.bezier(0.65, 0, 0.35, 1); // Kamera: ease-in-out
const POP = Easing.bezier(0.175, 0.885, 0.32, 1.275);

/** Liegen: Versatz der gedrehten Figur (dx in Figurhöhen nach rechts, dy in Breiten nach oben); Sitzen: Einsinken (Anteil der Höhe) */
export const LIE = { dx: 0.45, dy: 0.2 };
const SIT = 30 / 680;
/** Bildposition einer Figur in der Totale: Kopf- und Oberkörper-Mitte */
export const actorSpot = (cast: CastInScene[], who: CastInScene["who"], gap = false) => {
  const n = cast.length, i = Math.max(0, cast.findIndex((c) => c.who === who));
  const { x, size } = stage(n, gap);
  const h = (size * 680) / 440, top = FEET_Y - h * 0.92;
  // Pip (Fennek): Kopf sitzt tiefer, über ihm die langen Ohren (Rig: Hals bei 400 statt 300 von 680)
  const low = who === "pip" ? h * 0.147 : 0;
  // liegt: Figur um die Füße um −90° gedreht, Kopf links am Boden (Actor nutzt dieselben Werte)
  if (cast[i]?.action === "lie") { const y = FEET_Y - LIE.dy * size; return { x: x[i] + (LIE.dx - 0.62) * h + low, head: y, chest: y, lie: true }; }
  if (cast[i]?.action === "sit") return { x: x[i], head: top + h * 0.3 + low + SIT * h, chest: top + h * 0.45 + low * 0.5 + SIT * h };
  return { x: x[i], head: top + h * 0.3 + low, chest: top + h * 0.45 + low * 0.5 };
};

/** Brennpunkt und Zoom der Einstellung */
const target = (shot: Shot, cast: CastInScene[], gap: boolean) => {
  const z0 = (shot.kind === "wide" || shot.kind === "establish") && cast.length >= 3 ? 1.2 : SET[shot.kind]; // drei Figuren: weiter weg, keiner angeschnitten
  const z = shot.who === "pip" && (shot.kind === "medium" || shot.kind === "ots") ? z0 * 1.3 : z0; // Pip ist kleiner gezeichnet: sonst wirkt sein Medium wie eine Totale
  if (shot.kind === "insert" || shot.kind === "pov") return { z, fx: shot.at?.[0] ?? W / 2, fy: shot.at?.[1] ?? H / 2 };
  if (shot.kind === "wide" || shot.kind === "establish" || !shot.who) return { z, fx: W / 2, fy: H / 2 };
  const a = actorSpot(cast, shot.who, gap);
  if (shot.kind === "extreme") return { z, fx: a.x, fy: a.head - 10 }; // Augenpartie bildfüllend
  return { z, fx: a.x, fy: shot.kind === "close" || shot.kind === "reaction" ? a.head : a.chest };
};

/** Brennpunkt auf eine Drittel-Linie setzen; Welt muss das Bild immer füllen */
const place = (z: number, fx: number, fy: number, tx: number, ty: number) => {
  const cl = (v: number, min: number) => Math.min(0, Math.max(min, v));
  return { x: cl(tx - fx * z, W - W * z), y: cl(ty - fy * z, H - H * z) };
};

/** Bildposition (Drittel-Linie) des Brennpunkts je Einstellung */
const aim = (shot: Shot, fx: number) => {
  const tx = shot.kind === "establish" ? W * 0.62 : shot.kind === "wide" || shot.kind === "extreme" || shot.kind === "pov" ? W / 2 : fx < W / 2 - 40 ? W * 0.4 : fx > W / 2 + 40 ? W * 0.6 : W / 2;
  // Figuren tief und groß, Füße angeschnitten: kein leerer Boden in der unteren Bildhälfte (ofix 23.12.); oben bleibt Platz für die HUD
  const ty = H * (shot.kind === "insert" ? 0.46 : shot.kind === "extreme" ? 0.42 : shot.kind === "medium" ? 0.5 : shot.kind === "ots" ? 0.46 : shot.kind === "close" || shot.kind === "reaction" ? 0.39 : shot.kind === "wide" ? 0.56 : shot.kind === "establish" ? 0.52 : 0.36);
  return { tx, ty };
};

/** Wo landet ein Punkt der Spielebene zu Beginn der Einstellung im Bild (2D oder 3D)? Bildprüfung im Schnitt */
export const onScreen = (shot: Shot, cast: CastInScene[], gap: boolean, three: boolean, pt: [number, number]): [number, number] => {
  const { z: z0, fx, fy } = target(shot, cast, gap);
  const z = z0 * (shot.kind === "establish" ? 1.14 : 1);
  const { tx, ty } = aim(shot, fx);
  const m = place(z, fx, fy, tx, ty);
  if (!three) return [m.x + pt[0] * z, m.y + pt[1] * z];
  return stageToScreen([(W / 2 - m.x) / z, (H / 2 - m.y) / z], z, shot.yaw ?? 0, shot.pitch ?? 0, shot.dutch ?? 0, pt);
};

/** Kamera über Hintergrund (Parallaxe 0.5) und Spielebene. Eine Bewegung pro Einstellung: langsames Ranfahren. */
export const Camera: React.FC<{ shot: Shot; next: number; cast: CastInScene[]; gap?: boolean; bg: React.ReactNode; fg?: React.ReactNode; children: React.ReactNode; setting?: Scene["setting"] }> = ({ shot, next, cast, gap = false, bg, fg, children, setting }) => {
  const f = useCurrentFrame();
  const three = useContext(Use3D) && !!setting && has3D(setting);
  const { z: z0, fx, fy } = target(shot, cast, gap);
  const p = interpolate(f, [shot.from, next], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: IO });
  const snap = shot.snap ? interpolate(f, [shot.from, shot.from + 6], [0.78, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: POP }) : 1;
  // establish: Ort zeigen, langsam aufziehen (Reveal); sonst langsam ranfahren, extreme kriecht stärker (Spannung)
  const z = z0 * snap * (shot.kind === "establish" ? 1.14 - 0.14 * p : 1 + (shot.kind === "extreme" ? 0.1 : 0.06) * p);
  // Figur links -> auf die linke Drittel-Linie, rechts -> rechte (Blickraum zur Bildmitte)
  const { tx, ty } = aim(shot, fx);
  const m = place(z, fx, fy, tx, ty);
  const zb = 1 + (z - 1) * 0.5; // Hintergrund bewegt sich halb so stark: Tiefe
  const b = place(zb, fx, fy, tx, ty);
  const zf = 1 + (z - 1) * 1.3; // Vordergrund (Schnee) bewegt sich stärker als die Spielebene: Tiefe
  const rot = shot.dutch ?? 0;
  const layer = (x: number, y: number, s: number): React.CSSProperties => ({
    position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) scale(${s})`,
  });
  if (three) {
    // 3D: dieselbe Einstellung, aber die 3D-Kamera fährt; Bildmitte = Stage-Punkt, den die 2D-Kamera in die Mitte legen würde
    const look: [number, number] = [(W / 2 - m.x) / z, (H / 2 - m.y) / z];
    return (
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <Stage3D setting={setting!} look={look} zoom={z} roll={rot} yaw={shot.yaw} pitch={shot.pitch} ground={groundOf(setting!)} play={<>{bg}{children}{fg}</>} />
        {/* Vordergrund (Schnee) liegt in 3D mit auf der Spielebene: jeder Layer über der WebGL-Leinwand ließ in Chrome unten 46 px schwarz */}
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", transform: rot ? `rotate(${rot}deg) scale(${1 + Math.abs(rot) * 0.03})` : undefined }}>
      <div style={layer(b.x, b.y, zb)}>{bg}</div>
      <div style={layer(m.x, m.y, z)}>{children}</div>
      {fg && <div style={layer(...Object.values(place(zf, fx, fy, tx, ty)) as [number, number], zf)}>{fg}</div>}
    </div>
  );
};

/** Wortgrenze in der Nähe einer Zielzeit (Sekunden ab Stimmbeginn) als Frame der Szene */
const cutAt = (clip: VoiceClip | undefined, sec: number, lead: number, fps: number) => {
  if (!clip?.words.length) return Math.round(sec * fps) + lead;
  const w = clip.words.reduce((a, b) => (Math.abs(b.start - sec) < Math.abs(a.start - sec) ? b : a));
  return Math.round(w.start * fps) + lead;
};

const OPENERS: ShotKind[] = ["medium", "ots", "wide", "medium", "ots", "wide"];

/** Einstellungsfolge einer Szene (editing-montage: Schnitt auf die Handlung):
 *  Eröffnung → je Requisiten-Handlung (nach Stichwort sortiert) ein Schnitt 6 Frames vorher, gehalten bis sie fertig ist
 *  (Detail, Halbnah auf den Halter oder Totale beim Schwingen) → danach Reaktion einer Figur bzw. Close-up/Totale. */
export const planShots = (scene: Scene, idx: number, speaker: CastInScene["who"] | undefined, clip: VoiceClip | undefined, dur: number, lead: number, fps: number, beats: Beat[] = []): Shot[] => {
  const len = clip?.duration ?? dur / fps;
  const cast = scene.cast;
  const other = cast.find((c) => c.who !== speaker)?.who;
  const minLen = Math.round(0.8 * fps);
  let open: ShotKind = idx === 0 ? "wide" : OPENERS[idx % OPENERS.length];
  if (open === "ots" && !other) open = "medium";

  const shots: Shot[] = [];
  /** Kein Bild länger als ~3,5 s (editing-montage): lange Einstellungen in der Mitte teilen.
   *  Nach Nah-/Detail-Bild kommt die Totale (Überblick), nach Totale/Halbnah ein Close-up der anderen Figur. */
  const fill = (list: Shot[]): Shot[] => {
    const max = Math.round(3.5 * fps);
    for (let guard = 0; guard < 12; guard++) {
      const i = list.findIndex((sh, k) => (list[k + 1]?.from ?? dur) - sh.from > max);
      if (i < 0) break;
      const a = list[i], end = list[i + 1]?.from ?? dur;
      const at = cutAt(clip, ((a.from + end) / 2 - lead) / fps, lead, fps);
      if (at - a.from < minLen || end - at < minLen) break;
      const near = a.kind === "close" || a.kind === "reaction" || a.kind === "insert";
      const who = cast.find((c) => c.who !== a.who)?.who ?? speaker;
      list.splice(i + 1, 0, near || !who ? { kind: "wide", from: at } : { kind: "close", from: at, who });
    }
    return list;
  };
  const push = (sh: Shot) => {
    const last = shots[shots.length - 1];
    if (!last) return shots.push({ ...sh, from: 0 });
    if (sh.from - last.from >= minLen && dur - sh.from >= minLen) shots.push(sh);
  };
  push({ kind: open, from: 0, who: speaker });

  const shocked = cast.find((c) => c.action === "shocked");
  // Zwischenschnitt (editing-montage: kein Bild länger als ~3,5 s): Close-up der anderen Figur, sonst des Erzählers
  const between = (until: number) => {
    if (until - shots[shots.length - 1].from < Math.round(3.5 * fps)) return;
    const at = cutAt(clip, ((shots[shots.length - 1].from + until) / 2 - lead) / fps, lead, fps);
    push(other ? { kind: "close", from: at, who: other } : { kind: "close", from: at, who: speaker, dutch: -3 });
  };
  if (beats.length) {
    between(beats[0].frame - 6);
    beats.forEach((b, k) => {
      const at = Math.max(0, b.frame - 6); // Zuschauer sieht die Handlung ab ihrem Anfang
      const sh: Shot =
        b.view === "insert" ? { kind: "insert", from: at, at: b.at, beat: b.prop, show: b.show, dutch: (idx + k) % 2 ? -3 : 3 }
        : b.view === "medium" ? { kind: "medium", from: at, who: b.holder }
        : { kind: "wide", from: at };
      const last = shots[shots.length - 1];
      if (at < minLen && shots.length === 1) shots[0] = { ...sh, from: 0 };
      // Zwei Handlungen dicht hintereinander: die spätere bekommt das Bild (eine Totale zeigt meist beide)
      // ausser die vorige ist der Höhepunkt: dann deren Handlung ganz zeigen und erst danach schneiden
      else if (k > 0 && at - last.from < minLen) {
        const pv = beats[k - 1];
        if (pv.hero) push({ ...sh, from: pv.frame + pv.len });
        else shots[shots.length - 1] = { ...sh, from: last.from };
      }
      else push(sh);
      // Lange Pause bis zur nächsten Handlung: nicht auf der fertigen Requisite kleben, Reaktion dazwischen
      const nx = beats[k + 1];
      const done = b.frame + Math.max(b.len, Math.round(1.2 * fps));
      const who = cast.find((c) => !b.show.includes(c.who))?.who ?? speaker;
      if (nx && nx.frame - 6 - done >= 2 * minLen) push({ kind: "reaction", from: done, who });
    });
    // Reaktion nach der letzten Handlung: wer erschrickt, sonst eine Figur, die nicht hält
    const last = beats[beats.length - 1];
    const reactor = shocked?.who ?? cast.find((c) => !last.show.includes(c.who))?.who;
    const after = last.frame + Math.max(last.len, Math.round(1.2 * fps));
    if (reactor) push({ kind: "reaction", from: after, who: reactor, snap: !!shocked, dutch: shocked ? 4 : 0 });
    else push({ kind: "wide", from: after });
    return fill(shots);
  }
  const late = cutAt(clip, len * 0.62, lead, fps);
  between(late);
  push(
    shocked
      ? { kind: "reaction", from: late, who: shocked.who, snap: true, dutch: 4 }
      : cast.some((c) => c.action === "celebrate")
        ? { kind: "wide", from: late }
        : { kind: "close", from: late, who: speaker },
  );
  return fill(shots);
};

/** Over-the-Shoulder: die andere Figur groß, dunkel und unscharf im Vordergrund (Tiefe, Perspektive) */
export const OtsForeground: React.FC<{ children: React.ReactNode; side: "left" | "right"; from: number }> = ({ children, side, from }) => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [from, from + 60], [0, 30], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute", bottom: -520, [side]: -260 - drift, width: 900, filter: "brightness(0.42) saturate(0.6) blur(3px)", opacity: 0.95, // Umriss (Hut, Ohr) bleibt lesbar
        transform: side === "left" ? "scaleX(-1)" : undefined,
      }}
    >
      {children}
    </div>
  );
};
