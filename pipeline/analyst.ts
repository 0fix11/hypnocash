// Analyst:  npm run analyst   (täglich über GitHub, .github/workflows/analyst.yml)
// Holt pro öffentlichem Short die Zahlen (Data API + Analytics API inkl. Zuschauerbindung), lässt die KI sie bewerten
// und gibt jeder Abteilung Rückmeldung. Ergebnis: data/analyst.json (Freigabe-Seite, „Auswertung“)
// und agents/audience/<abteilung>.md (Story-Autor liest es im Prompt, Ideengeber/Stimme/Schnitt/Musik laut CLAUDE.md).
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { ask } from "./ai.ts";
import { authed, oauth } from "./youtube.ts";

const OUT = "data/analyst.json";
const DEPTS = ["ideas", "story", "voice", "video", "music"] as const;
// Konkrete Beobachtung: welches Video, welche Stelle, gut oder schlecht, warum, mit Zahlen (ofix 18.12.: keine allgemeinen „mehr/weniger“-Anweisungen)
type Item = { video: string; at: string; tone: "good" | "bad"; de: string; en: string; evidence: string };
const readJson = (f: string) => JSON.parse(readFileSync(f, "utf8"));
const day = (d: Date | string | number) => new Date(d).toISOString().slice(0, 10);
const norm = (s = "") => s.toLowerCase().replace(/#shorts/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const secs = (iso = "") => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso) ?? []; return +(m[1] ?? 0) * 3600 + +(m[2] ?? 0) * 60 + +(m[3] ?? 0); };

// ---------- 1. Videos des Kanals (Data API, live) ----------
const yt = authed();
const ch = (await yt.channels.list({ part: ["statistics", "contentDetails"], mine: true })).data.items?.[0];
if (!ch) throw new Error("Kein Kanal gefunden.");
// shortcut: nur die letzten 50 Uploads, bei mehr Videos mit pageToken weiterblättern
const items = (await yt.playlistItems.list({ part: ["contentDetails"], playlistId: ch.contentDetails!.relatedPlaylists!.uploads!, maxResults: 50 })).data.items ?? [];
const ids = items.map((i) => i.contentDetails!.videoId!);
const vids = (ids.length ? (await yt.videos.list({ part: ["snippet", "statistics", "status", "contentDetails"], id: ids })).data.items ?? [] : [])
  .filter((v) => v.status?.privacyStatus === "public");
console.log(`${vids.length} öffentliche Shorts`);

// ---------- 2. Analytics API: Zahlen pro Video und Zuschauerbindung ----------
const auth = oauth();
async function report(params: Record<string, string>) {
  const q = new URLSearchParams({ ids: "channel==MINE", endDate: day(new Date()), ...params });
  const r = await auth.request<{ columnHeaders: { name: string }[]; rows?: (string | number)[][] }>({ url: `https://youtubeanalytics.googleapis.com/v2/reports?${q}` });
  return (r.data.rows ?? []).map((row): Record<string, any> => Object.fromEntries(r.data.columnHeaders.map((h, i) => [h.name, row[i]])));
}
const METRICS = "views,engagedViews,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,shares,comments,subscribersGained";
const start = day(vids.reduce((m, v) => Math.min(m, Date.parse(v.snippet!.publishedAt!)), Date.now()));
let per: Record<string, any>[] = [];
if (vids.length) {
  const base = { startDate: start, dimensions: "video", filters: `video==${vids.map((v) => v.id).join(",")}`, sort: "-views", maxResults: "200" };
  try { per = await report({ ...base, metrics: METRICS }); }
  catch (e: any) {
    if (e?.response?.status === 403) throw new Error("Analytics API verweigert: npm run yt:login neu ausführen (neuer Zugriff) und in der Google Cloud die „YouTube Analytics API“ aktivieren.");
    console.log(`   engagedViews nicht verfügbar (${String(e.message).slice(0, 80)}), ohne weiter`);
    per = await report({ ...base, metrics: METRICS.replace("engagedViews,", "") });
  }
}
const byId = Object.fromEntries(per.map((r) => [r.video, r]));

// Zuschauerbindung: 100 Punkte (Anteil der Videolänge → Anteil der Zuschauer), gespeichert in 5-%-Schritten
async function retention(id: string) {
  try {
    const rows = await report({ startDate: start, dimensions: "elapsedVideoTimeRatio", metrics: "audienceWatchRatio,relativeRetentionPerformance", filters: `video==${id}`, sort: "elapsedVideoTimeRatio" });
    const curve = rows.filter((_, i) => i % 5 === 4).map((r) => Math.round(r.audienceWatchRatio * 100) / 100);
    const rel = rows.length ? rows.reduce((s, r) => s + r.relativeRetentionPerformance, 0) / rows.length : undefined;
    const raw = rows.map((r) => [r.elapsedVideoTimeRatio, r.audienceWatchRatio] as [number, number]); // nur für die KI, wird nicht gespeichert
    return { curve, raw, rel: rel === undefined ? undefined : Math.round(rel * 100) / 100 };
  } catch { return { curve: [] as number[] }; } // neue Videos haben oft noch keine Kurve
}

// ---------- 3. Woraus jedes Video gemacht ist (Story-Dateien, Zuordnung über den Titel) ----------
const files = [
  ...["stories", "stories/auto"].flatMap((d) => (existsSync(d) ? readdirSync(d).filter((f) => f.endsWith(".json")).map((f) => `${d}/${f}`) : [])),
  ...(existsSync("runs") ? readdirSync("runs").map((d) => `runs/${d}/story.json`).filter(existsSync) : []),
];
const stories = files.flatMap((f) => { try { const s = readJson(f); return s.youtube?.title ? [s] : []; } catch { return []; } });
const storyFor = (title: string) =>
  stories.find((s) => norm(s.youtube.title) === norm(title)) ?? stories.find((s) => s.movie && norm(title).includes(norm(s.movie)));

// Szenen-Landkarte: was bei welcher Sekunde gesagt und gezeigt wird. Hook und Outro je 3,5 s (HOOK_S/OUTRO_S in StoryVideo.tsx),
// dazwischen nach Textlänge verteilt. shortcut: geschätzt, nicht aus den echten Sprechzeiten; genauer wäre eine Schnittliste, die der Render mitspeichert.
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, "0")}`;
function sceneMap(s: any, len: number) {
  const out = [`0:00–0:04 HOOK: "${s.hook}" (detail shot with snap zoom, then close-up of the narrator Tim)`];
  const body = Math.max(1, len - 7), total = s.scenes.reduce((n: number, x: any) => n + x.narration.length, 0);
  let t = 3.5;
  s.scenes.forEach((x: any, i: number) => {
    const d = (x.narration.length / total) * body;
    const cast = x.cast.map((c: any) => `${c.who} as ${c.role}: ${c.action}`).join(", ");
    const props = (x.props ?? []).map((p: any) => `${p.kind} "${p.label}" ${p.action} on the word "${p.cue}" (close-up)`).join("; ");
    out.push(`${mmss(t)}–${mmss(t + d)} scene ${i + 1} in ${x.setting}: "${x.narration}" | caption "${x.caption}" | ${cast}${props ? ` | props: ${props}` : ""}`);
    t += d;
  });
  out.push(`${mmss(len - 3.5)}–${mmss(len)} OUTRO: "${s.outro}"`);
  return out;
}

// ---------- 4. Zusammenführen, Verlauf fortschreiben ----------
const old = existsSync(OUT) ? readJson(OUT) : { videos: {} };
const now = new Date();
const videos: Record<string, any> = {};
for (const v of vids) {
  const id = v.id!, a = byId[id] ?? {}, s = storyFor(v.snippet!.title!);
  const ageH = Math.round((now.getTime() - Date.parse(v.snippet!.publishedAt!)) / 36e5);
  const live = { views: +(v.statistics?.viewCount ?? 0), likes: +(v.statistics?.likeCount ?? 0), comments: +(v.statistics?.commentCount ?? 0) };
  const history = [...(old.videos[id]?.history ?? []), { at: now.toISOString(), ageH, ...live }].slice(-60);
  videos[id] = {
    id, title: v.snippet!.title, thumb: v.snippet!.thumbnails?.medium?.url, published: v.snippet!.publishedAt, ageH, seconds: secs(v.contentDetails?.duration ?? ""),
    movie: s?.movie, hook: s?.hook, live,
    stats: { views: a.views, engagedViews: a.engagedViews, avgPct: a.averageViewPercentage, avgSec: a.averageViewDuration, likes: a.likes, shares: a.shares, comments: a.comments, subs: a.subscribersGained },
    ...(await retention(id)), history, story: s,
  };
}

// ---------- 5. KI-Bewertung ----------
const brief = Object.values(videos).map((v) => ({
  id: v.id, title: v.title, published: v.published, age_hours: v.ageH, length_s: v.seconds, live_views: v.live.views, ...v.stats,
  relative_retention: v.rel,
  // Zuschauerbindung in Sekunden (1.0 = alle noch da, über 1 = zurückgespult/geloopt), jeder 2. Punkt
  retention: (v.raw ?? []).filter((_: unknown, i: number) => i % 2).map(([r, w]: [number, number]) => `${mmss(r * v.seconds)} ${w.toFixed(2)}`),
  ...(v.story ? { movie: `${v.story.movie} (${v.story.year})`, music: v.story.music, scene_map: sceneMap(v.story, v.seconds) } : { story: "unknown" }),
}));
let ai: any = { videos: [], feedback: {} };
if (brief.length) {
  ai = JSON.parse(await ask("analyst", `Today: ${now.toISOString()}\nChannel: ${ch.statistics?.subscriberCount} subscribers.\n\nPublic Shorts:\n${JSON.stringify(brief, null, 1)}`,
    { system: readFileSync("agents/analyst.md", "utf8"), json: true, think: "low" }));
}
const feedback = Object.fromEntries(DEPTS.map((d) => [d, ((ai.feedback?.[d] ?? []) as Item[]).filter((x) => x?.en && x?.de).slice(0, 5)]));
for (const r of ai.videos ?? []) if (videos[r.id]) videos[r.id].review = { verdict: r.verdict, why: r.why_de, drop: r.drop_de };
for (const v of Object.values(videos)) { delete v.story; delete v.raw; }

writeFileSync(OUT, JSON.stringify({
  updated: now.toISOString(), subs: +(ch.statistics?.subscriberCount ?? 0),
  short: ai.short_de, summary: ai.summary_de, working: ai.working_de ?? [], notWorking: ai.not_working_de ?? [], experiment: ai.experiment_de, feedback, videos,
}, null, 1));

// ---------- 6. Rückmeldung an die Abteilungen ----------
// Jedes Mal ganz neu geschrieben: der Analyst sieht immer alle Videos, also ist seine letzte Fassung die ganze Wahrheit.
mkdirSync("agents/audience", { recursive: true });
for (const d of DEPTS) {
  writeFileSync(`agents/audience/${d}.md`, `# Zuschauer-Rückmeldung: ${d} (automatisch, pipeline/analyst.ts, ${day(now)})\n\n` +
    (feedback[d].length ? feedback[d].map((x) => `- ${x.tone === "bad" ? "LOST VIEWERS" : "WORKED"} (${x.video}, ${x.at}): ${x.en} (${x.evidence})`).join("\n") : "(no clear signal from the numbers yet)") + "\n");
}
console.log(`Analyse fertig: ${Object.keys(videos).length} Videos, ${DEPTS.map((d) => `${d} ${feedback[d].length}`).join(", ")} → ${OUT}`);
