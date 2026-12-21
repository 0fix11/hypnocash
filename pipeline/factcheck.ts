// Faktenprüfer (ofix 18.12.2026): Story schreiben, Zahlen und Fakten einmal prüfen (nicht zu streng), Fehler direkt im Text ersetzen.
// Die Story wird dabei nicht neu geschrieben: alles außer den Fehlerstellen bleibt Wort für Wort.
// Ohne Google-Suche (im Gratis-Tarif nicht verfügbar, Stand 09.12.2026): Gemini prüft aus eigenem Wissen, streng.
import { readFileSync } from "node:fs";
import { ask } from "./ai.ts";
import { writeStory } from "./gemini.ts";
import { addRules, audience, lessons } from "./lessons.ts";
import { genPropPrompt, storyJsonSchema, validateStory, type Story } from "./story-schema.ts";

export type Issue = { where: string; claim: string; verdict: string; fix: string };
export type Check = { verdict: "pass" | "fix"; issues: Issue[]; rules?: string[] };
export type CheckLog = { round: number; check: Check; validation: string[]; applied?: number; missed?: string[] }[];

const checkSchema = {
  type: "object",
  properties: {
    verdict: { type: "string", enum: ["pass", "fix"] },
    issues: {
      type: "array",
      items: {
        type: "object",
        properties: {
          where: { type: "string" },
          claim: { type: "string" },
          verdict: { type: "string", enum: ["wrong", "exaggerated", "unsure", "invented", "inconsistent"] },
          fix: { type: "string" },
        },
        required: ["where", "claim", "verdict", "fix"],
      },
    },
    rules: { type: "array", items: { type: "string" } },
  },
  required: ["verdict", "issues"],
};

const prompt = (name: string) => readFileSync(new URL(`../agents/${name}.md`, import.meta.url), "utf8");

export async function checkFacts(story: Story): Promise<Check> {
  const { voice: _v, ...text } = story; // Stimme/Zeiten sind für die Prüfung egal
  // Andere KI als die Story (config/ai.json), damit zwei unabhängige Meinungen prüfen
  const c = JSON.parse(await ask("factcheck", JSON.stringify(text, null, 1), { system: prompt("faktenpruefer"), temperature: 0.1, json: true, schema: checkSchema })) as Check;
  c.issues ??= [];
  if (c.issues.length) c.verdict = "fix";
  return c;
}

export async function reviseStory(topic: string, draft: Story, problems: string[]): Promise<Story> {
  return JSON.parse(await ask("story",
      `Movie story: ${topic}\n\nYour draft:\n${JSON.stringify(draft, null, 1)}\n\n` +
      `The validator found these form problems. Fix only these, change as few words as possible, ` +
      `and keep everything else word for word (facts, story arc, hook, loop, props, cast).\n- ${problems.join("\n- ")}`,
    { system: prompt("story-autor") + genPropPrompt() + lessons("facts") + audience("story"), json: true, schema: storyJsonSchema, think: "low" }));
}

// Felder, die nur Technik sind: dort wird nie ersetzt
const SKIP = new Set(["kind", "action", "place", "holder", "cue", "cast", "setting", "music", "lang", "voice", "sources"]);

/** Fehler direkt im Text ersetzen: Fundstelle (exakt, sonst ohne Groß/Klein) → Ersatz. Rest bleibt Wort für Wort. */
export function applyFixes(story: Story, issues: Issue[]): { story: Story; applied: Issue[]; missed: Issue[] } {
  const applied: Issue[] = [], missed: Issue[] = [];
  const out = JSON.parse(JSON.stringify(story)) as Story;
  for (const i of issues) {
    if (!i.claim?.trim() || i.fix == null || i.claim === i.fix) { missed.push(i); continue; }
    let hit = false;
    const walk = (o: Record<string, unknown>) => {
      for (const [k, v] of Object.entries(o)) {
        if (SKIP.has(k)) continue;
        if (typeof v === "string") {
          const at = v.includes(i.claim) ? v.indexOf(i.claim) : v.toLowerCase().indexOf(i.claim.toLowerCase());
          if (at < 0) continue;
          const orig = v.slice(at, at + i.claim.length);
          const fix = /[A-Z]/.test(orig) && orig === orig.toUpperCase() ? i.fix.toUpperCase() : i.fix; // Bauchbinden sind GROSS geschrieben
          o[k] = v.slice(0, at) + fix + v.slice(at + i.claim.length); hit = true;
        } else if (v && typeof v === "object") walk(v as Record<string, unknown>);
      }
    };
    walk(out as unknown as Record<string, unknown>);
    (hit ? applied : missed).push(i);
  }
  return { story: out, applied, missed };
}

/** Story schreiben → Zahlen und Fakten einmal prüfen → nur die Fehler im Text ersetzen. */
export async function writeCheckedStory(topic: string): Promise<{ story: Story; log: CheckLog; passed: boolean }> {
  const draft = await writeStory(topic);
  const check = await checkFacts(draft);
  const { story: fixed, applied, missed } = applyFixes(draft, check.issues);
  let story = fixed;
  let validation = validateStory(story);
  console.log(`   Faktenprüfung: ${check.issues.length} Punkte, ${applied.length} im Text ersetzt${missed.length ? `, ${missed.length} nicht gefunden` : ""}`);
  // Nur wenn ein Ersatz eine Form-Regel bricht (z. B. Stichwort weg, zu lang): einmal gezielt nachbessern lassen
  if (validation.length) {
    console.log(`   ${validation.length} Formfehler nach dem Ersetzen, Autor bessert nach`);
    story = await reviseStory(topic, story, validation);
    validation = validateStory(story);
  }
  const log: CheckLog = [{ round: 1, check, validation, applied: applied.length, missed: missed.map((i) => `${i.where}: "${i.claim}" → ${i.fix}`) }];
  if (check.issues.length) addRules("facts", check.rules ?? []); // Regeln kommen gleich mit der Prüfung (keine eigene Lern-Anfrage)
  return { story, log, passed: !missed.length && !validation.length };
}
