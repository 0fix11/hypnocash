"""Erzählstimme mit Kokoro (lokal, gratis): Text -> voice.wav + words.json (Wort-Zeitstempel in Sekunden).

Aufruf: .venv-tts/Scripts/python pipeline/tts.py <ausgabe-ordner> <stimme> "Text ..." [--speed 1.1] [--pitch 2]
        oder Text aus Datei: ... <ausgabe-ordner> <stimme> @script.txt
        oder mehrere Abschnitte: ... <ausgabe-ordner> <stimme> segmente.json  (Liste von Texten -> seg-N.wav/.json)
Preset: "tim" (feste Stimme von Tim). Stimme mischen: "am_fenrir:0.7+am_puck:0.3". --pitch in Halbtönen (Tempo bleibt gleich). --emotion 0..1: Satzmelodie je nach ! ? ...
"""
import argparse
import json
import re
from pathlib import Path

import numpy as np
import torch
import soundfile as sf
from kokoro import KPipeline

SR = 24000

# Feste Stimmen der Figuren (Stimme, Tempo, Halbtöne, Emotion). Tim gewählt von ofix am 04.12.2026 (Probe 5).
PRESETS = {"tim": ("am_fenrir:0.5+am_puck:0.5", 1.15, 2.0, 0.8)}


def mix(pipe: KPipeline, spec: str):
    """'am_fenrir:0.7+am_puck:0.3' -> gewichtete Stimme; ein einzelner Name bleibt ein Name."""
    if "+" not in spec and ":" not in spec:
        return spec
    parts = [(p.split(":")[0], float(p.split(":")[1]) if ":" in p else 1.0) for p in spec.split("+")]
    total = sum(w for _, w in parts)
    return sum(pipe.load_single_voice(n) * (w / total) for n, w in parts)


def mood(phrase: str, emotion: float, k: int) -> tuple[float, float, float, float]:
    """Erzähler-Melodie pro Satzteil aus den Satzzeichen: (Tempo-Faktor, Halbtöne, Lautstärke, Pause danach in s).
    emotion 0 = gleichförmig, 1 = Geschichtenerzähler. k = Nummer des Satzteils (für Auf-und-ab statt Monotonie)."""
    p = phrase.strip()
    wobble = (0.7 if k % 2 else -0.4) * emotion  # Stimme geht abwechselnd leicht hoch und runter
    if p.endswith(("...", "…")):
        return 1 - 0.18 * emotion, -1.2 * emotion, 0.72, 0.55 * emotion  # leise, langsam, Spannungspause
    if "?!" in p or "!?" in p:
        return 1 + 0.15 * emotion, 3.2 * emotion, 1.15, 0.3 * emotion  # fassungslos
    if p.endswith("!"):
        return 1 + 0.12 * emotion, 2.0 * emotion + wobble, 1.12, 0.28 * emotion
    if p.endswith("?"):
        return 1 + 0.04 * emotion, 2.4 * emotion, 1.0, 0.35 * emotion  # Frage: oben, kurze Pause zum Mitdenken
    if p.endswith((",", ";", ":")):
        return 1.0, 0.8 * emotion + wobble, 1.0, 0.1 * emotion  # Spannung hält: leicht oben, weiter geht's
    return 1.0, wobble, 1.0, 0.22 * emotion


def speak(text: str, voice: str, out: Path, speed: float = 1.0, pitch: float = 0.0, emotion: float = 0.0, pipe: KPipeline | None = None, name: str = "voice") -> dict:
    out.mkdir(parents=True, exist_ok=True)
    pipe = pipe or KPipeline(lang_code=voice[0], repo_id="hexgrad/Kokoro-82M")  # 'a' = US, 'b' = UK
    v = mix(pipe, voice)
    phrases = [x for x in re.split(r"(?<=[.!?…,;:])\s+", text.strip()) if x]
    audio, words, offset = [], [], 0.0
    for k, ph in enumerate(phrases):
        sp, st, gain, pause = mood(ph, emotion, k)
        f = 2 ** ((pitch + st) / 12)  # langsamer sprechen lassen, dann schneller abspielen: höher, gleiches Tempo
        for r in pipe(ph, voice=v, speed=speed * sp / f):
            chunk = r.audio.numpy() if hasattr(r.audio, "numpy") else np.asarray(r.audio)
            if f != 1:
                # shortcut: Resampling verschiebt auch die Formanten (Comic-Klang), für Cartoon-Figuren gewollt
                chunk = np.interp(np.arange(0, len(chunk), f), np.arange(len(chunk)), chunk).astype(np.float32)
            # Stille am Rand jedes Satzteils kappen (bis auf 40 ms), sonst wird das Erzähltempo zäh
            loud = np.nonzero(np.abs(chunk) > 0.02 * np.max(np.abs(chunk)))[0]
            keep = int(0.04 * SR)
            cut0 = max(0, loud[0] - keep) if len(loud) else 0
            cut1 = min(len(chunk), loud[-1] + keep) if len(loud) else len(chunk)
            chunk = chunk[cut0:cut1]
            base = offset - cut0 / SR  # Wort-Zeiten beziehen sich auf den ungekappten Anfang
            for t in r.tokens or []:
                if t.start_ts is None or t.end_ts is None or not any(c.isalnum() for c in t.text):  # Satzzeichen haben keine Mundform
                    continue
                words.append({"word": t.text, "start": round(base + t.start_ts / f, 3), "end": round(base + t.end_ts / f, 3)})
            audio.append(chunk * gain)
            offset += len(chunk) / SR
        if k < len(phrases) - 1 and pause > 0:
            audio.append(np.zeros(int(pause * SR), dtype=np.float32))
            offset += pause
    wav = np.concatenate(audio)
    # Gleiche Lautheit für jeden Abschnitt (RMS −19 dBFS), Spitzen weich begrenzt: Basis für die Musik-Mischung
    wav = wav / (np.sqrt(np.mean(wav ** 2)) + 1e-9) * 10 ** (-19 / 20)
    wav = (np.tanh(wav * 1.1) / 1.1).astype(np.float32)
    sf.write(out / f"{name}.wav", wav, SR)
    data = {"file": f"{name}.wav", "voice": voice, "speed": speed, "pitch": pitch, "emotion": emotion, "duration": round(len(wav) / SR, 3), "words": words}
    (out / ("words.json" if name == "voice" else f"{name}.json")).write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
    assert words and data["duration"] > 0, "keine Wörter oder kein Ton erzeugt"
    return data


if __name__ == "__main__":
    ap = argparse.ArgumentParser(usage=__doc__)
    ap.add_argument("out"); ap.add_argument("voice"); ap.add_argument("text")
    ap.add_argument("--speed", type=float, default=1.0); ap.add_argument("--pitch", type=float, default=0.0)
    ap.add_argument("--emotion", type=float, default=0.0)
    a = ap.parse_args()
    out, text = Path(a.out), a.text
    if text.endswith(".json") and Path(text).exists():
        # Mehrere Abschnitte in einem Lauf (Modell nur einmal laden): ["Text 1", "Text 2"] -> seg-0.wav/.json ...
        v, sp, pi, em = PRESETS.get(a.voice, (a.voice, a.speed, a.pitch, a.emotion))
        pipe = KPipeline(lang_code=v[0], repo_id="hexgrad/Kokoro-82M")
        for i, t in enumerate(json.loads(Path(text).read_text(encoding="utf-8"))):
            d = speak(t, v, out, sp, pi, em, pipe=pipe, name=f"seg-{i}")
            print(f"seg-{i}: {d['duration']} s")
        raise SystemExit(0)
    if text.startswith("@"):
        text = Path(text[1:]).read_text(encoding="utf-8")
    if a.voice in PRESETS:  # z. B. "tim": Einstellungen aus dem Preset, Zahlen-Optionen werden ignoriert
        d = speak(text, PRESETS[a.voice][0], out, *PRESETS[a.voice][1:])
    else:
        d = speak(text, a.voice, out, a.speed, a.pitch, a.emotion)
    print(f"{out / d['file']}: {d['duration']} s, {len(d['words'])} Wörter")
