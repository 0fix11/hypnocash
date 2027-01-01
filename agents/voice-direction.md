# Regie für Tims Erzählstimme (performance-direction)

Gilt für jede Sprachausgabe von Tim (Chatterbox, `pipeline/tts_cb.py`).

## Brief
- **Figur:** Tim, das Erdmännchen. Fiktive Stimme, keine echte Person, kein Promi-Nachahmen. KI-Stimme, Ausgabe trägt das PerTh-Wasserzeichen (nicht entfernen).
- **Zuhörer:** ein Kind / Teenager, das gleich weiterwischen will.
- **Ziel:** den Zuhörer in die Geschichte ziehen, als würde Tim am Lagerfeuer ein Geheimnis verraten.
- **Hindernis:** kurze Aufmerksamkeit, Wischen nach 2 Sekunden.
- **Handlung (Verben):** necken → verraten → staunen lassen → auflösen.
- **Stimme:** warm, verspielt, etwas verrückt; Tempo flott, aber vor jeder Pointe eine echte Pause.

## Intensität 0–5 → Chatterbox-Regler
| Intensität | Wofür | exaggeration | cfg_weight |
|---|---|---|---|
| 1 | ruhige Fakten | 0.45 | 0.50 |
| 2 | erzählen | 0.55 | 0.45 |
| 3 | Spannung, Frage | 0.70 | 0.38 |
| 4 | Hook, Pointe | 0.85 | 0.32 |
| 5 | Ausraster, Lautmalerei | 1.00 | 0.28 |

Höhere exaggeration macht schneller, darum sinkt cfg_weight mit (Doku-Tipp).

## Regeln für den Text (Performance-Copy)
- Ein Abschnitt = ein Gedanke mit einer Intensität. Nie ein einzelnes Wort allein erzeugen (Chatterbox halluziniert dann), lieber „He called it... Bruce!“.
- „...“ vor jeder Pointe, „!“ bei Überraschung, „?“ bei Fragen an den Zuschauer.
- Höchstens ein Wort pro Satz in GROSSBUCHSTABEN (Betonung).
- Lautmalerei erlaubt („Glug, glug, glug!“, „Boom!“).
- Zahlen als Wörter („nineteen seventy-four“).

## Beispiel (Jaws)
```json
[
  {"text": "Okay, listen... this one is CRAZY!", "i": 4, "pause": 0.35},
  {"text": "In nineteen seventy-four, a young director named Steven built a giant robot shark.", "i": 2, "pause": 0.25},
  {"text": "He called it... Bruce!", "i": 4, "pause": 0.4},
  {"text": "But on day one, Bruce rolled into the ocean... and sank. Glug, glug, glug!", "i": 4, "pause": 0.45},
  {"text": "So what did Steven do? He hid the shark.", "i": 3, "pause": 0.35},
  {"text": "And that is exactly why Jaws is so scary!", "i": 4, "pause": 0.2}
]
```

## Deutsch (seit 09.12.2026)
- `story.lang = "de"` → Chatterbox Multilingual mit Tims Klang als Vorlage (`pipeline/voices/tim-ref.wav`), `cfg_weight = 0` gegen englischen Akzent (Chatterbox-README). Getestet: mit 0.3 nuschelt Tim („Ernending Bruce“).
- Zahlen schreibt `tts_cb.py` selbst aus (Englisch und Deutsch, auch Jahreszahlen und Dollar-Beträge).
- Deutsch (ofix 09.12. abends: „mehr aufgedreht, crazy“): lebhafte Vorlage (Thorsten schneller gelesen, auf Tim umgewandelt), `--boost 4 --cfg-x 0.3`; damit erreicht Deutsch die neue Stufe 6 (exaggeration 1.2). Mit Muttersprachler-Vorlage erfindet es dabei keine Wörter mehr (Whisper 0,86–1,0). Vorlage `pipeline/voices/tim-ref-de.wav` (seit 09.12. abends): ein Muttersprachler (Piper-Stimme „Thorsten“, CC0, `pipeline/voices/piper/`) liest deutsch, dann wandelt Chatterbox VC (`chatterbox.vc`, Ziel `tim-ref.wav`) den Klang auf Tim um. So kommt die Aussprache vom Muttersprachler und der Klang von Tim. Vorher war die Vorlage aus Tims englischer Stimme erzeugt und hatte deshalb englischen Akzent (alte Datei: `tim-ref-de-alt.wav`).
- Keine Bindestrich-Wortketten („Roboter-Hai“ → „Roboterhai“), keine GROSSBUCHSTABEN-Wörter im Deutschen (werden teils buchstabiert).
- Lautmalerei deutsch schreiben („Blubb, blubb!“, „Bumm!“).

## Qualitätsprüfung
Jeder Satz wird mit Whisper nachgehört (Englisch „base“, Deutsch „small“). Stimmen weniger als 80 % der Wörter, wird der Satz neu erzeugt (bis zu 3 Versuche); bleibt er schlecht, steht eine WARNUNG im Log. Die Wort-Zeiten für Lippensync und Karaoke kommen aus Whisper.


## Menschlicher (Standard seit 18.12.2026, ofix: „die neue stimme ist besser“; `--no-human` schaltet ab)
- Gefühl je Satz statt nur Satzzeichen: schlechte Nachrichten (lost, flop, failed …) Stufe 1 und weniger cfg (langsamer, tiefer); Wendungen (suddenly, won, became …) Stufe 4; sonst höchstens Stufe 3, auch bei „!“.
- Pointe absetzen: Satz vor dem Teil mit der schlechten Nachricht teilen, 0,3 s Pause.
- Pausen 0,4–0,8 s, leise selbst erzeugte Atemzüge (−30 dB) vor jedem Abschnitt und vor schlechten Nachrichten.
- Nahbesprechung: +2,5 dB bei 170 Hz, leichte Sättigung, Kompression 2,5:1, De-Esser 5–9 kHz. Zahlen, Beträge und Schlüsselwörter +2 dB.
- Folge: Tempo 2,8 → 2,3 Wörter/s, Videos werden ca. 20 % länger (mit Roulette ca. 64–70 s). ofix 01.01.2027: neue Videos unter 60 s, Skripte 80–100 Wörter (ca. 0,53 s pro Wort inkl. Roulette).
