# Musik-Brief für Story-Shorts (music-supervision-scoring)

## Auftrag
- **Lieferung:** YouTube Short, 9:16, 30–45 s, organisch, weltweit. Englisch, Zielgruppe Kinder und Teenager.
- **Aufgabe der Musik:** Neugier und Schalk ("ich verrate dir ein Geheimnis"), Schwung zwischen den Sätzen. Die Geschichte erzählt die Stimme, die Musik nicht.
- **Rechte:** eigene Komposition, mit numpy synthetisiert (`pipeline/sfx.py`). Keine Samples, keine Vorlage eines bekannten Stücks, kein Künstler-Nachahmen. Rechte liegen bei uns.
- **Vorrang im Mix:** Stimme > Soundeffekte > Musik.

## Kanal-Musik (seit 18.12.2026, ofix)
- In **jedem** Video läuft der Loop `quirky` (`public/music/quirky-bed.wav`, gebaut mit `pipeline/music_loop.py`): Anfang von „Quirky Dog“ von Kevin MacLeod (incompetech.com), CC BY 4.0, bearbeitet. 177 BPM, 32 Takte (43,4 s), jeder Akkord hält 4 Takte. Pegel in `SoundLayer.tsx` (LEVELS): ca. 12 dB unter Tim, in Pausen ca. 6 dB. `story.music` wird nicht mehr beachtet.
- Namensnennung ist Pflicht: `make-story.ts` hängt sie an jede Beschreibung. Ohne sie kommt ein Content-ID-Anspruch.

## Klang (frühere eigene Musik, nicht mehr im Einsatz)
- Seit 09.12. (ofix: „nicht so eckig“): 90 BPM, 4/4, d-Moll mit Septimen. Nur runde Klänge: E-Piano als gebrochener Akkord, warme Fläche (im B-Teil voller), gebundener Sinus-Bass, sehr weicher tiefer Kick. Kein Pizzicato, keine Becken, kein Shaker. Motiv auf einem weichen Mallet. Großer, weicher Hall.
- Ein festes, komponiertes Motiv (Frage, dann Antwort), keine Zufallsnoten.
- Seit 09.12. (ofix: „unauffällig“): im Video nur die ruhige Spur ohne Motiv (`adventure-bed.wav`), unter der Stimme ca. 15 dB leiser, in Pausen ca. 8 dB leiser; Spur `bed` auf −17 LUFS normiert, 20 Bilder Einblenden.

## Spotting
| Cue | Wo | Aufgabe |
|---|---|---|
| M01 Loop | Bild 0 bis zum Outro-Moment | Teppich unter der Stimme (Spur `bed`), Motiv in den Pausen (Spur `full`), A-Teil 8 Takte, B-Teil 8 Takte, nahtlos |
| M02 Button | Outro, wenn alle in der Totale feiern | Schlussakkord in d-Moll mit Nachhall. Der Loop blendet davor aus: Das Video endet auf einem Schluss, nicht auf einem Ausblenden mitten im Takt |

## Cue-Liste
| ID | Titel | Quelle | Datei | Rechte |
|---|---|---|---|---|
| M01 | Soft Secret Loop | eigene Synthese | `public/music/adventure-full.wav`, `adventure-bed.wav` | eigene Komposition |
| M02 | Soft Secret Button | eigene Synthese | `public/sfx/button.wav` | eigene Komposition |

## Weitere Cues (wählbar per `story.music`)
- `adventure` (Standard): Soft Secret, siehe oben.
- `christmas` (Home Alone, 10.12.2026): „Tiptoe Christmas“, C-Dur, 112 BPM geswingt, A-Teil C A7 Dm7 G7, B-Teil F Fm6 C G7. Weiche Zupftöne (Bass läuft chromatisch auf Zehenspitzen), Nachschläge auf 2 und 4, leise Schellen, Fläche im B-Teil, Celesta-Motiv nur in `full`. Eigene Komposition, keine Weihnachtslieder, keine Filmmusik.
- `tense` (Toy Story 2, 10.12.2026): „Tick Tock Panic“, 48-s-Bogen statt Teppich, a-Moll → C-Dur, 120 BPM: ticken und schleichen (0–16 s), Panik steigt (16–32 s), Erleichterung in Dur (32–48 s). Bogen hängt an der Zeit, Schnitt sollte die Panik-Szene grob dorthin legen.
- `epic` (Jodorowsky's Dune, 17.12.2026): „Star Canvas“, d-Moll, 80 BPM, 48-s-Loop: tiefer Bordun, breite Flächen, leises Sternen-Arpeggio, weiche Pauken-Schwellungen, B-Teil mit dunklem Horn-Chor; Melodie (Horn) nur in `full`.
- Requisiten-Effekte Serie Dezember: `drop`, `switch_on`, `slam`, `count` (Ticken + Klingel bei 2 s), `deny` (= stamp), `assemble` (6x Einrasten + Brustlicht bei ~55 Frames), `spray`, `spill` (Flocken-Knirschen); `pickup` nutzt drive.wav 30 Frames vor dem Stichwort. Versatz pro Aktion in SoundLayer.tsx (PROP_SFX.off).
- Requisiten-Effekte `delete`, `vanish`, `wrap`, `drive` (Toy Story 2) wie unten.
- Requisiten-Effekte `stamp`, `tear_off`, `swing`, `fly` spielt `SoundLayer.tsx` automatisch auf dem Stichwort.

## Pegel (gemessen mit pyloudnorm)
- Fertiges Video: Mastering auf −14 LUFS, True Peak unter −1 dBTP (`pipeline/master.py`, läuft in `npm run story` automatisch).
