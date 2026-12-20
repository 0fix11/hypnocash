# Arbeitsplan ofix

Das musst du selbst machen: Entscheidungen, Accounts, Logins, Geld, Freigaben. Den Rest macht die KI (siehe `ARBEITSPLAN-KI.md`).
Passwörter und API-Keys gibst du nie in den Chat. Du trägst sie selbst in die Datei `.env` ein.

## Phase 0 – Entscheiden und Zugänge (Woche 1, ca. 3–4 h)

- [ ] **Vorbilder sammeln:** 10–20 Accounts oder Videos, die dir gefallen (Links reichen). Die KI wertet sie aus und baut daraus eine Entscheidungsvorlage.
- [x] **Format:** Ranking-Videos „Top 5“, am Anfang ohne Stimme (30.11.2026, `KONZEPT.md` §4).
- [x] **Sprache:** Englisch (30.11.2026). Deutsch kommt später als eigener Kanal.
- [ ] **Thema der Rankings wählen.** Die KI macht Vorschläge.
- [ ] **Clips liefern** in `C:\Claude\Hypnocash\inbox\`, möglichst als Originaldatei ohne TikTok-Wasserzeichen. Die Erlaubnis klärst du vorab, den Nachweis bewahrst du selbst auf.
- [x] **Kanalname:** The Movie Meerkat, Handle @TheMovieMeerkat, Erdmännchen heißt Tim (03.12.2026). (nicht „Hypnocash“, das ist nur der Codename). Die KI macht dir Vorschläge. Prüfe, ob der Handle auf YouTube frei ist. Reservier ihn auch auf TikTok und Instagram, das kostet nichts, falls wir die später doch dazunehmen.
- [ ] **Projekt-E-Mail** anlegen, nur für dieses Projekt.
- [ ] **YouTube-Kanal anlegen** (Google-Konto existiert schon), am besten als Brand-Kanal mit der Projekt-E-Mail. 2FA aktivieren.
- [x] **Budget:** am Anfang 0 € zusätzlich (30.11.2026). Bezahl-Dienste wie ElevenLabs erst, wenn der Kanal läuft.
- [ ] **Rechtliches kurz klären** (keine Rechtsberatung):
  - Offenlegung nach § 25 MedienG, zum Beispiel als Link in der Bio. Hilfe dazu: WKO-Merkblatt und usp.gv.at.
  - KI-Kennzeichnung auf YouTube.
  - Sobald Geld reinkommt: Steuer klären.

## Phase 1 – Die ersten Videos (Woche 2–3, ca. 2–3 h)

- [ ] **Stil wählen.** Die KI zeigt dir 2–3 Muster mit Farben, Schrift, Countdown-Look und Musik. Du suchst einen aus.
- [ ] **Die ersten 5 Videos ehrlich bewerten.** Was nervt? Was fehlt? Würdest du dir das ansehen?
- [ ] **Selbst hochladen** in YouTube Studio. Du kannst mehrere Videos auf einmal für die nächsten Tage einplanen. Bei realistisch wirkenden KI-Inhalten den Hinweis „veränderte oder synthetische Inhalte“ setzen.
- [ ] **Täglich 5–10 Minuten auf Kommentare antworten.** Echte Interaktion hilft der Reichweite. Die KI kann dir Antworten vorschlagen.

## Phase 2 – Trends und Ideen (Woche 4–5, ca. 10 min/Tag)

- [ ] **Jeden Morgen in Notion Ideen freigeben oder ablehnen.** Schreib bei jeder Entscheidung einen Satz Begründung dazu, daraus lernt der Stratege.
- [ ] **Vorbild-Liste pflegen:** neue gute Accounts eintragen.
- [ ] Wenn du willst: **Anthropic-API-Konto** anlegen (console.anthropic.com) und ein Ausgabenlimit setzen. Das braucht es erst, wenn die Pipeline ohne dich laufen soll.

## Phase 3 – Automatischer Upload (Woche 6–7, ca. 1 h einmalig)

- [ ] **Google-Cloud-Projekt anlegen**, YouTube Data API aktivieren, OAuth-App auf „In production“ stellen. Die KI führt dich Schritt für Schritt.
- [ ] **Einmal mit dem Kanal-Konto einloggen** (OAuth). Den Login machst du selbst.
- [ ] **Gemini-API-Key** in Google AI Studio holen und in `.env` eintragen. Dort siehst du auch, ob die Gratis-Stufe für dich gilt.
- [ ] **Regeln absegnen:** Uhrzeiten, Tageslimit, und dass nur freigegebene Videos rausgehen.

## Freigabe-Seite einrichten (18.12.2026, Details in `FREIGABE-SEITE.md`)

- [x] **GitHub-Token** anlegen: Fine-grained, nur Repo `0fix11/hypnocash`, Rechte Actions und Contents je „Read and write“. Nicht in den Chat.
- [x] **Passwort** für die Seite ausdenken.
- [x] **Secrets eintragen** bei Cloudflare (20.12.).
- [ ] **VIDEO_KEY auch bei Cloudflare eintragen** (Worker mqa18ry2ho > Einstellungen > Variablen und Secrets, Typ Secret, Name `VIDEO_KEY`, derselbe Wert wie das GitHub-Secret). Ohne ihn spielt die Freigabe-Seite keine Videos ab.
- [ ] **YouTube neu einloggen** (`npm run yt:login`, das Analytics-Recht ist schon drin), danach GitHub-Secret `YT_TOKEN` erneuern.

## Phase 4 – Lernen (ab Woche 8, ca. 30 min/Woche)

- [ ] **Analyst freischalten (einmalig, ca. 5 min, 18.12.2026):** 1) In der Google Cloud Console im Hypnocash-Projekt die „YouTube Analytics API“ aktivieren. 2) `npm run yt:login` neu ausführen (fragt jetzt zusätzlich nach Analytics-Zugriff). 3) Den Inhalt von `secrets/youtube-token.json` im GitHub-Repo als Secret `YT_TOKEN` neu eintragen. Danach in GitHub > Actions > „Analyst“ einmal „Run workflow“ drücken.
- [ ] **Wochenbericht lesen** und ein Experiment für die nächste Woche wählen.
- [ ] **Nach 30 Videos entscheiden:** weitermachen, Format ändern oder stoppen.

## Phase 5 – Ausbau und Geld (ab Monat 3, wenn der Kanal „im Fluss“ ist)

- [ ] **Zweiten Kanal freigeben:** welche Variante aus den Tests, welcher Name, neue Accounts.
- [ ] **Langvideos ja oder nein?** Wenn ja: ElevenLabs auf Creator upgraden und pro Langvideo 20–30 Minuten für die Freigabe einplanen.
- [ ] Geld: YouTube-Partnerprogramm beantragen, sobald die Grenzen erreicht sind. Affiliate-Links, Sponsoring oder ein eigenes Produkt prüfen.

## Deine Tagesroutine im Betrieb (≤ 15 min)

1. Idee freigeben (2 min)
2. Fertiges Video ansehen und freigeben (5 min)
3. Kommentare beantworten (5–10 min)
