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
