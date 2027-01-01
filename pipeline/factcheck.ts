// Faktenprüfer (ofix 18.12.2026): Story schreiben, Zahlen und Fakten einmal prüfen (nicht zu streng), Fehler direkt im Text ersetzen.
// Die Story wird dabei nicht neu geschrieben: alles außer den Fehlerstellen bleibt Wort für Wort.
// Google-Suche gibt es im Gratis-Tarif nicht (Stand 09.12.2026): geprüft wird gegen den Wikipedia-Artikel zum Film (facts.ts).
import { readFileSync } from "node:fs";
import { ask, PAUSE } from "./ai.ts";
import { filmFacts, realSources } from "./facts.ts";
import { mkdirSync, writeFileSync } from "node:fs";
import { applyRewrites, critique, fixScript, stageStory, writeScript } from "./gemini.ts";
import { addRules, audience, lessons } from "./lessons.ts";
import { checkShape, cleanStory, genPropPrompt, mergeScript, polishStory, qualityIssues, storyJsonSchema, validateStory, type Script, type Story } from "./story-schema.ts";

export type Issue = { where: string; claim: string; verdict: string; fix: string };
export type Check = { verdict: "pass" | "fix"; issues: Issue[]; rules?: string[] };
export type CheckLog = { round: number; check: Check; validation: string[]; applied?: number; missed?: string[]; critic?: object; angle?: string }[];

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

export async function checkFacts(story: Story, topic?: string): Promise<Check> {
  const { voice: _v, ...text } = story; // Stimme/Zeiten sind für die Prüfung egal
  // Andere KI als die Story (config/ai.json), damit zwei unabhängige Meinungen prüfen
  const facts = await filmFacts(topic ?? story.movie);
  const ref = facts ? `\n\nREFERENCE (${facts.url}):\n"""\n${facts.text}\n"""\nCheck every number, date, name and who-did-what in the story against this reference, also numbers inside the story against each other. Flag everything that contradicts it, and every hard number or event it does not support (fix: what the reference says, or a softer wording without the number). Up to 8 issues.` : "";
  const c = JSON.parse(await ask("factcheck", JSON.stringify(text, null, 1) + ref, { system: prompt("faktenpruefer"), temperature: 0.1, json: true, schema: checkSchema })) as Check;
  c.issues ??= [];
  if (c.issues.length) c.verdict = "fix";
  return c;
}

export async function reviseStory(topic: string, draft: Story, problems: string[]): Promise<Story> {
  return cleanStory(JSON.parse(await ask("staging",
      `Movie story: ${topic}\n\nYour draft:\n${JSON.stringify(draft, null, 1)}\n\n` +
      `The validator found these form problems. Fix only these, change as few words as possible, ` +
      `and keep everything else word for word (facts, story arc, hook, loop, props, cast). ` +
      `If a cue or key word is missing from the narration, pick a word that is already there. Never add a word to the narration just to match a cue; every sentence must make sense when read aloud.\n- ${problems.join("\n- ")}`,
    { system: prompt("story-autor") + genPropPrompt() + lessons("facts") + audience("story"), json: true, schema: storyJsonSchema, check: checkShape })));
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
  out.scenes.forEach((sc, k) => syncLines(sc, story.scenes[k]?.narration ?? sc.narration));
  return { story: out, applied, missed };
}

/** Nach einer Korrektur müssen narration und lines wieder zusammenpassen (narration = alle lines hintereinander). */
export function syncLines(sc: Story["scenes"][number], before: string) {
  if (!sc.lines?.length) return;
  const joined = sc.lines.map((l) => l.text.trim()).join(" ");
  if (joined === sc.narration.trim()) return;
  if (sc.narration.trim() === before.trim()) { sc.narration = joined; return; } // nur lines geändert
  // narration geändert (Korrektur über eine Zeilengrenze): geänderten Bereich der Zeile zuordnen, in der er beginnt
  const a = joined, b = sc.narration.trim();
  let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let q = 0; while (q < a.length - p && q < b.length - p && a[a.length - 1 - q] === b[b.length - 1 - q]) q++;
  const start = p, end = a.length - q, repl = b.slice(p, b.length - q);
  let pos = 0;
  const out = sc.lines.map((l) => {
    const t = l.text.trim(), s0 = pos, e0 = pos + t.length; pos = e0 + 1;
    const from = Math.max(start, s0), to = Math.min(end, e0);
    if (from > to || (from === to && !(start === end && start >= s0 && start <= e0))) return l;
    const isFirst = start >= s0 && start <= e0;
    return { ...l, text: (t.slice(0, from - s0) + (isFirst ? repl : "") + t.slice(to - s0)).trim() };
  }).filter((l) => l.text);
  sc.lines = out;
  sc.narration = out.map((l) => l.text).join(" ");
}

/** Drehbuch (A) → Kritiker → Faktenprüfung → Regie (B) → Text aus A zurückkopieren → Form prüfen (ofix 23.12.2026: Spannung zuerst). */
export async function writeCheckedStory(topic: string): Promise<{ story: Story; log: CheckLog; passed: boolean }> {
  const facts = await filmFacts(topic);
  if (!facts) {
    mkdirSync("data", { recursive: true }); writeFileSync(PAUSE, `${new Date().toISOString()} wikipedia\n`);
    throw new Error(`Kein Wikipedia-Artikel zu "${topic}" erreichbar, Lauf pausiert (ohne echte Grundlage kein Video)`);
  }
  let script = await writeScript(topic);
  // Kritiker fällt aus (Kontingent): ohne ihn weiter, statt den Lauf zu stoppen
  const noCrit: import("./gemini.ts").Critique = { scores: { tension: 10, clarity: 10, stakes: 0, escalation: 0, ending: 0 }, rewrites: [] };
  let crit = await critique(script).catch((e) => (console.log(`   Kritiker nicht erreichbar: ${String(e).slice(0, 80)}`), noCrit));
  console.log(`   Kritiker: ${JSON.stringify(crit.scores)}, ${applyRewrites(script, crit.rewrites)} Zeilen neu`);
  if ((crit.scores?.tension ?? 10) < 7 || (crit.scores?.clarity ?? 10) < 7) {
    console.log(`   Spannung oder Klarheit unter 7: neues Drehbuch mit anderem Winkel${crit.better_angle ? ` (${crit.better_angle})` : ""}`);
    script = await writeScript(topic, script.angle + (crit.better_angle ? ` Better idea: ${crit.better_angle}` : ""));
    crit = await critique(script).catch(() => noCrit);
    console.log(`   Kritiker: ${JSON.stringify(crit.scores)}, ${applyRewrites(script, crit.rewrites)} Zeilen neu`);
  }
  const check = await checkFacts(script as unknown as Story, topic);
  const fx = applyFixes(script as unknown as Story, check.issues), applied = fx.applied;
  let missed = fx.missed;
  script = fx.story as unknown as Script;
  // Nicht ersetzbare Fakten-Fehler: Autor schreibt genau diese Stellen um, dann eine zweite Prüfung. Bleibt etwas offen: pausieren statt Video (ofix 23.12.2026)
  if (missed.length) {
    console.log(`   ${missed.length} Fakten-Fehler nicht im Text gefunden, Autor schreibt sie um`);
    script = await fixScript(topic, script, missed.map((i) => `${i.where}: "${i.claim}" is ${i.verdict}. Correct: ${i.fix}`));
    const again = await checkFacts(script as unknown as Story, topic);
    const fx2 = applyFixes(script as unknown as Story, again.issues);
    script = fx2.story as unknown as Script; missed = fx2.missed;
    check.issues.push(...again.issues);
    if (missed.length) {
      mkdirSync("data", { recursive: true }); writeFileSync(PAUSE, `${new Date().toISOString()} factcheck\n`);
      throw new Error(`Faktenprüfung nicht bestanden, Lauf pausiert:\n${missed.map((i) => `- ${i.where}: "${i.claim}" → ${i.fix}`).join("\n")}`);
    }
  }
  console.log(`   Faktenprüfung: ${check.issues.length} Punkte, ${applied.length} im Text ersetzt${missed.length ? `, ${missed.length} nicht gefunden` : ""}`);
  script.sources = await realSources(script.sources ?? [], script.movie, facts.url);
  let story = polishStory(mergeScript(await stageStory(script), script));
  let validation = validateStory(story);
  const quality = qualityIssues(story);
  // Formfehler und Qualitätslücken gesammelt in EINE Reparatur-Runde der Regie, Text bleibt danach wörtlich aus dem Drehbuch
  if (validation.length || quality.length) {
    console.log(`   ${validation.length} Formfehler, ${quality.length} Qualitätslücken, Regie bessert nach`);
    story = mergeScript(await reviseStory(topic, story, [...validation, ...quality]), script);
  }
  story = polishStory(story); // Rest im Code auffüllen (Winkel, Shots, Drehort, Ort-Badge)
  // Quelle unter Zahlen nur zeigen, wenn die Zahl wirklich im Artikel steht (die KI schrieb sonst "Variety" oder "GQ" dazu)
  for (const { counter } of story.scenes) if (counter) {
    const num = counter.value.match(/\d[\d.,]*\d/)?.[0];
    if (num && facts.text.includes(num)) counter.source = "Wikipedia"; else delete counter.source;
  }
  validation = validateStory(story);
  const left = qualityIssues(story);
  if (left.length) console.log(`   Qualität offen (blockiert nicht): ${left.join("; ")}`);
  const log: CheckLog = [{ round: 1, check, validation: [...validation, ...left.map((x) => `Qualität: ${x}`)], applied: applied.length, missed: missed.map((i) => `${i.where}: "${i.claim}" → ${i.fix}`), critic: crit.scores, angle: script.angle } as CheckLog[number]];
  if (check.issues.length) addRules("facts", check.rules ?? []); // Regeln kommen gleich mit der Prüfung (keine eigene Lern-Anfrage)
  return { story, log, passed: !missed.length && !validation.length };
}
