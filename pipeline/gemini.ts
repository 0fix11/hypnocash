import "dotenv/config";
import { readFileSync } from "node:fs";
import { GoogleGenAI } from "@google/genai";
import { Ranking, rankingJsonSchema } from "./schema.ts";

export function geminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY fehlt in .env (siehe .env.example).");
  return new GoogleGenAI({ apiKey });
}

export const model = () => process.env.GEMINI_MODEL || "gemini-3.8-flash";

export async function writeRanking(topic: string): Promise<Ranking> {
  const ai = geminiClient();
  const system = readFileSync(new URL("../agents/ranking-autor.md", import.meta.url), "utf8");
  const res = await withRetry((m) => ai.models.generateContent({
    model: m,
    contents: `Topic: ${topic}`,
    config: {
      systemInstruction: system,
      responseMimeType: "application/json",
      responseJsonSchema: rankingJsonSchema,
    },
  }));
  const text = res.text;
  if (!text) throw new Error("Gemini hat keinen Text geliefert.");
  const r = JSON.parse(text) as Ranking;
  r.items.sort((a, b) => b.rank - a.rank);
  return r;
}

// Überlastung (429/503) abfangen: 3 Versuche pro Modell mit Wartezeit, dann Ausweichmodelle.
const FALLBACKS = (process.env.GEMINI_FALLBACKS || "gemini-3.7-flash,gemini-3.5-flash").split(",").map((x) => x.trim()).filter(Boolean);
export async function withRetry<T>(call: (model: string) => Promise<T>): Promise<T> {
  const models = [model(), ...FALLBACKS.filter((m) => m !== model())];
  let last: unknown;
  for (const m of models) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const r = await call(m);
        if (m !== model()) console.log(`   (Ausweichmodell ${m} benutzt)`);
        return r;
      } catch (e: any) {
        last = e;
        const status = e?.status ?? 0;
        const netErr = String(e?.message ?? "").includes("fetch failed"); // Verbindungsabbruch (ECONNRESET)
        if (status !== 429 && status !== 503 && status !== 500 && !netErr) throw e;
        const wait = attempt * 5000;
        console.log(`   ${m} überlastet (${status || "Netz"}), neuer Versuch in ${wait / 1000} s …`);
        await new Promise((r) => setTimeout(r, wait));
      }
    }
  }
  throw last;
}

export async function writeStory(topic: string): Promise<import("./story-schema.ts").Story> {
  const { storyJsonSchema, genPropPrompt } = await import("./story-schema.ts");
  const ai = geminiClient();
  const system = readFileSync(new URL("../agents/story-autor.md", import.meta.url), "utf8") + genPropPrompt();
  const res = await withRetry((m) => ai.models.generateContent({
    model: m,
    contents: `Movie story: ${topic}`,
    config: { systemInstruction: system, responseMimeType: "application/json", responseJsonSchema: storyJsonSchema },
  }));
  if (!res.text) throw new Error("Gemini hat keinen Text geliefert.");
  return JSON.parse(res.text);
}
