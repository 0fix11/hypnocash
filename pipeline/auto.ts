// Ganzer Lauf ohne Claude: Idee → (eine neue Requisite) → Story mit Faktencheck → Stimme → Video.
// npx tsx pipeline/auto.ts ["Thema"] [--neu]   (ohne Thema: nächster offene Tag der Plan-Tabelle in docs/IDEEN.md, sonst nächste Ideenkarte)
// npx tsx pipeline/auto.ts --date 22.12. --slot 2   (Plan-Eintrag, z. B. im Nachtlauf: zweiter Plan-Eintrag dieses Tages; schreibt runs/<id>/slot.json mit Sendezeit)
// Zwischenstand: Ein unfertiger Lauf (runs/<id>/auto.json ohne final.mp4) wird fortgesetzt, statt neu anzufangen. --neu erzwingt einen neuen.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { ask } from "./ai.ts";
import { PROPS, SETTINGS } from "./story-schema.ts";
import { GEN } from "../video/story/gen/index.ts";
import { GEN_SET_NAMES } from "../video/three/gen/names.ts";

type State = { topic: string; prop?: { kind: string; brief: string } | null; propDone?: boolean; set?: { name: string; brief: string } | null; setDone?: boolean };
const argv = process.argv.slice(2);
const opt = (k: string) => { const i = argv.indexOf(k); return i < 0 ? undefined : argv.splice(i, 2)[1]; };
const slotDate = opt("--date"), slotNo = Number(opt("--slot") ?? 0);
const want = argv.filter((a) => !a.startsWith("--")).join(" ").trim();
// Plan-Lauf (--date/--slot): nur einen unfertigen Lauf desselben Plan-Eintrags fortsetzen (z. B. nach Abbruch wegen KI-Kontingent)
const sameSlot = (d: string) => { try { const j = JSON.parse(readFileSync(`runs/${d}/slot.json`, "utf8")); return j.date === slotDate && j.slot === slotNo; } catch { return false; } };
const open = argv.includes("--neu") || !existsSync("runs") ? undefined : readdirSync("runs").sort().reverse()
  .filter((d) => existsSync(`runs/${d}/auto.json`) && !existsSync(`runs/${d}/final.mp4`) && (!slotDate || sameSlot(d)))
  .map((d) => ({ dir: `runs/${d}`, s: JSON.parse(readFileSync(`runs/${d}/auto.json`, "utf8")) as State }))
  .find((o) => !want || o.s.topic === want);
const dir = open?.dir ?? `runs/${new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19)}`;
const st: State = open?.s ?? { topic: want };
const save = () => { mkdirSync(dir, { recursive: true }); writeFileSync(`${dir}/auto.json`, JSON.stringify(st, null, 2)); };
if (open) console.log(`Setze unfertigen Lauf fort: ${dir}`);

// 1. Konzept
let topic = st.topic;
if (!topic) {
  const md = readFileSync("docs/IDEEN.md", "utf8");
  const done = md.slice(md.indexOf("## Erledigt")).toLowerCase();
  const cards = [...md.matchAll(/^### \d+\. (.+?) \((\d{4})[^\n]*\n[\s\S]*?\*\*Thema:\*\* `([^`]+)`/gm)];
  // Zuerst der Plan (Freigabe-Seite, ofix 18.12.): nächster Tag ab heute, dessen Film noch kein Video hat (stories/auto = schon gebaut)
  const norm = (s: string) => s.toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]/g, "");
  const made = new Set(existsSync("stories/auto") ? readdirSync("stories/auto").filter((f) => f.endsWith(".json"))
    .map((f) => norm(JSON.parse(readFileSync(`stories/auto/${f}`, "utf8")).movie ?? "")) : []);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const day = (d: string) => { const [dd, mm] = d.split(".").map(Number), x = new Date(today.getFullYear(), mm - 1, dd); if (+today - +x > 180 * 864e5) x.setFullYear(x.getFullYear() + 1); return x; };
  // Zeilen | Datum | Zeit | Film | Warum jetzt | (Spalte Zeit darf fehlen)
  const rows = md.split(/\r?\n/).map((l) => l.split("|").slice(1, -1).map((c) => c.trim()))
    .filter((c) => (c.length === 3 || c.length === 4) && /^\d\d\.\d\d\.$/.test(c[0]))
    .map((c) => c.length === 4 ? { date: c[0], time: c[1], film: c[2] } : { date: c[0], time: "", film: c[1] });
  let film: string | undefined;
  if (slotDate) {
    // Nachtlauf: Slot n = n-ter Eintrag des Tages (nach Zeit); Sendezeit aus dem Plan, sonst config/schedule.json
    const cfg = JSON.parse(readFileSync("config/schedule.json", "utf8")) as { zeitzone: string; zeiten: string[] };
    const row = rows.filter((r) => r.date === slotDate).sort((a, b) => a.time.localeCompare(b.time))[slotNo - 1];
    if (!row) throw new Error(`Kein Plan-Eintrag Nr. ${slotNo} für den ${slotDate} in docs/IDEEN.md.`);
    film = row.film;
    const time = row.time || cfg.zeiten[slotNo - 1], d = day(slotDate), iso = `${d.getFullYear()}-${slotDate.slice(3, 5)}-${slotDate.slice(0, 2)}T${time}:00`;
    const off = new Intl.DateTimeFormat("en", { timeZone: cfg.zeitzone, timeZoneName: "longOffset" }).formatToParts(new Date(`${iso}Z`)).find((p) => p.type === "timeZoneName")!.value.replace("GMT", "") || "+00:00";
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/slot.json`, JSON.stringify({ date: slotDate, time, slot: slotNo, publishAt: new Date(iso + off).toISOString() }, null, 2));
  } else film = rows.find((r) => day(r.date) >= today && !made.has(norm(r.film)) && !done.includes(r.film.toLowerCase()))?.film;
  const card = film ? cards.find(([, f]) => norm(f) === norm(film)) : cards.find(([, f]) => !done.includes(`: ${f.toLowerCase()}`) && !done.includes(`${f.toLowerCase()} (`));
  if (!film && !card) throw new Error("Kein offener Tag im Plan und keine offene Ideenkarte in docs/IDEEN.md.");
  topic = card ? card[3] : `${film}: the most surprising true story behind the movie`;
  if (film) console.log(`   Aus dem Plan: ${film}`);
}
st.topic = topic; save();
console.log(`1/3 Konzept: ${topic}`);

// 2. Requisite und Drehort: Fehlt für den Kernmoment etwas Wichtiges, baut Gemini es (sonst nimmt die Story Vorhandenes). Eine Anfrage entscheidet beides.
const have = [...PROPS, ...Object.keys(GEN)];
const places = [...SETTINGS, ...GEN_SET_NAMES];
if (st.prop === undefined) {
const plan = await ask("plan", `A 45-second cartoon Short tells this true movie story: "${topic}".
Existing props: ${have.join(", ")}.
Is ONE new generic prop needed to show the key moment much better than any existing prop? Only if clearly yes.
It must be a simple everyday object (no logos, brands, movie characters, real people), drawable as a cartoon sticker.
The whole Short plays at ONE filming location. Existing locations: ${places.join(", ")}.
Is a new location needed because no existing one fits where this story really happened? Only if clearly yes.
It must be a generic place (no famous film set, no real building from the movie, no brands), reusable for other movies.
Answer JSON: {"new_prop": null or {"kind": "snake_case_name", "brief": "what it is; action <verb>: what happens visually"}, "new_location": null or {"name": "snake_case_name", "brief": "place, era, time of day, weather; 5-8 things that must be visible around the actors"}}`,
{ json: true });
const { new_prop: np, new_location: ns } = JSON.parse(plan) as { new_prop?: { kind: string; brief: string } | null; new_location?: { name: string; brief: string } | null };
st.set = ns && /^[a-z][a-z0-9_]*$/.test(ns.name) && !(places as string[]).includes(ns.name) ? ns : null;
st.prop = np && /^[a-z][a-z0-9_]*$/.test(np.kind) ? np : null; save();
}
const np = st.prop;
if (np && (st.propDone || have.includes(np.kind))) console.log(`2/3 Requisite ${np.kind} aus Zwischenstand`);
else if (np) {
  console.log(`2/3 Neue Requisite: ${np.kind} (${np.brief})`);
  const r = spawnSync("npx", ["tsx", "pipeline/build-prop.ts", np.kind, JSON.stringify(np.brief)], { stdio: "inherit", shell: true });
  if (r.status !== 0) console.log("   Requisite nicht übernommen, die Story nimmt vorhandene.");
  st.propDone = true; save(); // auch bei Misserfolg: beim Fortsetzen nicht nochmal 15 min bauen
} else console.log("2/3 Keine neue Requisite nötig.");

// Neuer Drehort (pipeline/build-set.ts): steht danach im Schema, darum läuft die Story unten als eigener Prozess. Durchgefallen = vorhandener Ort.
if (st.set && !st.setDone) {
  console.log(`2/3 Neuer Drehort: ${st.set.name} (${st.set.brief})`);
  const r = spawnSync("npx", ["tsx", "pipeline/build-set.ts", st.set.name, JSON.stringify(st.set.brief)], { stdio: "inherit", shell: true });
  if (r.status !== 0) { console.log("   Drehort nicht übernommen, die Story nimmt einen vorhandenen."); st.set = null; }
  st.setDone = true; save();
}

// 3. Story (mit Faktencheck), Stimme, Video. Neue Requisiten stehen über genPropPrompt im Story-Prompt.
console.log("3/3 Story, Stimme, Video …");
execFileSync("npx", ["tsx", "pipeline/make-story.ts", JSON.stringify(st.set ? `${topic} (filming location: use setting "${st.set.name}")` : topic).replace(/\\"/g, "'"), "--run", dir], { stdio: "inherit", shell: true });
