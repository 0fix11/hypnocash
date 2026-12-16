// Ganzer Lauf ohne Claude: Idee → (eine neue Requisite) → Story mit Faktencheck → Stimme → Video.
// npx tsx pipeline/auto.ts ["Thema"]   (ohne Thema: nächste Ideenkarte aus docs/IDEEN.md, die noch nicht unter „Erledigt" steht)
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { geminiClient, withRetry } from "./gemini.ts";
import { PROPS } from "./story-schema.ts";
import { GEN } from "../video/story/gen/index.ts";

// 1. Konzept
let topic = process.argv.slice(2).join(" ").trim();
if (!topic) {
  const md = readFileSync("docs/IDEEN.md", "utf8");
  const done = md.slice(md.indexOf("## Erledigt")).toLowerCase();
  const cards = [...md.matchAll(/^### \d+\. (.+?) \((\d{4})[^\n]*\n[\s\S]*?\*\*Thema:\*\* `([^`]+)`/gm)];
  const next = cards.find(([, film]) => !done.includes(`: ${film.toLowerCase()}`) && !done.includes(`${film.toLowerCase()} (`));
  if (!next) throw new Error("Keine offene Ideenkarte in docs/IDEEN.md.");
  topic = next[3];
}
console.log(`1/3 Konzept: ${topic}`);

// 2. Requisite: Fehlt für den Kernmoment etwas Wichtiges, baut Gemini sie (sonst nimmt die Story Vorhandenes)
const have = [...PROPS, ...Object.keys(GEN)];
const ai = geminiClient();
const plan = await withRetry((m) => ai.models.generateContent({
  model: m,
  contents: `A 45-second cartoon Short tells this true movie story: "${topic}".
Existing props: ${have.join(", ")}.
Is ONE new generic prop needed to show the key moment much better than any existing prop? Only if clearly yes.
It must be a simple everyday object (no logos, brands, movie characters, real people), drawable as a cartoon sticker.
Answer JSON: {"new_prop": null} or {"new_prop": {"kind": "snake_case_name", "brief": "what it is; action <verb>: what happens visually"}}`,
  config: { responseMimeType: "application/json" },
}));
const np = (JSON.parse(plan.text ?? "{}") as { new_prop?: { kind: string; brief: string } | null }).new_prop;
if (np && /^[a-z][a-z0-9_]*$/.test(np.kind) && !have.includes(np.kind)) {
  console.log(`2/3 Neue Requisite: ${np.kind} (${np.brief})`);
  const r = spawnSync("npx", ["tsx", "pipeline/build-prop.ts", np.kind, JSON.stringify(np.brief)], { stdio: "inherit", shell: true });
  if (r.status !== 0) console.log("   Requisite nicht übernommen, die Story nimmt vorhandene.");
} else console.log("2/3 Keine neue Requisite nötig.");

// 3. Story (mit Faktencheck), Stimme, Video. Neue Requisiten stehen über genPropPrompt im Story-Prompt.
console.log("3/3 Story, Stimme, Video …");
execFileSync("npx", ["tsx", "pipeline/make-story.ts", JSON.stringify(topic)], { stdio: "inherit", shell: true });
