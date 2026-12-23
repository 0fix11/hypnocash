// die Notizen von der Freigabe-Seite in eine fertige Story einarbeiten (video.yml, Eingabe "revise").
// NOTES='[{"text":"…","t":12.5}]' npx tsx pipeline/revise.ts <alte story.json> <neuer Run-Ordner>
// Schreibt <Ordner>/revise.json ({applied, needsClaude}) und nur bei einer Änderung <Ordner>/story.json zum Rendern.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { ask } from "./ai.ts";
import { applyFixes, checkFacts, reviseStory } from "./factcheck.ts";
import { lessons } from "./lessons.ts";
import { ACTIONS, ANGLES, BEATS, DELIVERY, genPropPrompt, HATS, MUSIC, OUTFITS, PLACES, polishStory, PROP_ACTIONS, PROPS, qualityIssues, SETTINGS, SFX, SHOT_KINDS, validateStory, WHO, type Story } from "./story-schema.ts";
import { syncLines } from "./factcheck.ts";
import { GEN } from "../video/story/gen/index.ts";
import { introPlan } from "../video/story/StoryVideo.tsx";

const [src, dir] = process.argv.slice(2);
const notes: { text: string; t?: number }[] = JSON.parse(process.env.NOTES || "[]");
if (!src || !dir || !notes.length) throw new Error("Aufruf: NOTES='[…]' npx tsx pipeline/revise.ts <story.json> <run-ordner>");
const old: Story = JSON.parse(readFileSync(src, "utf8"));
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// Zeitleiste wie StoryVideo.tsx: Roulette-Länge aus introPlan (mit Intro-Stimme länger), je Abschnitt 8 Frames Vorlauf + Sprechdauer + 0,45 s
const parts = ["hook", ...old.scenes.map((_, i) => `scene ${i + 1}`), "outro"];
let t = introPlan(old).len / 30;
const timeline = old.voice?.length === parts.length
  ? [...(t ? [`0:00–${mmss(t)} roulette intro`] : []), ...parts.map((p, i) => { const a = t; t += 8 / 30 + old.voice![i].duration + 0.45; return `${mmss(a)}–${mmss(t)} ${p}`; })]
  : ["(no timings: map notes by their content)"];
delete old.voice;

const allowed = { who: WHO, hats: HATS, outfits: OUTFITS, actions: ACTIONS, props: [...PROPS, ...Object.keys(GEN)], prop_actions: PROP_ACTIONS, places: PLACES, settings: SETTINGS, music: MUSIC, beats: BEATS, shot_kinds: SHOT_KINDS, angles: ANGLES, sfx: SFX, delivery: DELIVERY };
const system = readFileSync("agents/revisor.md", "utf8") + "\n\n# The story author's rules\n\n" + readFileSync("agents/story-autor.md", "utf8") + genPropPrompt() + lessons("facts");
const r = JSON.parse(await ask("story",
  `Notes from the channel owner:\n${notes.map((n) => `- ${Number.isFinite(n.t) ? `at ${mmss(n.t!)}` : "whole video"}: ${n.text}`).join("\n")}\n\n` +
  `Timeline of the rendered video:\n${timeline.join("\n")}\n\nAllowed values:\n${JSON.stringify(allowed)}\n\nCurrent story:\n${JSON.stringify(old, null, 1)}`,
  { system, json: true, think: "low" })) as { story: Story; applied?: string[]; needs_claude?: string[] };

let story = r.story;
const out = { applied: r.applied ?? [], needsClaude: r.needs_claude ?? [] };
mkdirSync(dir, { recursive: true });
const said = (s: Story) => JSON.stringify([s.hook, s.scenes.map((x) => x.narration), s.outro]);
if (!story?.scenes?.length || JSON.stringify(story) === JSON.stringify(old)) {
  writeFileSync(`${dir}/revise.json`, JSON.stringify(out, null, 2));
  console.log(`Story bleibt gleich. Braucht Claude: ${out.needsClaude.length}`);
} else {
  // Gesprochener Text geändert: Fakten noch einmal prüfen, Fehler im Text ersetzen
  if (said(story) !== said(old)) {
    const check = await checkFacts(story), fixed = applyFixes(story, check.issues);
    story = fixed.story;
    for (const i of fixed.missed) out.needsClaude.push(`Faktencheck: „${i.claim}“ → ${i.fix}`);
    console.log(`Faktencheck: ${check.issues.length} Punkte, ${fixed.applied.length} ersetzt`);
  }
  story.scenes.forEach((sc, k) => syncLines(sc, old.scenes[k]?.narration ?? sc.narration)); // narration und lines passen zusammen
  let errs = validateStory(story);
  const quality = old.mode === "you" ? qualityIssues(story) : [];
  if (errs.length || quality.length) story = await reviseStory(`${old.movie} (${old.year})`, story, [...errs, ...quality]);
  if (old.mode === "you") story = polishStory(story);
  errs = validateStory(story);
  if (errs.length) throw new Error(`Überarbeitete Story ist ungültig:\n- ${errs.join("\n- ")}`);
  writeFileSync(`${dir}/story.json`, JSON.stringify(story, null, 2));
  writeFileSync(`${dir}/revise.json`, JSON.stringify(out, null, 2));
  console.log(`Umgesetzt: ${out.applied.length}, braucht Claude: ${out.needsClaude.length} → ${dir}/story.json`);
}
