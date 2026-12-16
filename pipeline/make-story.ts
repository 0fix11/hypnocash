// Story-Video:  npm run story -- "Film + Geschichte"   |   npm run story -- --story runs/<id>/story.json (nur neu rendern)   |   --no-voice = stumm
import "dotenv/config";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { writeCheckedStory } from "./factcheck.ts";
import { Story, validateStory } from "./story-schema.ts";

// Python der venvs: Windows .venv-x/Scripts, Linux (GitHub Actions) .venv-x/bin
const py = (v: string) => path.resolve(`.venv-${v}`, process.platform === "win32" ? "Scripts/python" : "bin/python");

const args = process.argv.slice(2);
const from = args.includes("--story") ? args[args.indexOf("--story") + 1] : undefined;
const topic = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--story").join(" ") || "Jaws: the mechanical shark kept breaking";

const id = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const runDir = path.resolve("runs", id);
mkdirSync(runDir, { recursive: true });

let story: Story;
if (from) {
  story = JSON.parse(readFileSync(from, "utf8"));
  console.log(`1/3 Story geladen: ${from}`);
} else {
  console.log(`1/3 Gemini schreibt die Story: ${topic}`);
  const r = await writeCheckedStory(topic); // Autor -> Faktenprüfer -> Nachbessern (max. 2 Runden)
  story = r.story;
  writeFileSync(path.join(runDir, "factcheck.json"), JSON.stringify(r.log, null, 2));
  if (!r.passed) console.log("   ACHTUNG: Faktenprüfung nicht bestanden, offene Punkte in factcheck.json vor dem Upload prüfen!");
}
delete story.voice;
writeFileSync(path.join(runDir, "story.json"), JSON.stringify(story, null, 2));
const errs = validateStory(story);
if (errs.length) { console.error("Prüfung fehlgeschlagen:\n- " + errs.join("\n- ")); process.exit(1); }

if (!args.includes("--no-voice")) {
  const lang = (story as { lang?: string }).lang ?? "en"; // "de" = Chatterbox Multilingual (Feld kommt aus der Skript-Sitzung)
  console.log(`   Stimme (Chatterbox, Tims Klang, ${lang}) …`);
  const voiceDir = path.join(runDir, "voice");
  mkdirSync(voiceDir, { recursive: true });
  const segs = [story.hook, ...story.scenes.map((s) => s.narration), story.outro];
  writeFileSync(path.join(voiceDir, "segments.json"), JSON.stringify(segs));
  // Stimme 2 (ofix 09.12.2026): Chatterbox mit Tims Kokoro-Klang als Vorlage, Regie nach agents/voice-direction.md
  execFileSync(py("cb"), ["pipeline/tts_cb.py", voiceDir, path.join(voiceDir, "segments.json"), "--ref", `pipeline/voices/tim-ref${lang === "en" ? "" : "-" + lang}.wav`, "--lang", lang, ...(lang === "en" ? [] : ["--boost", "4", "--cfg-x", "0.3"])], // DE: Variante "E+1" (ofix 09.12.), aufgedreht
    { stdio: ["ignore", "inherit", process.env.CI ? "inherit" : "ignore"], env: { ...process.env, ...(process.env.CI ? {} : { HF_HUB_OFFLINE: "1" }) } }); // in GitHub Actions Modelle laden
  story.voice = segs.map((_, i) => {
    const d = JSON.parse(readFileSync(path.join(voiceDir, `seg-${i}.json`), "utf8"));
    return { file: `voice/seg-${i}.wav`, duration: d.duration, words: d.words };
  });
  writeFileSync(path.join(runDir, "story.json"), JSON.stringify(story, null, 2));
}

console.log("2/3 Rendere Video …");
// Musik und Soundeffekte (pipeline/sfx.py) neben die Stimme in den Run-Ordner, der beim Rendern als public/ dient
for (const d of ["sfx", "music"]) cpSync(path.resolve("public", d), path.join(runDir, d), { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("video/index.ts"), publicDir: runDir }); // Stimme liegt im Run-Ordner
const composition = await selectComposition({ serveUrl, id: "Story", inputProps: { story } });
const out = path.join(runDir, "final.mp4");
await renderMedia({
  composition, serveUrl, codec: "h264", outputLocation: out, inputProps: { story },
  onProgress: ({ progress }) => process.stdout.write(`\r   ${Math.round(progress * 100)} %`),
});
console.log();
// Ton mastern: −14 LUFS, True Peak unter −1 dBTP (pipeline/master.py, Bild bleibt unverändert)
execFileSync(py("tts"), ["pipeline/master.py", out], { stdio: "inherit" });

const y = story.youtube;
writeFileSync(path.join(runDir, "upload.md"),
  `# Upload-Paket\n\n**Titel:** ${y.title}\n\n**Beschreibung:**\n${y.description}\n\nSources:\n${story.sources.map((s) => "- " + s).join("\n")}\n\n**Tags:** ${y.tags.join(", ")}\n`);
// yt-cli erwartet ranking.json-Felder; gleiche Form für Titel/Beschreibung/Quellen
writeFileSync(path.join(runDir, "ranking.json"), JSON.stringify({ youtube: y, sources: story.sources }, null, 2));
console.log(`3/3 Fertig: ${out}`);
