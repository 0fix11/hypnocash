// npm run yt:login            einmaliger Login
// npm run yt:whoami           zeigt, auf welchen Kanal hochgeladen wird
// npm run yt:upload -- <run-ordner> [private|unlisted|public|<Zeit, z. B. 2026-12-09T21:00+01:00>]
// npx tsx pipeline/yt-cli.ts schedule <video-id> <Zeit|private>   Termin ändern oder stoppen (upload.yml)
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { login, schedule, upload, whoami } from "./youtube.ts";

const [cmd, runDir, privacy = "private"] = process.argv.slice(2);
if (cmd === "login") await login();
else if (cmd === "whoami") console.log((await whoami()).join("\n") || "Kein Kanal gefunden.");
else if (cmd === "upload") {
  if (!runDir) throw new Error("Run-Ordner angeben, z. B. runs/2026-12-03T14-28-43");
  const r = JSON.parse(readFileSync(path.join(runDir, "ranking.json"), "utf8"));
  if (/hypnocash/i.test(JSON.stringify(r.youtube))) throw new Error("Codename in Metadaten!");
  if (r.youtube.title.length > 100) throw new Error("Titel über 100 Zeichen (YouTube-Grenze)");
  const storyFile = path.join(runDir, "story.json");
  const lang = existsSync(storyFile) ? JSON.parse(readFileSync(storyFile, "utf8")).lang ?? "en" : undefined;
  const desc = `${r.youtube.description}\n\n${lang === "de" ? "Quellen" : "Sources"}:\n${r.sources.map((s: string) => "- " + s).join("\n")}`;
  const publishAt = /^\d{4}-/.test(privacy) ? new Date(privacy).toISOString() : undefined;
  const id = await upload({ lang, publishAt,
    file: path.join(runDir, "final.mp4"), title: r.youtube.title, description: desc,
    tags: r.youtube.tags, privacy: privacy as any,
  });
  console.log(`Hochgeladen (${privacy}): https://youtube.com/shorts/${id}`);
} else if (cmd === "schedule") {
  const at = /^\d{4}-/.test(privacy) ? new Date(privacy).toISOString() : undefined; // hier: runDir = Video-ID
  await schedule(runDir, at);
  console.log(at ? `Neuer Termin: ${at}` : "Gestoppt, bleibt privat.");
} else console.log("Befehle: login | whoami | upload <run-ordner> [private|unlisted|public] | schedule <video-id> <Zeit|private>");
