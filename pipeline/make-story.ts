// Story-Video:  npm run story -- "Film + Geschichte"   |   npm run story -- --story runs/<id>/story.json (nur neu rendern)   |   --no-voice = stumm
// Zwischenstände: --run runs/<id> nimmt einen vorhandenen Ordner und macht nur, was fehlt (Story, einzelne Sätze der Stimme, Render).
import "dotenv/config";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { fillCuts } from "./cuts.ts";
import { writeCheckedStory } from "./factcheck.ts";
import { type Line, polishStory, Story, validateStory } from "./story-schema.ts";

// Python der venvs: Windows .venv-x/Scripts, Linux (GitHub Actions) .venv-x/bin
const py = (v: string) => path.resolve(`.venv-${v}`, process.platform === "win32" ? "Scripts/python" : "bin/python");

const args = process.argv.slice(2);
const from = args.includes("--story") ? args[args.indexOf("--story") + 1] : undefined;
const topic = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--story" && args[i - 1] !== "--run").join(" ") || "Jaws: the mechanical shark kept breaking";

const runDir = args.includes("--run") ? path.resolve(args[args.indexOf("--run") + 1]) : path.resolve("runs", new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19));
const saved = path.join(runDir, "story.json");
mkdirSync(runDir, { recursive: true });

let story: Story;
if (from) {
  story = JSON.parse(readFileSync(from, "utf8"));
  console.log(`1/3 Story geladen: ${from}`);
} else if (existsSync(saved)) {
  story = JSON.parse(readFileSync(saved, "utf8"));
  console.log(`1/3 Story aus Zwischenstand: ${saved}`);
} else {
  console.log(`1/3 Gemini schreibt die Story: ${topic}`);
  const r = await writeCheckedStory(topic); // Autor -> Faktenprüfer -> Fehler im Text ersetzen
  story = r.story;
  writeFileSync(path.join(runDir, "factcheck.json"), JSON.stringify(r.log, null, 2));
  if (!r.passed) console.log("   ACHTUNG: Faktenprüfung nicht bestanden, offene Punkte in factcheck.json vor dem Upload prüfen!");
}
delete story.voice;
if (story.mode === "you") story = polishStory(story); // fehlende Winkel/Shots im Code ergänzen
writeFileSync(path.join(runDir, "story.json"), JSON.stringify(story, null, 2));
const errs = validateStory(story);
if (errs.length) { console.error("Prüfung fehlgeschlagen:\n- " + errs.join("\n- ")); process.exit(1); }

if (!args.includes("--no-voice")) {
  const lang = (story as { lang?: string }).lang ?? "en"; // "de" = Chatterbox Multilingual (Feld kommt aus der Skript-Sitzung)
  console.log(`   Stimme (Chatterbox, Tims Klang, ${lang}) …`);
  const voiceDir = path.join(runDir, "voice");
  mkdirSync(voiceDir, { recursive: true });
  // Storytelling (21.12.): Szenen mit lines -> Figurenstimmen; Du-/Cast-Form -> kurze Sätze einzeln mit Pausen; delivery = Flüstern bis laut
  const story_ = story.mode === "you" || story.mode === "cast";
  const keys = (s: { caption: string }) => (story_ ? { keys: s.caption.toLowerCase().match(/[a-zäöüß']{4,}/g) ?? [] } : {}); // Wörter der Einblendung = Schlüsselwörter
  const preTurn = (i: number) => (story_ && ["turn", "twist"].includes(story.scenes[i + 1]?.beat ?? "") ? { pre_turn: true } : {}); // lange Pause vor der Wende (23.12.)
  const segs: (string | object)[] = [story.hook, ...story.scenes.map((s, i) =>
    s.lines?.length ? { lines: s.lines, ...keys(s), ...preTurn(i), ...(s.delivery ? { delivery: s.delivery } : {}) }
    : story_ || s.delivery ? { text: s.narration, ...keys(s), ...preTurn(i), ...(story_ ? { story: true } : {}), ...(s.delivery ? { delivery: s.delivery } : {}) }
    : s.narration), story.outro];
  writeFileSync(path.join(voiceDir, "segments.json"), JSON.stringify(segs));
  const missing = segs.filter((t, i) => { const m = path.join(voiceDir, `seg-${i}.json`); return !existsSync(m) || typeof t !== "string" || JSON.parse(readFileSync(m, "utf8")).text !== t; }).length; // Objekt-Segmente prüft tts_cb.py selbst
  const tts = (dir: string) => // Stimme 2 (ofix 09.12.2026): Chatterbox mit Tims Kokoro-Klang als Vorlage, Regie nach agents/voice-direction.md
  execFileSync(py("cb"), ["pipeline/tts_cb.py", dir, path.join(dir, "segments.json"), "--ref", `pipeline/voices/tim-ref${lang === "en" ? "" : "-" + lang}.wav`, "--lang", lang, ...(lang === "en" ? [] : ["--boost", "4", "--cfg-x", "0.3"])], // DE: Variante "E+1" (ofix 09.12.), aufgedreht
    { stdio: ["ignore", "inherit", process.env.CI ? "inherit" : "ignore"], env: { ...process.env, ...(process.env.CI ? {} : { HF_HUB_OFFLINE: "1" }) } }); // in GitHub Actions Modelle laden
  if (!missing) console.log("   Stimme aus Zwischenstand"); else tts(voiceDir);
  story.voice = segs.map((_, i) => {
    const d = JSON.parse(readFileSync(path.join(voiceDir, `seg-${i}.json`), "utf8"));
    return { file: `voice/seg-${i}.wav`, duration: d.duration, words: d.words };
  });
  // Roulette (ofix 23.12.): Figuren reden beim Drehen (spin) und beim Ergebnis (reveal), eigene Segmente in voice/intro, story.voice bleibt Hook-Szenen-Schluss
  const intro = (story as { intro?: { spin: Line[]; reveal: Line } }).intro;
  if (intro?.spin?.length && intro.reveal) {
    const introDir = path.join(voiceDir, "intro");
    mkdirSync(introDir, { recursive: true });
    writeFileSync(path.join(introDir, "segments.json"), JSON.stringify([{ lines: intro.spin, fast: true, max: 3.8 }, { lines: [intro.reveal], fast: true, max: 1.6 }]));
    tts(introDir); // fertige Segmente überspringt tts_cb.py selbst
    const clip = (i: number) => { const d = JSON.parse(readFileSync(path.join(introDir, `seg-${i}.json`), "utf8")); return { file: `voice/intro/seg-${i}.wav`, duration: d.duration, words: d.words }; };
    (story as { introVoice?: object }).introVoice = { spin: clip(0), reveal: clip(1) };
  }
  writeFileSync(path.join(runDir, "story.json"), JSON.stringify(story, null, 2));
}
// Schnitt (pipeline/cuts.ts): Einstellungen nach der Stimme füllen
fillCuts(story);
writeFileSync(path.join(runDir, "story.json"), JSON.stringify(story, null, 2));

// Render nur, wenn sich Story, Stimme, Video-Code oder Ton geändert haben (render.mp4 + render.key)
const h = createHash("sha1").update(JSON.stringify(story));
const files = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(d, e.name)) : [path.join(d, e.name)]));
for (const f of files("video").sort()) h.update(f).update(readFileSync(f));
for (const f of [...files("public/music"), ...files("public/sfx")].sort()) h.update(f + statSync(f).size);
const key = h.digest("hex"), raw = path.join(runDir, "render.mp4"), keyFile = path.join(runDir, "render.key");
const out = path.join(runDir, "final.mp4");
if (existsSync(raw) && existsSync(keyFile) && readFileSync(keyFile, "utf8") === key) console.log("2/3 Render aus Zwischenstand");
else {
console.log("2/3 Rendere Video …");
// Musik und Soundeffekte (pipeline/sfx.py) neben die Stimme in den Run-Ordner, der beim Rendern als public/ dient
for (const d of ["sfx", "music"]) cpSync(path.resolve("public", d), path.join(runDir, d), { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("video/index.ts"), publicDir: runDir }); // Stimme liegt im Run-Ordner
// WebGL für 3D-Sets: lokal über die Grafikkarte (angle), auf GitHub ohne GPU per Software (swangle)
const chromiumOptions = { gl: (process.env.CI ? "swangle" : "angle") as "swangle" | "angle" };
const composition = await selectComposition({ serveUrl, id: "Story", inputProps: { story }, chromiumOptions });
await renderMedia({
  composition, serveUrl, codec: "h264", outputLocation: raw, inputProps: { story }, chromiumOptions,
  onProgress: ({ progress }) => process.stdout.write(`\r   ${Math.round(progress * 100)} %`),
});
console.log();
writeFileSync(keyFile, key);
}
copyFileSync(raw, out);
// Ton mastern: −14 LUFS, True Peak unter −1 dBTP (pipeline/master.py, Bild bleibt unverändert)
execFileSync(py("tts"), ["pipeline/master.py", out], { stdio: "inherit" });

// Namensnennung für die Kanal-Musik (CC BY 4.0) in jede Beschreibung
const CREDIT = `Music: "Quirky Dog" – Kevin MacLeod (incompetech.com), edited, CC BY 4.0`; // Pflicht-Nennung, kurze Form (ofix 21.12.2026)
const y = { ...story.youtube, description: story.youtube.description.includes("Kevin MacLeod") ? story.youtube.description : `${story.youtube.description}\n\n${CREDIT}` };
writeFileSync(path.join(runDir, "upload.md"),
  `# Upload-Paket\n\n**Titel:** ${y.title}\n\n**Beschreibung:**\n${y.description}\n\nSources:\n${story.sources.map((s) => "- " + s).join("\n")}\n\n**Tags:** ${y.tags.join(", ")}\n`);
// yt-cli erwartet ranking.json-Felder; gleiche Form für Titel/Beschreibung/Quellen
writeFileSync(path.join(runDir, "ranking.json"), JSON.stringify({ youtube: y, sources: story.sources }, null, 2));
console.log(`3/3 Fertig: ${out}`);
