// YouTube-Zugang: einmaliger Login im Browser, danach wird der Refresh-Token lokal gespeichert.
import { existsSync, readFileSync, writeFileSync, createReadStream } from "node:fs";
import http from "node:http";
import { exec } from "node:child_process";
import { OAuth2Client } from "google-auth-library";
import { youtube } from "@googleapis/youtube";

const SECRET = "secrets/client_secret.json";
const TOKEN = "secrets/youtube-token.json";
const SCOPES = [
  "https://www.googleapis.com/auth/youtube.upload",
  "https://www.googleapis.com/auth/youtube.readonly",
  "https://www.googleapis.com/auth/youtube.force-ssl", // ändern und löschen
  "https://www.googleapis.com/auth/yt-analytics.readonly", // Analyst: Wiedergabedauer, Zuschauerbindung (neu 18.12.2026, braucht neuen Login)
];

function client(redirectUri?: string) {
  const j = JSON.parse(readFileSync(SECRET, "utf8")).installed;
  return new OAuth2Client({ clientId: j.client_id, clientSecret: j.client_secret, redirectUri });
}

export async function login(): Promise<void> {
  const server = http.createServer();
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const port = (server.address() as any).port;
  const auth = client(`http://localhost:${port}`);
  const url = auth.generateAuthUrl({ access_type: "offline", prompt: "select_account consent", scope: SCOPES });
  console.log("Browser öffnet sich. Falls nicht, diese Adresse öffnen:\n" + url);
  exec(`start "" "${url}"`);
  const code = await new Promise<string>((resolve, reject) => {
    server.on("request", (req, res) => {
      const u = new URL(req.url ?? "/", `http://localhost:${port}`);
      const c = u.searchParams.get("code");
      res.end(c ? "Login erfolgreich. Du kannst dieses Fenster schliessen." : "Login abgebrochen.");
      server.close();
      c ? resolve(c) : reject(new Error(u.searchParams.get("error") ?? "kein Code"));
    });
  });
  const { tokens } = await auth.getToken(code);
  if (!tokens.refresh_token) throw new Error("Kein Refresh-Token erhalten.");
  writeFileSync(TOKEN, JSON.stringify(tokens, null, 2));
  console.log("Token gespeichert in " + TOKEN);
}

export function oauth() {
  if (!existsSync(TOKEN)) throw new Error("Noch kein Login: npm run yt:login");
  const auth = client();
  auth.setCredentials(JSON.parse(readFileSync(TOKEN, "utf8")));
  return auth;
}

export const authed = () => youtube({ version: "v3", auth: oauth() });

export async function whoami() {
  const yt = authed();
  const r = await yt.channels.list({ part: ["snippet"], mine: true });
  return r.data.items?.map((c) => `${c.snippet?.title} (${c.id})`) ?? [];
}

/** Termin eines privaten Videos ändern (ISO-Zeit) oder stoppen (ohne Zeit: bleibt privat). videos.update setzt fehlende Status-Felder zurück, darum alle mitschicken. */
export async function schedule(id: string, publishAt?: string) {
  const yt = authed();
  const s = (await yt.videos.list({ part: ["status"], id: [id] })).data.items?.[0]?.status;
  if (!s) throw new Error(`Video ${id} nicht gefunden`);
  if (s.privacyStatus === "public") throw new Error("Das Video ist schon öffentlich.");
  await yt.videos.update({
    part: ["status"],
    requestBody: { id, status: {
      privacyStatus: "private", ...(publishAt ? { publishAt } : {}), selfDeclaredMadeForKids: s.selfDeclaredMadeForKids ?? false,
      containsSyntheticMedia: s.containsSyntheticMedia ?? false, license: s.license, embeddable: s.embeddable, publicStatsViewable: s.publicStatsViewable,
    } },
  });
}

export async function upload(opts: {
  file: string; title: string; description: string; tags: string[];
  privacy: "private" | "unlisted" | "public"; synthetic?: boolean; lang?: string; publishAt?: string;
}) {
  const yt = authed();
  const r = await yt.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: {
        title: opts.title, description: opts.description, tags: opts.tags, categoryId: "1",
        ...(opts.lang ? { defaultLanguage: opts.lang, defaultAudioLanguage: opts.lang } : {}), // Sprache für Suche und Untertitel
      },
      status: {
        privacyStatus: opts.publishAt ? "private" : opts.privacy,
        ...(opts.publishAt ? { publishAt: opts.publishAt } : {}), // geplant: wird zu dieser Zeit öffentlich
        selfDeclaredMadeForKids: false,
        containsSyntheticMedia: opts.synthetic ?? false,
      },
    },
    media: { body: createReadStream(opts.file) },
  });
  return r.data.id;
}
