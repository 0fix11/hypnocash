// Freigabe-Seite (docs/FREIGABE-SEITE.md): Login, Videos zur Freigabe aus GitHub-Releases (review-<lauf>), Notizen in KV,
// Freigeben/Ändern/Termin als GitHub-Läufe. Die Oberfläche (freigabe/index.html) holt der Worker von GitHub, also reicht für sie ein Push.
// Diesen Code hochladen: docs/FREIGABE-SEITE.md, Abschnitt „Ändern“. Secrets: GITHUB_TOKEN, PASSWORD, VIDEO_KEY.
const ACCOUNTS = [
  { id: "movie-meerkat", name: "The Movie Meerkat", handle: "@TheMovieMeerkat", repo: "0fix11/hypnocash" },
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
const reviews = (rels) => onlyLatest(rels.filter((r) => r.tag_name.startsWith("review-")).map(meta));
// Plan-Tabelle in docs/IDEEN.md: | 16.12. | 21:00 | Die Hard | Warum | (Spalte Zeit darf fehlen)
export function planRows(md) {
  const done = md.slice(md.indexOf("## Erledigt")).toLowerCase();
  return md.split(/\r?\n/).map((l) => l.split("|").slice(1, -1).map((c) => c.trim()))
    .filter((c) => (c.length === 3 || c.length === 4) && /^\d\d\.\d\d\.$/.test(c[0]))
    .map((c) => { const [date, time, film, why] = c.length === 4 ? c : [c[0], "", c[1], c[2]]; return { date, time, film, why, done: done.includes(film.toLowerCase()) }; });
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

// In Arbeit: Plan-Einträge mit Tag claim-/pause-<JJJJ-MM-TT>-<HHMM>, die noch kein Release haben. Läuft gerade ein Bau
// (Job heißt wie der claim-Tag, siehe video.yml), kommen Schritt und Link dazu.
export function work(tags, jobs, items, plan) {
  const built = new Set(items.flatMap((i) => [`${i.date} ${i.time}`, norm(i.movie)])), out = new Map();
  for (const t of tags) {
    const m = /^(claim|pause)-(\d{4}-(\d\d)-(\d\d)-(\d\d)(\d\d))/.exec(t);
    if (!m) continue;
    const date = `${m[4]}.${m[3]}.`, time = `${m[5]}:${m[6]}`, key = `${date} ${time}`;
    if (built.has(key)) continue;
    const film = plan.find((p) => p.date === date && p.time === time)?.film ?? null;
    if (film && built.has(norm(film))) continue;
    const e = out.get(key) ?? { date, time, film, state: "reserved" };
    if (m[1] === "pause" && e.state === "reserved") e.state = "paused";
    const j = jobs.find((x) => x.name === `claim-${m[2]}` && x.status !== "completed");
    if (j) Object.assign(e, { state: "running", step: j.steps?.find((s) => s.status === "in_progress")?.name ?? null, since: j.started_at, url: j.html_url });
    out.set(key, e);
  }
  return [...out.values()];
}

async function state(env, a) {
  const [rels, runs, plan, schedule, analyst, kv, refs] = await Promise.all([
    ghJson(env, a.repo, "/releases?per_page=100"),
    ghJson(env, a.repo, "/actions/runs?per_page=30"),
    text(env, a.repo, "docs/IDEEN.md"),
    text(env, a.repo, "config/schedule.json").then(JSON.parse).catch(() => null),
    text(env, a.repo, "data/analyst.json").then(JSON.parse).catch(() => null),
    store(env, a),
    ghJson(env, a.repo, "/git/matching-refs/tags/").catch(() => []),
  ]);
  const live = runs.workflow_runs.filter((r) => r.name === "Video bauen" && r.status !== "completed").slice(0, 6);
  const jobs = (await Promise.all(live.map((r) => ghJson(env, a.repo, `/actions/runs/${r.id}/jobs`).then((j) => j.jobs).catch(() => [])))).flat();
  const tags = refs.map((r) => r.ref.replace("refs/tags/", "")), items = reviews(rels);
  return {
    accounts: ACCOUNTS.map(({ repo, ...x }) => x), // Repo bleibt auf dem Server
    items: items.map((m) => ({ ...m, rv: kv[m.tag] ?? {} })),
    work: work(tags, jobs, items, planRows(plan)),
    quota: tags.filter((t) => t.startsWith("quota-")).sort().at(-1) ?? null,
    runs: runs.workflow_runs.map((r) => ({ name: r.display_title, workflow: r.name, status: r.status, conclusion: r.conclusion, created: r.created_at, url: r.html_url })),
    plan: planRows(plan),
    schedule,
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

async function savePlan(env, a, { rows }) {
  if (!Array.isArray(rows) || !rows.length) throw fail("Der Plan ist leer.");
  const clean = (s) => String(s ?? "").replace(/[|\s]+/g, " ").trim().slice(0, 140);
  for (const r of rows) {
    if (!/^\d\d\.\d\d\.$/.test(r.date)) throw fail(`Datum „${clean(r.date)}“ bitte als TT.MM. schreiben, z. B. 24.12.`);
    if (r.time && !/^\d\d:\d\d$/.test(r.time)) throw fail(`Zeit „${clean(r.time)}“ bitte als HH:MM schreiben, z. B. 16:00.`);
    if (!clean(r.film)) throw fail("Ein Tag hat keinen Film.");
  }
  const lines = (withTime) => rows.map((r) => withTime ? `| ${r.date} | ${r.time || "21:00"} | ${clean(r.film)} | ${clean(r.why) || "–"} |` : `| ${r.date} | ${clean(r.film)} | ${clean(r.why) || "–"} |`);
  for (let i = 0; i < 2; i++) {
    const f = await ghJson(env, a.repo, "/contents/docs/IDEEN.md");
    const md = replacePlan(fromB64(f.content), lines);
    if (env.DRY) return { md };
    const r = await gh(env, a.repo, "/contents/docs/IDEEN.md", { method: "PUT", body: JSON.stringify({ message: "Plan geändert (Freigabe-Seite)", content: toB64(md), sha: f.sha }) });
    if (r.ok) return { ok: true };
    if (r.status !== 409) throw fail(`GitHub antwortet ${r.status}`, 502);
  }
  throw fail("Der Plan wurde gerade woanders geändert. Bitte neu laden.", 409);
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
const MANIFEST = { name: "Freigabe", short_name: "Freigabe", start_url: "/", display: "standalone", background_color: "#1f2333", theme_color: "#1f2333", icons: [192, 512].map((n) => ({ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png", purpose: "any" })) };
const LOGIN = (err, info) => `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Freigabe</title><link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon.png"><link rel="apple-touch-icon" href="/icon.png"><meta name="theme-color" content="#1f2333">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#1f2333;font:16px/1.5 system-ui,sans-serif;color:#1f2333}
form{background:#fff;border-radius:16px;padding:28px;width:min(340px,88vw);display:grid;gap:14px}img{width:64px;height:64px;border-radius:50%;background:#f5b323}
h1{margin:0;font-size:22px}input{font:inherit;padding:11px 12px;border:1px solid #dfe2ea;border-radius:10px}input:focus{outline:2px solid #f5b323;border-color:#1f2333}
button{font:inherit;font-weight:600;padding:11px;border:0;border-radius:10px;background:#1e7a4f;color:#fff;cursor:pointer}p{margin:0;color:#b3261e;font-size:14px}</style>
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
      if (p === "/api/plan" && req.method === "POST") return Response.json(await savePlan(env, a, await req.json()));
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
