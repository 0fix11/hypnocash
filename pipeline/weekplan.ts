// Wochenplan für docs/IDEEN.md, ohne Claude (KI-Aufgabe "plan" in config/ai.json).
// npx tsx pipeline/weekplan.ts            nächste 7 Tage ab dem letzten Plan-Eintrag anlegen (2 Videos pro Tag) samt Ideenkarten
// npx tsx pipeline/weekplan.ts --adjust   ungebaute Einträge nachbessern, wenn agents/audience/ideas.md (Analyst) es nahelegt;
//                                         sind weniger als 8 ungebaute übrig, stattdessen die nächste Woche anlegen (max. 21 Tage voraus)
// Gebaute Videos (stories/auto/*.json) und Zeilen bis einschließlich morgen bleiben immer unverändert. Eine KI-Anfrage pro Lauf (Kontingent).
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { ask } from "./ai.ts";

// Sendezeiten (Wiener Zeit, ofix 20.12.2026); maßgeblich ist config/schedule.json "zeiten", falls vorhanden
const TIMES: string[] = existsSync("config/schedule.json") ? JSON.parse(readFileSync("config/schedule.json", "utf8")).zeiten ?? ["16:00", "21:00"] : ["16:00", "21:00"];
const FILE = "docs/IDEEN.md";
const adjust = process.argv.includes("--adjust");
const dry = process.argv.includes("--dry");

type Row = { date: Date; time: string; film: string; why: string };
type Card = { film: string; year: number; title: string; hook: string; core: string; prop: string; topic: string };

let md = readFileSync(FILE, "utf8");
const norm = (s: string) => s.toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]/g, "");
const today = new Date(process.env.PLAN_TODAY ?? Date.now()); today.setHours(0, 0, 0, 0); // PLAN_TODAY=2026-12-27 zum Testen
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const fmt = (d: Date) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.`;
const parseDay = (s: string) => {
  const [dd, mm] = s.split(".").map(Number), x = new Date(today.getFullYear(), mm - 1, dd);
  if (+today - +x > 180 * 864e5) x.setFullYear(x.getFullYear() + 1); // Jahreswechsel
  if (+x - +today > 180 * 864e5) x.setFullYear(x.getFullYear() - 1);
  return x;
};

// Plan-Tabelle lesen
const planStart = md.search(/^## Plan/m), planEnd = md.indexOf("\n## ", planStart + 1);
if (planStart < 0) throw new Error(`Keine "## Plan"-Tabelle in ${FILE}.`);
const rows: Row[] = [...md.slice(planStart, planEnd).matchAll(/^\| (\d\d\.\d\d\.) \| (\d\d:\d\d) \| ([^|]+?) \| ([^|]*?) \|\r?$/gm)]
  .map(([, d, time, film, why]) => ({ date: parseDay(d), time, film: film.trim(), why: why.trim() }));

// Was schon da ist: Karten, gebaute Videos, Erledigt
const cardTitles = [...md.matchAll(/^### (\d+)\. (.+?) \((\d{4})/gm)];
const hasCard = new Set(cardTitles.map((m) => norm(m[2])));
const nextNo = Math.max(0, ...cardTitles.map((m) => Number(m[1]))) + 1;
const made = new Set(existsSync("stories/auto") ? readdirSync("stories/auto").filter((f) => f.endsWith(".json"))
  .map((f) => norm(JSON.parse(readFileSync(`stories/auto/${f}`, "utf8")).movie ?? "")) : []);
const done = md.includes("## Erledigt") ? md.slice(md.indexOf("## Erledigt")) : "";
const used = [...new Set([...rows.map((r) => r.film), ...done.split("\n").map((l) => l.match(/: ([^→(]+?)\s*(→|\(|$)/)?.[1]?.trim()).filter(Boolean) as string[]])];
const rules = md.slice(md.indexOf("**Auswahlregeln**"), planStart).trim();
const audience = existsSync("agents/audience/ideas.md") ? readFileSync("agents/audience/ideas.md", "utf8") : "(noch keine)";

// Welche Plätze die KI füllen darf
// Der 0-Uhr-Lauf baut die Zeilen von morgen und braucht bis zu 6 h, erst am Ende steht der Film in stories/auto:
// Zeilen bis einschließlich morgen nie anfassen, erst ab übermorgen.
const firstFree = addDays(today, 2);
// Der Nachtlauf baut so viele Einträge wie er schafft und markiert jeden mit einem Tag claim-JJJJ-MM-TT-HHMM (in Arbeit oder gebaut)
const claims = new Set(execFileSync("git", ["ls-remote", "--tags", "origin", "claim-*"], { encoding: "utf8" })
  .split("\n").map((l) => l.match(/refs\/tags\/(claim-[\d-]+)/)?.[1]).filter(Boolean) as string[]);
const claimOf = (r: Row) => `claim-${r.date.getFullYear()}-${String(r.date.getMonth() + 1).padStart(2, "0")}-${String(r.date.getDate()).padStart(2, "0")}-${r.time.replace(":", "")}`;
const built = (r: Row) => made.has(norm(r.film)) || claims.has(claimOf(r));
const locked = (r: Row) => r.date < firstFree || built(r); // bis morgen, gebaut oder gerade im Bau
// Der Nachtlauf baut ca. 4 Einträge pro Nacht, gesendet werden 2 pro Tag. Sind weniger als MIN_OPEN ungebaute übrig
// (= unter 2 Nächte Arbeit), wird statt Nachbessern die nächste Woche angelegt, auch unter der Woche.
// Höchstens MAX_AHEAD Tage im Voraus planen, damit Nachbessern und aktuelle Themen noch greifen.
const MIN_OPEN = 8, MAX_AHEAD = 21;
const unbuilt = rows.filter((r) => r.date >= today && !built(r)).length;
const adj = adjust && unbuilt >= MIN_OPEN;
let slots: { date: Date; time: string }[];
if (adj) {
  slots = rows.filter((r) => !locked(r)).map(({ date, time }) => ({ date, time }));
} else {
  const last = rows.reduce((m, r) => (r.date > m ? r.date : m), today);
  const start = addDays(last > today ? last : today, 1);
  if (+start - +today > (adjust ? MAX_AHEAD : 7) * 864e5) { console.log(`Plan reicht bis ${fmt(last)}, ${unbuilt} ungebaute Einträge, nichts zu tun.`); process.exit(0); }
  if (adjust) console.log(`Nur noch ${unbuilt} ungebaute Einträge: lege die nächste Woche an.`);
  slots = Array.from({ length: 7 }, (_, i) => addDays(start, i)).flatMap((date) => TIMES.map((time) => ({ date, time })));
}
if (!slots.length) { console.log("Nichts mehr offen, was nachgebessert werden darf."); process.exit(0); }
const label = (s: { date: Date; time: string }) => `${fmt(s.date)} ${s.time}`;
const current = adj ? rows.filter((r) => !locked(r)).map((r) => `${label(r)}: ${r.film} (${r.why})`).join("\n") : "";

const prompt = `You are the idea strategist of the YouTube Shorts channel "The Movie Meerkat": the true, surprising story behind a famous movie in 45 seconds, acted out by cartoon animals. English, world audience.

SELECTION RULES (German, from the team):
${rules}

AUDIENCE FEEDBACK FROM REAL YOUTUBE NUMBERS (follow it):
${audience}

ALREADY USED OR PLANNED (never repeat a film): ${used.join(", ")}

${adj ? `TASK: Check the not-yet-built plan entries below against the audience feedback. Replace an entry ONLY if the feedback clearly says it will perform worse than an alternative (for example a niche film when household classics work). Keep good entries unchanged. Return only entries you change.
OPEN ENTRIES:
${current}` : `TASK: Plan next week: exactly ${slots.length} videos, one per slot: ${slots.map(label).join(", ")}. Mix holidays, current cinema releases and evergreen household classics. Put the strongest stories at 21:00.`}

For every film return a card (German texts except hook and topic, which are English):
- film: exact movie title as known in the US, without year
- year, title (short German angle, e.g. "Das Studio stieg aus"), hook (English, max 60 chars, true and specific)
- core: 2-3 German sentences with the key facts that books, making-ofs or interviews document. Only facts you are sure of; if a story is disputed or a legend, pick another film. No deaths, injuries, bites, accidents or drugs in the story at all.
- prop: German, one prop that DOES something (sinks, breaks, falls, gets deleted), never just floating
- topic: English one-line pipeline topic like "Home Alone: Warner Bros dropped it over the budget, Fox picked it up and it became a record-breaking hit"
- why: German, 2-6 words why this slot ("Weihnachten", "Avengers: Doomsday im Kino", "Klassiker")`;

const schema = {
  type: "object",
  properties: {
    entries: {
      type: "array",
      items: {
        type: "object",
        properties: {
          slot: { type: "string", description: "dd.mm. HH:MM, exactly as given" },
          film: { type: "string" }, year: { type: "integer" }, title: { type: "string" }, hook: { type: "string" },
          core: { type: "string" }, prop: { type: "string" }, topic: { type: "string" }, why: { type: "string" },
        },
        required: ["slot", "film", "year", "title", "hook", "core", "prop", "topic", "why"],
      },
    },
  },
  required: ["entries"],
};

console.log(adj ? `Prüfe ${slots.length} offene Plätze gegen die Zuschauer-Rückmeldung …` : `Plane ${slots.length} Plätze ab ${fmt(slots[0].date)} …`);
const out = JSON.parse(await ask("plan", prompt, { json: true, schema })) as { entries: (Card & { slot: string; why: string })[] };

// Antwort prüfen: nur erlaubte Plätze, keine Wiederholungen
const bySlot = new Map(slots.map((s) => [label(s), s]));
const seen = new Set(used.filter((f) => !adj || !rows.some((r) => !locked(r) && r.film === f)).map(norm));
const picks = out.entries.filter((e) => {
  const ok = bySlot.has(e.slot.trim()) && !seen.has(norm(e.film));
  if (ok) seen.add(norm(e.film)); else console.log(`   verworfen: ${e.slot} ${e.film}`);
  return ok;
});
// Ein Plan mit Lücken ist besser als keiner: seit 28.12. brach er wegen 2 von 14 Plätzen jeden Tag ab und der Kanal stand still
if (!adj && picks.length < slots.length / 2) throw new Error(`Nur ${picks.length} von ${slots.length} Plätzen brauchbar, Plan nicht geschrieben.`);
if (!adj && picks.length < slots.length) console.log(`   ${slots.length - picks.length} Plätze bleiben leer`);
if (!picks.length) { console.log("Keine Änderung nötig."); process.exit(0); }

// Tabelle neu schreiben: alte Zeilen ab heute + neue/ersetzte
const fresh = new Map(picks.map((e) => [e.slot.trim(), { ...bySlot.get(e.slot.trim())!, film: e.film.trim(), why: e.why.trim() }]));
const keep = rows.filter((r) => r.date >= today && !fresh.has(label(r)));
const all = [...keep, ...fresh.values()].sort((a, b) => +a.date - +b.date || a.time.localeCompare(b.time));
const range = `${fmt(all[0].date)}–${fmt(all[all.length - 1].date)}`;
const table = `## Plan ${range} (2 Videos pro Tag, Sendezeiten ${TIMES.join(" und ")} Wiener Zeit; wird von pipeline/weekplan.ts gepflegt)

| Datum | Zeit | Film | Warum jetzt |
|---|---|---|---|
${all.map((r) => `| ${fmt(r.date)} | ${r.time} | ${r.film} | ${r.why} |`).join("\n")}

`;
md = md.slice(0, planStart) + table + md.slice(planEnd + 1);

// Neue Karten vor "## Reserve" (oder ans Ende der Ideenkarten)
let no = nextNo;
const cards = picks.filter((e) => !hasCard.has(norm(e.film))).map((e) => `
### ${no++}. ${e.film.trim()} (${e.year}): ${e.title.trim()}
- **Hook-Idee:** "${e.hook.trim()}"
- **Kern:** ${e.core.trim()}
- **Requisite:** ${e.prop.trim()}
- **Thema:** \`${e.topic.trim().replace(/`/g, "'")}\`
`).join("");
const at = md.search(/^## Reserve/m) >= 0 ? md.search(/^## Reserve/m) : md.search(/^## Erledigt/m);
md = at >= 0 ? md.slice(0, at) + cards.trimStart() + "\n" + md.slice(at) : md + cards;

if (dry) console.log(table + cards);
else writeFileSync(FILE, md);
console.log(`${adj ? "Nachgebessert" : "Geplant"}: ${picks.map((e) => `${e.slot} ${e.film}`).join(", ")}`);
