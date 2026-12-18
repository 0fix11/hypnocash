// Ganzer Lauf ohne Claude: Idee → (eine neue Requisite) → Story mit Faktencheck → Stimme → Video.
// npx tsx pipeline/auto.ts ["Thema"] [--neu]   (ohne Thema: nächste Ideenkarte aus docs/IDEEN.md, die noch nicht unter „Erledigt" steht)
// Zwischenstand: Ein unfertiger Lauf (runs/<id>/auto.json ohne final.mp4) wird fortgesetzt, statt neu anzufangen. --neu erzwingt einen neuen.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { ask } from "./ai.ts";
import { PROPS } from "./story-schema.ts";
import { GEN } from "../video/story/gen/index.ts";

type State = { topic: string; prop?: { kind: string; brief: string } | null; propDone?: boolean };
const argv = process.argv.slice(2);
const want = argv.filter((a) => !a.startsWith("--")).join(" ").trim();
const open = argv.includes("--neu") || !existsSync("runs") ? undefined : readdirSync("runs").sort().reverse()
  .filter((d) => existsSync(`runs/${d}/auto.json`) && !existsSync(`runs/${d}/final.mp4`))
  .map((d) => ({ dir: `runs/${d}`, s: JSON.parse(readFileSync(`runs/${d}/auto.json`, "utf8")) as State }))
  .find((o) => !want || o.s.topic === want);
const dir = open?.dir ?? `runs/${new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19)}`;
const st: State = open?.s ?? { topic: want };
const save = () => { mkdirSync(dir, { recursive: true }); writeFileSync(`${dir}/auto.json`, JSON.stringify(st, null, 2)); };
if (open) console.log(`Setze unfertigen Lauf fort: ${dir}`);

// 1. Konzept
let topic = st.topic;
if (!topic) {
  const md = readFileSync("docs/IDEEN.md", "utf8");
  const done = md.slice(md.indexOf("## Erledigt")).toLowerCase();
  const cards = [...md.matchAll(/^### \d+\. (.+?) \((\d{4})[^\n]*\n[\s\S]*?\*\*Thema:\*\* `([^`]+)`/gm)];
  const next = cards.find(([, film]) => !done.includes(`: ${film.toLowerCase()}`) && !done.includes(`${film.toLowerCase()} (`));
  if (!next) throw new Error("Keine offene Ideenkarte in docs/IDEEN.md.");
  topic = next[3];
}
st.topic = topic; save();
console.log(`1/3 Konzept: ${topic}`);

// 2. Requisite: Fehlt für den Kernmoment etwas Wichtiges, baut Gemini sie (sonst nimmt die Story Vorhandenes)
const have = [...PROPS, ...Object.keys(GEN)];
if (st.prop === undefined) {
const plan = await ask("plan", `A 45-second cartoon Short tells this true movie story: "${topic}".
Existing props: ${have.join(", ")}.
Is ONE new generic prop needed to show the key moment much better than any existing prop? Only if clearly yes.
It must be a simple everyday object (no logos, brands, movie characters, real people), drawable as a cartoon sticker.
Answer JSON: {"new_prop": null} or {"new_prop": {"kind": "snake_case_name", "brief": "what it is; action <verb>: what happens visually"}}`,
{ json: true });
const np = (JSON.parse(plan) as { new_prop?: { kind: string; brief: string } | null }).new_prop;
st.prop = np && /^[a-z][a-z0-9_]*$/.test(np.kind) ? np : null; save();
}
const np = st.prop;
if (np && (st.propDone || have.includes(np.kind))) console.log(`2/3 Requisite ${np.kind} aus Zwischenstand`);
else if (np) {
  console.log(`2/3 Neue Requisite: ${np.kind} (${np.brief})`);
  const r = spawnSync("npx", ["tsx", "pipeline/build-prop.ts", np.kind, JSON.stringify(np.brief)], { stdio: "inherit", shell: true });
  if (r.status !== 0) console.log("   Requisite nicht übernommen, die Story nimmt vorhandene.");
  st.propDone = true; save(); // auch bei Misserfolg: beim Fortsetzen nicht nochmal 15 min bauen
} else console.log("2/3 Keine neue Requisite nötig.");

// 3. Story (mit Faktencheck), Stimme, Video. Neue Requisiten stehen über genPropPrompt im Story-Prompt.
console.log("3/3 Story, Stimme, Video …");
execFileSync("npx", ["tsx", "pipeline/make-story.ts", JSON.stringify(topic), "--run", dir], { stdio: "inherit", shell: true });
