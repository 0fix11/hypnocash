// Faktenprüfer: ein zweiter Gemini-Agent prüft jede Behauptung, der Story-Autor bessert nach (max. 2 Runden).
// Ohne Google-Suche (im Gratis-Tarif nicht verfügbar, Stand 09.12.2026): Gemini prüft aus eigenem Wissen, streng.
import { readFileSync } from "node:fs";
import { geminiClient, withRetry, writeStory } from "./gemini.ts";
import { genPropPrompt, storyJsonSchema, validateStory, type Story } from "./story-schema.ts";

export type Issue = { where: string; claim: string; verdict: string; fix: string };
export type Check = { verdict: "pass" | "fix"; issues: Issue[] };
export type CheckLog = { round: number; check: Check; validation: string[] }[];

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
  },
  required: ["verdict", "issues"],
};

const prompt = (name: string) => readFileSync(new URL(`../agents/${name}.md`, import.meta.url), "utf8");

export async function checkFacts(story: Story): Promise<Check> {
  const { voice: _v, ...text } = story; // Stimme/Zeiten sind für die Prüfung egal
  const res = await withRetry((m) => geminiClient().models.generateContent({
    model: m,
    contents: JSON.stringify(text, null, 1),
    config: { systemInstruction: prompt("faktenpruefer"), temperature: 0.1, responseMimeType: "application/json", responseJsonSchema: checkSchema },
  }));
  if (!res.text) throw new Error("Faktenprüfer hat keinen Text geliefert.");
  const c = JSON.parse(res.text) as Check;
  if (c.issues.length) c.verdict = "fix";
  return c;
}

async function reviseStory(topic: string, draft: Story, problems: string[]): Promise<Story> {
  const res = await withRetry((m) => geminiClient().models.generateContent({
    model: m,
    contents:
      `Movie story: ${topic}\n\nYour draft:\n${JSON.stringify(draft, null, 1)}\n\n` +
      `A fact-checker and the validator found these problems. Fix every one: use the correct fact, soften with "reportedly", or remove the claim. ` +
      `Keep everything else (story arc, hook strength, loop, props, cast) as it is, but keep all rules, cue words and lengths valid.\n- ${problems.join("\n- ")}`,
    config: { systemInstruction: prompt("story-autor") + genPropPrompt(), responseMimeType: "application/json", responseJsonSchema: storyJsonSchema },
  }));
  if (!res.text) throw new Error("Story-Autor hat bei der Nachbesserung keinen Text geliefert.");
  return JSON.parse(res.text);
}

/** Story schreiben, prüfen, nachbessern. Gibt die beste Fassung und das Prüfprotokoll zurück. */
export async function writeCheckedStory(topic: string, maxRounds = 2): Promise<{ story: Story; log: CheckLog; passed: boolean }> {
  let story = await writeStory(topic);
  const log: CheckLog = [];
  for (let round = 1; ; round++) {
    const check = await checkFacts(story);
    const validation = validateStory(story);
    log.push({ round, check, validation });
    const problems = [...check.issues.map((i) => `${i.where}: "${i.claim}" is ${i.verdict}. Fix: ${i.fix}`), ...validation];
    console.log(`   Faktenprüfung Runde ${round}: ${check.issues.length} Faktenprobleme, ${validation.length} Formfehler`);
    if (!problems.length) return { story, log, passed: true };
    if (round > maxRounds) return { story, log, passed: false };
    story = await reviseStory(topic, story, problems);
  }
}
