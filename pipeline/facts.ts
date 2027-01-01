// Echte Grundlage für Drehbuch und Faktenprüfung: der Wikipedia-Artikel zum Film (kostenlos, ohne Key).
// Grund (02.01.2027): Die KIs schrieben und prüften aus dem Gedächtnis, Captain America und Guardians hatten falsche Zahlen und erfundene Links.
const UA = { "user-agent": "movie-shorts-factcheck/1.0" };
const SKIP = /^(plot|synopsis|critical|accolades|awards|see also|notes|references|external|further|music|soundtrack|home media|sequels?|future|themes|analysis|audience)/i;
const MAX = 24_000; // ca. 6000 Tokens; mit 16.000 fehlten wahre Details (Guardians: 60 Pfund) und wurden weichgeprüft

const sleep = (s: number) => new Promise((r) => setTimeout(r, s * 1000));
/** Wikipedia bremst bei vielen Anfragen (429): warten und noch einmal, zusammen höchstens gut 2 min */
async function api(q: string): Promise<any> {
  for (const wait of [5, 15, 40, 70, 0]) {
    try {
      const r = await fetch(`https://en.wikipedia.org/w/api.php?format=json&${q}`, { headers: UA, signal: AbortSignal.timeout(20_000) });
      const j = r.ok ? await r.json() : { error: { code: r.status } }; // Bremse kommt auch als Fehler im JSON
      if (!j.error) return j;
      if (!wait) throw new Error(`Fehler ${j.error.code}`);
    } catch (e) { if (!wait) throw e; }
    await sleep(wait);
  }
}

/** Filmname aus dem Thema ("Thor: Ragnarok: the most surprising true story…" → "Thor: Ragnarok") */
export const filmOf = (topic: string) => topic.replace(/\s*\(filming location:.*$/, "").replace(/:\s*the most surprising true story.*$/i, "").trim();

/** Artikel ohne Handlung, Kritiken usw.: Entstehung, Besetzung, Dreh, Einspielergebnis */
export function trimArticle(text: string): string {
  const parts = text.split(/^(?=== [^=])/m); // Hauptabschnitte "== Titel =="
  const keep = parts.filter((p, i) => i === 0 || !SKIP.test(p.replace(/^== /, "")))
    .map((p) => p.split(/^(?==== [^=])/m).filter((q, i) => i === 0 || !SKIP.test(q.replace(/^=== /, ""))).join(""));
  // Einleitung (Jahr, Einspielergebnis), dann Entstehung: dort stehen die Geschichten, falls gekürzt werden muss
  const rank = (p: string) => (!p.startsWith("== ") ? 0 : /^== (Production|Development)/.test(p) ? 1 : 2);
  keep.sort((a, b) => rank(a) - rank(b));
  return keep.join("").replace(/\n{2,}/g, "\n").slice(0, MAX);
}

const cache = new Map<string, { url: string; text: string } | null>();
/** null = nicht erreichbar oder kein passender Artikel: writeCheckedStory pausiert dann, statt Fakten zu erfinden */
export async function filmFacts(topic: string): Promise<{ url: string; text: string } | null> {
  const film = filmOf(topic);
  if (cache.has(film)) return cache.get(film)!;
  let out: { url: string; text: string } | null = null;
  try {
    // Steht hinter dem Titel noch ein Satz ("E.T.: how a candy saved the movie"), Teil für Teil ab dem letzten ": " weglassen
    for (let name = film; name && !out; name = name.includes(": ") ? name.slice(0, name.lastIndexOf(": ")) : "")
    for (const h of (await api(`action=query&list=search&srlimit=3&srsearch=${encodeURIComponent(`${name} film`)}`)).query.search as { title: string }[]) {
      const p = Object.values((await api(`action=query&prop=extracts&explaintext=1&redirects=1&titles=${encodeURIComponent(h.title)}`)).query.pages)[0] as { title: string; extract?: string };
      if (!/^== (Production|Development|Filming) ==$/m.test(p.extract ?? "")) continue;
      out = { url: `https://en.wikipedia.org/wiki/${encodeURI(p.title.replace(/ /g, "_"))}`, text: trimArticle(p.extract!) };
      break;
    }
  } catch (e) { console.log(`   Wikipedia nicht erreichbar (${String(e).slice(0, 60)})`); }
  if (out) console.log(`   Grundlage: ${out.url} (${out.text.length} Zeichen)`);
  cache.set(film, out);
  return out;
}

/** Nur Links behalten, die sich öffnen lassen, nicht woanders hin umleiten und den Film nennen. Der Wikipedia-Artikel steht immer vorn. */
export async function realSources(sources: string[], movie: string, wiki?: string): Promise<string[]> {
  const path = (u: string) => new URL(u).pathname.replace(/\/$/, "").toLowerCase();
  const name = movie.split(":")[0].toLowerCase();
  const ok = await Promise.all(sources.filter((u) => /^https?:\/\//.test(u) && u !== wiki).map(async (u) => {
    try {
      const r = await fetch(u, { headers: { "user-agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(20_000) });
      return r.ok && path(r.url) === path(u) && (await r.text()).toLowerCase().includes(name) ? u : "";
    } catch { return ""; }
  }));
  const out = [...new Set([...(wiki ? [wiki] : []), ...ok.filter(Boolean)])];
  console.log(`   Quellen: ${out.length} echt, ${sources.length - ok.filter(Boolean).length - Number(!!wiki && sources.includes(wiki))} gestrichen`);
  return out;
}
