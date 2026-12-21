// Wachsendes Wissen: Jede Prüfung (Faktencheck, Requisiten-Prüfung) wird zu allgemeinen Regeln verdichtet,
// in agents/lessons/<thema>.md gespeichert und beim nächsten Mal in den Prompt gelegt. GitHub-Läufe spielen die Dateien ins Repo zurück.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { ask } from "./ai.ts";

const MAX = 40; // ältere Regeln fallen raus, damit der Prompt klein bleibt
const file = (topic: string) => `agents/lessons/${topic}.md`;
const rules = (topic: string) => (existsSync(file(topic)) ? readFileSync(file(topic), "utf8").split("\n").filter((l) => l.startsWith("- ")) : []);

/** Gelernte Regeln als Prompt-Anhang (leer, wenn noch nichts gelernt). */
export function lessons(topic: string): string {
  const r = rules(topic);
  return r.length ? `\n\n## Lessons from earlier videos (follow them)\n${r.join("\n")}\n` : "";
}

/** Rückmeldung des Analysten aus echten Zuschauerzahlen (agents/audience/<abteilung>.md, pipeline/analyst.ts) als Prompt-Anhang. */
export function audience(dept: string): string {
  const f = `agents/audience/${dept}.md`;
  const r = existsSync(f) ? readFileSync(f, "utf8").split("\n").filter((l) => l.startsWith("- ")) : [];
  return r.length ? `\n\n## What our viewers responded to (analyst, real YouTube numbers; follow it unless it breaks a rule above)\n${r.join("\n")}\n` : "";
}

/** Konkrete Probleme dieses Laufs zu höchstens 2 neuen allgemeinen Regeln verdichten und speichern. Fehler sind egal (nur Zusatz). */
export async function learn(topic: string, what: string, problems: string[]) {
  if (!problems.length) return;
  try {
    const old = rules(topic);
    const out = JSON.parse(await ask("plan",
      `These problems were found while checking ${what}:\n- ${problems.slice(0, 12).join("\n- ")}\n\n` +
      `Existing rules:\n${old.join("\n") || "(none)"}\n\n` +
      `Write at most 2 NEW general rules (one short sentence each) that would prevent such problems in FUTURE videos about other topics. ` +
      `No rule that only fits this one case, none that repeats an existing rule. Answer JSON: {"rules": ["...", ...]} (empty list if nothing new).`,
      { json: true })) as { rules?: string[] };
    addRules(topic, out.rules ?? []);
  } catch (e) { console.log(`   Lernen übersprungen: ${String((e as Error).message).slice(0, 100)}`); }
}

/** Regeln speichern, die eine Prüfung gleich mitgeliefert hat (spart die eigene Lern-Anfrage). */
export function addRules(topic: string, rulesIn: string[]) {
  const old = rules(topic);
  const add = [...new Set(rulesIn.map((r) => `- ${String(r).trim().replace(/^- /, "")}`))].filter((r) => r.length > 6 && !old.includes(r)).slice(0, 2);
  if (!add.length) return;
  mkdirSync("agents/lessons", { recursive: true });
  writeFileSync(file(topic), `# Gelernte Regeln: ${topic} (automatisch, pipeline/lessons.ts)\n\n${[...old, ...add].slice(-MAX).join("\n")}\n`);
  console.log(`   Gelernt (${topic}): ${add.join(" | ")}`);
}
