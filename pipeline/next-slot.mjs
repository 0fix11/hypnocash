// Nachtlauf: freie Plan-Einträge ab einem Tag, in Plan-Reihenfolge. Ohne Abhängigkeiten, läuft vor npm ci.
// node pipeline/next-slot.mjs <JJJJ-MM-TT>  →  pro Zeile: "JJJJ-MM-TT TT.MM. <slot> <HH:MM>"
// Frei = Film noch nicht gebaut: kein Release dafür (BUILT = Release-Namen „Film: Titel“, eine pro Zeile). Ob ein anderer Lauf ihn gerade baut, prüft video.yml über das Tag claim-<datum>-<zeit>.
import { readFileSync } from "node:fs";
const from = process.argv[2];
const norm = (s) => s.toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]/g, "");
const made = new Set(); // stories/auto zählt nicht: dort liegen auch Storys gescheiterter Läufe
for (const l of (process.env.BUILT ?? "").split(/\r?\n/)) if (l.includes(":")) made.add(norm(l.slice(0, l.indexOf(":"))));
// Gleicher Film, auch wenn der Plan ihn kürzer nennt ("E.T." ↔ "E.T. the Extra-Terrestrial")
const built = (f) => [...made].some((m) => m && (m === f || (f.length > 1 && m.startsWith(f)) || (m.length > 1 && f.startsWith(m))));
const cfg = JSON.parse(readFileSync("config/schedule.json", "utf8"));
const year0 = +from.slice(0, 4);
const rows = readFileSync("docs/IDEEN.md", "utf8").split(/\r?\n/).map((l) => l.split("|").slice(1, -1).map((c) => c.trim()))
  .filter((c) => (c.length === 3 || c.length === 4) && /^\d\d\.\d\d\.$/.test(c[0]))
  .map((c) => c.length === 4 ? { date: c[0], time: c[1], film: c[2] } : { date: c[0], time: "", film: c[1] });
// Slot n = n-ter Eintrag des Tages nach Zeit (wie auto.ts --slot); Zeit fehlt → zeiten[n-1]
const byDate = {};
for (const r of rows) (byDate[r.date] ??= []).push(r);
const out = [];
for (const [date, rs] of Object.entries(byDate)) {
  rs.sort((a, b) => a.time.localeCompare(b.time)).forEach((r, i) => {
    const d = +date.slice(3, 5) - +from.slice(5, 7), y = year0 + (d < -6 ? 1 : d > 6 ? -1 : 0); // Plan über Neujahr
    const iso = `${y}-${date.slice(3, 5)}-${date.slice(0, 2)}`;
    const time = r.time || cfg.zeiten[i] || "21:00";
    // Bau + Freigabe brauchen gut 3 h: Sendezeiten, die vorbei oder zu nah sind, auslassen (TZ setzt video.yml)
    if (iso >= from && new Date(`${iso}T${time}:00`) - Date.now() > 3 * 3600e3 && !built(norm(r.film))) out.push(`${iso} ${date} ${i + 1} ${time}`);
  });
}
console.log(out.sort().join("\n"));
