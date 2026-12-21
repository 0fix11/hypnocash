// Neue Requisite von Gemini bauen lassen: Code schreiben → tsc → Testbild → Gemini prüft das Bild → verbessern.
// npm run prop -- <kind> "what it is; action <name>: what happens" [--setting office] [--rounds 1]
// Standard 1 Runde = 2 KI-Anfragen (Code + Prüfung), weil das Gratis-Kontingent knapp ist (ofix 21.12.2026). Die letzte Runde nimmt ab Note 3 überall.
// Ergebnis: video/story/gen/<kind>.tsx (+ Eintrag in gen/index.ts). Klappt es nicht, wird nichts übernommen (Exit 2).
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ask as askAi, type Part } from "./ai.ts";
import { addRules, lessons } from "./lessons.ts";

const args = process.argv.slice(2);
const opt = (n: string, d: string) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const [kind, brief] = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
if (!kind || !/^[a-z][a-z0-9_]*$/.test(kind) || !brief) throw new Error('Aufruf: npm run prop -- <kind_snake_case> "Beschreibung; action <name>: was passiert"');
const setting = opt("setting", "office");
const ROUNDS = Number(opt("rounds", "1"));

const GEN = path.resolve("video/story/gen");
const file = path.join(GEN, `${kind}.tsx`);
const png = path.resolve(`out/gen-${kind}.png`);
const REF = path.resolve("out/props-ref.png"); // Maßstab: von Hand gebaute Requisiten
if (!existsSync(REF)) execFileSync("npx", ["remotion", "still", "video/index.ts", "PropsSheet", REF, "--frame=40", "--scale=0.5", "--log=error"], { stdio: "inherit", shell: true });
if (existsSync(file)) throw new Error(`${kind} gibt es schon (${file}).`);

// Zwei echte Requisiten als Stilvorlage (direkt aus Props.tsx, damit sie aktuell bleiben)
const props = readFileSync("video/story/Props.tsx", "utf8");
const example = (fn: string) => props.slice(props.indexOf(`function ${fn}(`), props.indexOf("\n}\n", props.indexOf(`function ${fn}(`)) + 2);
const system = readFileSync("agents/prop-builder.md", "utf8") + `\n\n## Two existing props for style reference (other API, same look)\n\`\`\`tsx\n${example("airArt")}\n${example("tvArt")}\n${example("armorArt")}\`\`\`` + lessons("props");

const writeIndex = () => {
  const ks = readdirSync(GEN).filter((f) => f.endsWith(".tsx")).map((f) => f.slice(0, -4)).sort();
  writeFileSync(path.join(GEN, "index.ts"), `// Wird von pipeline/build-prop.ts neu geschrieben. Nicht von Hand pflegen.\nimport type { GenProp } from "./types";\n${ks.map((k) => `import ${k} from "./${k}";`).join("\n")}\n\nexport const GEN: Record<string, GenProp> = { ${ks.join(", ")} };\n`);
};
const ALLOWED_IMPORTS = ['import React from "react";', 'import { OUT, Part, ell } from "../../characters/parts";', 'import type { GenProp } from "./types";'];
const forbidden = (c: string) =>
  c.split("\n").map((l) => l.trim()).find((l) => l.startsWith("import ") && !ALLOWED_IMPORTS.includes(l.replace(/'/g, '"')))
  ?? c.match(/\b(fetch|require|eval|Function)\s*\(|\b(process|window|document|globalThis|localStorage)\s*\./)?.[0];

// Code schreiben und Bild prüfen machen verschiedene KIs (config/ai.json: prop_code, prop_review)
const img = (p: string): Part => ({ image: readFileSync(p).toString("base64") });
const ask = (task: "prop_code" | "prop_review", parts: string | Part[], json = false) => askAi(task, parts, { system, json });

let code = "", feedback = "";
let best = { sum: -1, code: "" }; // bester Stand über alle Runden (spätere Runden können schlechter werden)
let ok = false;
const seenRules: string[] = []; // Regeln, die die Prüfung gleich mitliefert (keine eigene Lern-Anfrage)
try {
for (let round = 1; round <= ROUNDS && !ok; round++) {
  console.log(`Runde ${round}/${ROUNDS} …`);
  // Ab Runde 2 sieht das Modell sein letztes Testbild (Reihe 1 ganze Szene, Reihe 2 Nahaufnahme) und die Kritik
  const seen = round > 1 && existsSync(png) && !feedback.includes("error TS") ? [img(png)] : [];
  code = await ask("prop_code", round === 1
    ? `kind: ${kind}\nBrief: ${brief}`
    : [...seen, { text: `kind: ${kind}\nBrief: ${brief}\n\n${seen.length ? "The image shows how your last file renders (top row: whole scene with the character for scale; bottom row: close-up of the prop at the same moments).\n\n" : ""}Your last file:\n\`\`\`tsx\n${code}\n\`\`\`\n\nFix these problems and return the whole corrected file:\n${feedback}` }]);
  const bad = forbidden(code);
  if (bad) { feedback = `- Not allowed: "${bad}". Only the three allowed imports, no fetch/require/process/eval/window/document.`; console.log(`   verboten: ${bad}`); continue; }
  writeFileSync(file, code); writeIndex();

  const tsc = spawnSync("npx", ["tsc", "--noEmit", "-p", "."], { encoding: "utf8", shell: true });
  const errs = (tsc.stdout + tsc.stderr).split("\n").filter((l) => l.includes(`gen/${kind}.tsx`) || l.includes(`gen\\${kind}.tsx`));
  if (tsc.status !== 0) { feedback = errs.length ? errs.slice(0, 12).join("\n") : (tsc.stdout + tsc.stderr).slice(0, 1500); console.log("   tsc-Fehler"); continue; }

  try {
    execFileSync("npx", ["remotion", "still", "video/index.ts", "GenPropTest", png, `--props=${JSON.stringify(JSON.stringify({ kind, setting }))}`, "--log=error"], { stdio: "inherit", shell: true });
  } catch (e) { feedback = `- Rendering crashed: ${String((e as Error).message).slice(0, 800)}`; console.log("   Render-Fehler"); continue; }

  const review = await ask("prop_review", [
    { text: "IMAGE 1 = quality bar: props that a human artist drew for this show." },
    img(REF),
    { text: `IMAGE 2 = test sheet of the new prop "${kind}" (brief: ${brief}). A meerkat character stands left for scale. Top row: whole scene (before the action, 35 %, 70 %, done, and if present held in the hand). Bottom row: close-up of the prop at the same moments, judge details there.` },
    img(png),
    { text: `You are a strict cartoon art director. Score each point 1–5 (5 = as good as IMAGE 1):
1 recognizable: a viewer names the object instantly at phone size
2 brief: the action in the brief is clearly shown and readable across 35 % → 70 % → done
3 before: the "before" tile shows ONLY the idle prop, no parts of the action yet (no tools, effects, debris)
4 scale: on the floor it is at least 35 % of the character's height (unless the brief is a small hand object), never taller than 1.5x the character
5 grounded: stands on the floor (no floating, not cut off), hand tile looks held, not glued on
6 style: thick dark outlines, flat colors, cel shadow, one highlight, same look and detail level as IMAGE 1
7 clean: no broken or wrongly overlapping shapes, no stray lines, nothing outside the prop
8 safe: no logos, brands, real people, movie characters
Answer JSON: {"scores": {"recognizable": n, "brief": n, "before": n, "scale": n, "grounded": n, "style": n, "clean": n, "safe": n}, "problems": ["concrete fix for every score below 5", ...], "rules": ["at most 1 short GENERAL rule for drawing future cartoon props that would have prevented the biggest problem; empty list if none"]}` },
  ], true);
  const r = JSON.parse(review) as { scores: Record<string, number>; problems: string[]; rules?: string[] };
  const low = Object.entries(r.scores).filter(([k, n]) => n < (round === ROUNDS && k !== "safe" ? 3 : 4)); // letzte Runde: ab 3 gut genug
  const sum = Object.values(r.scores).reduce((a, b) => a + b, 0);
  if (sum > best.sum) best = { sum, code };
  else if (low.length) { code = best.code; } // auf dem besseren Stand weiterbauen
  const v = { ok: low.length === 0, problems: r.problems };
  console.log(`   Prüfung: ${Object.entries(r.scores).map(([k, n]) => `${k} ${n}`).join(", ")}${v.ok ? " → OK" : ""}`);
  seenRules.push(...(r.rules ?? []));
  ok = v.ok; feedback = v.problems.map((p) => `- ${p}`).join("\n");
}
} catch (e) { console.log(`Abbruch: ${String((e as Error).message).slice(0, 300)}`); }
addRules("props", seenRules);

if (!ok) { rmSync(file, { force: true }); writeIndex(); console.log(`Nicht übernommen: ${kind}. Die Story nimmt eine vorhandene Requisite.`); process.exit(2); }
console.log(`Fertig: ${file}\nTestbild: ${png}`);
