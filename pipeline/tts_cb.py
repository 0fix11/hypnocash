"""Tims Stimme mit Chatterbox (lokal, MIT, Emotionsregler). Gleiche Ausgabe wie tts.py: <name>.wav + Wort-Zeiten.

Aufruf: .venv-cb/Scripts/python pipeline/tts_cb.py <ausgabe-ordner> <regie.json | segmente.json | "Text"> [--ref stimme.wav] [--lang en|de] [--boost 0]
  regie.json    = Liste von Abschnitten {"text", "i" (Intensität 0-5), "pause"}  -> voice.wav + words.json
  segmente.json = Liste von Texten (Pipeline: Hook, Szenen, Outro)                -> seg-N.wav + seg-N.json
  --ref   Hörprobe der Stimme (ohne = Chatterbox-Standardstimme). --lang  en = Chatterbox, sonst Chatterbox Multilingual.
Jeder Satz wird mit Whisper nachgehört: weicht das Gesprochene vom Text ab, wird er neu erzeugt (max. 3 Versuche).
Die Wort-Zeiten kommen aus Whisper. Regie-Regeln: agents/voice-direction.md
"""
import argparse
import difflib
import json
import os
import re
from pathlib import Path

import sys

if not os.environ.get("CI"):  # in GitHub Actions muss das Modell beim ersten Lauf geladen werden
    os.environ.setdefault("HF_HUB_OFFLINE", "1")
sys.stdout.reconfigure(encoding="utf-8")  # Umlaute und Whisper-Ausgaben in der Windows-Konsole
import numpy as np
import soundfile as sf
import torch
import torchaudio.functional as AF
import whisper
from num2words import num2words

# Intensität -> (exaggeration, cfg_weight); mehr Emotion macht schneller, darum cfg runter
KNOBS = {0: (0.35, 0.5), 1: (0.45, 0.5), 2: (0.55, 0.45), 3: (0.7, 0.38), 4: (0.85, 0.32), 5: (1.0, 0.28), 6: (1.2, 0.25)}  # 6 = "crazy", nur per --boost erreichbar
TRIES = 3
MIN_MATCH = 0.8
CFG_X = 0.0  # Anteil richtig erkannter Wörter, darunter = Versprecher/Artefakt -> neu erzeugen


def spell_numbers(text: str, lang: str) -> str:
    """Zahlen ausschreiben, damit die Stimme sie sicher richtig liest ("$250,000" -> "two hundred and fifty thousand dollars")."""
    cur = "dollars" if lang == "en" else "Dollar"
    big = {"million": "million", "billion": "billion", "Millionen": "Millionen", "Milliarden": "Milliarden", "Million": "Million"}

    def num(s: str) -> float:
        s = s.replace(",", "") if lang == "en" else s.replace(".", "").replace(",", ".")
        return float(s)

    def words(v: float, year: bool = False) -> str:
        if year:
            return num2words(int(v), lang=lang, to="year")
        return num2words(int(v) if v == int(v) else v, lang=lang)

    # $9 million / 9 Millionen Dollar / $250,000 / 250.000 Dollar
    text = re.sub(r"\$\s?([\d.,]+)(\s+(million|billion))?", lambda m: f"{words(num(m.group(1)))}{' ' + big[m.group(3)] if m.group(3) else ''} {cur}", text)
    text = re.sub(r"([\d.,]+)\s?\$", lambda m: f"{words(num(m.group(1)))} {cur}", text)
    text = re.sub(r"\b(1[5-9]\d\d|20[0-4]\d)\b", lambda m: words(int(m.group(1)), year=True), text)  # Jahreszahlen
    text = re.sub(r"\b\d[\d.,]*\d\b|\b\d\b", lambda m: words(num(m.group(0))), text)
    return text


def auto_direct(text: str, role: str = "scene") -> list[dict]:
    """Pipeline-Text ohne Regie: in Sätze teilen, Intensität aus Satzzeichen und Rolle (Hook packt zu, Outro lädt ein)."""
    out = []
    for s in re.split(r"(?<=[.!?…])\s+(?=[A-ZÄÖÜ\"'$\d])", text.strip()):
        if not s:
            continue
        i = 5 if "?!" in s else 4 if s.endswith("!") else 3 if s.endswith(("?", "...", "…", ":")) else 2
        if role == "hook":
            i = max(i, 4)  # erster Satz muss das Wischen stoppen
        out.append({"text": s, "i": i, "pause": 0.45 if s.endswith(("...", "…")) else 0.3 if s.endswith("?") else 0.22})
    merged = []  # zu kurze Sätze an den vorigen hängen (Chatterbox ist bei Einzelwörtern unzuverlässig)
    for b in out:
        if merged and len(b["text"].split()) < 4:
            merged[-1]["text"] += " " + b["text"]
            merged[-1]["i"] = max(merged[-1]["i"], b["i"])
        else:
            merged.append(b)
    return merged


def trim(w: np.ndarray, sr: int) -> np.ndarray:
    """Stille an den Rändern kürzen, aber leise Endlaute (s, t, Atem) behalten und weich ein-/ausblenden"""
    thr = np.abs(w).max() * 10 ** (-42 / 20)
    loud = np.where(np.abs(w) > thr)[0]
    if not len(loud):
        return w
    w = w[max(0, loud[0] - int(0.03 * sr)): loud[-1] + int(0.14 * sr)].copy()
    a, z = int(0.01 * sr), min(len(w) // 4, int(0.06 * sr))
    w[:a] *= np.linspace(0, 1, a)
    w[-z:] *= np.linspace(1, 0, z) ** 2
    return w


def norm_words(s: str) -> list[str]:
    return re.findall(r"[a-zäöüß0-9']+", s.lower())


def listen(asr, w: np.ndarray, sr: int, lang: str):
    """Whisper hört nach: (Wörter mit Zeiten, erkannter Text)"""
    a = AF.resample(torch.from_numpy(w).float(), sr, 16000).numpy()
    r = asr.transcribe(a, language=lang, word_timestamps=True, fp16=False, condition_on_previous_text=False)
    ws = [x for seg in r["segments"] for x in seg.get("words", [])]
    return ws, r["text"]


def cut_tail(w: np.ndarray, sr: int, ws: list, text: str) -> tuple[np.ndarray, list]:
    """Was Chatterbox nach dem letzten Wort des Textes noch dranhängt (Wiederholung, Kauderwelsch), abschneiden"""
    said = [norm_words(x["word"]) for x in ws]
    flat = [(i, t) for i, ts in enumerate(said) for t in ts]
    want = norm_words(text)
    blocks = [b for b in difflib.SequenceMatcher(None, want, [t for _, t in flat]).get_matching_blocks() if b.size]
    if not blocks:
        return w, ws
    b = blocks[-1]
    # nach dem letzten Treffer dürfen noch so viele Wörter kommen, wie im Text fehlen (falsch gehörte Endwörter bleiben);
    # erst wenn danach mindestens 2 weitere Wörter folgen, ist es angehängtes Kauderwelsch
    keep = b.b + b.size - 1 + (len(want) - (b.a + b.size))
    if keep + 2 >= len(flat):
        return w, ws
    i = flat[keep][0]
    end = int((ws[i]["end"] + 0.15) * sr)
    if end >= len(w) - int(0.05 * sr):
        return w, ws
    z = int(0.05 * sr)
    w = w[:end].copy()
    w[-z:] *= np.linspace(1, 0, z) ** 2
    return w, ws[: i + 1]


def render(model, asr, beats: list[dict], ref, lang: str, boost: int):
    sr = model.sr
    audio, words, t = [], [], 0.0
    for b in beats:
        text = spell_numbers(b["text"], lang)
        # Deutsch (Multilingual) wird ab exaggeration ~0.7 undeutlich und erfindet Wörter: 2 Stufen ruhiger (Test 09.12.2026)
        ex, cfg = KNOBS[max(1, min(6, b.get("i", 2) + boost - (2 if lang != "en" else 0)))]
        if lang != "en" and ref:
            cfg = CFG_X  # englische Vorlage für andere Sprache: cfg 0 = kein englischer Akzent (Chatterbox-README)
        best = None
        for k in range(TRIES):
            torch.manual_seed(7 + k)
            kw = {"language_id": lang} if lang != "en" else {}
            w = model.generate(text, audio_prompt_path=ref, exaggeration=ex, cfg_weight=cfg, **kw).squeeze(0).cpu().numpy()
            w = trim(w, sr)
            ws, heard = listen(asr, w, sr, lang)
            w, ws = cut_tail(w, sr, ws, spell_numbers(text, lang))
            heard = " ".join(x["word"] for x in ws)
            match = difflib.SequenceMatcher(None, norm_words(text), norm_words(spell_numbers(heard, lang))).ratio()  # Whisper schreibt Zahlen als Ziffern
            if best is None or match > best[0]:
                best = (match, w, ws, heard)
            if match >= MIN_MATCH:
                break
        match, w, ws, heard = best
        if match < MIN_MATCH:
            print(f"  WARNUNG ({match:.2f}): '{text}' klang wie '{heard.strip()}'")
        words += [{"word": x["word"].strip(), "start": round(t + x["start"], 3), "end": round(t + x["end"], 3)} for x in ws]
        pause = np.zeros(int(b.get("pause", 0.25) * sr), dtype=np.float32)
        audio += [w, pause]
        b["match"] = round(match, 2)
        t += (len(w) + len(pause)) / sr
    a = np.concatenate(audio)
    a = a / (np.sqrt(np.mean(a ** 2)) + 1e-9) * 10 ** (-19 / 20)  # gleiche Lautheit wie tts.py (RMS -19 dBFS)
    a = np.tanh(a * 1.3) / 1.3
    return a.astype(np.float32), words


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("script")
    ap.add_argument("--ref")
    ap.add_argument("--lang", default="en")
    ap.add_argument("--boost", type=int, default=0)
    ap.add_argument("--cfg-x", type=float, default=0.0, help="cfg_weight bei fremdsprachiger Vorlage")
    a = ap.parse_args()
    global CFG_X
    CFG_X = a.cfg_x
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    device = "cuda" if torch.cuda.is_available() else "cpu"
    if a.lang == "en":
        from chatterbox.tts import ChatterboxTTS
        model = ChatterboxTTS.from_pretrained(device=device)
    else:
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
        model = ChatterboxMultilingualTTS.from_pretrained(device=device)
    asr = whisper.load_model("base" if a.lang == "en" else "small", device="cpu")  # GPU (4 GB) ist mit Chatterbox voll; "base" versteht Deutsch zu schlecht

    src = Path(a.script)
    data = json.loads(src.read_text(encoding="utf-8")) if src.suffix == ".json" and src.exists() else a.script
    if isinstance(data, list) and data and isinstance(data[0], str):  # Pipeline-Segmente: Hook, Szenen, Outro
        jobs = [(f"seg-{i}", auto_direct(s, "hook" if i == 0 else "outro" if i == len(data) - 1 else "scene")) for i, s in enumerate(data)]
    else:
        jobs = [("voice", data if isinstance(data, list) else auto_direct(data))]

    texts = data if isinstance(data, list) and data and isinstance(data[0], str) else [None] * len(jobs)
    for (name, beats), text in zip(jobs, texts):
        meta_p = out / ("words.json" if name == "voice" else f"{name}.json")
        # Zwischenstand: fertiger Satz mit gleichem Text bleibt (Fehlerbehebung spricht nur Neues/Geändertes)
        if text and meta_p.exists() and (out / f"{name}.wav").exists() and json.loads(meta_p.read_text(encoding="utf-8")).get("text") == text:
            print(name, "schon gesprochen, bleibt"); continue
        wav, words = render(model, asr, beats, a.ref, a.lang, a.boost)
        sf.write(out / f"{name}.wav", wav, model.sr)
        meta = {"file": f"{name}.wav", "voice": "chatterbox" + ("" if a.lang == "en" else "-mtl") + (f":{Path(a.ref).name}" if a.ref else ""),
                "lang": a.lang, "boost": a.boost, "text": text, "duration": round(len(wav) / model.sr, 3), "beats": beats, "words": words}
        meta_p.write_text(json.dumps(meta, indent=1, ensure_ascii=False), encoding="utf-8")
        print(name, f"{meta['duration']:.1f} s", "Treffer", min((b["match"] for b in beats), default=1))


if __name__ == "__main__":
    assert spell_numbers("$250,000 and $9 million in 1975, 55 days", "en") == "two hundred and fifty thousand dollars and nine million dollars in nineteen seventy-five, fifty-five days", spell_numbers("$250,000 and $9 million in 1975, 55 days", "en")
    main()
