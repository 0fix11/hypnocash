import "dotenv/config";
import { filmFacts } from "./facts.ts";
import { readFileSync } from "node:fs";
import { GoogleGenAI } from "@google/genai";
import { ask } from "./ai.ts";
import { audience, lessons } from "./lessons.ts";
import { Ranking, rankingJsonSchema } from "./schema.ts";

export function geminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY fehlt in .env (siehe .env.example).");
  return new GoogleGenAI({ apiKey });
}

export const model = () => process.env.GEMINI_MODEL || "gemini-3.8-flash";

// Welche KI antwortet, steht in config/ai.json (Router: pipeline/ai.ts).
export async function writeRanking(topic: string): Promise<Ranking> {
  const system = readFileSync(new URL("../agents/ranking-autor.md", import.meta.url), "utf8");
  const r = JSON.parse(await ask("story", `Topic: ${topic}`, { system, json: true, schema: rankingJsonSchema })) as Ranking;
  r.items.sort((a, b) => b.rank - a.rank);
  return r;
}

export async function writeStory(topic: string): Promise<import("./story-schema.ts").Story> {
  const { storyJsonSchema, genPropPrompt, checkShape, cleanStory } = await import("./story-schema.ts");
  const system = readFileSync(new URL("../agents/story-autor.md", import.meta.url), "utf8") + genPropPrompt() + lessons("facts") + audience("story");
  return cleanStory(JSON.parse(await ask("story", `Movie story: ${topic}`, { system, json: true, schema: storyJsonSchema, think: "low", check: checkShape })));
}

type Script = import("./story-schema.ts").Script;
export type Critique = { retell?: string; scores: { tension: number; clarity: number; stakes: number; escalation: number; ending: number }; rewrites: { old: string; new: string }[]; better_angle?: string };

/** Schritt A „Drehbuch“: nur Text, kleines Schema (das große Schema lehnt Gemini oft mit 400 ab). */
export async function writeScript(topic: string, avoid?: string): Promise<Script> {
  const { scriptJsonSchema, checkScript, spokenWords, MAX_WORDS } = await import("./story-schema.ts");
  const system = readFileSync(new URL("../agents/drehbuch.md", import.meta.url), "utf8") + lessons("facts") + audience("story");
  const facts = await filmFacts(topic);
  const ground = facts ? `\n\nVerified background from ${facts.url}:\n"""\n${facts.text}\n"""\nPick the most dramatic true moment in this text and build the story on it. Every number, date, name and who-did-what must match the text. If a detail is not in the text, leave it out. First source: ${facts.url}` : "";
  const extra = avoid ? `\n\nA first draft used this angle and was not exciting enough: "${avoid}". Pick a DIFFERENT true moment.` : "";
  const opts = { system, json: true, schema: scriptJsonSchema, think: "low" as const, check: checkScript };
  const s = JSON.parse(await ask("story", `Movie: ${topic}${ground}${extra}`, opts)) as Script;
  checkScript(s); // füllt narration
  const n = spokenWords(s);
  if (n <= MAX_WORDS) return s;
  // Zu lang für 60 s: einmal kürzen lassen; klappt das nicht, bleibt die lange Fassung
  const t = await ask("story", `Movie: ${topic}\n\nYour script:\n${JSON.stringify(s, null, 1)}\n\nIt has ${n} spoken words, the limit is 100. Cut whole scenes and side facts until it fits (at least 8 scenes stay). Keep the hook, the turn, the payoff and all facts unchanged, invent nothing.`, opts).then((x) => JSON.parse(x) as Script, () => s);
  checkScript(t);
  console.log(`   Drehbuch gekürzt: ${n} -> ${spokenWords(t)} Wörter`);
  return spokenWords(t) < n ? t : s;
}

/** Fakten-Fehler, die sich nicht direkt ersetzen ließen: der Autor schreibt nur diese Stellen um (eine Anfrage). */
export async function fixScript(topic: string, s: Script, problems: string[]): Promise<Script> {
  const { scriptJsonSchema, checkScript } = await import("./story-schema.ts");
  const system = readFileSync(new URL("../agents/drehbuch.md", import.meta.url), "utf8") + lessons("facts");
  return JSON.parse(await ask("story", `Movie: ${topic}\n\nYour script:\n${JSON.stringify(s, null, 1)}\n\nThe fact checker found these errors. Rewrite only the affected lines so they are true; keep everything else word for word. If a fact cannot be fixed, cut it.\n- ${problems.join("\n- ")}`,
    { system, json: true, schema: scriptJsonSchema, think: "low", check: checkScript })) as Script;
}

const critSchema = {
  type: "object",
  properties: {
    scores: { type: "object", properties: { tension: { type: "integer" }, clarity: { type: "integer" }, stakes: { type: "integer" }, escalation: { type: "integer" }, ending: { type: "integer" } }, required: ["tension", "clarity", "stakes", "escalation", "ending"] },
    rewrites: { type: "array", items: { type: "object", properties: { old: { type: "string" }, new: { type: "string" } }, required: ["old", "new"] } },
    better_angle: { type: "string" },
    retell: { type: "string" },
  },
  required: ["retell", "scores", "rewrites"],
};

/** Kritiker: bewertet Spannung & Co. (1–10) und schreibt schwache Zeilen neu. Ersetzt wird nur exakt gefundener Text. */
export async function critique(s: Script): Promise<Critique> {
  const text = { hook: s.hook, scenes: s.scenes.map((x) => ({ beat: x.beat, lines: x.lines })), outro: s.outro, angle: s.angle };
  const c = JSON.parse(await ask("critic", JSON.stringify(text, null, 1), { system: readFileSync(new URL("../agents/kritiker.md", import.meta.url), "utf8"), json: true, schema: critSchema, temperature: 0.3 })) as Critique;
  c.rewrites = (c.rewrites ?? []).filter((r) => r?.old?.trim() && r.new?.trim() && r.old !== r.new).slice(0, 6);
  return c;
}

export function applyRewrites(s: Script, rewrites: Critique["rewrites"]): number {
  let n = 0;
  for (const r of rewrites) {
    const o = r.old.trim(), w = r.new.trim();
    if (s.hook.trim() === o) { s.hook = w; n++; continue; }
    if (s.outro.trim() === o) { s.outro = w; n++; continue; }
    const l = s.scenes.flatMap((x) => x.lines).find((x) => x.text.trim() === o);
    if (l) { l.text = w; n++; }
  }
  s.scenes.forEach((sc) => (sc.narration = sc.lines.map((l) => l.text.trim()).join(" ")));
  return n;
}

// Regie-Regeln und gekürztes Grinch-Beispiel (ofix 23.12.2026: Grinch ist der Maßstab). Stil übernehmen, nicht den Inhalt.
const DIRECTOR = `
Director rules (most important first):
- The picture shows what the sentence says. "You sit in the makeup chair" = Tim action "sit" in a chair. "You lie on the floor" = "lie". "Punch your own leg" = "punch_leg". "You jump up" = "stand_up". A paper bag is a paper_bag in Tim's hand, glue is a glue_brush, contact lenses are contact_lens.
- Only characters who speak or have a clear role in that scene (makeup artist holding the brush, producer, trainer). Nobody stands around without a task. Tim (you) may be alone.
- Costumes fit the movie and change with the story (grinch_half, then grinch_full as the makeup goes on; trainer for a coach; suit for producers). Never "explorer" or "swordsman" unless the movie is Raiders/Indiana Jones.
- At most 2 locations, and never an empty one: use extras (crew, locals) where people would be. makeup_trailer = makeup trailer with chair, mirror, brushes.
- A counter shows exactly a number that is spoken in that scene ("twenty million" -> "20 MILLION"). Never a number that is not said.
Example staging (How the Grinch Stole Christmas, shortened; copy the style, NOT the content):
 3 "Day one. You sit in the makeup chair." setting makeup_trailer · tim (Jim Carrey) sit · bruno (makeup artist) holds glue_brush · shots: wide eye, close on tim, insert on chair
 4 "Glue. Green fur. Painful contact lenses." · tim outfit grinch_half, sit · glue_brush dab on "Glue", contact_lens on "lenses" · extreme close
 5 "The clock crawls. Hour four." · tim alone, grinch_half, sit · clock spin_fast on "clock" · counter "HOUR 4" · heartbeat sound
 7 "Between takes, you lie on the floor. A paper bag…" · tim grinch_full, lie · paper_bag in tim's hand on "bag" · camera low, tilted close
 12 "Punch your own leg. Eat everything. Play the Bee Gees." · tim punch_leg · bruno outfit trainer · music prop on "Bee"
`;

/** Schritt B „Regie“: macht aus dem fertigen Text die volle Story (Drehort, Figuren, Requisiten, Kamera, Geräusche). Text kommt danach wörtlich aus A zurück. */
export async function stageStory(script: Script): Promise<import("./story-schema.ts").Story> {
  const { storyJsonSchema, genPropPrompt, cleanStory } = await import("./story-schema.ts");
  const system = readFileSync(new URL("../agents/story-autor.md", import.meta.url), "utf8") + genPropPrompt() + audience("story");
  const { candidates: _c, ...plain } = script;
  const prompt = `The script below is FINISHED. You are the director: add the staging only.\n` + DIRECTOR +
    `Keep exactly ${script.scenes.length} scenes in this order. Copy hook, outro, every beat and every line word for word; narration = the scene's lines joined with one space. Do NOT change, add or remove any word.\n` +
    `Add per scene: caption, setting, cast (everyone who speaks is in the cast), props, shots, sounds, delivery, where (scene 1), counter (where a number is said), key, extras. All cues must be words that are in that scene's lines.\n\nScript:\n${JSON.stringify(plain, null, 1)}`;
  return cleanStory(JSON.parse(await ask("staging", prompt, { system, json: true, schema: storyJsonSchema, check: (j) => { if (!Array.isArray(j?.scenes) || j.scenes.length < 5) throw new Error("Regie unvollständig"); } })));
}
