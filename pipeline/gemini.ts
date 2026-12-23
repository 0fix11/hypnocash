import "dotenv/config";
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
export type Critique = { scores: { tension: number; clarity: number; stakes: number; escalation: number; ending: number }; rewrites: { old: string; new: string }[]; better_angle?: string };

/** Schritt A „Drehbuch“: nur Text, kleines Schema (das große Schema lehnt Gemini oft mit 400 ab). */
export async function writeScript(topic: string, avoid?: string): Promise<Script> {
  const { scriptJsonSchema, checkScript } = await import("./story-schema.ts");
  const system = readFileSync(new URL("../agents/drehbuch.md", import.meta.url), "utf8") + lessons("facts") + audience("story");
  const extra = avoid ? `\n\nA first draft used this angle and was not exciting enough: "${avoid}". Pick a DIFFERENT true moment.` : "";
  return JSON.parse(await ask("story", `Movie: ${topic}${extra}`, { system, json: true, schema: scriptJsonSchema, think: "low", check: checkScript })) as Script;
}

const critSchema = {
  type: "object",
  properties: {
    scores: { type: "object", properties: { tension: { type: "integer" }, clarity: { type: "integer" }, stakes: { type: "integer" }, escalation: { type: "integer" }, ending: { type: "integer" } }, required: ["tension", "clarity", "stakes", "escalation", "ending"] },
    rewrites: { type: "array", items: { type: "object", properties: { old: { type: "string" }, new: { type: "string" } }, required: ["old", "new"] } },
    better_angle: { type: "string" },
  },
  required: ["scores", "rewrites"],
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

/** Schritt B „Regie“: macht aus dem fertigen Text die volle Story (Drehort, Figuren, Requisiten, Kamera, Geräusche). Text kommt danach wörtlich aus A zurück. */
export async function stageStory(script: Script): Promise<import("./story-schema.ts").Story> {
  const { storyJsonSchema, genPropPrompt, cleanStory } = await import("./story-schema.ts");
  const system = readFileSync(new URL("../agents/story-autor.md", import.meta.url), "utf8") + genPropPrompt() + audience("story");
  const { candidates: _c, ...plain } = script;
  const prompt = `The script below is FINISHED. You are the director: add the staging only.\n` +
    `Keep exactly ${script.scenes.length} scenes in this order. Copy hook, outro, every beat and every line word for word; narration = the scene's lines joined with one space. Do NOT change, add or remove any word.\n` +
    `Add per scene: caption, setting, cast (everyone who speaks is in the cast), props, shots, sounds, delivery, where (scene 1), counter (where a number is said), key, extras. All cues must be words that are in that scene's lines.\n\nScript:\n${JSON.stringify(plain, null, 1)}`;
  return cleanStory(JSON.parse(await ask("staging", prompt, { system, json: true, schema: storyJsonSchema, check: (j) => { if (!Array.isArray(j?.scenes) || j.scenes.length < 5) throw new Error("Regie unvollständig"); } })));
}
