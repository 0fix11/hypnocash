// Freigabe-Seite (docs/FREIGABE-SEITE.md): Login, Videos zur Freigabe aus GitHub-Releases (review-<lauf>), Notizen in KV,
// Freigeben/Ändern/Termin als GitHub-Läufe. Die Oberfläche (freigabe/index.html) holt der Worker von GitHub, also reicht für sie ein Push.
// Diesen Code hochladen: docs/FREIGABE-SEITE.md, Abschnitt „Ändern“. Secrets: GITHUB_TOKEN, PASSWORD, VIDEO_KEY.
const ACCOUNTS = [
  { id: "movie-meerkat", name: "The Movie Meerkat", handle: "@TheMovieMeerkat", repo: "0fix11/hypnocash" },
  { id: "vostrimo", name: "Vostrimo", repo: "0fix11/vostrimo" }, // Codename: Dieses Repo ist öffentlich, der YouTube-Name bleibt draußen
];
const UI_REPO = ACCOUNTS[0].repo;
const DAY = 864e5;
const enc = new TextEncoder();
const fail = (msg, status = 400) => Object.assign(new Error(msg), { status });

const gh = (env, repo, path, init = {}) => fetch(`https://api.github.com/repos/${repo}${path}`, {
  ...init,
  headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, "User-Agent": "freigabe", "X-GitHub-Api-Version": "2022-11-28", Accept: "application/vnd.github+json", ...init.headers },
});
async function ghJson(env, repo, path, init) {
  const r = await gh(env, repo, path, init);
  if (!r.ok) throw fail(`GitHub antwortet ${r.status} (${path.split("?")[0]})`, 502);
  return r.status === 204 ? null : r.json().catch(() => null);
}
const raw = (env, repo, file) => gh(env, repo, `/contents/${file}`, { headers: { Accept: "application/vnd.github.raw" } });
const text = async (env, repo, file) => { const r = await raw(env, repo, file); if (!r.ok) throw fail(`${file} fehlt (${r.status})`, 502); return r.text(); };
const toB64 = (s) => { let b = ""; for (const c of enc.encode(s)) b += String.fromCharCode(c); return btoa(b); };
const fromB64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
// Läufe auf GitHub; DRY (nur beim lokalen Test) schickt nichts ab
const dispatch = (env, a, wf, inputs) => env.DRY ? console.log("DRY", wf, inputs) : ghJson(env, a.repo, `/actions/workflows/${wf}/dispatches`, { method: "POST", body: JSON.stringify({ ref: "main", inputs }) });

// ---------- Login: Cookie s=<ablauf>.<HMAC mit dem Passwort>, 30 Tage. Neues Passwort meldet alle ab. ----------
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function sign(env, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(env.PASSWORD), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}
async function same(a, b) {
  const [x, y] = await Promise.all([a, b].map((s) => crypto.subtle.digest("SHA-256", enc.encode(s))));
  return crypto.subtle.timingSafeEqual(x, y);
}
async function authed(req, env) {
  const m = /(?:^|;\s*)s=(\d+)\.([\w-]+)/.exec(req.headers.get("Cookie") ?? "");
  return !!(env.PASSWORD && m && +m[1] > Date.now() && (await same(m[2], await sign(env, `s:${m[1]}`))));
}
async function login(req, env) {
  const key = `fail:${req.headers.get("CF-Connecting-IP") ?? "?"}`, fails = +((await env.DATA.get(key)) ?? 0);
  if (fails >= 10) return page(LOGIN("Zu viele Versuche. In einer Stunde geht es wieder."), 429);
  const pw = String((await req.formData()).get("pw") ?? "");
  if (!env.PASSWORD || !(await same(pw, env.PASSWORD))) {
    await env.DATA.put(key, String(fails + 1), { expirationTtl: 3600 });
    return page(LOGIN("Das Passwort stimmt nicht."), 401);
  }
  const exp = Date.now() + 30 * DAY;
  return new Response(null, { status: 303, headers: { Location: "/", "Set-Cookie": `s=${exp}.${await sign(env, `s:${exp}`)}; Max-Age=${30 * 86400}; Path=/; HttpOnly; Secure; SameSite=Lax` } });
}

// ---------- Daten ----------
const store = async (env, a) => (await env.DATA.get(`review:${a.id}`, "json")) ?? {};
function meta(r) {
  let b = {};
  try { b = JSON.parse(r.body); } catch { /* Release ohne Daten */ }
  return { ...b, tag: r.tag_name, created: r.published_at ?? r.created_at, video: r.assets.find((x) => x.name === "final.mp4.enc")?.id };
}
const norm = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
export const filmKey = (m) => m.movie ? `${norm(m.movie)}-${m.year ?? ""}` : m.tag;
// Pro Film zählt nur eine Version: die auf YouTube geplante oder veröffentlichte, sonst die neueste. Alle anderen gelten als ersetzt.
// Eine geplante bleibt sichtbar, auch wenn sie schon einen Nachfolger hat (newer): erst stoppen, dann die neue freigeben.
export function onlyLatest(items) {
  const best = new Map();
  for (const m of [...items].sort((x, y) => Date.parse(x.created) - Date.parse(y.created))) {
    const k = filmKey(m), b = best.get(k);
    if (!b || m.youtube?.publishAt || !b.youtube?.publishAt) best.set(k, m);
  }
  return items.map((m) => {
    if (m.youtube?.publishAt) return { ...m, replacedBy: null, newer: items.some((x) => !x.youtube && filmKey(x) === filmKey(m) && Date.parse(x.created) > Date.parse(m.created)) };
    const b = best.get(filmKey(m));
    return m === b || m.replacedBy ? m : { ...m, replacedBy: b.tag };
  });
}
// Gleicher Film, auch wenn der Plan ihn kürzer nennt („E.T.“ und „E.T. the Extra-Terrestrial“), aber nicht „Toy Story“ und „Toy Story 2“
const words = (s) => String(s ?? "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9\s-]/g, "").replace(/[\s-]+/g, " ").trim();
export function sameFilm(a, b) {
  const [x, y] = [words(a), words(b)].sort((p, q) => p.length - q.length);
  return !!x && (x === y || (y.startsWith(`${x} `) && !/^\d/.test(y.slice(x.length + 1))));
}
const reviews = (rels) => onlyLatest(rels.filter((r) => r.tag_name.startsWith("review-")).map(meta));
// Kanäle mit geheimem YouTube-Namen: Titel, Link und Zahlen stehen verschlüsselt im Feld „geheim“ (dort pipeline/geheim.ts, Format wie seal.sh)
export async function offen(env, o) {
  if (!o?.geheim) return o;
  const { geheim, ...rest } = o;
  try {
    const b = Uint8Array.from(atob(geheim), (c) => c.charCodeAt(0));
    const g = JSON.parse(new TextDecoder().decode(await unseal(await vkey(env), b.subarray(0, 16), 0, b.subarray(16))));
    return { ...rest, ...g, ...(rest.youtube ? { youtube: { ...g.youtube, ...rest.youtube } } : {}) };
  } catch { return rest; } // falscher Schlüssel: lieber ohne Titel als gar keine Seite
}
// Uhrzeit in der Zeitzone des Kanals: „2026-12-24 16:00:00“
const local = (t, zone) => new Date(t).toLocaleString("sv-SE", { timeZone: zone });
// Plan-Datum ohne Jahr + Zeit → Zeitpunkt (Jahr: das nächstliegende)
export function slotAt(date, time, zone, now = Date.now()) {
  const [d, m] = date.split(".").map(Number), [h, min] = time.split(":").map(Number), y = new Date(now).getUTCFullYear();
  const t = [y - 1, y, y + 1].map((x) => Date.UTC(x, m - 1, d, h, min)).sort((p, q) => Math.abs(p - now) - Math.abs(q - now))[0];
  return new Date(2 * t - Date.parse(`${local(t, zone).replace(" ", "T")}Z`)).toISOString();
}
// Plan-Tabelle in docs/IDEEN.md: | 16.12. | 21:00 | Die Hard | Warum | (Spalte Zeit darf fehlen)
export function planRows(md, zone = "Europe/Vienna") {
  const done = md.slice(md.indexOf("## Erledigt")).split(/\r?\n/).map((l) => /^- .*?: ([^→(]+)/.exec(l)?.[1]).filter(Boolean);
  return md.split(/\r?\n/).map((l) => l.split("|").slice(1, -1).map((c) => c.trim()))
    .filter((c) => (c.length === 3 || c.length === 4) && /^\d\d\.\d\d\.$/.test(c[0]))
    .map((c) => { const [date, t, film, why] = c.length === 4 ? c : [c[0], "", c[1], c[2]], time = t || "21:00"; return { date, time, film, why, at: slotAt(date, time, zone), done: done.some((f) => sameFilm(f, film)) }; });
}
export function replacePlan(md, lines) {
  const eol = md.includes("\r\n") ? "\r\n" : "\n", L = md.split(eol);
  const h = L.findIndex((l) => /^\| Datum \|/.test(l));
  if (h < 0) throw fail("Plan-Tabelle in docs/IDEEN.md nicht gefunden", 500);
  let e = h + 2;
  while (e < L.length && L[e].startsWith("|")) e++;
  L.splice(h + 2, e - h - 2, ...lines(/\| Zeit \|/.test(L[h])));
  return L.join(eol);
}

// In Arbeit: Plan-Einträge mit Tag claim-/pause-<JJJJ-MM-TT>-<HHMM>, an denen gerade gebaut wird (Job heißt wie der claim-Tag, siehe video.yml)
// oder die nach einer Pause weitergehen, dazu laufende Überarbeitungen. Fertigzeit = Beginn + mittlere Dauer der letzten gelungenen Läufe.
export function work(tags, jobs, items, plan, runs, now = Date.now()) {
  const revised = (r) => /^Überarbeiten (\S+)/.exec(r.display_title)?.[1];
  const took = (l) => { const d = l.filter((r) => r.conclusion === "success").map((r) => Date.parse(r.updated_at) - Date.parse(r.run_started_at)), kurz = Math.min(15 * 6e4, Math.max(...d) / 4); // kurze Läufe haben nichts gebaut
    return d.filter((t) => t > kurz).slice(0, 10).sort((x, y) => x - y); };
  const usual = (rev) => { const own = took(runs.filter((r) => !!revised(r) === rev)), l = own.length < 3 ? took(runs) : own; return l[Math.floor(l.length / 2)] ?? 90 * 6e4; };
  const eta = (since, rev = false) => new Date(Date.parse(since) + usual(rev)).toISOString();
  const live = runs.filter((r) => r.status !== "completed"), out = new Map();
  const picking = live.filter((r) => r.display_title === "Produktion").length > jobs.filter((j) => j.name.startsWith("claim-")).length; // ein Lauf sucht sich gerade seinen Film
  for (const t of tags) {
    const m = /^(claim|pause)-(\d{4}-(\d\d)-(\d\d)-(\d\d)(\d\d))/.exec(t);
    if (!m) continue;
    const date = `${m[4]}.${m[3]}.`, time = `${m[5]}:${m[6]}`, key = `${date} ${time}`, film = plan.find((p) => p.date === date && p.time === time)?.film ?? null;
    const j = jobs.find((x) => x.name === `claim-${m[2]}` && x.status !== "completed");
    if (j) out.set(key, { date, time, film, state: "running", since: j.started_at, eta: eta(j.started_at) });
    else if (out.get(key)?.state === "running" || items.some((i) => film ? sameFilm(i.movie, film) : i.date === date && i.time === time)) continue;
    else if (m[1] === "pause") {
      const la = new Date(`${local(now, "America/Los_Angeles").replace(" ", "T")}Z`), reset = now + DAY - (la % DAY); // Gemini-Kontingent: neu um Mitternacht Pazifikzeit
      out.set(key, { date, time, film, state: "paused", resume: new Date(reset).toISOString(), eta: eta(new Date(reset).toISOString()) });
    } else if (!out.has(key) && picking) out.set(key, { date, time, film, state: "reserved", eta: eta(new Date(now).toISOString()) });
  }
  for (const j of jobs.filter((x) => x.name === "Bau" && x.status !== "completed")) out.set(`job ${j.id}`, { film: null, state: "running", since: j.started_at, eta: eta(j.started_at) });
  for (const r of live) {
    const it = items.find((i) => i.tag === revised(r)), key = it && `film ${filmKey(it)}`;
    if (it && !out.has(key)) out.set(key, { tag: it.tag, film: it.movie ?? it.title, state: "revising", since: r.run_started_at, eta: eta(r.run_started_at, true) });
  }
  return [...out.values()];
}

// Gemeinsame Grundlage für Anzeige und Plan-Änderung
async function base(env, a) {
  const wf = (f, n) => ghJson(env, a.repo, `/actions/workflows/${f}/runs?per_page=${n}`).then((j) => j.workflow_runs);
  const [rels, builds, uploads, md, schedule, kv, refs] = await Promise.all([
    ghJson(env, a.repo, "/releases?per_page=100"),
    wf("video.yml", 60),
    wf("upload.yml", 20),
    text(env, a.repo, "docs/IDEEN.md"),
    text(env, a.repo, "config/schedule.json").then(JSON.parse).catch(() => null),
    store(env, a),
    ghJson(env, a.repo, "/git/matching-refs/tags/"),
  ]);
  const zone = schedule?.zeitzone ?? "Europe/Vienna", items = reviews(rels), plan = planRows(md, zone);
  const live = builds.filter((r) => r.status !== "completed" && !r.display_title.startsWith("Überarbeiten")).slice(0, 6);
  const jobs = (await Promise.all(live.map((r) => ghJson(env, a.repo, `/actions/runs/${r.id}/jobs`).then((j) => j.jobs).catch(() => [])))).flat();
  return { rels, items, kv, refs, schedule, zone, plan, runs: [...builds, ...uploads], work: work(refs.map((r) => r.ref.replace("refs/tags/", "")), jobs, items, plan, builds) };
}
// Das Video zu einem Plan-Eintrag (nicht ersetzt, nicht verworfen)
const videoOf = (items, kv, film) => items.find((i) => !i.replacedBy && kv[i.tag]?.status !== "rejected" && sameFilm(i.movie, film));

async function state(env, a) {
  const [b, analyst] = await Promise.all([base(env, a), text(env, a.repo, "data/analyst.json").then(JSON.parse).then((j) => offen(env, j)).catch(() => null)]);
  return {
    accounts: ACCOUNTS.map(({ repo, ...x }) => x), // Repo bleibt auf dem Server
    items: await Promise.all(b.items.map(async (m) => ({ ...(await offen(env, m)), rv: b.kv[m.tag] ?? {} }))),
    work: b.work,
    runs: b.runs.map((r) => ({ name: r.display_title, workflow: r.name, status: r.status, conclusion: r.conclusion, created: r.created_at, url: r.html_url })),
    plan: b.plan.map((p) => ({ ...p, tag: videoOf(b.items, b.kv, p.film)?.tag ?? null })),
    schedule: { zeiten: b.schedule?.zeiten ?? ["16:00", "21:00"], zone: b.zone },
    analyst,
  };
}

async function act(env, a, tag, { action, text, t, index, publishAt }) {
  if (!/^review-[\w.-]+$/.test(tag)) throw fail("Unbekanntes Video", 404);
  const all = await store(env, a), e = (all[tag] ??= {}), at = new Date().toISOString();
  const busy = (st) => e.status === st && Date.now() - Date.parse(e.statusAt) < 2 * 3600e3;
  const youtube = ["approve", "schedule", "stop"].includes(action);
  const items = youtube ? reviews(await ghJson(env, a.repo, "/releases?per_page=100")) : [], me = items.find((m) => m.tag === tag);
  if (youtube && !me) throw fail("Unbekanntes Video", 404);
  if (action === "note") {
    const s = String(text ?? "").trim().slice(0, 2000);
    if (!s) throw fail("Die Notiz ist leer.");
    (e.notes ??= []).push({ at, text: s, ...(Number.isFinite(t) ? { t } : {}) });
  } else if (action === "unnote") e.notes?.splice(index, 1);
  else if (action === "reject") Object.assign(e, { status: "rejected", statusAt: at });
  else if (action === "reopen") delete e.status;
  else if (action === "changes") {
    if (!e.notes?.length) throw fail("Erst eine Notiz speichern.");
    if (busy("changes")) throw fail("Die Überarbeitung läuft schon.");
    await dispatch(env, a, "video.yml", { revise: tag, notes: JSON.stringify(e.notes.map(({ text, t }) => ({ text, t }))) });
    Object.assign(e, { status: "changes", statusAt: at });
  } else if (action === "approve" || action === "schedule") {
    const when = Date.parse(publishAt);
    if (!(when > Date.now() + 15 * 6e4)) throw fail("Der Termin muss mindestens 15 Minuten in der Zukunft liegen.");
    if (busy("approving")) throw fail("Der Upload läuft schon.");
    if (me.replacedBy) throw fail("Von diesem Film gibt es eine neuere oder schon geplante Version. Bitte neu laden.", 409);
    const rival = (m) => m !== me && filmKey(m) === filmKey(me) && (m.youtube?.publishAt || (all[m.tag]?.status === "approving" && Date.now() - Date.parse(all[m.tag].statusAt) < 30 * 6e4));
    if (!me.youtube?.publishAt && items.some(rival)) throw fail("Eine andere Version dieses Films ist schon geplant oder wird gerade hochgeladen.", 409);
    const iso = new Date(when).toISOString();
    await dispatch(env, a, "upload.yml", { tag, action: action === "approve" ? "upload" : "schedule", publish_at: iso, film: filmKey(me) });
    Object.assign(e, { status: action === "approve" ? "approving" : "scheduling", statusAt: at, publishAt: iso });
  } else if (action === "stop") {
    await dispatch(env, a, "upload.yml", { tag, action: "stop", publish_at: "private", film: filmKey(me) });
    Object.assign(e, { status: "stopping", statusAt: at });
  } else throw fail("Unbekannte Aktion");
  await env.DATA.put(`review:${a.id}`, JSON.stringify(all));
  return e;
}

// Eine Änderung am Plan: move (belegter Platz = tauschen), add, set (Film ändern), drop. from/to: { date, time, film } wie auf der Seite gezeigt.
export function applyPlan(rows, { op, from, to, film, why }, zone) {
  const stale = () => fail("Der Plan wurde gerade woanders geändert. Bitte neu laden.", 409);
  const clean = (s) => String(s ?? "").replace(/[|\s]+/g, " ").trim().slice(0, 140);
  const find = (s) => { const i = rows.findIndex((r) => r.date === s?.date && r.time === s?.time); if ((rows[i]?.film ?? null) !== (s?.film ?? null)) throw stale(); return i; };
  const next = rows.map((r) => ({ ...r }));
  if (op === "move" || op === "add") {
    if (!/^\d\d\.\d\d\.$/.test(to?.date) || !/^\d\d:\d\d$/.test(to?.time)) throw fail("Diesen Platz gibt es nicht.");
  }
  if (op === "move") {
    const i = find(from), j = find(to);
    if (i < 0) throw stale();
    if (j >= 0) Object.assign(next[j], { date: from.date, time: from.time });
    Object.assign(next[i], { date: to.date, time: to.time });
  } else if (op === "add" || op === "set") {
    const i = find(op === "add" ? to : from), f = clean(film);
    if ((i < 0) !== (op === "add")) throw stale();
    if (!f) throw fail("Bitte einen Film eintragen.");
    const twin = rows.find((r, k) => k !== i && sameFilm(r.film, f));
    if (twin) throw fail(`${twin.film} steht schon im Plan, am ${twin.date} um ${twin.time}.`);
    if (op === "add") next.push({ date: to.date, time: to.time, film: f, why: clean(why) }); else Object.assign(next[i], { film: f, why: clean(why) });
  } else if (op === "drop") {
    const i = find(from);
    if (i < 0) throw stale();
    next.splice(i, 1);
  } else throw fail("Unbekannte Aktion");
  for (const r of next) r.at = slotAt(r.date, r.time, zone);
  return next.sort((x, y) => Date.parse(x.at) - Date.parse(y.at));
}
// Film → Platz; slot = Nummer am Tag, so finden auto.ts und next-slot.mjs den Eintrag
function places(rows) {
  const out = new Map();
  for (const r of rows) out.set(r.film, { date: r.date, time: r.time, slot: rows.filter((x) => x.date === r.date && x.time <= r.time).length, publishAt: r.at });
  return out;
}

// Plan ändern und alles mitziehen, was am Platz hängt: Reservierung (claim-Tag), Sendezeit im Release, Termin auf YouTube
async function editPlan(env, a, change) {
  const b = await base(env, a), now = Date.now();
  let rows, next, was, will, moved;
  for (let i = 0; ; i++) {
    const f = await ghJson(env, a.repo, "/contents/docs/IDEEN.md"), md = fromB64(f.content);
    rows = planRows(md, b.zone); next = applyPlan(rows, change, b.zone); was = places(rows); will = places(next);
    const key = (p) => p && `${p.date} ${p.time} ${p.slot}`;
    moved = [...will].filter(([film, p]) => was.has(film) && key(p) !== key(was.get(film)));
    for (const w of b.work.filter((x) => x.date && x.film)) if (key(will.get(w.film)) !== key(was.get(w.film))) throw fail(`${w.film} wird gerade gebaut. Sobald das Video fertig ist, kannst du es verschieben.`, 409);
    for (const [film] of was) if (!will.has(film) && videoOf(b.items, b.kv, film)) throw fail(`Von ${film} gibt es schon ein Video.`, 409);
    if (change.op === "add" && Date.parse(slotAt(change.to.date, change.to.time, b.zone)) < now) throw fail("Diese Zeit ist schon vorbei.");
    for (const [film, p] of moved) {
      const it = videoOf(b.items, b.kv, film), kv = b.kv[it?.tag];
      if (p.publishAt === was.get(film).publishAt) continue; // nur die Nummer am Tag ändert sich
      if (it?.youtube?.publishAt && Date.parse(it.youtube.publishAt) < now) throw fail(`${film} ist schon online.`, 409);
      if (!it?.youtube && kv?.status === "approving" && now - Date.parse(kv.statusAt) < 30 * 6e4) throw fail(`${film} wird gerade hochgeladen. Versuch es in ein paar Minuten nochmal.`, 409);
      if (Date.parse(p.publishAt) < now + 15 * 6e4) throw fail("Diese Zeit ist schon vorbei.");
    }
    const lines = (withTime) => next.map((r) => withTime ? `| ${r.date} | ${r.time} | ${r.film} | ${r.why || "–"} |` : `| ${r.date} | ${r.film} | ${r.why || "–"} |`);
    const out = replacePlan(md, lines);
    if (env.DRY) return { md: out };
    const r = await gh(env, a.repo, "/contents/docs/IDEEN.md", { method: "PUT", body: JSON.stringify({ message: "Plan geändert (Freigabe-Seite)", content: toB64(out), sha: f.sha }) });
    if (r.ok) break;
    if (r.status !== 409) throw fail(`GitHub antwortet ${r.status}`, 502);
    if (i) throw fail("Der Plan wurde gerade woanders geändert. Bitte neu laden.", 409);
  }
  try {
    // Reservierungen wandern mit dem Film, sonst baut die Produktion ihn doppelt oder nie
    const tagOf = (p) => `refs/tags/claim-${local(p.publishAt, b.zone).slice(0, 10)}-${p.time.replace(":", "")}`;
    const claims = new Map(b.refs.filter((r) => r.ref.startsWith("refs/tags/claim-")).map((r) => [r.ref, r.object.sha]));
    const from = [...was].filter(([, p]) => claims.has(tagOf(p))), to = new Map(from.filter(([film]) => will.has(film)).map(([film, p]) => [tagOf(will.get(film)), claims.get(tagOf(p))]));
    for (const [ref, sha] of to) if (!claims.has(ref)) await ghJson(env, a.repo, "/git/refs", { method: "POST", body: JSON.stringify({ ref, sha }) });
    for (const [, p] of from) if (!to.has(tagOf(p))) await ghJson(env, a.repo, `/git/${tagOf(p)}`, { method: "DELETE" });
    for (const [film, p] of moved) {
      for (const m of b.items.filter((x) => sameFilm(x.movie, film) && !(Date.parse(x.youtube?.publishAt) < now))) {
        const id = b.rels.find((r) => r.tag_name === m.tag).id, r = await ghJson(env, a.repo, `/releases/${id}`);
        await ghJson(env, a.repo, `/releases/${id}`, { method: "PATCH", body: JSON.stringify({ body: JSON.stringify({ ...JSON.parse(r.body), ...p }) }) });
      }
      const it = videoOf(b.items, b.kv, film);
      if (!it?.youtube?.publishAt || p.publishAt === was.get(film).publishAt) continue;
      await dispatch(env, a, "upload.yml", { tag: it.tag, action: "schedule", publish_at: p.publishAt, film: filmKey(it) });
      const all = await store(env, a);
      Object.assign(all[it.tag] ??= {}, { status: "scheduling", statusAt: new Date().toISOString(), publishAt: p.publishAt });
      await env.DATA.put(`review:${a.id}`, JSON.stringify(all));
    }
  } catch (e) { throw fail(`Der Plan ist gespeichert, aber nicht alles wurde mitgezogen (${e.message}). Sag Claude Bescheid.`, 502); }
  return { ok: true };
}

// Video aus dem Release (pipeline/seal.sh: 16 Byte IV + AES-256-CTR, Key = SHA-256(VIDEO_KEY)). GitHub leitet auf eine kurzlebige
// Adresse um, die Range kann. Pro Antwort höchstens 2 MB entschlüsseln (Rechenzeit), der Browser holt den Rest selbst.
const CHUNK = 2 ** 21;
let keyP;
const vkey = (env) => keyP ??= crypto.subtle.digest("SHA-256", enc.encode(env.VIDEO_KEY)).then((k) => crypto.subtle.importKey("raw", k, "AES-CTR", false, ["decrypt"]));
// Zähler für Block n = IV + n (128 Bit, big endian, wie OpenSSL)
export async function unseal(key, iv, block, data) {
  let c = BigInt("0x" + [...iv].map((b) => b.toString(16).padStart(2, "0")).join("")) + BigInt(block);
  const counter = new Uint8Array(16);
  for (let i = 15; i >= 0; i--) { counter[i] = Number(c & 255n); c >>= 8n; }
  return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-CTR", counter, length: 128 }, key, data));
}
async function video(req, env, a, id) {
  if (!/^\d+$/.test(id)) throw fail("Unbekanntes Video", 404);
  if (!env.VIDEO_KEY) throw fail("Secret VIDEO_KEY fehlt bei Cloudflare", 500);
  const r = await gh(env, a.repo, `/releases/assets/${id}`, { headers: { Accept: "application/octet-stream" }, redirect: "manual" });
  const loc = r.headers.get("Location");
  if (!loc) throw fail("Video nicht gefunden", 404);
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get("Range") ?? "");
  const from = m ? +m[1] : 0, to = Math.min(m?.[2] ? +m[2] : Infinity, from + CHUNK - 1), b0 = from - (from % 16);
  const [ivR, v] = await Promise.all([fetch(loc, { headers: { Range: "bytes=0-15" } }), fetch(loc, { headers: { Range: `bytes=${16 + b0}-${16 + to}` } })]);
  if (v.status !== 206) return new Response(null, { status: v.status === 416 ? 416 : 502 });
  const total = +v.headers.get("Content-Range").split("/")[1] - 16;
  const body = (await unseal(await vkey(env), new Uint8Array(await ivR.arrayBuffer()), b0 / 16, await v.arrayBuffer())).subarray(from - b0);
  return new Response(body, { status: 206, headers: { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Content-Range": `bytes ${from}-${from + body.length - 1}/${total}`, "Cache-Control": "private, max-age=3600" } });
}

// Täglich: veröffentlichte, verworfene und ersetzte Videos 14 Tage danach löschen (Release + Tag)
async function cleanup(env, a) {
  const [rels, all] = await Promise.all([ghJson(env, a.repo, "/releases?per_page=100"), store(env, a)]);
  const old = (d) => !!d && Date.now() - Date.parse(d) > 14 * DAY;
  let n = 0;
  const items = reviews(rels);
  for (const r of rels.filter((x) => x.tag_name.startsWith("review-"))) {
    const m = items.find((x) => x.tag === r.tag_name), st = all[r.tag_name] ?? {};
    if (!(m.replacedBy && old(m.created)) && !old(m.youtube?.publishAt) && !(st.status === "rejected" && old(st.statusAt))) continue;
    await gh(env, a.repo, `/releases/${r.id}`, { method: "DELETE" });
    await gh(env, a.repo, `/git/refs/tags/${r.tag_name}`, { method: "DELETE" });
    delete all[r.tag_name];
    n++;
  }
  if (n) await env.DATA.put(`review:${a.id}`, JSON.stringify(all));
}

// ---------- Seiten ----------
let uiCache; // { at, html } pro Isolate, damit nicht jeder Aufruf GitHub fragt
async function ui(env) {
  if (!env.HTML_URL && uiCache && Date.now() - uiCache.at < 60e3) return uiCache.html;
  const r = env.HTML_URL ? await fetch(env.HTML_URL) : await raw(env, UI_REPO, "freigabe/index.html");
  if (!r.ok) return LOGIN("", "Die Oberfläche fehlt noch auf GitHub (freigabe/index.html).");
  uiCache = { at: Date.now(), html: await r.text() };
  return uiCache.html;
}
const page = (html, status = 200) => new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer", "Cache-Control": "no-store" } });
const MANIFEST = { name: "Freigabe", short_name: "Freigabe", start_url: "/", display: "standalone", background_color: "#151826", theme_color: "#151826", icons: [192, 512].map((n) => ({ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png", purpose: "any" })) };
const LOGIN = (err, info) => `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Freigabe</title><link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon.png"><link rel="apple-touch-icon" href="/icon.png"><meta name="theme-color" content="#151826">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#151826;font:16px/1.5 system-ui,sans-serif;color:#eef0f7;color-scheme:dark}
form{background:#1f2333;border-radius:16px;padding:28px;width:min(340px,88vw);display:grid;gap:14px}img{width:64px;height:64px;border-radius:50%;background:#f5b323}
h1{margin:0;font-size:22px}input{font:inherit;padding:11px 12px;border:1px solid #363c55;border-radius:10px;background:#151826;color:inherit}input:focus{outline:2px solid #f5b323}
button{font:inherit;font-weight:600;padding:11px;border:0;border-radius:10px;background:#1e7a4f;color:#fff;cursor:pointer}p{margin:0;color:#ff9388;font-size:14px}</style>
<form method="post" action="/login"><img src="/icon.png" alt=""><h1>Freigabe</h1>${info ? `<p>${info}</p>` : `
<input type="password" name="pw" placeholder="Passwort" autocomplete="current-password" required autofocus aria-label="Passwort">${err ? `<p role="alert">${err}</p>` : ""}
<button>Anmelden</button>`}</form></html>`;

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname;
    try {
      if (p === "/robots.txt") return new Response("User-agent: *\nDisallow: /\n");
      if (p === "/manifest.webmanifest") return new Response(JSON.stringify(MANIFEST), { headers: { "Content-Type": "application/manifest+json" } });
      if (/^\/icon(-192|-512)?\.png$/.test(p)) {
        const r = await raw(env, UI_REPO, "freigabe" + p);
        return new Response(r.body, { status: r.status, headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
      }
      if (p === "/login" && req.method === "POST") return await login(req, env);
      if (!(await authed(req, env))) return p === "/" ? page(LOGIN("")) : Response.json({ error: "Nicht angemeldet" }, { status: 401 });
      if (p === "/logout") return new Response(null, { status: 303, headers: { Location: "/", "Set-Cookie": "s=; Max-Age=0; Path=/" } });
      if (req.method === "POST" && req.headers.get("Origin") !== url.origin) throw fail("Falscher Ursprung", 403);
      const a = ACCOUNTS.find((x) => x.id === url.searchParams.get("a")) ?? ACCOUNTS[0];
      if (p === "/") return page(await ui(env));
      if (p.startsWith("/video/")) return await video(req, env, a, p.slice(7));
      if (p === "/api/state") return Response.json(await state(env, a));
      if (p.startsWith("/api/item/") && req.method === "POST") return Response.json(await act(env, a, decodeURIComponent(p.slice(10)), await req.json()));
      if (p === "/api/plan" && req.method === "POST") return Response.json(await editPlan(env, a, await req.json()));
      if (p === "/api/analyst" && req.method === "POST") return Response.json((await dispatch(env, a, "analyst.yml", {})) ?? { ok: true });
      throw fail("Nicht gefunden", 404);
    } catch (e) {
      return Response.json({ error: e.message }, { status: e.status ?? 500 });
    }
  },
  async scheduled(_event, env) {
    for (const a of ACCOUNTS) await cleanup(env, a);
  },
};
