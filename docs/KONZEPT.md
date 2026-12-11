# Hypnocash – Konzept

Stand: 30.11.2026 · Quellen: `C:/Claude/Claude_Vault/KI/Recherchen/KI-Reels-Automatisierung.md`

## 1. Ziel

Jeden Tag ein YouTube Short. KI-Agenten machen Trends, Ideen, Skript, Stimme, Animation, Schnitt, Upload und Auswertung. ofix gibt nur frei.

- **Nur YouTube** (beschlossen am 30.11.2026): TikTok zahlt in Österreich nichts, Instagram nichts Festes pro View. YouTube hat das Partnerprogramm und später Langvideos (§5).
- **Start:** 1 Short pro Tag auf einem Kanal.
- **Zeit für ofix:** höchstens 15 Minuten pro Tag.
- **Erfolg nach 30 Videos:** steigende Views pro Video, und die Videos sind so gut, dass ofix sie auch ohne KI posten würde.

## 2. Was die Recherche zeigt

1. **Plattformen bekämpfen 2026 KI-Fließband-Content.** YouTube hat im Jänner 16 große KI-Kanäle gelöscht und mit einem automatischen System 130.000 Kanäle gesperrt, die dieselbe Vorlage nutzten. Seit Juli 2026 wird „generischer, sich wiederholender“ Content nicht mehr monetarisiert. Instagram und TikTok bremsen Massen-KI und Reposts. KI als Werkzeug ist überall erlaubt.
2. **Erfolgreiche KI-Creator haben eine Figur oder Serie.** Beispiele sind Big Yowie (rund 500k Follower), Fruit Love Island (39 Mio. Views pro Folge) und eine animierte Affen-Figur (der Kanal mit den höchsten Einnahmen). Gemeinsam haben sie: viele Konzepte testen, dann ausbauen, was die Zahlen zeigen. Das Skript ist der Engpass.
3. **Vollautomatik ohne Qualitätsfilter scheitert meist.** Ein dokumentierter Selbstversuch mit 4 Serien und 2 Posts pro Tag kam nach 90 Tagen auf 213 Abos und null Einnahmen.
4. **Werbegeld kommt spät und ist wenig.** Shorts bringen grob 0,03 bis 0,10 $ pro 1.000 Views, nur 3 bis 14 % von dem, was Langvideos bringen. TikToks Creator Rewards gibt es in Österreich anscheinend nicht, und Instagram zahlt nichts Festes pro View. Geld gibt es erst über das YouTube-Partnerprogramm (1.000 Abos und 10 Mio. Shorts-Views in 90 Tagen), Affiliate, Sponsoring oder ein eigenes Produkt.
5. **Automatischer YouTube-Upload geht gratis** (korrigiert am 02.12.2026 nach der aktuellen Google-Doku): Uploads aus ungeprüften Projekten werden nicht mehr auf privat gesperrt, ein Audit ist für öffentliche Uploads nicht nötig. Ein API-Key allein reicht aber nicht, der Upload braucht einen einmaligen OAuth-Login von ofix (Scope `youtube.upload`). Kontingent: 100 Uploads pro Tag. Achtung: Steht die OAuth-App in der Google Cloud auf „Testing“, läuft der Login nach 7 Tagen ab, deshalb auf „In production“ stellen.
6. **Für TikTok-Trends gibt es keine API.** Viele Trends starten trotzdem auf TikTok, deshalb bleibt es eine Quelle, auch wenn wir dort nicht posten. Das TikTok Creative Center ist öffentlich lesbar. Dazu kommen YouTube-Daten, Google Trends, Reddit und eine Liste von Vorbild-Accounts. Die wichtigste Quelle werden die eigenen Zahlen.
7. **Technik, die funktioniert:** Claude Code plus Remotion (Videos als Code, offizielle Claude-Skills). Vorbilder sind OpenMontage und content-machine. Lehre daraus: Jeder Schritt muss einzeln startbar sein und Zwischenstände speichern, sonst bricht die lange Kette ständig.

## 3. Leitregeln

1. **Serie statt Fließband.** Ein Format, ein wiedererkennbarer Stil, eine feste Figur. Jedes Video braucht einen Grund: Wissen, Story oder Witz.
2. **ofix ist Chefredakteur.** Zwei Freigaben pro Tag: die Idee und das fertige Video. Ungeprüft geht nichts raus.
3. **Erst ein Kanal, dann ausbauen.** Wir starten mit einem YouTube-Kanal. Ein weiterer Kanal kommt erst, wenn der erste läuft, und nur mit eigenem Stil, eigener Musik und eigener Figur (§5). Nie dasselbe Video auf mehreren Kanälen, denn genau solche Netze sucht YouTube.
4. **Jedes Video ist ein Test.** Jedes Video hat eine Annahme, etwa „Frage-Hook schlägt Zahl-Hook“. Der Analyst prüft sie, das Playbook lernt mit.
5. **Erst halbautomatisch, dann automatisch.** Automatisiert wird immer der Schritt, der gerade am meisten Zeit kostet.
6. **Kennzeichnen statt verstecken.** Bei realistisch wirkenden KI-Inhalten setzen wir in YouTube den Hinweis „veränderte oder synthetische Inhalte“. Musik und Bilder nur mit Lizenz.
7. **Kosten haben ein Limit.** Ausgabenlimit bei jedem Anbieter, Kosten pro Video im Log.

## 4. Format und Nische (entscheidet ofix)

| Option | Idee | Stärke | Risiko |
|---|---|---|---|
| A. Erklär-Animation | Wissen, Psychologie oder Geld-Psychologie in 30–45 s, animierter Text und Illustrationen | billig, Remotion kann das sehr gut, sicher | ohne eigenen Stil schnell generisch |
| B. Serie mit Figur | wiederkehrende KI-Figur, kurze Story-Folgen | höchstes Viral-Potenzial laut Recherche | teuer (KI-Video), Figur muss gleich aussehen |
| C. Trend und News | täglich ein Internet-, KI- oder Tech-Thema in 30 s | der Trend-Agent spielt seine Stärke aus | Fakten müssen stimmen, viel Konkurrenz |
| D. Daten visuell | animierte Rankings und Vergleiche („Wie viel …?“) | eigene Daten, wird gern geteilt | gute Datenquellen nötig |

**Entscheidung 03.12.2026 (ersetzt Ranking-Videos als Hauptformat): „The true stories behind famous movies“.** Wahre Geschichten hinter bekannten Filmen, Szenen und Stars in 45–60 s auf Englisch, mit Erzählstimme (Kokoro, lokal, gratis) und Wort-für-Wort-Untertiteln. Bilder: zuerst freies Material (Wikimedia Commons, gemeinfreie Fotos, ofix' geklärte Clips aus `inbox/`), KI-Bilder (Gemini oder lokal) nur für Lücken, dann mit YouTube-Hinweis „veränderte oder synthetische Inhalte“, wenn sie realistisch wirken. Keine KI-Gesichter oder -Stimmen echter Promis. Jede Geschichte braucht belegbare Quellen, ein Kritiker-Agent prüft die Fakten. Die Ranking-Vorlage bleibt als Nebenformat erhalten.

**Feste Figuren (03.12.2026):** Eine kleine Besetzung aus 1–3 eigenen Cartoon-Figuren spielt in jeder Geschichte die Rollen nach, etwa Regisseur, Schauspieler oder Stuntman. Dafür bekommen sie Kostüme, Requisiten und Gesichtsausdrücke. Die Figuren machen den Kanal wiedererkennbar und vermeiden echte Promi-Gesichter. Umsetzung zum Start: Claude baut die Figuren einmal als SVG-Baukasten (Körper, Posen, Mund, Augen, Kostüm-Teile), Remotion animiert sie, Gemini entscheidet im Storyboard, wer welche Rolle mit welchem Kostüm spielt. Nachgespielte Szenen werden als Nachstellung erkennbar gemacht, etwa mit „dramatization“ in der Beschreibung. **Besetzung v1 (04.12.2026):** Tim (Erdmännchen, rotes Sakko, Mikro, Erzähler und Hauptrollen), Bruno (Wasserschwein, Bosse und Bösewichte), Pip (Fennek-Wüstenfuchs im gelben Hoodie, Sidekick; Taube von ofix abgelehnt). Stil wie @finanz.lehre: dicke schwarze Kontur, flache Farben, halb geschlossene „smug“-Augen; eigene Figuren, keine Kopie. Seit 04.12.2026 als Rigs (`video/characters/rig.tsx`): Teile mit Drehpunkten, Grenzen und Ebenen, getrennte Augen (Blick, Blinzeln) und Mundformen zum Sprechen. Vorschau: `npx remotion still video/index.ts Cast out/cast.png`, Animationstest: Komposition `CastDemo`.

**Token-Regel (03.12.2026):** Die tägliche Arbeit macht nur Gemini über `npm run …`, gestartet von der Windows-Aufgabenplanung, ohne Claude. Claude Code wird nur zum Bauen, Reparieren und für den Wochen-Check genutzt.

**Alt (ersetzt am 03.12.2026):** Entscheidung 30.11.2026 (ersetzt Maskottchen/Mini-Mysterys): Start mit Ranking-Videos.** Ein Short = „Top 5“ zu einem Thema, Countdown bis Platz 1, 20–45 s. Am Anfang ohne Stimme: Text-Einblendungen und Musik, eine Kokoro-Stimme kommt später als Test-Variante. Regeln dafür: **nur eigene oder frei lizenzierte Bilder und Clips** (Remotion-Animationen, Wikimedia Commons, Pexels, Pixabay, später KI-Clips), keine Ausschnitte aus Filmen, Spielen oder von anderen Creatorn ohne Erlaubnis. **Ergänzung 30.11.2026:** Clips, die ofix liefert, hat er vorab rechtlich geklärt (Erlaubnis der Rechteinhaber). Ein eigenes Rechte-Log führt ofix nicht (Entscheidung 30.11.2026). Die Pipeline schreibt automatisch Dateiname und Eingangsdatum ins Asset-Log. Den Nachweis der Erlaubnis bewahrt ofix selbst auf, für den Fall, dass Content ID einen Anspruch meldet. Auch mit Erlaubnis muss jedes Video eigenen Mehrwert haben (Ranking, Fakten, Schnitt, Text), sonst gilt es bei YouTube als „wiederverwendeter Inhalt“ und wird nicht monetarisiert. Keine TikTok-Wasserzeichen im Video, also möglichst die Originaldatei vom Creator verwenden. Jede Rangliste braucht Quellen oder nachvollziehbare Zahlen. Nicht jeden Tag dieselbe Vorlage: Thema, Bildstil und eine überraschende Nummer 1 wechseln. Thema der Rankings ist noch offen. **Sprache: Englisch** (30.11.2026). Ein deutscher Kanal kommt dazu, wenn der englische läuft (§5).

**„Hypnocash“ ist nur der interne Codename** und erscheint nie öffentlich, also nicht als Kanalname, in Titeln, in Beschreibungen oder in Bildern.

**Empfehlung: A plus ein festes Maskottchen**, später B als zweites Format. Das ist billig, passt zu Remotion, bleibt durch die Figur wiedererkennbar und ist kein Vorlagen-Einheitsbrei.

**Start ohne Zusatzkosten** (30.11.2026): Am Anfang wird kein zusätzliches Geld ausgegeben. Stimme, Bilder, Musik und Upload laufen kostenlos (§7, §8). Bezahl-Dienste kommen erst dazu, wenn der Kanal läuft.


## 5. Wachstum in drei Stufen (beschlossen am 30.11.2026)

| Stufe | Was | Weiter, wenn |
|---|---|---|
| 1. Ein Shorts-Kanal | ein YouTube-Kanal (öffentlicher Name noch offen) mit Ranking-Shorts. Innerhalb des Kanals 2–3 Themen oder Stile testen | der Kanal „im Fluss“ ist |
| 2. Weitere Kanäle | ein zweiter Kanal (später mehr) für eine getestete Variante, die nicht zur Marke passt | auch der neue Kanal „im Fluss“ ist, erst dann der nächste |
| 3. Langvideos | ein Langvideo pro Woche auf YouTube, das das Thema der stärksten Shorts vertieft. Die Shorts verlinken darauf | – |

**„Im Fluss“ heißt** (Vorschlag, alle vier Punkte müssen erfüllt sein):
- 4 Wochen lang jeden Tag gepostet, mit höchstens einem Eingriff pro Woche
- ofix' Aufwand liegt bei höchstens 15 Minuten pro Tag
- die letzten 10 Videos haben im Schnitt klar mehr Views als die ersten 10, also nicht nur ein Glückstreffer
- das Playbook hat mindestens 5 belegte Regeln

**Regeln für jeden weiteren Kanal:**
- eigenes Thema oder eigene Zielgruppe, eigener Stil, eigene Musik, eigene Figur
- nie dasselbe Video auf zwei Kanälen
- Wird ein YouTube-Kanal gesperrt, darf man laut YouTube keine weiteren Kanäle betreiben. Ein Fehler kostet also alle Kanäle.

## 6. Die Agenten

```
06:00  Trend-Scout ──► Ideen-Stratege ──► [Freigabe 1: Idee] (Notion)
                                                  │
            Kritiker ◄──► Skript-Autor ◄──────────┘   (höchstens 2 Runden)
                              │
                        Stimme (TTS + Wort-Zeitstempel)
                              │
                        Visual-Regie (Szenenplan, Bilder, Animation)
                              │
                        Schnitt & Render (Remotion, Untertitel, Musik)
                              │
                        QA-Prüfer ──► [Freigabe 2: Video] (Notion + Vorschau)
                              │
                        Publisher ──► YouTube Shorts
                              │
                        Analyst (1 h / 24 h / 72 h / 7 Tage) ──► Playbook ──► zurück an Stratege & Autor
```

| Agent | Macht | Ergebnis |
|---|---|---|
| Trend-Scout | liest jeden Morgen Creative Center, YouTube, Google Trends, Reddit und die Vorbild-Liste | `trends.json` mit den 10 stärksten Signalen, jeweils mit Beleg |
| Ideen-Stratege | verbindet Trends, Playbook und Format zu Ideen | 3–5 Ideenkarten in Notion (Hook, Winkel, warum jetzt, Test-Annahme) |
| Skript-Autor | schreibt das Skript: Hook in 0–2 s, Beats, Auflösung, Abschluss | `script.json` mit Szenen, Sprechtext, Bildanweisung, Einblendtext, Captions und Quellen |
| Kritiker | bewertet nach fester Rubrik (Hook, Klarheit, Neuheit gegenüber den letzten 30 Videos, Regeln, Fakten) | Note und konkrete Änderungen |
| Stimme | erzeugt die Sprachaufnahme mit fester Markenstimme | `voice.mp3` und `words.json` (Zeitstempel für Untertitel) |
| Visual-Regie | wählt pro Szene Animation, KI-Bild, KI-Clip oder Stock | Szenenplan und Bilder, Lizenz im Asset-Log |
| Schnitt & Render | baut das Video in Remotion: 1080×1920, Wort-für-Wort-Untertitel, Musik leiser unter der Stimme | `final.mp4` |
| QA-Prüfer | prüft Technik (Dauer, Lautstärke, Untertitel nicht unter der App-Oberfläche), Inhalt (Vorschaubilder und Text gegen die Rubrik) und Regeln | bestanden oder nicht bestanden, mit Notizen |
| Publisher | bereitet das Upload-Paket vor (Titel, Beschreibung, Hashtags, KI-Hinweis, Uhrzeit). Später lädt er selbst hoch und speichert die Video-ID | Short online, Log |
| Analyst | holt über die YouTube Analytics API Views, Wiedergabedauer, angesehenen Anteil, Likes, Shares und neue Abos | Metrik-Datenbank, Wochenbericht, Updates fürs Playbook |

Ein **Orchestrator** startet die Agenten der Reihe nach und legt pro Video einen Ordner `runs/<datum>-<id>/` mit allen Zwischenständen an. Jeder Schritt lässt sich einzeln neu starten. Bei Fehlern kommt eine Nachricht.

## 7. Technik

| Bereich | Wahl | Warum |
|---|---|---|
| Agenten | **Gemini API macht die laufende Arbeit** (Clips ansehen, Ranking, Texte, Titel, Prüfung), Entscheidung 02.12.2026. **Claude ist oberster Berater:** baut und verbessert Pipeline und Prompts in Claude Code, prüft die Wochenberichte, pflegt das Playbook | Gemini kann Videos direkt ansehen und ist günstig |
| Code | TypeScript (Node) | Remotion ist auch TypeScript |
| Video | Remotion + FFmpeg | Animationen als Code, wiederverwendbare Vorlagen |
| Stimme | Start: Kokoro lokal (kostenlos, Apache-Lizenz, gut auf Englisch). Später optional ElevenLabs (Starter ca. 6 $/Monat; der Gratis-Plan erlaubt keine gewerbliche Nutzung) | 0 € am Anfang |
| Untertitel | Wort-Zeitstempel direkt von Kokoro (lokal, kostenlos; WhisperX nicht nötig) | Wort-für-Wort-Animation |
| Bilder und Clips | Start: freie Quellen (Wikimedia Commons, Pexels, Pixabay, jeweils mit Lizenz im Asset-Log) plus Remotion-Animationen (Zahlen, Karten, Vergleiche). Optional lokal SDXL auf der RTX 3050 (OpenRAIL++, gewerblich erlaubt). Später KI-Clips | 0 € am Anfang |
| KI-Video | nur für Schlüsselszenen, ab Phase 5 (Veo 3.1 Lite ca. 0,03 $/s) | teuer und oft mehrere Versuche nötig |
| Musik | lizenzfreie Bibliothek | Trend-Sounds lassen sich per API nicht verlässlich setzen |
| Freigaben | Notion-Datenbank „Hypnocash Pipeline“ | ofix nutzt Notion schon |
| Metriken | YouTube Analytics API (eigener Kanal) und SQLite lokal | offiziell, keine Kosten |
| Upload | YouTube Data API `videos.insert` mit eigenem Google-Projekt und OAuth, nach ofix' Freigabe | gratis, 100 Uploads pro Tag |
| Zeitplan | Windows-Aufgabenplanung (PC muss laufen), später Server oder Cloud-Routine | Start ohne Zusatzkosten |

## 8. Kosten (Schätzung, Preise vor Kauf prüfen)

| Posten | pro Monat |
|---|---|
| **Start (Phase 0–2)** | **0 €**: Claude über ofix' bestehendes Claude-Code-Abo, freie Bilder und Clips, Remotion, YouTube Audio Library, Upload selbst |
| Gemini API (Gratis-Stufe, falls für Österreich nutzbar; sonst Flash bezahlt) | 0 € bzw. wenige € |
| ElevenLabs Starter (optional) | ca. 6 € |
| KI-Bilder (optional, ca. 30 Videos × 8 Bilder) | ca. 5–10 € |
| Upload über YouTube API | 0 € |
| KI-Video (optional, Phase 5) | 0–60 € |
| Langvideos (Stufe 3): ElevenLabs Creator statt Starter, mehr Bilder | ca. +30 € |
| **Summe** | **Start 0 €, voll ausgebaut ca. 20–60 €, mit KI-Video bis ca. 120 €, Langvideos ca. +30 €** |

## 9. Risiken

| Risiko | Gegenmittel |
|---|---|
| Reichweitenbremse oder Sperre wegen Massen-KI | eigenes Format, Freigaben, jeder Kanal eigenständig (§5), Kennzeichnung, keine Reposts |
| Wochenlang kaum Views | 30-Video-Test mit klaren Annahmen, dann Format anpassen |
| Kosten laufen davon | Limits bei allen Anbietern, Kosten-Log pro Video |
| Pipeline bricht ab | Zwischenstände speichern, Wiederholversuche, Nachricht bei Fehler |
| Falsche Fakten | Quellen im Skript, Prüfung durch den Kritiker, ofix' Freigabe |
| Musik- oder Bildrechte | nur lizenzierte Quellen, Asset-Log |
| Dienst oder API ändert sich | Publisher als austauschbares Modul |
| Alles hängt an einer Plattform | YouTube-Regeln genau einhalten. Alle Videos bleiben lokal gespeichert, TikTok und Instagram können später jederzeit dazukommen |
| Wenig Zeit (Schule, Training) | Routine unter 15 Minuten pro Tag, alles andere macht die KI |

## 10. Meilensteine

| # | Wann (ungefähr) | Woran man es erkennt |
|---|---|---|
| M1 | Ende Woche 3 | Ein Befehl liefert in unter 15 Minuten ein fertiges Video, das ofix posten würde |
| M2 | Ende Woche 5 | Jeden Morgen liegen Trend-Briefing und Ideen in Notion |
| M3 | Ende Woche 7 | Jedes freigegebene Short ist in unter 2 Minuten auf YouTube, per fertigem Upload-Paket oder automatisch |
| M4 | Ende Woche 10 | Wochenbericht und Lernschleife laufen, 30+ Videos sind online, Entscheidung über das Format |
| M5 | frühestens Monat 3 | Der Kanal ist „im Fluss“ (§5). Entscheidung über zweiten Kanal oder Langvideos |

Das Tempo hängt von ofix' Zeit ab. Die KI-Arbeit selbst geht schneller.
