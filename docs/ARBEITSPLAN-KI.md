# Arbeitsplan KI

Was Claude baut, Phase für Phase. Jede Phase endet mit einem prüfbaren „Fertig, wenn“.

## Arbeitsregeln

- **Urteil und Ausführung trennen:** Prompts und Rubriken liegen in `agents/` als Markdown. Rendern, Uploads und API-Aufrufe sind normaler Code in `pipeline/`.
- **Jeder Schritt einzeln startbar.** Zwischenstände landen als JSON in `runs/<id>/`, damit ein Abbruch nicht alles kostet.
- **Kosten pro Lauf** stehen in `runs/<id>/cost.json`. Bei jedem Anbieter gilt ein Limit.
- **Nie:** posten ohne Freigabe, fremde Inhalte reposten, Musik oder Bilder ohne Lizenz verwenden, Keys oder Passwörter anfassen.
- **Jede Behauptung im Skript** bekommt eine Quelle in `script.json`.

## Phase 0 – Fundament (Woche 1)

- [x] K0.1 **Projektgerüst:** `git init`, Ordner (`agents/ pipeline/ video/ runs/ data/`), `.env.example`, `.gitignore` (`.env`, `runs/`, Caches).
- [ ] K0.2 **Werkzeuge prüfen und installieren:** Node LTS, Git, FFmpeg (per winget, nach ofix' OK).
- [ ] K0.3 **Vorbilder analysieren:** ofix' Liste plus Top-Accounts aus dem Creative Center und von YouTube. Ergebnis ist ein Bericht zu Format, Hook-Typen, Länge, Frequenz und Stil, als Entscheidungsvorlage für die Nische.
- [ ] K0.4 **Notion-Datenbank „Hypnocash Pipeline“** anlegen. Status-Werte: Idee → Freigegeben → Skript → Gerendert → Video-Freigabe → Geplant → Online → Ausgewertet.
- [ ] K0.5 **Format-Bibel v1** (`docs/FORMAT.md`): Zielgruppe, Ton, Hook-Formeln, Aufbau, Länge (Start: 30–45 s), Do und Don't, Kennzeichnung.

**Fertig, wenn:** `node -v` und `ffmpeg -version` laufen, das Repo steht und die Entscheidungsvorlage bei ofix liegt.

## Phase 1 – MVP: ein Befehl, ein Video (Woche 2–3)

- [x] K1.1 **Remotion-Vorlage** (erste Version 03.12.2026 in `video/RankingVideo.tsx`, Clips aus `inbox/` fehlen noch) 1080×1920 mit diesen Szenentypen: Hook-Titel, Countdown-Platz (Nummer, Name, Bild/Clip, Fakt), Zahlen-Animation, Platz-1-Enthüllung, Outro. Safe-Zones, damit nichts unter der App-Oberfläche verschwindet.
- [ ] K1.2 **Skript-Autor und Kritiker** (Prompts und Rubrik in `agents/`). Ergebnis ist `script.json` mit höchstens 2 Überarbeitungen.
- [x] K1.3 **Stimme** (04.12.2026, `pipeline/tts.py`, Python-Umgebung `.venv-tts`): Kokoro lokal (kostenlos, Apache-2.0). Die Wort-Zeitstempel liefert Kokoro selbst, WhisperX ist nicht nötig. Ergebnis sind `voice.wav` und `words.json`. Lippensync: `video/characters/lipsync.ts`, Test `VoiceDemo`. Im Story-Video eingebaut (`npm run story`, Szenenlänge folgt der Stimme, `--no-voice` = stumm). Tims Stimme gewählt: Preset `tim` (Fenrir/Puck-Mix, etwas höher und schneller, Satzmelodie nach ! ? ...). Die Schnittstelle ist austauschbar, damit später ElevenLabs möglich ist. **Seit 09.12.2026: Chatterbox** (`pipeline/tts_cb.py`, `.venv-cb`, GPU) mit Tims Kokoro-Klang als Vorlage (`pipeline/voices/tim-ref.wav`, ofix' Wahl „Probe 2“), Regie pro Satz nach `agents/voice-direction.md`; Wort-Zeiten geschätzt.
- [ ] K1.35 **Lokale Bild-KI (optional):** diffusers und SDXL auf der RTX 3050, falls freie Quellen nicht reichen. Download (ca. 10 GB) nur nach ofix' OK.
- [ ] K1.38 **Clip-Eingang:** `inbox/` einlesen, Dateiname und Eingangsdatum automatisch ins Asset-Log schreiben. Wasserzeichen und Ränder erkennen und melden, auf 9:16 zuschneiden, Asset-Log ergänzen.
- [ ] K1.39 **Figuren-Baukasten** (v1 steht 04.12.2026, `video/characters/`): Tim, Bruno, Pip mit 3 Ausdrücken, 2 Posen bei Tim, 5 Hüten. v3 als Rig mit Gelenken, Blinzeln, Blick und 6 Mundformen, Test-Animation `CastDemo`. Offen: ofix' Feedback, Mund synchron zur Stimme (aus words.json), mehr Posen.
- [ ] K1.41 **Story-Pipeline v1** (04.12.2026): `npm run story -- "Film + Geschichte"` → Gemini schreibt Story und Storyboard (`agents/story-autor.md`, `pipeline/story-schema.ts`), Remotion spielt sie mit den Figuren nach (`video/story/`), 10 Hintergründe, Wort-für-Wort-Untertitel. Erstes Video: Jaws. Offen: Stimme, Musik, Faktencheck-Agent.
- [ ] K1.4 **Visual-Regie:** pro Platz ein passendes Bild oder Clip (aus `inbox/` oder freien Quellen) wählen und mit Platz-Nummer, Fakt und Text animieren. Szenenplan, Hintergründe aus freien Quellen (Wikimedia Commons, Pexels, Pixabay), Asset-Log mit Quelle und Lizenz.
- [ ] K1.5 **Untertitel Wort für Wort**, Musik leiser unter der Stimme, Lautstärke normalisiert (ca. −14 LUFS). Prototyp 04.12.2026: Musik und 10 Soundeffekte selbst erzeugt (`pipeline/sfx.py`, keine Lizenzfragen), Ton-Ebene `video/story/SoundLayer.tsx` mit Absenken unter der Stimme. 09.12.: Musik nach Brief neu komponiert (`agents/music-brief.md`: d-Moll, Pizzicato, Glockenspiel-Motiv, 2 Spuren: unter der Stimme ohne Motiv, Schlussakkord statt Ausblenden), Pegel mit pyloudnorm gemessen (Musik ca. 8 dB unter der Stimme, Gesamt ca. −16 LUFS). Offen: −14 LUFS.
- [ ] K1.6 **QA-Prüfer:** prüft Dauer, Auflösung, Lautstärke und Safe-Zones automatisch. Dazu 6 Vorschaubilder und eine Bewertung durch Claude nach der Rubrik.
- [ ] K1.7 **Ein Befehl:** `npm run reel -- --idee "…"` erzeugt `runs/<id>/final.mp4` und `upload.md` (Titel, Beschreibung und Hashtags zum Kopieren).

**Fertig, wenn:** 5 Videos fertig sind, die ofix posten würde. Ein Durchlauf dauert unter 15 Minuten, die Kosten pro Video sind bekannt.

## Phase 2 – Trend-Scout und Ideen (Woche 4–5)

- [ ] K2.1 **Quellen anbinden:** TikTok Creative Center als reine Trend-Quelle (Hashtags, Songs, Videos, Region AT/DE) über den Browser, YouTube Data API (Nische, letzte 48 h, nach Views), Google Trends, Reddit, Vorbild-Liste.
- [ ] K2.2 **Trend-Briefing:** die 10 stärksten Signale, jeweils mit Beleg (Link und Zahl) und Bewertung, ob es zur Nische passt.
- [ ] K2.3 **Ideen-Stratege:** 3–5 Ideenkarten pro Tag in Notion (Hook, Winkel, warum jetzt, Test-Annahme). Liest dafür das Playbook. Wechselt bewusst zwischen 2–3 Themen oder Stilen, damit früh sichtbar wird, was zieht.
- [ ] K2.4 **Zeitplan:** jeden Tag um 06:00 (Windows-Aufgabenplanung oder Claude-Routine). Nachricht an ofix, wenn der Lauf fertig ist oder ein Fehler auftritt.
- [ ] K2.5 **Freigabe startet die Produktion:** Eine freigegebene Idee löst automatisch die Phase-1-Pipeline aus.

**Fertig, wenn:** 7 Tage am Stück Briefing und Ideen kommen, ohne dass jemand eingreift.

## Phase 3 – Upload auf YouTube (Woche 6–7)

- [ ] K3.1 **Upload-Paket:** Pro Video gibt es Titel, Beschreibung, Hashtags, den Hinweis, ob die KI-Kennzeichnung nötig ist, und einen Vorschlag für die Uhrzeit, alles fertig zum Kopieren. Das reicht, solange ofix selbst in YouTube Studio hochlädt.
- [x] K3.2 **Automatischer Upload** (Login und Upload-Skript stehen 04.12.2026, `npm run yt:upload`): YouTube Data API `videos.insert` mit eigenem Google-Projekt und OAuth (Refresh-Token, App auf „In production“). Kein Audit nötig (Stand Google-Doku 02.12.2026). Wo nötig `containsSyntheticMedia` setzen.
- [ ] K3.3 **Sicherheitsnetz:** Es geht nur raus, was den Status „Video-Freigabe ✔“ hat. Dazu ein Tageslimit, ein Log mit Video-IDs und eine Nachricht bei Fehlern.
- [ ] K3.4 **Uhrzeiten:** zuerst feste Zeiten, später aus den eigenen Daten abgeleitet.

**Fertig, wenn:** 7 Tage lang jedes freigegebene Short in unter 2 Minuten online war (per Paket oder automatisch), ohne einen einzigen Fehlpost.

- [x] K3.9 **Freigabe-Seite** auf Cloudflare (gebaut 20.12.2026): (Adresse im Vault: `Hypnocash/Freigabe-Seite.md`, nicht ins Repo), Aufbau in `docs/FREIGABE-SEITE.md`. Ersetzt das lokale Dashboard.

## Phase 4 – Analyst und Lernschleife (Woche 8–10)

- [x] K4.0 **Analyst-Agent** (18.12.2026): `npm run analyst` bzw. täglich 07:00 über GitHub (`.github/workflows/analyst.yml`). Holt Zahlen und Bindungskurve, KI bewertet jedes Video (Prompt `agents/analyst.md`), schreibt `data/analyst.json` (Freigabe-Seite „Analyst“) und Rückmeldung pro Abteilung in `agents/audience/<abteilung>.md`. Story-Autor bekommt sie automatisch im Prompt. Wartet auf ofix' neuen Login mit Analytics-Zugriff.
- [ ] K4.1 **Metriken nach 1 h, 24 h, 72 h und 7 Tagen** (Grundlage steht: täglicher Verlauf pro Video in `data/analyst.json`, Analytics-Kennzahlen und Bindungskurve) über die YouTube Analytics API (OAuth, eigener Kanal): Views, engagierte Views, Wiedergabedauer, angesehener Anteil, Likes, Shares, neue Abos und die Retention-Kurve.
- [ ] K4.2 **SQLite-Datenbank:** Metriken verknüpft mit den Merkmalen jedes Videos (Hook-Typ, Thema, Länge, Stil, Test-Annahme).
- [ ] K4.3 **Playbook** (`docs/PLAYBOOK.md`): belegte Regeln, was funktioniert und was nicht. Stratege und Autor lesen es. Neue Regeln kommen nur mit Zahlen dazu.
- [ ] K4.4 **Wochenbericht** als Dashboard, mit einem Experiment-Vorschlag für die nächste Woche und einer „Im Fluss“-Ampel für die vier Kriterien aus KONZEPT §5.

**Fertig, wenn:** Der erste Wochenbericht hat belastbare Vergleiche und das Playbook mindestens 5 belegte Regeln.

## Phase 5 – Ausbau (ab Monat 3, erst wenn der Kanal „im Fluss“ ist, KONZEPT §5)

- [ ] K5.1 **Pipeline für mehrere Kanäle:** pro Kanal eigene Format-Bibel, eigener Stil, eigene Stimme, eigene Musik und eigenes Playbook. Eine Duplikat-Sperre verhindert, dass ein Video auf zwei Kanälen landet.
- [ ] K5.2 **Zweiter Kanal**, zum Beispiel die stärkste Test-Variante oder eine englische Version.
- [ ] K5.3 **Langvideos** (8–10 min): Skript-Agent mit Kapiteln und Spannungsbogen, Agent für Thumbnail und Titel, Remotion-Vorlage 16:9. Die passenden Shorts verlinken auf das Langvideo.
- [ ] K5.4 **KI-Video-Clips** für Schlüsselszenen (Kosten pro brauchbarem Clip messen).
- [ ] K5.5 **Server oder Cloud** statt ofix' PC.
- [ ] K5.7 **Eigene Hintergründe und Figuren pro Video** (ofix 17.12.2026, fix geplant): Generatoren nach dem Muster von `pipeline/build-prop.ts` (Code schreiben → Testbild → Bild-KI prüft gegen von Hand gebaute Vorlage → verbessern). Hintergrund: passende Kulisse zum Film (z. B. Studio-Set, Wüste, Raumschiff) als Ebenen für Parallaxe. Figuren: Nebenrollen der Geschichte (Regisseur, Schauspieler als Cartoon-Typ, nie echte Personen nachgezeichnet) mit dem Rig-Aufbau von Tim/Bruno/Pip. Ergebnis landet in eigenen `gen/`-Ordnern und über „Bibliothek speichern“ im Repo, damit spätere Videos es wiederverwenden.
- [ ] K5.6 **Antwort-Entwürfe** für Kommentare und **Monetarisierungs-Bausteine** (Link in der Bio, Affiliate, Produktseite).
