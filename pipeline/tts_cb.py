"""Tims Stimme mit Chatterbox (lokal, MIT, Emotionsregler). Gleiche Ausgabe wie tts.py: <name>.wav + Wort-Zeiten.

Aufruf: .venv-cb/Scripts/python pipeline/tts_cb.py <ausgabe-ordner> <regie.json | segmente.json | "Text"> [--ref stimme.wav] [--lang en|de] [--boost 0] [--no-human]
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
import librosa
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


def norm_words(s: str) -> list[str]:
    return re.findall(r"[a-zäöüß0-9']+", s.lower())


# Stimmung je Satz (ofix 18.12.: "menschlicher"): schlechte Nachrichten tiefer und langsamer, Wendungen mit Schwung
DOWN = {"lost", "lose", "loses", "flop", "failed", "fail", "fired", "broke", "broken", "bankrupt", "sank", "sunk", "died", "dead", "debt",
        "denied", "deleted", "worst", "nobody", "cancelled", "canceled", "rejected", "verloren", "pleite", "gefeuert", "kaputt"}
UP = {"suddenly", "twist", "won", "award", "became", "saved", "hit", "record", "plötzlich", "gewann", "rettete"}


def mood(s: str) -> str:
    w = set(norm_words(s))
    return "up" if w & UP else "down" if w & DOWN else "plain"  # "Flop wurde zum Hit" ist eine gute Nachricht


def auto_direct(text: str, role: str = "scene", human: bool = False, story: bool = False) -> list[dict]:
    """Pipeline-Text ohne Regie: in Sätze teilen, Intensität aus Satzzeichen und Rolle (Hook packt zu, Outro lädt ein).
    human: Stimmung je Satz statt nur Satzzeichen, längere Pausen, Pause vor der Pointe (performance-direction)."""
    out = []
    # nach "..." auch vor Kleinbuchstaben trennen (Spannungspause), sonst nur vor Satzanfängen
    for s in re.split(r"(?<=[.!?…])\s+(?=[A-ZÄÖÜ\"'$\d])|(?<=\.\.\.)\s+|(?<=…)\s+", text.strip()):
        if not s:
            continue
        i = 5 if "?!" in s else 4 if s.endswith("!") else 3 if s.endswith(("?", "...", "…", ":")) else 2
        pause = 0.45 if s.endswith(("...", "…")) else 0.3 if s.endswith("?") else 0.22
        m = "plain"
        if human:
            m = mood(s)
            # "!" steht im Skript fast überall: nicht jeder Satz darf gleich aufgedreht klingen
            i = {"down": 1, "up": 4}.get(m, min(i, 3))
            pause = {"down": 0.7, "up": 0.45}.get(m, 0.4) if not s.endswith(("...", "…")) else 0.8
        if story:  # Pausen nach Spannung (ofix 23.12., Ziel 1,7-1,9 Wörter/s): normale Sätze kurz, lang nur bei "..." und vor der Wende (pre_turn)
            pause = 0.8 if s.endswith(("...", "…")) else 0.45 if m == "down" else 0.35 if s.endswith("?") else 0.28
        if role == "hook":
            i = max(i, 4 if not human or m != "down" else 2)  # erster Satz muss das Wischen stoppen
        b = {"text": s, "i": i, "pause": pause, "mood": m}
        # Pointe absetzen: "Despite X, | it lost $525,000" -> kurze Pause vor dem Teil mit der schlechten Nachricht
        if human and m == "down" and "," in s:
            parts = s.split(",")
            k = next((j for j, x in enumerate(parts) if set(norm_words(x)) & DOWN), 0)
            head, tail = ",".join(parts[:k]), ",".join(parts[k:])
            if k and len(head.split()) >= 4 and len(tail.split()) >= 4:
                out.append({"text": head + ",", "i": 2, "pause": 0.3, "mood": "plain"})
                b["text"] = tail.strip()
        out.append(b)
    if story:  # Einzelwort ("Hot.", "Today...") an den NÄCHSTEN Satz hängen: "Today... so are you." bleibt ein Gedanke
        fw = []
        for j, b in enumerate(out):
            if len(b["text"].split()) < 3 and j + 1 < len(out):  # auch Zweiwort-Sätze: "Your whip." allein erfindet Chatterbox (Raiders 21.12.)
                out[j + 1]["text"] = b["text"] + " " + out[j + 1]["text"]
                out[j + 1]["i"] = max(out[j + 1]["i"], b["i"])
            else:
                fw.append(b)
        out = fw
    merged = []  # zu kurze Sätze an den vorigen hängen (Chatterbox ist bei Einzelwörtern unzuverlässig)
    for b in out:
        if merged and len(b["text"].split()) < (2 if story else 4):  # Story: nur Einzelwörter anhängen, kurze Sätze bleiben eigene Beats
            merged[-1]["text"] += " " + b["text"]
            merged[-1]["i"] = max(merged[-1]["i"], b["i"])
        else:
            merged.append(b)
    return merged


def sim(a: str, b: str) -> float:
    return difflib.SequenceMatcher(None, "".join(norm_words(a)), "".join(norm_words(b))).ratio()


def edges_ok(want: list[str], heard: list[str]) -> bool:
    """erstes und letztes Wort des Textes kommen am Anfang/Ende des Gehörten vor ("role"/"roll" zählt als gleich)"""
    if not want or not heard:
        return False
    return any(sim(h, want[0]) >= 0.6 for h in heard[:2]) and any(sim(h, want[-1]) >= 0.6 for h in heard[-2:])


def script_words(text: str, ws: list, lang: str, dur: float) -> list[dict]:
    """Wortzeiten auf den Drehbuchtext legen: Untertitel zeigen "twenty million", "role", nie "$20", "roll", "oooh" (23.12.)"""
    toks = text.split()
    tu = [(k, u) for k, t in enumerate(toks) for u in (norm_words(spell_numbers(t, lang)) or [""])]
    hu = []
    for x in ws:  # Zeit eines gehörten Wortes gleichmäßig auf seine Teile verteilen ("$20" -> twenty, dollars)
        us = norm_words(spell_numbers(x["word"], lang)) or [""]
        d = (x["end"] - x["start"]) / len(us)
        hu += [(u, x["start"] + j * d, x["start"] + (j + 1) * d) for j, u in enumerate(us)]
    tm: list = [None] * len(tu)
    for bl in difflib.SequenceMatcher(None, [u for _, u in tu], [u for u, _, _ in hu], autojunk=False).get_matching_blocks():
        for j in range(bl.size):
            tm[bl.a + j] = hu[bl.b + j][1:]
    # Lücken (verhörte Wörter) zwischen den Nachbarn mit Zeit auffüllen
    known = [i for i, x in enumerate(tm) if x]
    for i in range(len(tm)):
        if tm[i]:
            continue
        lo = max([j for j in known if j < i], default=None)
        hi = min([j for j in known if j > i], default=None)
        a = tm[lo][1] if lo is not None else (ws[0]["start"] if ws else 0.0)
        z = tm[hi][0] if hi is not None else (ws[-1]["end"] if ws else dur)
        n_lo, n_hi = (lo if lo is not None else -1), (hi if hi is not None else len(tm))
        step = max(0.0, z - a) / (n_hi - n_lo - 1)
        tm[i] = (a + (i - n_lo - 1) * step, a + (i - n_lo) * step)
    out = []
    for k, t in enumerate(toks):
        ts = [tm[i] for i, (kk, _) in enumerate(tu) if kk == k]
        out.append({"word": t, "start": min(x[0] for x in ts), "end": max(x[1] for x in ts)})
    return out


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
    last_ok = b.a + b.size == len(want)  # letztes Textwort gehört: alles danach ist angehängt ("Monday. Oh", "bag. Brrr", Grinch 23.12.)
    if keep + (1 if last_ok else 2) >= len(flat):
        return w, ws
    i = flat[keep][0]
    end = int((ws[i]["end"] + 0.15) * sr)
    if end >= len(w) - int(0.05 * sr):
        return w, ws
    z = int(0.05 * sr)
    w = w[:end].copy()
    w[-z:] *= np.linspace(1, 0, z) ** 2
    return w, ws[: i + 1]


# ---------- "menschlich" (ofix 18.12.): Atem, Nahbesprechung, Schlüsselwörter ----------
def breath(sr: int, sec: float = 0.42, seed: int = 0) -> np.ndarray:
    """leises Einatmen, selbst erzeugt: Rauschen durch Mund-/Rachen-Resonanzen, schwillt an und bricht weich ab"""
    from scipy.signal import butter, sosfilt
    r = np.random.default_rng(seed)
    n = int(sec * sr)
    x = r.standard_normal(n)
    x = sosfilt(butter(2, [700, 2600], "bandpass", fs=sr, output="sos"), x) + 0.3 * sosfilt(butter(2, [3500, 6000], "bandpass", fs=sr, output="sos"), x)
    t = np.arange(n) / n
    return (x * np.sin(np.pi * np.minimum(1, t / 0.85)) ** 1.5 * np.minimum(1, (1 - t) / 0.08)).astype(np.float32)


def close_mic(a: np.ndarray, sr: int) -> np.ndarray:
    """Nahbesprechung nachbilden: +2,5 dB Wärme bei 170 Hz, leichte Sättigung, sanfte Kompression (2,5:1), De-Esser 5-9 kHz"""
    from scipy.signal import butter, sosfilt, lfilter
    # Peaking-EQ (RBJ-Kochbuch)
    f0, g, q = 170, 2.5, 0.8
    A, w0 = 10 ** (g / 40), 2 * np.pi * f0 / sr
    al = np.sin(w0) / (2 * q)
    b = np.array([1 + al * A, -2 * np.cos(w0), 1 - al * A]); aa = np.array([1 + al / A, -2 * np.cos(w0), 1 - al / A])
    a = lfilter(b / aa[0], aa / aa[0], a)
    a = 0.85 * a + 0.15 * np.tanh(a * 3) / 3 * (np.abs(a).max() + 1e-9) * 3  # ein Hauch Röhren-Wärme
    # Kompressor auf geglätteter Hüllkurve
    def envf(x, att, rel):
        e = np.empty_like(x); v = 0.0
        ka, kr = np.exp(-1 / (att * sr)), np.exp(-1 / (rel * sr))
        for i, s_ in enumerate(np.abs(x)):
            v = ka * v + (1 - ka) * s_ if s_ > v else kr * v + (1 - kr) * s_
            e[i] = v
        return e
    lvl = 20 * np.log10(envf(a, 0.01, 0.12) + 1e-9)
    thr = np.percentile(lvl[lvl > -60], 70) if np.any(lvl > -60) else -30
    gain = np.where(lvl > thr, (thr - lvl) * (1 - 1 / 2.5), 0)
    a = a * 10 ** (gain / 20)
    # De-Esser: Zischband nur absenken, wo es im Verhältnis zum Rest zu laut ist (max. 6 dB)
    sos = butter(2, [5000, 9000], "bandpass", fs=sr, output="sos")
    band = sosfilt(sos, a)
    ratio = envf(band, 0.002, 0.05) / (envf(a, 0.002, 0.05) + 1e-9)
    cut = np.clip((ratio - 0.35) / 0.35, 0, 1) * (1 - 10 ** (-6 / 20))
    return (a - band * cut).astype(np.float32)


def emphasize(a: np.ndarray, sr: int, words: list, keys: set) -> np.ndarray:
    """Schlüsselwörter (Zahlen, Beträge, schlechte Nachrichten) um 2 dB anheben, weich ein- und ausgeblendet"""
    g = np.ones(len(a), dtype=np.float32)
    ramp = int(0.02 * sr)
    for x in words:
        if set(norm_words(x["word"])) & keys:
            s0, e0 = int(x["start"] * sr), int(x["end"] * sr)
            seg = np.full(max(0, e0 - s0), 10 ** (2 / 20), dtype=np.float32)
            r = min(ramp, len(seg) // 2)
            if r:
                seg[:r] = np.linspace(1, seg[0], r); seg[-r:] = np.linspace(seg[0], 1, r)
            g[s0:s0 + len(seg)] = np.maximum(g[s0:s0 + len(seg)], seg[: len(g) - s0])
    return a * g


def key_words(text: str, lang: str) -> set:
    nums = set(norm_words(spell_numbers(" ".join(re.findall(r"\$?[\d][\d.,]*(?:\s+(?:million|billion))?", text)), lang)))
    return (nums | (set(norm_words(text)) & DOWN)) - {"and", "und"}


# ---------- Spannung (ofix 21.12., Vorbild Horror-Geschichte): Flüstern bis voll ----------
# delivery -> (Intensität, Pause danach, Lautstärke dB). Flüstern kann Chatterbox nicht: wird nachträglich umgerechnet.
DELIVERY = {"whisper": (1, 0.55, -4.0), "low": (1, 0.45, -2.0), "normal": (None, None, 0.0), "loud": (4, 0.35, 2.0)}  # (Intensität, Pause, dB); Pausen 23.12. kürzer: Tempo


def whisperize(w: np.ndarray, sr: int, dry: float = 0.15) -> np.ndarray:
    """Flüstern: Klangfarbe (Spektral-Hülle) behalten, Stimmton durch Rauschen ersetzen (Zufallsphase), Tiefen raus"""
    from scipy.signal import stft, istft, butter, sosfilt
    from scipy.ndimage import uniform_filter1d
    _, _, Z = stft(w, sr, nperseg=1024, noverlap=768)
    env_ = uniform_filter1d(np.abs(Z), 7, axis=0)  # Obertöne glätten -> nur die Hülle (Vokalfarbe) bleibt
    ph = np.exp(2j * np.pi * np.random.default_rng(len(w)).random(Z.shape))
    _, x = istft(env_ * ph, sr, nperseg=1024, noverlap=768)
    x = sosfilt(butter(2, 300, "highpass", fs=sr, output="sos"), x[: len(w)])
    x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * np.sqrt(np.mean(w ** 2))
    return ((1 - dry) * x + dry * w).astype(np.float32)


def render(model, asr, beats: list[dict], ref, lang: str, boost: int, human: bool = False):
    sr = model.sr
    audio, words, t = [], [], 0.0
    for n_b, b in enumerate(beats):
        tense = b.get("delivery") in ("low", "whisper")
        if human and not b.get("fast") and ((n_b == 0 and (tense or not b.get("story"))) or (b.get("mood") == "down" and not b.get("story"))):  # Atemzug vor dem Satzblock, vor schlechten Nachrichten, vor leisen Spannungssätzen (Story: kurze Szenen, sonst zu langsam)
            br = breath(sr, seed=n_b + len(b["text"])) * 10 ** (-30 / 20) / 0.3
            audio.append(br); t += len(br) / sr
        text = spell_numbers(b["text"], lang)
        dl = DELIVERY.get(b.get("delivery", "normal"), DELIVERY["normal"])
        if dl[0] is not None:
            b["i"] = dl[0]
        # Deutsch (Multilingual) wird ab exaggeration ~0.7 undeutlich und erfindet Wörter: 2 Stufen ruhiger (Test 09.12.2026)
        ex, cfg = KNOBS[max(1, min(6, b.get("i", 2) + boost - (2 if lang != "en" else 0)))]
        if lang != "en" and ref:
            cfg = CFG_X  # englische Vorlage für andere Sprache: cfg 0 = kein englischer Akzent (Chatterbox-README)
        if human:
            cfg = max(0.2, cfg - (0.15 if b.get("mood") == "down" else 0.08))  # weniger cfg = ruhigeres, bewussteres Tempo (Chatterbox-Tipp)
        best, lead = None, False
        for k in range(TRIES):
            torch.manual_seed(7 + k)
            kw = {"language_id": lang} if lang != "en" else {}
            # Vorlauf: fehlte im letzten Versuch das erste Wort ("Glue." kam als "Blue"), "Then:" davor sprechen; der Kopfschnitt unten nimmt es wieder weg
            w = model.generate(("Then: " if lead and lang == "en" else "") + text, audio_prompt_path=b.get("ref") or ref, exaggeration=ex, cfg_weight=cfg, **kw).squeeze(0).cpu().numpy()
            w = trim(w, sr)
            ws, heard = listen(asr, w, sr, lang)
            w, ws = cut_tail(w, sr, ws, spell_numbers(text, lang))
            want = norm_words(spell_numbers(text, lang))
            if len(ws) > 1 and want and ws[0]["end"] - ws[0]["start"] < 0.6 and sim(ws[1]["word"], want[0]) > max(0.6, sim(ws[0]["word"], want[0])):
                # erfundene Silbe am Anfang ("Lee Tunisia", "oooh the"): nur schneiden, wenn erst das ZWEITE Wort zum Textanfang passt,
                # sonst ist es ein echtes, verhörtes erstes Wort ("Quit", "Glue", "A" wurden am 23.12. so abgeschnitten)
                lo, hi = int(ws[0]["end"] * sr), max(int(ws[0]["end"] * sr) + 1, int((ws[1]["start"] - 0.02) * sr))
                e = np.convolve(w[lo:hi] ** 2, np.ones(int(0.02 * sr)), "same") if hi - lo > int(0.02 * sr) else None
                c = lo + int(np.argmin(e)) if e is not None else max(0, int((ws[1]["start"] - 0.06) * sr))  # an der leisesten Stelle zwischen den Wörtern schneiden (sonst bleibt "Fn" vom Vorlauf)
                w, ws = w[c:].copy(), [{**x, "start": x["start"] - c / sr, "end": x["end"] - c / sr} for x in ws[1:]]
                w[: int(0.01 * sr)] *= np.linspace(0, 1, int(0.01 * sr))
            heard = " ".join(x["word"] for x in ws)
            hw = norm_words(spell_numbers(heard, lang))
            match = difflib.SequenceMatcher(None, norm_words(text), hw).ratio()  # Whisper schreibt Zahlen als Ziffern
            lead = bool(want) and want[0] not in hw[:2]  # erstes Wort nicht genau gehört ("blue" statt "glue"): nächster Versuch mit Vorlauf
            if any(x["end"] - x["start"] > 0.45 + 0.1 * len("".join(norm_words(x["word"]))) for x in ws[:-1]):
                match = min(match, MIN_MATCH - 0.01)  # Wort mitten im Satz viel zu lang: darin steckt eine erfundene Silbe ("Oh first", Grinch 23.12.)
            if not edges_ok(want, hw):
                match = min(match, MIN_MATCH - 0.01)  # erstes oder letztes Wort fehlt: neu sprechen, auch wenn der Rest passt (Grinch 23.12.)
            if best is None or match > best[0]:
                best = (match, w, ws, heard)
            if match >= MIN_MATCH:
                break
        match, w, ws, heard = best
        if match < MIN_MATCH:
            print(f"  WARNUNG ({match:.2f}): '{text}' klang wie '{heard.strip()}'")
        if b.get("delivery") == "whisper":
            w = whisperize(w, sr)  # erst nach der Whisper-Prüfung, die geflüsterte Fassung versteht ASR schlechter
        w = w * 10 ** (dl[2] / 20)
        who = {"who": b.get("who", "narrator")}  # Schnitt: wer spricht (narrator = Erzähler, sonst tim/bruno/pip mit Dialogzeile)
        words += [{**x, "start": round(t + x["start"], 3), "end": round(t + x["end"], 3), **who} for x in script_words(b["text"], ws, lang, len(w) / sr)]
        p = dl[1] if dl[1] is not None and b.get("delivery") != "normal" else b.get("pause", 0.25)
        if b.get("text", "").endswith(("...", "…")) or b.get("hold"):
            p = max(p, 0.8)  # Spannungspause bleibt lang, auch bei leiser Stufe
        pause = np.zeros(int((0.12 if b.get("fast") else p) * sr), dtype=np.float32)
        audio += [w, pause]
        b["match"] = round(match, 2)
        t += (len(w) + len(pause)) / sr
    a = np.concatenate(audio)
    if human:
        a = close_mic(a, sr)
        a = emphasize(a, sr, words, set().union(*(key_words(b["text"], lang) | set(b.get("keys", [])) for b in beats)))
    a = a / (np.sqrt(np.mean(a ** 2)) + 1e-9) * 10 ** (-19 / 20)  # gleiche Lautheit wie tts.py (RMS -19 dBFS)
    a = np.tanh(a * 1.3) / 1.3
    return a.astype(np.float32), words


VOICES = Path(__file__).resolve().parent / "voices"


def segment_beats(x, role: str, human: bool, lang: str) -> list[dict]:
    """ein Pipeline-Segment -> Beats. Text (alt), {"text", "story", "delivery", "line"} oder {"lines": [{"who", "text"}]} (Storytelling 21.12.)."""
    if isinstance(x, str):
        return auto_direct(x, role, human)
    story = bool(x.get("story") or x.get("lines"))
    lines = list(x.get("lines") or [])
    if x.get("text"):
        lines.insert(0, {"who": "narrator", "text": x["text"], "delivery": x.get("delivery")})
    if x.get("line"):
        lines.append(x["line"])
    beats = []
    for ln in lines:
        who = ln.get("who") or "narrator"
        ref = VOICES / f"{who}-ref{'' if lang == 'en' else '-' + lang}.wav"
        for b in auto_direct(ln["text"], role, human, story):
            b["who"] = who
            if who in ("bruno", "pip") and ref.exists():
                b["ref"] = str(ref)
            # Rollen-Ton: Figuren spielen (eine Stufe mehr als der Erzähler), Bruno laut und groß
            if who != "narrator":
                b["i"] = min(4, b["i"] + 1)
            if x.get("keys"):
                b["keys"] = [k for k in x["keys"]]  # Schlüsselwörter aus der Einblendung (caption) zusätzlich betonen
            if story:
                b["story"] = True
            dlv = ln.get("delivery") or (x.get("delivery") if who == "narrator" else None)  # Szenen-Stufe gilt für den Erzähler, Figuren spielen normal
            if dlv:
                b["delivery"] = dlv
            beats.append(b)
        if beats and who != (lines[lines.index(ln) + 1].get("who") if lines.index(ln) + 1 < len(lines) else who):
            beats[-1]["pause"] = max(beats[-1]["pause"], 0.3)  # Sprecherwechsel: kurz Luft
    if beats and x.get("pre_turn"):
        beats[-1]["hold"] = True  # lange Pause vor der Wende (nächste Szene ist turn/twist)
    if x.get("fast"):
        for b in beats:
            b["fast"] = True  # Roulette: knapp, ohne Atem, kurze Pausen
    return beats


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("script")
    ap.add_argument("--ref")
    ap.add_argument("--lang", default="en")
    ap.add_argument("--boost", type=int, default=0)
    ap.add_argument("--asr", default=None, help="Whisper-Modell für die Prüfung (Standard: base für en, small sonst); small erkennt erfundene Silben besser, ist aber ~3x langsamer")
    ap.add_argument("--cfg-x", type=float, default=0.0, help="cfg_weight bei fremdsprachiger Vorlage")
    ap.add_argument("--human", action=argparse.BooleanOptionalAction, default=True, help="menschlicher: Stimmung je Satz, Atem, Nahbesprechung, Betonung (Standard seit 18.12., ofix); --no-human = alte Stimme")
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
    asr = whisper.load_model(a.asr or ("base" if a.lang == "en" else "small"), device="cpu")  # GPU (4 GB) ist mit Chatterbox voll; "base" versteht Deutsch zu schlecht

    src = Path(a.script)
    data = json.loads(src.read_text(encoding="utf-8")) if src.suffix == ".json" and src.exists() else a.script
    if isinstance(data, list) and data and isinstance(data[0], (str, dict)) and not (isinstance(data[0], dict) and "i" in data[0]):
        # Pipeline-Segmente: Hook, Szenen, Outro. Text oder {"text", "delivery", "line": {"who", "text"}} (Storytelling, 21.12.)
        jobs = [(f"seg-{i}", segment_beats(x, "hook" if i == 0 else "outro" if i == len(data) - 1 else "scene", a.human, a.lang)) for i, x in enumerate(data)]
    else:
        jobs = [("voice", data if isinstance(data, list) else auto_direct(data, human=a.human))]

    texts = [json.dumps(x, ensure_ascii=False, sort_keys=True) if isinstance(x, dict) else x for x in data] if jobs and jobs[0][0].startswith("seg-") else [None] * len(jobs)
    for n, ((name, beats), text) in enumerate(zip(jobs, texts)):
        meta_p = out / ("words.json" if name == "voice" else f"{name}.json")
        # Zwischenstand: fertiger Satz mit gleichem Text bleibt (Fehlerbehebung spricht nur Neues/Geändertes)
        if text and meta_p.exists() and (out / f"{name}.wav").exists() and json.loads(meta_p.read_text(encoding="utf-8")).get("text") == text:
            print(name, "schon gesprochen, bleibt"); continue
        wav, words = render(model, asr, beats, a.ref, a.lang, a.boost, a.human)
        mx = data[n].get("max") if name.startswith("seg-") and isinstance(data[n], dict) else None
        if mx and len(wav) / model.sr > mx:  # Roulette: feste Länge, sonst etwas schneller sprechen (höchstens 1,25x, klingt noch natürlich)
            r = min(1.25, len(wav) / model.sr / mx)
            print(f"  {name}: {len(wav) / model.sr:.2f} s > {mx} s, {r:.2f}x schneller")
            wav = librosa.effects.time_stretch(wav, rate=r).astype(np.float32)
            words = [{**w, "start": round(w["start"] / r, 3), "end": round(w["end"] / r, 3)} for w in words]
            if len(wav) / model.sr > mx + 0.05:
                print(f"  WARNUNG: {name} bleibt {len(wav) / model.sr:.2f} s (Ziel {mx} s): Text kürzen (Roulette: spin ca. 7 Wörter, reveal ca. 3)")
        sf.write(out / f"{name}.wav", wav, model.sr)
        meta = {"file": f"{name}.wav", "voice": "chatterbox" + ("" if a.lang == "en" else "-mtl") + (f":{Path(a.ref).name}" if a.ref else ""),
                "lang": a.lang, "boost": a.boost, "human": a.human, "text": text, "duration": round(len(wav) / model.sr, 3), "beats": beats, "words": words}
        meta_p.write_text(json.dumps(meta, indent=1, ensure_ascii=False), encoding="utf-8")
        print(name, f"{meta['duration']:.1f} s", "Treffer", min((b["match"] for b in beats), default=1))


if __name__ == "__main__":
    assert spell_numbers("$250,000 and $9 million in 1975, 55 days", "en") == "two hundred and fifty thousand dollars and nine million dollars in nineteen seventy-five, fifty-five days", spell_numbers("$250,000 and $9 million in 1975, 55 days", "en")
    sb = segment_beats({"lines": [{"who": "narrator", "text": "Take one."}, {"who": "bruno", "text": "Hyah! Hyah!"}, {"who": "narrator", "text": "The blade twirls. So does Ford's stomach."}]}, "scene", True, "en")
    assert [b["who"] for b in sb] == ["narrator", "bruno", "narrator", "narrator"] and sb[1].get("ref", "").endswith("bruno-ref.wav"), sb
    sw = script_words("Your paycheck: twenty million dollars. For one green role!", [{"word": " Your", "start": 0.0, "end": 0.2}, {"word": " paycheck,", "start": 0.2, "end": 0.6}, {"word": " $20", "start": 0.7, "end": 1.0}, {"word": " million.", "start": 1.0, "end": 1.4}, {"word": " for", "start": 1.6, "end": 1.7}, {"word": " one", "start": 1.7, "end": 1.9}, {"word": " green", "start": 1.9, "end": 2.2}, {"word": " roll.", "start": 2.2, "end": 2.6}], "en", 2.8)
    assert [x["word"] for x in sw] == "Your paycheck: twenty million dollars. For one green role!".split() and sw[-1]["start"] >= 2.2 and sw[2]["start"] == 0.7, sw
    assert edges_ok(["quit", "on", "monday"], ["quick", "on", "monday"]) and not edges_ok(["quit", "on", "monday"], ["on", "monday"])
    d = auto_direct("Then the film came out. Despite five Oscar nominations, it lost $525,000 for its distributor, RKO!", human=True)
    assert [b["mood"] for b in d] == ["plain", "plain", "down"] and d[2]["text"].startswith("it lost"), d
    main()
