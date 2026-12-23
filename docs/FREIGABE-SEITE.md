# Freigabe-Seite (Plan, festgelegt mit ofix am 18.12.2026)

Eine Webseite, auf der ofix neue Videos ansieht, Änderungen wünscht oder freigibt, die Zahlen sieht und den Plan bearbeitet. Am PC und am Handy. Ersetzt die lokale Seite `dashboard/` (localhost:4321).

## Entscheidungen

| Thema | Entscheidung |
|---|---|
| Ort | Cloudflare Worker auf **workers.dev**, Konto-Teil und Worker-Name sind zufällige Zeichenfolgen (kein „Hypnocash“, kein Name, keine Band). |
| Login | **Eigenes Passwort** (Worker-Secret), Cookie 30 Tage. Kein Cloudflare Access, damit keine Zahlungsdaten nötig sind. |
| Videos | Bleiben auf **GitHub**: Am Ende von „Video bauen“ legt der Lauf ein privates Release mit `final.mp4`, `story.json`, `ranking.json` im Repo an. Der Worker spielt das Video von dort ab. Kein R2 (bräuchte Zahlungsdaten). |
| Daten der Seite | Notizen, Status, Termine in **Workers KV** (gratis). |
| Starten der Läufe | Videoproduktion (21.12.): rund um die Uhr, stündlicher Verteiler (`nightly.yml`), Pause bei leerem KI-Kontingent. Die Seite zeigt nur: läuft gerade, fertig, fehlgeschlagen. |
| PC-Renders | Kommen **nicht** auf die Seite, nur GitHub-Videos. |
| Freigeben | Termin (Datum + Uhrzeit) vor dem Freigeben frei wählbar, vorbelegt aus dem Plan. Freigeben startet `upload.yml` (privat hochladen, zum Termin öffentlich). |
| Nach dem Freigeben | Termin verschieben oder stoppen bis zur Veröffentlichung möglich (YouTube `videos.update`). |
| Änderungen | Notizen mit Zeitstempel → Lauf „Video überarbeiten“: Gemini (Router `pipeline/ai.ts`) ändert die Story nach den Notizen, Faktencheck erneut, wenn sich der Erzähltext ändert, neu rendern, neues Release. Das neue Video ersetzt das alte auf der Seite. |
| Programmfehler | Was nicht über die Story lösbar ist, bekommt das Schild **„braucht Claude“**. Claude repariert es, wenn ofix im Chat darum bittet. Gemini ändert keinen Programmcode. |
| Statistik | Aufrufe, Likes, Kommentare **plus YouTube Analytics** (durchschnittlich angesehen in %, neue Abos pro Short; „angesehen vs. weggewischt“ nur, falls die API das hergibt, vor dem Bau in der Doku prüfen). Braucht einen neuen YouTube-Login mit zusätzlichem Recht. |
| Plan | **Direkt bearbeiten** auf der Seite (Film auf einen anderen Platz ziehen, auf belegtem Platz tauschen), gespeichert als Commit in `docs/IDEEN.md`. `pipeline/auto.ts` nimmt ohne Thema künftig den nächsten Tag aus der Plan-Tabelle, der noch kein Video hat (bisher: nächste Ideenkarte). |
| Hinweise | Keine Mitteilungen. Das Seitensymbol zeigt die Zahl der wartenden Videos. |
| Aufräumen | Veröffentlichte, verworfene und ersetzte Videos 14 Tage danach löschen (Release weg). |
| Kanäle | Kanal-Umschalter und Daten pro Kanal vorbereitet, aktiv nur The Movie Meerkat. Ein weiterer Kanal = Eintrag + eigenes Repo + eigener YouTube-Login. |
| Handy | Gleiche Seite, am Handy **untereinander**: Video oben, darunter Notizen und Knöpfe. Zum Startbildschirm hinzufügbar. |

## Stand der Einrichtung (18.12.2026)
- Adresse: im Vault `Hypnocash/Freigabe-Seite.md` (nicht ins Repo, das Repo ist öffentlich). Worker `mqa18ry2ho`, Vorschau-Adressen aus.
- KV-Namespace `freigabe-daten` (ID `d0dab8c9637f4985be5ab7bc3f629cb1`), im Worker als `DATA`.
- Code: `freigabe/worker.js` (Server), `freigabe/index.html` (Oberfläche), `freigabe/icon.png`, `freigabe/wrangler.toml` (nur lokal).
- Secrets bei Cloudflare (ofix, 20.12.): `GITHUB_TOKEN` (fine-grained, nur dieses Repo, Actions + Contents) und `PASSWORD`, dazu `VIDEO_KEY` (derselbe Wert wie das GitHub-Secret, zum Entschlüsseln der Videos). YouTube-Zugang braucht der Worker nicht, das machen die GitHub-Läufe.

## So läuft es (gebaut 20.12.2026)
- **Videoproduktion:** `nightly.yml` („Videoproduktion“) läuft stündlich und hält so viele Ketten am Laufen wie `ketten` in `config/schedule.json`. Jede Kette ist ein `video.yml`-Lauf mit `bis` (jetzt + 24 h): Er übernimmt zuerst pausierte Einträge (Tag `pause-…`, Zwischenstand-Artefakt wird geholt), sonst reserviert er den nächsten freien Plan-Eintrag ab heute über das Tag `claim-<JJJJ-MM-TT>-<HHMM>` (anlegen klappt nur einmal), baut ihn mit `auto.ts --date --slot` und startet danach den nächsten, wenn der bei gleicher Dauer vor `bis` fertig wird. Fehlgeschlagen = Tag wieder gelöscht; scheitert es nur am KI-Kontingent (`data/ki-pause`), bleibt die Reservierung, dazu `pause-…` und `quota-…`, und der Verteiler wartet bis zum Gemini-Reset (Mitternacht Pazifik) oder 2 h. Solange das Repo privat ist, läuft sie nur von 0 bis 6 Uhr. Frei = Film nicht in `stories/auto` und kein Tag (`pipeline/next-slot.mjs`). Alte Tags löscht der Nachtlauf. `runs/<id>/slot.json` trägt die Sendezeit, die Seite schlägt sie beim Freigeben vor.
- **Sendezeiten:** `config/schedule.json` (`zeiten`, z. B. 16:00 und 21:00). Steht im Plan eine Zeit, gilt die.
- **Neues Video:** `video.yml` legt am Ende das Release `review-<lauf>` an. Die Dateien sind verschlüsselt (`final.mp4.enc`, `story.json.enc`, `ranking.json.enc`; `pipeline/seal.sh`, AES-256-CTR mit `VIDEO_KEY`), weil das Repo öffentlich ist. Im Text stehen Film, Titel, Quellen und Sendezeit als JSON. Der Worker entschlüsselt das Video beim Abspielen in 2-MB-Stücken.
- **Notizen umsetzen:** Die Seite startet `video.yml` mit `revise=<tag>` und `notes`. `pipeline/revise.ts` (Prompt `agents/revisor.md`) ändert die Story, prüft geänderte Fakten, rendert neu, neues Release mit `revisionOf`; das alte bekommt `replacedBy`. Pro Film (Titel + Jahr) zeigt die Seite nur eine Version: die auf YouTube geplante, sonst die neueste (`onlyLatest` in `worker.js`); ältere gelten als ersetzt und werden nach 14 Tagen gelöscht. `upload.yml` bricht ab, wenn eine andere Version des Films schon geplant oder veröffentlicht ist. Was nur mit Code geht, steht im Release als `needsClaude` (Schild „braucht Claude“).
- **Freigeben / Termin / Stoppen:** Die Seite startet `upload.yml` (`action` upload, schedule, stop). Ergebnis (`youtube.id`, `url`, `publishAt`) schreibt der Lauf ins Release, beim Upload auch eine Zeile unter „Erledigt“ in `docs/IDEEN.md`.
- **Notizen und Status** (neu, changes, approving, rejected …) liegen in KV unter `review:<kanal>`.
- **Seiten (22.12.):** *Freigabe* = Postplan des Kanals mit allen Sendeplätzen ab heute: Videos, die auf ofix warten, sind gelb umrandet mit Bild, alles andere ist ruhig; Filme verschiebt man dort per Ziehen. Beim Ansehen eines Videos steht derselbe Plan schmal links daneben (am Handy darunter). *In Arbeit* = laufende Bauten, Überarbeitungen und Uploads mit geschätzter Fertigzeit (Beginn + mittlere Dauer der letzten 10 gelungenen Läufe, `work` in `worker.js`). *Auswertung* = drei Zahlen, drei kurze Sätze (`short_de` vom Analysten) und die Liste der Shorts. Die ganze Seite ist dunkel (ofix 22.12.).
- **Plan verschieben** (`editPlan` in `worker.js`): Beim Tausch wandern mit dem Film die Reservierung (`claim-…`), Sendezeit und Platznummer im Release und, wenn er schon freigegeben ist, der Termin auf YouTube (`upload.yml` schedule, die Seite fragt vorher). Gesperrt sind Filme, die gerade gebaut oder hochgeladen werden oder online sind.
- **Plan:** Jede Änderung auf der Seite = Commit auf `docs/IDEEN.md` (Tabelle `| Datum | Zeit | Film | Warum jetzt |`, Spalte Zeit darf fehlen). `pipeline/auto.ts` ohne Thema und ohne Slot nimmt den nächsten Tag ab heute, dessen Film noch nicht in `stories/auto/` liegt.
- **Auswertung:** aus `data/analyst.json` (täglicher Lauf `analyst.yml`, „Jetzt aktualisieren“ startet ihn). Die Rückmeldungen an die Abteilungen stehen nur noch in `agents/audience/`.
- **Aufräumen:** Cron des Workers täglich 04:00 UTC löscht Releases 14 Tage nach Veröffentlichung, Verwerfen oder Ersetzen.

### „Arbeite die Freigabe-Wünsche ab“ (Claude)
`gh release list` und `gh release view <tag> --json body`: Releases mit `needsClaude` (und ohne `replacedBy`) sind die offenen Wünsche. Code reparieren, dann die Story aus dem Release neu bauen lassen (`video.yml` mit `story`, Story vorher nach `stories/` legen) oder lokal rendern.

### Ändern
- **Oberfläche:** `freigabe/index.html` ändern und pushen, der Worker holt sie von GitHub (bis 1 min Verzögerung).
- **Worker-Code:** `freigabe/worker.js` per Cloudflare-API hochladen (MCP `cloudflare-write`, PUT `/workers/scripts/mqa18ry2ho`, Metadaten: `main_module` worker.js, KV-Bindung `DATA`, `keep_bindings: ["secret_text"]`). Danach SHA-256 mit der Datei vergleichen.
- **Lokal testen:** `freigabe/.dev.vars` mit `GITHUB_TOKEN`, `PASSWORD`, `VIDEO_KEY`, `DRY=1` (schickt keine Läufe ab), optional `HTML_URL` (z. B. `python -m http.server` in `freigabe/`); Test-Release mit `seal.sh` und demselben Test-Key verschlüsseln; dann Startkonfiguration „freigabe“ (`npx wrangler dev -c freigabe/wrangler.toml`). Datei danach löschen.
- **Weiterer Kanal:** Eintrag in `ACCOUNTS` (worker.js) mit eigenem Repo, dort dieselben Workflows und ein eigener YouTube-Login.

## Bau-Schritte (Claude)
- [x] Worker: Login, Freigabe (Player, Notizen mit Zeitstempel, Termin, Freigeben/Ändern/Verwerfen), Statistik, Analyst, Plan, Handy-Ansicht
- [x] `video.yml`: Release zur Freigabe anlegen
- [x] `upload.yml`: Video aus dem Release holen, YouTube-Link zurück an die Seite, Termin ändern/stoppen
- [x] Überarbeiten über `video.yml` (`revise`) + `pipeline/revise.ts` + `agents/revisor.md` (statt eigener revise.yml, nutzt dieselbe Einrichtung)
- [x] `pipeline/auto.ts`: Plan-Tabelle befolgen
- [x] `pipeline/youtube.ts`: Analytics-Recht (18.12., Sitzung YT-Analyst)
- [x] Aufräumen nach 14 Tagen (Cron im Worker)
- [x] Lokale Seite `dashboard/` entfernt
- [x] Videos im Release verschlüsselt, Worker entschlüsselt (öffentliches Repo, 20.12.)
- [x] Nachtlauf: Ketten bauen bis 6 Uhr so viele Plan-Einträge wie möglich, Sendezeiten aus `config/schedule.json` (20.12.)
