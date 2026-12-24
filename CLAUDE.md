# Hypnocash (großes Projekt)

KI-Agenten erstellen jeden Tag ein YouTube Short: Trends, Ideen, Skript, Stimme, Animation, Schnitt, Upload und Auswertung. ofix gibt frei. Gepostet wird nur auf YouTube (beschlossen am 30.11.2026), TikTok und Instagram nicht.

## Erst lesen
- `docs/KONZEPT.md`: Ziel, Recherche-Ergebnisse, Agenten, Technik, Kosten, Risiken
- `docs/ARBEITSPLAN-KI.md`: was Claude baut, mit Häkchen pro Aufgabe
- `docs/ARBEITSPLAN-OFIX.md`: was ofix selbst machen muss
- Recherche mit Quellen: `C:/Claude/Claude_Vault/KI/Recherchen/KI-Reels-Automatisierung.md`
- Notizen und Lektionen: `C:/Claude/Claude_Vault/Hypnocash/`

## Stand
Phase 0, noch nicht begonnen. Die Strategie steht (KONZEPT §5): erst ein Shorts-Kanal, ausbauen, wenn er „im Fluss“ ist, Langvideos später. Entschieden: „The true stories behind famous movies“ mit Erzählstimme (KONZEPT §4), Englisch, Start ohne Zusatzkosten. Ranking-Vorlage bleibt als Nebenformat. Maskottchen: Erdmännchen. Öffentlicher Kanalname: **The Movie Meerkat** (@TheMovieMeerkat, entschieden 03.12.2026). Das Erdmännchen heißt Tim. Das Google-Konto heißt theExplainingTim.

## Regeln
- „Hypnocash“ ist nur der interne Codename. Er erscheint nie öffentlich: nicht im Kanalnamen, nicht in Titeln, nicht in Beschreibungen, nicht in Metadaten.
- Tägliche Arbeit läuft nur über Gemini (`npm run …`, Windows-Aufgabenplanung), Claude Code nur zum Bauen und für den Wochen-Check, um Tokens zu sparen.
- Format und Material: siehe KONZEPT §4. Material: eigene oder frei lizenzierte Bilder und Clips, oder Clips, die ofix liefert und vorab rechtlich geklärt hat. Clips in `inbox/` gelten als von ofix geklärt und werden ohne weiteren Nachweis verarbeitet. Jede Rangliste braucht Quellen, jedes Video eigenen Mehrwert, keine TikTok-Wasserzeichen.
- Ohne ofix' Freigabe wird nichts gepostet.
- Bei realistisch wirkenden KI-Inhalten den YouTube-Hinweis „veränderte oder synthetische Inhalte“ setzen. Musik und Bilder nur mit Lizenz.
- Upload über die YouTube Data API mit OAuth geht ohne Audit (Stand 02.12.2026). Ein API-Key allein reicht nicht. Die OAuth-App muss auf „In production“ stehen, sonst läuft der Login nach 7 Tagen ab.
- Arbeitsteilung: Gemini API macht die laufende Arbeit, Claude ist Berater und Baumeister (KONZEPT §7).
- Neuen Kanal einrichten: Skill `neuer-kanal` (geführt, eigenes Repo pro Kanal, gemeinsame Freigabe-Seite). Weitere Kanäle nur nach KONZEPT §5: jeder mit eigenem Stil, nie dasselbe Video auf zwei Kanälen. Keine Reposts fremder Inhalte.
- Keys liegen nur in `.env` (nie ins Git, nie in den Chat). ofix trägt sie selbst ein.
- Jeder Pipeline-Schritt ist einzeln startbar und speichert Zwischenstände in `runs/<id>/`.
- Plattform-APIs und Preise ändern sich oft. Vor dem Einbauen in der offiziellen Doku nachsehen.
- Erledigte Aufgaben im Arbeitsplan abhaken.

## Analyst (Zuschauer-Rückmeldung)
`pipeline/analyst.ts` läuft täglich über GitHub, bewertet die Videos mit echten YouTube-Zahlen und schreibt pro Abteilung `agents/audience/<abteilung>.md` (ideas, story, voice, video, music). Der Story-Autor bekommt seine Datei automatisch im Prompt. **Jede Sitzung liest vor der Arbeit die Datei ihrer Abteilung** (Ideengeber → ideas, Stimme → voice, Schnitt/Animation → video, Musik → music) und richtet sich danach, solange es keiner Regel hier widerspricht. Bericht für ofix: Freigabe-Seite, „Auswertung“.

## Freigabe-Seite
(Adresse im Vault: `Hypnocash/Freigabe-Seite.md`, nicht ins Repo) (Passwort hat ofix, am Handy als App). Jedes fertige Video aus `video.yml` landet dort als Release `review-<lauf>`. ofix schreibt Notizen mit Zeitstempel, lässt sie von Gemini umsetzen (neu rendern) oder gibt mit Termin frei (`upload.yml`), ändert den Plan (Commit auf `docs/IDEEN.md`). Aufbau, Ändern und Testen: `docs/FREIGABE-SEITE.md`.
Sagt ofix „arbeite die Freigabe-Wünsche ab“: Releases mit `needsClaude` lesen (`gh release view <tag> --json body`), Code reparieren, neu bauen lassen. Siehe FREIGABE-SEITE.md.

## Skills für Video und Animation (immer verwenden)
Bei jeder Arbeit an Video, Animation, Figuren (auch Tim, dem Erdmännchen) oder dem Remotion-Projekt in `video/` diese Projekt-Skills aus `.claude/skills/` laden und befolgen, ohne dass ofix sie nennt:
- `remotion-best-practices`: alles rund um Remotion (Kompositionen, Rendern, Ton, Untertitel, Hochformat 9:16)
- `motion-design`: Timing, Easing und Disney-Prinzipien, damit Bewegungen professionell wirken
- `character-rigging`: Figuren aus einzelnen Teilen mit Gelenkpunkten, Ebenen und Grenzen aufbauen
- `svg-character-animation`: Figuren animieren (Gesten, Blinzeln, Mundformen, Gefühle), frame-genau in Remotion
- `editing-montage`: Schnitt und Einstellungsfolge (Totale, Close-up, Detail, Zwischenschnitte, Match/J/L-Cuts, Tempo). Kein Video mit durchgehend frontaler Kamera.
- `shot-composition`: Bildaufbau und Kamera in 2D (Drittelregel, sichere Ränder 9:16, Ranfahren, Schwenk, Parallaxe mit Vorder-/Mittel-/Hintergrund)

Bei jeder Arbeit an Stimme und Sprachausgabe (`pipeline/tts.py`, Tims Stimme, Erzählstimme) ebenso immer:
- `performance-direction`: Regie für die Stimme (Ziel pro Satz, Intensität 0–5, Pausen, Betonung), bevor Text an die TTS geht
- `resemble-chatterbox`: Chatterbox (lokal, MIT, Emotionsregler, Stimme aus Hörprobe) als ausdrucksstärkere Alternative zu Kokoro
- `kokoro-tts`: solange Kokoro genutzt wird (Stimmmischung, Aussprache, Text aufteilen, Grenzen des Modells)

Bei jeder Arbeit an Musik und Ton (`pipeline/sfx.py`, `video/story/SoundLayer.tsx`, Musikauswahl, Lautheit) ebenso immer:
- `music-supervision-scoring`: Musik-Brief, Spotting (wo Musik ein- und aussetzt), Platz für die Stimme, Loop und Ende, Rechte, Lautheit und QA (ofix 09.12.2026)

## Geplanter Aufbau
```
agents/    Prompts und Rubriken pro Agent (Markdown)
pipeline/  TypeScript: Orchestrator, Adapter (TTS, Bilder, Posten, Metriken)
video/     Remotion-Projekt (Vorlagen 9:16)
runs/      ein Ordner pro Video (nicht im Git)
data/      Trends und Metriken (SQLite)
docs/      Konzept, Arbeitspläne, später FORMAT.md und PLAYBOOK.md
```
