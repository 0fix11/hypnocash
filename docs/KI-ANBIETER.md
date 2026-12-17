# KI-Anbieter für bis zu 5 Kanäle (Konzept, Stand 16.12.2026)

Ziel: 5 Kanäle × 1 Short pro Tag, laufende KI-Kosten 0 € (höchstens einmalig 10 $), Claude nur zum Bauen.
Grundregel: **pro Anbieter genau ein Konto** (mehrere Konten sind z. B. bei OpenRouter ausdrücklich verboten, §7.3). Mehr Leistung kommt durch **mehrere Anbieter**, nicht durch mehrere Konten.

## Bedarf pro Tag (5 Kanäle)

| Schritt | Anfragen pro Video | 5 Kanäle | Braucht Bilder? |
|---|---|---|---|
| Konzept + Requisiten-Plan | 1 | 5 | nein |
| Story | 1 | 5 | nein |
| Faktencheck (+ Korrektur) | 2–4 | 10–20 | nein |
| Requisite bauen (Code) | ~5, nur wenn neu | ~5–15 | nein |
| Requisite prüfen (Testbild) | ~5, nur wenn neu | ~5–15 | **ja** |
| **Summe** | | **~30–60** | |

Requisiten liegen in einer **gemeinsamen Bibliothek** (`video/story/gen/`): einmal gebaut, von allen Kanälen genutzt. Je mehr Kanäle, desto seltener wird neu gebaut.

## Gratis-Anbieter (geprüft in den offiziellen Docs, 16.12.2026)

| Anbieter | Gratis-Grenze | Bilder | Einsatz bei uns |
|---|---|---|---|
| Gemini API (Flash 3.8 / 3.7 / 3.5) | pro Modell und Projekt, Zahl nur in AI Studio sichtbar (in Foren ~20/Tag) | ja | Story, Faktencheck |
| OpenRouter `:free` | 50/Tag, **1000/Tag nach einmalig 10 $ Guthaben** (wird für Gratis-Modelle nicht verbraucht), 20/Min | ja (z. B. Gemma 4, Nemotron VL) | Requisiten-Code (z. B. GLM 5.3), Bildprüfung, Ausweich für alles |
| Cerebras (Free Trial) | z. B. qwen-3.8-27b 300/Min, ~1 Mio. Tokens/Tag | wahrscheinlich | Ausweich für Code und Faktencheck |
| Groq (Free) | qwen3.8-27b ca. 100/Tag | ja (bis 3 Bilder) | Ausweich für Bildprüfung |
| Cloudflare Workers AI | 10.000 Neurons/Tag | ja (llama-4-scout, mistral-small-3.1) | Ausweich für Bildprüfung |
| Mistral | API nicht mehr gratis | – | nicht nutzen |
| GitHub Models | eingestellt (Juli 2026) | – | entfällt |

Training: Bei Gemini-Gratis darf Google die Eingaben nutzen, bei Cerebras und Cloudflare nicht. Für Filmfakten und Requisiten-Code unkritisch; Keys und Zugangsdaten gehen nie an eine KI.

**Ergebnis:** Mit OpenRouter (10 $ einmalig) allein sind ~1000 Anfragen/Tag möglich, also weit über dem Bedarf von 5 Kanälen. Gemini, Cerebras, Groq und Cloudflare sind Reserve, wenn ein Anbieter überlastet ist.

## Aufbau im Code

Eine Datei `pipeline/ai.ts` statt direkter Gemini-Aufrufe. Jede Aufgabe hat eine Liste von Anbietern in `config/ai.json`; bei Überlastung (429/503) oder leerem Kontingent geht es zum nächsten:

```json
{
  "story":       ["gemini:gemini-3.8-flash", "gemini:gemini-3.7-flash", "openrouter:<starkes Gratis-Modell>"],
  "factcheck":   ["openrouter:<anderes Modell als die Story>", "cerebras:qwen-3.8-27b", "gemini:gemini-3.5-flash"],
  "prop_code":   ["openrouter:z-ai/glm-5.3:free", "cerebras:qwen-3.8-27b", "gemini:gemini-3.8-flash"],
  "prop_review": ["openrouter:google/gemma-4-31b:free", "groq:qwen/qwen3.8-27b", "cloudflare:@cf/meta/llama-4-scout", "gemini:gemini-3.8-flash"]
}
```

- OpenRouter, Cerebras, Groq und Cloudflare sprechen alle das OpenAI-Format → ein gemeinsamer Adapter, nur Adresse und Key unterscheiden sich. Gemini behält seinen Adapter.
- Faktencheck bewusst mit einem **anderen Modell** als die Story: zwei unabhängige Meinungen finden mehr Fehler.
- Jeder Aufruf schreibt Anbieter, Modell und Dauer in `runs/<id>/ki-log.json`. So sehen wir, welches Modell wie oft ausfällt und welches die besten Requisiten baut.
- Modellnamen ändern sich oft: vor dem Einbau in der Modell-Liste des Anbieters nachsehen.

## Rechenzeit und Upload (nicht KI, aber Engpass bei 5 Kanälen)

- **YouTube:** Uploads haben ein eigenes Kontingent (100 pro Tag, 1 Einheit pro Upload). Kein Engpass.
- **GitHub Actions:** Ein Konto hat für private Repos ~2.000 Linux-Minuten im Monat, **für alle Repos zusammen**. 5 Videos/Tag × ~60 min ≈ 9.000 min/Monat → reicht nicht. Optionen:
  1. **Öffentliches Repo:** Standard-Runner sind gratis. Dann darf im Repo nichts Internes stehen (Name „hypnocash“ ändern, interne Docs raus). Keys bleiben sicher in den Secrets. Nachteil: Jeder kann den Code sehen.
  2. **ofix' PC als Runner** (self-hosted, gratis, mit Grafikkarte schneller). Nachteil: PC muss laufen.
  3. Bezahlte Minuten.

## Was ofix anlegen müsste (je ein Konto, Keys nur in `.env` und GitHub-Secrets)

1. OpenRouter-Konto + einmalig 10 $ Guthaben → `OPENROUTER_API_KEY`
2. Cerebras-Konto → `CEREBRAS_API_KEY`
3. Groq-Konto → `GROQ_API_KEY`
4. Cloudflare-Konto → `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` (nur Workers AI)
5. In AI Studio die echten Gemini-Gratis-Grenzen nachsehen.

## Reihenfolge

1. ✅ (16.12.2026) `pipeline/ai.ts` + `config/ai.json` gebaut, alle KI-Aufrufe (Story, Faktencheck, Plan, Requisiten-Code, Bildprüfung) laufen darüber. Protokoll: `data/ki-log.jsonl`. Neue Keys: in `.env` und als GitHub-Secret gleichen Namens (siehe `.env.example`). Meldet OpenRouter bei Gratis-Modellen „No endpoints found matching your data policy“, in den OpenRouter-Einstellungen unter Privacy die Gratis-Modelle erlauben.
2. OpenRouter eintragen, Requisiten-Test (Filmrolle) mit GLM + Gemma wiederholen und mit dem Gemini-Ergebnis vergleichen.
3. Erster Gesamtlauf auf GitHub (siehe Workflow „Video bauen“).
4. Entscheidung Rechenzeit (öffentliches Repo oder PC-Runner), bevor Kanal 2 startet.

Quellen: aistudio.google.com/docs/pricing · openrouter.ai/docs/api-reference/limits · openrouter.ai/terms · inference-docs.cerebras.ai/support/rate-limits · console.groq.com/docs/rate-limits · developers.cloudflare.com/workers-ai/platform/pricing · docs.mistral.ai/deployment/ai-studio/tier · developers.google.com/youtube/v3/determine_quota_cost · docs.github.com/en/billing/concepts/product-billing/github-actions

## Wachsende Bibliothek (ab 17.12.2026)

Jeder GitHub-Lauf spielt am Ende neues Material ins Repo zurück (Schritt „Bibliothek speichern“), auch wenn der Lauf später abbricht:
- `video/story/gen/` – Requisiten, die die Bildprüfung bestanden haben. Die Story-KI bekommt die Liste und nutzt sie wieder.
- `agents/lessons/facts.md`, `props.md` – aus jeder Prüfung verdichtete allgemeine Regeln (`pipeline/lessons.ts`, max. 40 je Datei, älteste fallen raus). Sie werden automatisch in die Prompts von Story-Autor und Requisiten-Bauer gelegt.
- `stories/auto/` – jede fertige Story, als Nachschlagewerk und zum Neu-Rendern.
Figuren und Hintergründe baut bisher Claude von Hand (`video/characters/`, `video/story/`), sie liegen schon im Repo. Kommt ein KI-Generator dafür dazu, schreibt er in einen eigenen `gen/`-Ordner und kommt in dieselbe Liste.
