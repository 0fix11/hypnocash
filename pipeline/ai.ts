// KI-Router: Jede Aufgabe hat in config/ai.json eine Rangliste "anbieter:modell".
// Anbieter ohne Key werden übersprungen. Bei Überlastung, leerem Kontingent oder kaputter Antwort kommt der nächste dran.
// Jeder Aufruf landet in data/ki-log.jsonl (wer, wie lange, ob ok).
import "dotenv/config";
import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

export type Part = { text: string } | { image: string }; // image = PNG als base64
// think "low": kurz nachdenken (Story schreiben dauerte mit voller Denkzeit 5–9 min)
export type AskOpts = { system?: string; json?: boolean; schema?: object; temperature?: number; think?: "low"; check?: (j: any) => void }; // check: wirft bei unbrauchbarem JSON -> nächstes Modell

const cfg = JSON.parse(readFileSync(new URL("../config/ai.json", import.meta.url), "utf8")) as Record<string, string[]>;
export const PAUSE = "data/ki-pause"; // existiert = letzter Ausfall war Kontingent/Überlastung (siehe ask)

// Alle außer Gemini sprechen das OpenAI-Format
const OPENAI: Record<string, { url: () => string; key: () => string | undefined }> = {
  openrouter: { url: () => "https://openrouter.ai/api/v1", key: () => process.env.OPENROUTER_API_KEY },
  cerebras: { url: () => "https://api.cerebras.ai/v1", key: () => process.env.CEREBRAS_API_KEY },
  groq: { url: () => "https://api.groq.com/openai/v1", key: () => process.env.GROQ_API_KEY },
  cloudflare: {
    url: () => `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/v1`,
    key: () => (process.env.CLOUDFLARE_ACCOUNT_ID ? process.env.CLOUDFLARE_API_TOKEN : undefined),
  },
};
// Hängt ein Modell länger (Gemini brauchte einmal 17 min für eine Antwort), abbrechen und das nächste nehmen
const TIMEOUT_MS = 180_000;
const hasKey = (p: string) => (p === "gemini" ? !!process.env.GEMINI_API_KEY : !!OPENAI[p]?.key());

async function gemini(model: string, parts: Part[], o: AskOpts): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const r = await ai.models.generateContent({
    model,
    contents: [{ role: "user", parts: parts.map((x) => ("text" in x ? { text: x.text } : { inlineData: { mimeType: "image/png", data: x.image } })) }],
    config: {
      systemInstruction: o.system, temperature: o.temperature, abortSignal: AbortSignal.timeout(TIMEOUT_MS),
      ...(o.think ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
      ...(o.json ? { responseMimeType: "application/json", ...(o.schema ? { responseJsonSchema: o.schema } : {}) } : {}),
    },
  });
  return r.text ?? "";
}

// Kennt ein Modell die Denkzeit-Einstellung nicht (400), einmal ohne sie.
// Ist das Schema für Gemini zu groß (400 "too many states", große Story mit allen Listen), einmal mit dem Schema nur im Prompt.
const withoutThink = async (f: (o: AskOpts) => Promise<string>, o: AskOpts): Promise<string> => {
  try { return await f(o); } catch (e: any) {
    if (o.think && e?.status === 400 && /think|reason/i.test(String(e?.message))) return withoutThink(f, { ...o, think: undefined });
    if (o.schema && /too many states/i.test(String(e?.message))) return f({ ...o, schema: undefined, system: `${o.system ?? ""}\n\nAnswer ONLY with one JSON object matching this JSON schema:\n${JSON.stringify(o.schema)}` });
    throw e;
  }
};

async function openai(p: string, model: string, parts: Part[], o: AskOpts) {
  // JSON nur über den Prompt verlangen: nicht jeder Anbieter kennt response_format
  const sys = (o.system ?? "") + (o.json ? `\n\nAnswer ONLY with one JSON object, no other text.${o.schema ? ` It must match this JSON schema:\n${JSON.stringify(o.schema)}` : ""}` : "");
  const images = parts.some((x) => "image" in x);
  const content = images
    ? parts.map((x) => ("text" in x ? { type: "text", text: x.text } : { type: "image_url", image_url: { url: `data:image/png;base64,${x.image}` } }))
    : parts.map((x) => ("text" in x ? x.text : "")).join("\n\n");
  const res = await fetch(`${OPENAI[p].url()}/chat/completions`, {
    method: "POST", signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { Authorization: `Bearer ${OPENAI[p].key()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, temperature: o.temperature, ...(o.think && p === "openrouter" ? { reasoning: { effort: o.think } } : {}), messages: [...(sys.trim() ? [{ role: "system", content: sys }] : []), { role: "user", content }] }),
  });
  if (!res.ok) throw Object.assign(new Error(`${res.status} ${(await res.text()).slice(0, 300)}`), { status: res.status });
  const j = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return j.choices?.[0]?.message?.content ?? "";
}

function clean(out: string, json?: boolean) {
  out = out.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/^```\w*\n?|```\s*$/gm, "").trim();
  return json ? out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1) : out;
}

function log(entry: object) {
  try { mkdirSync("data", { recursive: true }); appendFileSync("data/ki-log.jsonl", JSON.stringify({ t: new Date().toISOString(), ...entry }) + "\n"); } catch { /* Log ist nur Zusatz */ }
}

/** Fragt die erste verfügbare KI aus der Rangliste der Aufgabe. Gibt den Text zurück (bei json: geprüftes JSON). */
export async function ask(task: string, input: string | Part[], o: AskOpts = {}): Promise<string> {
  const list = cfg[task];
  if (!list) throw new Error(`Aufgabe "${task}" fehlt in config/ai.json.`);
  const parts: Part[] = typeof input === "string" ? [{ text: input }] : input;
  const tries = task === "story" ? 4 : 2; // Story: bei Überlastung länger warten (5, 20, 45 s), Ausweichmodelle schreiben schwächer (ofix-Stil Raiders, 22.12.2026)
  const errors: string[] = [];
  // Zwei Durchgänge: Sind alle kurz überlastet, nach 60 s die ganze Liste nochmal (ofix 18.12.2026: nicht aufgeben, wenn ein Modell ausfällt)
  for (let round = 1; round <= 2; round++) {
  if (round === 2) { console.log(`   ${task}: alle Modelle ausgefallen, zweiter Durchgang in 60 s …`); await new Promise((r) => setTimeout(r, 60000)); }
  for (const use of list) {
    const p = use.slice(0, use.indexOf(":")), model = use.slice(use.indexOf(":") + 1);
    if (!hasKey(p)) continue;
    const sees = p === "gemini" || cfg.vision.includes(use);
    const ps = sees ? parts : parts.filter((x) => "text" in x); // Modelle ohne Bildverständnis bekommen nur den Text
    for (let attempt = 1; attempt <= tries; attempt++) {
      const t0 = Date.now();
      try {
        const out = clean(await withoutThink((oo) => (p === "gemini" ? gemini(model, ps, oo) : openai(p, model, ps, oo)), o), o.json);
        if (!out) throw new Error("leere Antwort");
        if (o.json) { const j = JSON.parse(out); o.check?.(j); }
        log({ task, use, ok: true, ms: Date.now() - t0 });
        if (use !== list.find((u) => hasKey(u.slice(0, u.indexOf(":"))))) console.log(`   (${task}: Ausweich ${use})`);
        rmSync(PAUSE, { force: true }); // KI liefert wieder: ein früherer Kontingent-Ausfall zählt nicht mehr
        return out;
      } catch (e: any) {
        const status = e?.status ?? 0, msg = String(e?.message ?? e).slice(0, 200);
        log({ task, use, ok: false, ms: Date.now() - t0, error: msg });
        // Kurz überlastet → nochmal; Tageskontingent leer → gleich weiter
        const busy = ([429, 500, 502, 503, 529].includes(status) || msg.includes("fetch failed")) && !/quota|per day|daily/i.test(msg);
        if (!busy || attempt === tries || /abort|timeout/i.test(msg)) { errors.push(`${use}: ${msg}`); console.log(`   ${use} geht nicht (${status || msg.slice(0, 60)}), nächster …`); break; }
        console.log(`   ${use} überlastet (${status || "Netz"}), neuer Versuch in ${5 * attempt ** 2} s …`);
        await new Promise((r) => setTimeout(r, 5000 * attempt ** 2));
      }
    }
  }
  }
  // Alle nur überlastet oder Kontingent leer: Markierung für video.yml (Lauf pausiert, Zwischenstand bleibt, Fortsetzen nach dem Reset)
  if (errors.length && errors.every((e) => /\b(429|503|529)\b|quota|rate.?limit|high demand|overload|abort|timeout/i.test(e))) {
    mkdirSync("data", { recursive: true }); writeFileSync(PAUSE, `${new Date().toISOString()} ${task}\n`);
  }
  throw new Error(`Keine KI hat für "${task}" geliefert.\n${errors.join("\n") || "Kein Key eingetragen (.env)."}`);
}
