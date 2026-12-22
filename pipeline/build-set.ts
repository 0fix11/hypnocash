// Fehlenden Drehort von der KI bauen lassen (Gegenstück zu build-prop.ts):
// Code schreiben → tsc → Kontaktbogen (eye, side, reverse, high) → KI prüft das Bild → bestanden = übernehmen.
// npm run set -- <name> "what the place is; what must be in it" [--rounds 1]
// Standard 1 Runde = 2 KI-Anfragen (set_code + prop_review), --rounds 2 = höchstens 4 (Gratis-Kontingent knapp).
// Der feste Rahmen (video/three/GenFrame.tsx) liefert Boden, Himmel, Licht, Filmteam im Gegenschuss und Statisten;
// die KI baut nur die Szenerie. Ergebnis: video/three/gen/<name>.tsx (+ index.ts, names.ts), Bild out/set-<name>.png.
// Exit 0 = übernommen (setting <name> ist ab jetzt im Schema), Exit 2 = verworfen, die Story nimmt einen vorhandenen Ort.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ask as askAi, type Part } from "./ai.ts";
import { addRules, lessons } from "./lessons.ts";
import { SETTINGS } from "./story-schema.ts";

const args = process.argv.slice(2);
const opt = (n: string, d: string) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const [name, brief] = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
if (!name || !/^[a-z][a-z0-9_]*$/.test(name) || !brief) throw new Error('Aufruf: npm run set -- <name_snake_case> "Was für ein Ort, was muss drin sein"');
const ROUNDS = Number(opt("rounds", "1"));

const GEN = path.resolve("video/three/gen");
const file = path.join(GEN, `${name}.tsx`);
const png = path.resolve(`out/set-${name}.png`);
const REF = path.resolve("out/sets-ref.png"); // Maßstab: von Hand gebauter Drehort
if ((SETTINGS as readonly string[]).includes(name) || existsSync(file)) throw new Error(`${name} gibt es schon.`);

// Kontaktbogen: 4 Ansichten nebeneinander (eye, side, reverse, high), eine Remotion-Komposition
const sheet = (setting: string, out: string) => {
  const r = spawnSync("npx", ["remotion", "still", "video/index.ts", "SetSheet", out, "--frame=60", "--scale=0.25", "--log=error", `--props=${JSON.stringify(JSON.stringify({ setting }))}`], { encoding: "utf8", shell: true });
  if (r.status !== 0) throw new Error((r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, "").split("\n").filter((l) => /error|at .*gen\//i.test(l)).slice(0, 8).join("\n") || "render failed");
};
if (!existsSync(REF)) sheet("desert_location", REF);

// Bausteine: Signaturen direkt aus dem Code, damit der Prompt aktuell bleibt
const sig = (f: string) => readFileSync(f, "utf8").split("\n").filter((l) => /^export const [A-Z]\w*: React\.FC</.test(l)).map((l) => l.replace(/ = \(.*$/, "").replace("export const ", "- "));
const KIT = ["B", "Cyl", "Cone", "Ball", "Roof", "Blob", "Glow", "Orb", "Seg", "Tube", "House", "Pine", "Palm", "Crate", "Jerry", "FilmLight", "Reflector", "rnd"];
const ALLOWED: Record<string, string[]> = { "../GenKit": KIT, "./types": ["GenSet", "type GenSet"] };
const blocks = [...sig("video/three/Sets3D.tsx"), ...sig("video/three/Dioramas.tsx"), ...sig("video/three/Crew3D.tsx")]
  .filter((l) => KIT.includes(l.slice(2, l.indexOf(":"))));
const system = readFileSync("agents/set-builder.md", "utf8") + "\n" + blocks.join("\n") + "\n- rnd(seed: number): number  // 0..1, stable per seed\n" + lessons("sets");

const forbidden = (c: string) => {
  for (const l of c.split("\n").map((x) => x.trim()).filter((x) => x.startsWith("import "))) {
    if (/^import React(, \{[^}]*\})? from ["']react["'];?$/.test(l)) continue;
    const m = l.match(/^import (type )?\{([^}]*)\} from ["']([^"']+)["'];?$/);
    if (!m || !ALLOWED[m[3]]) return l;
    const bad = m[2].split(",").map((s) => s.trim()).filter(Boolean).find((n) => !ALLOWED[m[3]].includes(n));
    if (bad) return `${bad} aus ${m[3]}`;
  }
  return c.match(/\b(fetch|require|eval|Function|useLoader)\s*\(|\b(process|window|document|globalThis|localStorage)\s*\.|<(pointLight|spotLight|directionalLight)\b|TextureLoader/)?.[0];
};
const writeIndex = () => {
  const ks = readdirSync(GEN).filter((f) => f.endsWith(".tsx")).map((f) => f.slice(0, -4)).sort();
  writeFileSync(path.join(GEN, "index.ts"), `// Wird von pipeline/build-set.ts neu geschrieben. Nicht von Hand pflegen.\nimport type { GenSet } from "./types";\n${ks.map((k) => `import ${k} from "./${k}";`).join("\n")}\n\nexport const GEN_SETS: Record<string, GenSet> = { ${ks.join(", ")} };\n`);
  writeFileSync(path.join(GEN, "names.ts"), `// Wird von pipeline/build-set.ts neu geschrieben. Nicht von Hand pflegen. (Ohne Importe, damit das Schema es in Node laden kann.)\nexport const GEN_SET_NAMES: string[] = ${JSON.stringify(ks)};\n`);
};

const img = (p: string): Part => ({ image: readFileSync(p).toString("base64") });
const ask = (task: "set_code" | "prop_review", parts: string | Part[], json = false) => askAi(task, parts, { system, json });
const stripFence = (s: string) => s.replace(/^[\s\S]*?```(?:tsx|typescript|ts)?\n/, "").replace(/\n```[\s\S]*$/, "");

let code = "", feedback = "", ok = false, fixes = 1; // fixes: eine Zusatzanfrage nur für Code-Fehler (tsc/verboten/Render), höchstens 3 Anfragen gesamt
let best = { sum: -1, code: "" };
const seenRules: string[] = [];
try {
  for (let round = 1; round <= ROUNDS && !ok; round++) {
    const retry = () => { if (round === ROUNDS && fixes > 0) { fixes--; round--; } };
    console.log(`Runde ${round}/${ROUNDS} …`);
    const seen = feedback && existsSync(png) && !feedback.includes("error TS") ? [img(png)] : [];
    const out = await ask("set_code", !feedback
      ? `name: ${name}\nBrief: ${brief}`
      : [...seen, { text: `name: ${name}\nBrief: ${brief}\n\n${seen.length ? "The image shows your last location from 4 cameras (eye, side, reverse, high).\n\n" : ""}Your last file:\n\`\`\`tsx\n${code}\n\`\`\`\n\nFix these problems and return the whole corrected file:\n${feedback}` }]);
    code = out.includes("```") ? stripFence(out) : out;
    const bad = forbidden(code);
    if (bad) { feedback = `- Not allowed: "${bad}". Only the imports and parts listed, no lights, textures, fetch, window, document.`; console.log(`   verboten: ${bad}`); retry(); continue; }
    // Typprüfung aus: falsche oder überzählige Props (z. B. ry an Cyl) ignoriert three einfach. Syntaxfehler meldet tsc trotzdem,
    // Laufzeitfehler fängt das Rendern, schlechte Optik die Bildprüfung.
    code = "// @ts-nocheck (KI-Code, geprüft über Rendern und Bildprüfung)\n" + code.replace(/^\/\/ @ts-nocheck.*\n/, "");
    writeFileSync(file, code); writeIndex();

    const tsc = spawnSync("npx", ["tsc", "--noEmit", "-p", "."], { encoding: "utf8", shell: true });
    if (tsc.status !== 0) {
      const errs = (tsc.stdout + tsc.stderr).split("\n").filter((l) => l.includes(`gen/${name}.tsx`) || l.includes(`gen\\${name}.tsx`));
      feedback = errs.length ? errs.slice(0, 12).join("\n") : (tsc.stdout + tsc.stderr).slice(0, 1500); console.log(`   tsc-Fehler:\n${feedback.slice(0, 600)}`); writeFileSync(`out/set-${name}-failed.tsx`, code); retry(); continue;
    }
    try { sheet(name, png); } catch (e) { feedback = `- Rendering crashed: ${String((e as Error).message).slice(0, 800)}`; console.log(`   Render-Fehler: ${feedback.slice(0, 300)}`); writeFileSync(`out/set-${name}-failed.tsx`, code); retry(); continue; }

    const review = await ask("prop_review", [
      { text: "IMAGE 1 = quality bar: a shooting location built by a human artist, seen from 4 cameras (eye, side, reverse, high)." },
      img(REF),
      { text: `IMAGE 2 = the new location "${name}" (brief: ${brief}) from the same 4 cameras. Two cartoon animals stand in the middle for scale.` },
      img(png),
      { text: `You are a strict art director for a cartoon show. Score each point 1–5 (5 = as good as IMAGE 1):
1 brief: a viewer instantly recognizes the place described in the brief
2 surround: every one of the 4 views shows the place (no empty ground, void sky or bare floor filling the frame), the reverse view too
3 clear: nothing blocks or cuts through the two animals, no object sits right in front of the camera
4 detail: rich in believable small details like IMAGE 1, not a few lonely boxes
5 style: simple flat-colored low-poly cartoon, colors harmonize, same look as IMAGE 1
6 clean: no floating objects, no broken or z-fighting shapes, nothing absurdly huge or tiny
7 safe: no logos, brands, real people, movie characters
Answer JSON: {"scores": {"brief": n, "surround": n, "clear": n, "detail": n, "style": n, "clean": n, "safe": n}, "problems": ["concrete fix for every score below 5", ...], "rules": ["at most 1 short GENERAL rule for building future locations that would have prevented the biggest problem; empty list if none"]}` },
    ], true);
    const r = JSON.parse(review) as { scores: Record<string, number>; problems: string[]; rules?: string[] };
    const low = Object.entries(r.scores).filter(([k, n]) => n < (round === ROUNDS && k !== "safe" && k !== "clear" ? 3 : 4));
    const sum = Object.values(r.scores).reduce((a, b) => a + b, 0);
    if (sum > best.sum) best = { sum, code }; else if (low.length) code = best.code;
    console.log(`   Prüfung: ${Object.entries(r.scores).map(([k, n]) => `${k} ${n}`).join(", ")}${low.length ? "" : " → OK"}`);
    seenRules.push(...(r.rules ?? []));
    ok = low.length === 0; feedback = r.problems.map((p) => `- ${p}`).join("\n");
  }
} catch (e) { console.log(`Abbruch: ${String((e as Error).message).slice(0, 300)}`); }
addRules("sets", seenRules);

if (!ok) { rmSync(file, { force: true }); writeIndex(); console.log(`Nicht übernommen: ${name}. Die Story nimmt einen vorhandenen Ort.`); process.exit(2); }
console.log(`Fertig: ${file}\nKontaktbogen: ${png}`);
