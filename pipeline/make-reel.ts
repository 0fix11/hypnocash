// Ein Befehl, ein Video:  npm run reel -- "Thema"   oder   npm run reel -- --sample
import "dotenv/config";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { writeRanking } from "./gemini.ts";
import { Ranking, validateRanking } from "./schema.ts";

const args = process.argv.slice(2);
const useSample = args.includes("--sample");
const topic = args.filter((a) => !a.startsWith("--")).join(" ") || "Movie stunts that would kill you in real life";

const id = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const runDir = path.resolve("runs", id);
mkdirSync(runDir, { recursive: true });

// 1. Inhalt (Gemini oder Beispieldaten)
let ranking: Ranking;
if (useSample) {
  ranking = JSON.parse(readFileSync("data/sample-ranking.json", "utf8"));
  console.log("1/3 Beispieldaten geladen");
} else {
  console.log(`1/3 Gemini schreibt das Ranking zu: ${topic}`);
  ranking = await writeRanking(topic);
}
writeFileSync(path.join(runDir, "ranking.json"), JSON.stringify(ranking, null, 2));
const errs = validateRanking(ranking);
if (errs.length) { console.error("Prüfung fehlgeschlagen:\n- " + errs.join("\n- ")); process.exit(1); }

// 2. Rendern
console.log("2/3 Rendere Video …");
const serveUrl = await bundle({ entryPoint: path.resolve("video/index.ts") });
const composition = await selectComposition({ serveUrl, id: "Ranking", inputProps: { ranking } });
const out = path.join(runDir, "final.mp4");
await renderMedia({
  composition, serveUrl, codec: "h264", outputLocation: out, inputProps: { ranking },
  onProgress: ({ progress }) => process.stdout.write(`\r   ${Math.round(progress * 100)} %`),
});
console.log();

// 3. Upload-Paket
const y = ranking.youtube;
writeFileSync(path.join(runDir, "upload.md"),
  `# Upload-Paket\n\n**Titel:** ${y.title}\n\n**Beschreibung:**\n${y.description}\n\nSources:\n${ranking.sources.map((s) => "- " + s).join("\n")}\n\n**Tags:** ${y.tags.join(", ")}\n`);
console.log(`3/3 Fertig: ${out}`);
