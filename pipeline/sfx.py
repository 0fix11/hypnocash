"""Soundeffekte und Musik selbst erzeugt (Synthese mit numpy): keine Lizenzfragen, 0 €, kein Download.

Aufruf: .venv-tts/Scripts/python pipeline/sfx.py   -> public/sfx/*.wav und public/music/<adventure|christmas>-<full|bed>.wav
"""
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 44100
rng = np.random.default_rng(7)  # fester Seed: gleiche Dateien bei jedem Lauf


def t_(sec: float) -> np.ndarray:
    return np.arange(int(sec * SR)) / SR


def env(n: int, attack: float = 0.005, decay: float = 8.0) -> np.ndarray:
    t = np.arange(n) / SR
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t * decay)


def lowpass(x: np.ndarray, cutoff) -> np.ndarray:
    """Einpoliger Tiefpass; cutoff (Hz) darf ein Array sein (Filter-Sweep)."""
    c = np.broadcast_to(np.asarray(cutoff, dtype=float), x.shape)
    a = 1 - np.exp(-2 * np.pi * c / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def sweep(f0: float, f1: float, sec: float, curve: float = 1.0) -> np.ndarray:
    """Sinus mit Tonhöhen-Verlauf f0 -> f1"""
    t = t_(sec)
    f = f0 + (f1 - f0) * (t / sec) ** curve
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def norm(x: np.ndarray, peak: float = 0.89) -> np.ndarray:
    x = x - np.mean(x)
    return (x / (np.max(np.abs(x)) + 1e-9) * peak).astype(np.float32)


def fade_edges(x: np.ndarray, ms: float = 4) -> np.ndarray:
    n = int(SR * ms / 1000)
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    return x


# ---------- Effekte ----------
def whoosh():
    sec = 0.42
    t = t_(sec)
    shape = np.sin(np.pi * (t / sec) ** 0.7) ** 2
    cut = 300 + 3500 * shape
    return lowpass(rng.standard_normal(len(t)), cut) * shape


def pop():
    s = sweep(1100, 260, 0.09, 0.4) * env(int(0.09 * SR), 0.001, 35)
    return np.concatenate([s, np.zeros(int(0.02 * SR))])


def boing():
    sec = 0.6
    t = t_(sec)
    f = 180 + 160 * (1 - np.exp(-t * 9)) + 40 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 3)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.004, 4.5)


def thump():
    sec = 0.35
    body = sweep(140, 45, sec, 0.5) * env(int(sec * SR), 0.002, 11)
    click = lowpass(rng.standard_normal(int(sec * SR)), 1800) * env(int(sec * SR), 0.001, 60)
    return body + 0.35 * click


def boom():
    sec = 1.3
    n = int(sec * SR)
    body = sweep(90, 32, sec, 0.4) * env(n, 0.003, 3.2)
    noise = lowpass(rng.standard_normal(n), 900) * env(n, 0.002, 5)
    return body + 0.6 * noise


def bubbles():
    out = np.zeros(int(0.9 * SR))
    for k in range(9):
        start = int(rng.uniform(0, 0.7) * SR)
        f0 = rng.uniform(300, 700)
        b = sweep(f0, f0 * 2.2, 0.07, 2) * env(int(0.07 * SR), 0.002, 30)
        out[start:start + len(b)] += b * rng.uniform(0.5, 1)
    return out


def rattle():
    out = np.zeros(int(0.5 * SR))
    for k in range(22):
        s = int(k * 0.021 * SR)
        c = lowpass(rng.standard_normal(int(0.012 * SR)), 4000) * env(int(0.012 * SR), 0.0005, 300)
        out[s:s + len(c)] += c * (1 - k / 26)
    return out


def swirl():
    sec = 0.55
    t = t_(sec)
    f = 400 + 500 * np.sin(np.pi * t / sec)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * t)) * np.sin(np.pi * t / sec)


def bell(freq: float, sec: float) -> np.ndarray:
    t = t_(sec)
    tone = sum(a * np.sin(2 * np.pi * freq * m * t) for m, a in [(1, 1), (2, 0.4), (3, 0.2), (4.2, 0.1)])
    return tone * env(len(t), 0.003, 3.5)


def tada():
    out = np.zeros(int(1.4 * SR))
    for i, f in enumerate([523.25, 659.25, 783.99, 1046.5]):  # C-Dur Arpeggio
        b = bell(f, 1.4 - i * 0.07)
        s = int(i * 0.07 * SR)
        out[s:s + len(b)] += b[: len(out) - s]
    return out


def sting():
    """dun-dun-DUN: drei tiefe Blech-Töne, Comic-Schreck"""
    out = np.zeros(int(1.3 * SR))
    for start, f, d in [(0.0, 147, 0.18), (0.22, 139, 0.18), (0.45, 110, 0.8)]:
        t = t_(d)
        saw = 2 * ((f * t) % 1) - 1
        tone = lowpass(saw, 900) * env(len(t), 0.01, 3 / d)
        s = int(start * SR)
        out[s:s + len(tone)] += tone
    return out


# Requisiten-Effekte (Home Alone, 10.12.): weich und kurz, damit sie unter der Stimme nicht stechen
def stamp():
    """Stempel: dumpfer Knall (tiefer Sinus-Fall + kurzer gedämpfter Holz-Anschlag)"""
    sec = 0.35
    body = sweep(140, 55, sec, 0.4) * env(int(sec * SR), 0.002, 16)
    knock = lowpass(rng.standard_normal(int(sec * SR)), 900) * env(int(sec * SR), 0.001, 60)
    return body + 0.6 * knock


def tear_off():
    """Papier reißen: knisterndes Rauschen (zufällige Fasern), wird zum Ende hin heller und reißt ab"""
    sec = 0.5
    t = t_(sec)
    crackle = (rng.random(len(t)) < 0.06) * rng.standard_normal(len(t))  # einzelne Faser-Knackser
    noise = rng.standard_normal(len(t)) * 0.4 + crackle * 3
    bright = noise - lowpass(noise, 900)  # Hochpass: Papier hat keine Tiefen
    shape = np.minimum(1, t / 0.05) * (0.6 + 0.4 * t / sec) * np.minimum(1, (sec - t) / 0.03)
    return lowpass(bright, 2500 + 4000 * t / sec) * shape


def swing():
    """Schwung am Seil: tiefes, breites Wusch hin und zurück (zwei Bögen, der zweite leiser)"""
    sec = 0.8
    t = t_(sec)
    arc = np.abs(np.sin(2 * np.pi * t / (2 * sec) * 2)) ** 2 * np.where(t < sec / 2, 1.0, 0.55)
    return lowpass(rng.standard_normal(len(t)), 150 + 1300 * arc) * arc


def fly():
    """Papier fliegt: schneller Whoosh mit Flattern (Blatt schlägt in der Luft)"""
    sec = 0.55
    t = t_(sec)
    shape = np.sin(np.pi * t / sec) ** 2
    flutter = 0.55 + 0.45 * np.sin(2 * np.pi * 22 * t) ** 2
    n = rng.standard_normal(len(t))
    return lowpass(n - lowpass(n, 500), 1200 + 3500 * shape) * shape * flutter


# Requisiten-Effekte (Toy Story 2, 10.12.): digital, aber weich
def delete():
    """Datei gelöscht: digitales Verpuffen, Ton fällt in Stufen (wie ein kleiner Computer) plus kurzer Luftstoß"""
    sec = 0.4
    t = t_(sec)
    f = 900 * (150 / 900) ** (np.floor(t / sec * 8) / 8)  # 8 Stufen abwärts
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * soft_env(len(t), 0.004, 5, 0.06)
    puff = lowpass(rng.standard_normal(len(t)), 1800) * env(len(t), 0.01, 14)
    return lowpass(tone, 3000) + 0.35 * puff


def vanish():
    """Zerfällt in Pixel: viele winzige Blips, werden seltener und tiefer"""
    sec = 0.8
    out = np.zeros(int(sec * SR))
    g = t_(0.012)
    for k in range(70):
        at = sec * (rng.random() ** 1.6) * 0.92  # dicht am Anfang, dünn am Ende
        f = rng.uniform(1500, 4200) * (1 - 0.5 * at / sec)
        blip = np.sin(2 * np.pi * f * g) * np.hanning(len(g)) * (1 - at / sec)
        i = int(at * SR)
        out[i:i + len(blip)] += blip
    return lowpass(out, 6000)


def wrap():
    """in eine Decke gewickelt: weiches Stoffrascheln, langsam an- und abschwellend"""
    sec = 0.8
    t = t_(sec)
    n = rng.standard_normal(len(t))
    am = lowpass(rng.random(len(t)), 25) * 2.2  # unruhiges Rascheln
    shape = np.sin(np.pi * t / sec) ** 1.5
    return lowpass(n - lowpass(n, 400), 2800) * am * shape


def drive():
    """Auto fährt vorsichtig: leises, tiefes Motorbrummen, schwillt an und ab (vorbeifahren)"""
    sec = 2.0
    t = t_(sec)
    f = 52 * (1 + 0.03 * np.sin(2 * np.pi * 0.7 * t)) * (1 + 0.08 * t / sec)
    ph = np.cumsum(f) / SR
    saw = 2 * (ph % 1) - 1
    shape = np.sin(np.pi * t / sec) ** 2
    return lowpass(saw * (1 + 0.2 * np.sin(2 * np.pi * 9 * t)), 260) * shape


# Requisiten-Effekte (Serie Dezember, 16.12.): Datei beginnt jeweils mit dem Ereignis, Versatz zum Stichwort steht in SoundLayer.tsx
def drop():
    """Sandsack landet auf dem Luftkissen: dumpfes Plumpsen, das Kissen federt nach, seitlich puffen Luftwolken"""
    sec = 0.8
    t = t_(sec)
    thud = sweep(110, 45, 0.35, 0.5) * env(int(0.35 * SR), 0.003, 9)
    bounce = np.sin(2 * np.pi * 70 * t) * np.exp(-t * 6) * np.sin(2 * np.pi * 3 * t) ** 2 * 0.5  # Nachfedern
    puff = lowpass(rng.standard_normal(len(t)), 1400) * np.exp(-((t - 0.12) / 0.12) ** 2) * 0.6
    out = bounce + puff
    out[: len(thud)] += thud
    return out


def switch_on():
    """alter Röhrenfernseher geht an: Klack, Brummen steigt, kurzes Rauschen, dann Ton da"""
    sec = 0.9
    t = t_(sec)
    click = lowpass(rng.standard_normal(len(t)), 2500) * env(len(t), 0.0005, 160)
    hum = (np.sin(2 * np.pi * 100 * t) + 0.4 * np.sin(2 * np.pi * 200 * t)) * np.minimum(1, t / 0.25) * np.minimum(1, (sec - t) / 0.3) * 0.25
    static = rng.standard_normal(len(t))
    static = (static - lowpass(static, 1500)) * np.exp(-((t - 0.3) / 0.12) ** 2) * 0.35
    return click + hum + static


def slam():
    """dickes Buch klappt zu: Luftzug, harter Holz-/Papier-Schlag, Staub rieselt"""
    sec = 0.9
    t = t_(sec)
    hit = sweep(150, 60, 0.25, 0.4) * env(int(0.25 * SR), 0.001, 18)
    slap = lowpass(rng.standard_normal(int(0.08 * SR)), 2200) * env(int(0.08 * SR), 0.0005, 70)
    dust = rng.standard_normal(len(t))
    dust = lowpass(dust - lowpass(dust, 800), 3500) * np.exp(-t * 4) * np.minimum(1, t / 0.06) * 0.15
    out = dust
    out[: len(hit)] += hit
    out[: len(slap)] += slap * 0.8
    return out


def count():
    """Stoppuhr rast: Ticken wird immer schneller, nach 2 s (Frame 60) klingelt sie"""
    sec = 3.0
    out = np.zeros(int(sec * SR))
    tt = 0.0
    while tt < 2.0:
        tk = tick(2600, 0.04) * (0.5 + 0.3 * tt / 2)
        i = int(tt * SR)
        out[i:i + len(tk)] += tk
        tt += 0.25 * (1 - tt / 2.25)  # Abstand schrumpft
    ring = np.zeros(int(1.0 * SR))
    for k in range(10):  # Klingel: schnelle Schläge auf einer Glocke
        b = bell(2100, 0.25) * (1 - k / 12)
        j = int(k * 0.07 * SR)
        ring[j:j + len(b)] += b[: len(ring) - j]
    out[int(2.0 * SR):] += ring * 0.5
    return out


def clink(f: float) -> np.ndarray:
    """Metallteil rastet ein: kurzer, unharmonischer Klang mit Klick"""
    t = t_(0.18)
    x = sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, d in ((1, 30), (2.76, 45), (5.4, 70)))
    return lowpass(x, 5000) * env(len(t), 0.0008, 25) + lowpass(rng.standard_normal(len(t)), 3000) * env(len(t), 0.0005, 200) * 0.4


def assemble():
    """6 Rüstungsteile fliegen heran und rasten ein, dann geht das Brustlicht an (Aufladen + heller Ton)"""
    sec = 2.6
    out = np.zeros(int(sec * SR))
    for k in range(6):  # alle ~8 Frames ein Teil
        at = 0.18 + k * 0.27  # Datei startet 0.18 s vor dem ersten Einrasten (Anflug)
        w = whoosh()[-int(0.15 * SR):] * 0.25  # kurzer Anflug
        c = clink(900 + 120 * k)
        i = int(at * SR)
        out[i - len(w):i] += w
        out[i:i + len(c)] += c
    t = t_(0.7)
    power = sweep(300, 1200, 0.7, 0.7) * np.minimum(1, t / 0.4) * np.exp(-np.maximum(0, t - 0.5) * 8) * 0.35
    i = int(1.85 * SR)
    out[i:i + len(power)] += power
    return out


def spray():
    """Kunstschnee-Maschine: rattert an, dann weiches Zischen, das ausklingt"""
    sec = 2.0
    t = t_(sec)
    rattle_ = lowpass(rng.standard_normal(len(t)), 900) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 18 * t))) * np.exp(-t * 2.5)
    hiss = rng.standard_normal(len(t))
    hiss = lowpass(hiss - lowpass(hiss, 1200), 6000) * np.minimum(1, t / 0.3) * np.minimum(1, (sec - t) / 0.8)
    return 0.6 * rattle_ + 0.4 * hiss


def spill():
    """Flocken rieseln aus der Packung und knirschen: viele kleine Knackser, dichter in der Mitte"""
    sec = 1.0
    t = t_(sec)
    dens = 0.02 + 0.08 * np.sin(np.pi * t / sec) ** 2
    crackle = (rng.random(len(t)) < dens) * rng.standard_normal(len(t))
    x = lowpass(crackle - lowpass(crackle, 700), 5000)
    return x * 2.5 + lowpass(rng.standard_normal(len(t)), 2500) * np.sin(np.pi * t / sec) ** 2 * 0.08

def coins():
    """Münzen klimpern aus dem Geldsack: 9 helle, kurze Metallklänge, unregelmäßig"""
    sec = 1.0
    out = np.zeros(int(sec * SR))
    t = t_(0.25)
    for k in range(9):
        f = rng.uniform(2800, 4200)
        c = sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, d in ((1, 18), (1.47, 25), (2.09, 35))) * (1 - k / 12) / 3
        i = int((k * 0.08 + rng.uniform(0, 0.04)) * SR)
        out[i:i + len(c)] += c[: len(out) - i]
    return lowpass(out, 7000)


# Spannungs-Geräusche (Storytelling, 21.12.): für "Geräusch-Sätze" (story.scenes[].sounds), mit viel Hall = Raum/Draußen
def _hall(x, wet=0.4, sec=2.4):
    return x + wet * np.convolve(x, reverb_ir(sec))[: len(x)]


def bells():
    """schwere Kuhglocken im Sturm: blecherne, unharmonische Schläge, unregelmäßig, mit Hall"""
    sec = 2.6
    out = np.zeros(int(sec * SR))
    t = t_(0.9)
    for k, at in enumerate((0.0, 0.42, 0.7, 1.15, 1.5)):
        f = 420 * (1 + 0.04 * rng.standard_normal())
        x = sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, d in ((1, 5), (1.52, 6), (2.31, 9), (3.4, 14))) / 3
        x = x + lowpass(rng.standard_normal(len(t)), 3000) * env(len(t), 0.0005, 90) * 0.5  # Klöppel
        i = int(at * SR)
        out[i:i + len(x)] += x[: len(out) - i] * (1 - 0.12 * k)
    return _hall(out, 0.5)


def knock():
    """drei Schläge an eine Holztür: dumpf, mit Holzresonanz"""
    sec = 1.4
    out = np.zeros(int(sec * SR))
    for at in (0.0, 0.33, 0.66):
        h = sweep(180, 110, 0.12, 0.5) * env(int(0.12 * SR), 0.0008, 40) + lowpass(rng.standard_normal(int(0.12 * SR)), 1200) * env(int(0.12 * SR), 0.0005, 120) * 0.6
        i = int(at * SR)
        out[i:i + len(h)] += h
    return _hall(out, 0.25, 1.2)


def chains():
    """Ketten rasseln: viele kleine Metall-Klicks in Wellen"""
    sec = 1.6
    out = np.zeros(int(sec * SR))
    for k in range(60):
        at = rng.random() * (sec - 0.1)
        wave = np.sin(np.pi * at / sec) ** 1.5
        c = clink(rng.uniform(1800, 3600)) * 0.35 * wave
        i = int(at * SR)
        out[i:i + len(c)] += c[: len(out) - i]
    return _hall(out, 0.3)


def wind():
    """Sturm: tiefes Rauschen, das langsam an- und abschwillt und pfeift"""
    sec = 3.5
    t = t_(sec)
    gust = 0.5 + 0.5 * np.sin(2 * np.pi * 0.35 * t) * np.sin(2 * np.pi * 0.13 * t + 1)
    n = rng.standard_normal(len(t))
    body = lowpass(n, 300 + 700 * gust)
    whistle = lowpass(n - lowpass(n, 900), 1400) * gust ** 2 * 0.3
    return (body + whistle) * np.minimum(1, t / 0.6) * np.minimum(1, (sec - t) / 0.8)


def door():
    """Tür knarrt auf und fällt zu"""
    sec = 1.6
    t = t_(1.0)
    f = 180 + 120 * np.sin(2 * np.pi * 0.8 * t) + 40 * rng.standard_normal(len(t)).cumsum() / 400
    creak = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.5 + 0.5 * (rng.random(len(t)) < 0.3))
    creak = lowpass(creak, 1500) * np.sin(np.pi * t) ** 2 * 0.35
    out = np.zeros(int(sec * SR))
    out[: len(creak)] += creak
    s2 = slam()[: int(0.5 * SR)]
    out[int(1.05 * SR): int(1.05 * SR) + len(s2)] += s2
    return _hall(out, 0.3, 1.5)


def glass():
    """Glas klirrt und zerbricht: heller Schlag, dann viele Splitter"""
    sec = 1.4
    out = np.zeros(int(sec * SR))
    hit = lowpass(rng.standard_normal(int(0.05 * SR)), 6000) * env(int(0.05 * SR), 0.0003, 80)
    out[: len(hit)] += hit
    t = t_(0.3)
    for k in range(45):
        at = 0.02 + rng.random() ** 2 * 1.1
        f = rng.uniform(3000, 8000)
        sp = np.sin(2 * np.pi * f * t) * np.exp(-t * rng.uniform(20, 60)) * (1 - at / 1.2) * 0.4
        i = int(at * SR)
        out[i:i + len(sp)] += sp[: len(out) - i]
    return _hall(out, 0.3, 1.5)


def heartbeat():
    """Herzschlag: zwei dumpfe Schläge (lub-dub), dreimal, wird etwas schneller"""
    sec = 2.4
    out = np.zeros(int(sec * SR))
    at = 0.0
    for k in range(3):
        for off, g in ((0, 1.0), (0.18, 0.7)):
            b = sweep(60, 38, 0.18, 0.5) * env(int(0.18 * SR), 0.01, 18) * g
            i = int((at + off) * SR)
            out[i:i + len(b)] += b
        at += 0.85 - 0.1 * k
    return out


def lights_out():
    """Licht geht aus: Schalter-Klack, Brummen bricht ab, tiefer Abfall"""
    sec = 1.2
    t = t_(sec)
    click = lowpass(rng.standard_normal(len(t)), 3000) * env(len(t), 0.0003, 200)
    hum = np.sin(2 * np.pi * 100 * t) * 0.15 * (t < 0.02)
    drop = sweep(90, 30, sec, 0.5) * np.exp(-t * 3) * np.minimum(1, t / 0.03) * 0.6
    return click + hum + drop



def gunshot():
    """Revolverschuss: harter Knall, kurzer Nachhall draußen (Film-Duell), ohne zu verzerren"""
    sec = 1.6
    t = t_(sec)
    crack = lowpass(rng.standard_normal(len(t)), 5000) * env(len(t), 0.0002, 60)
    boom_ = sweep(120, 40, 0.4, 0.4) * env(int(0.4 * SR), 0.001, 9)
    out = crack * 0.9
    out[: len(boom_)] += boom_ * 0.8
    return _hall(out, 0.45, 2.0)


def crowd():
    """Menge raunt/lacht: viele leise, gefilterte Stimm-Formanten, schwillt an und ab"""
    sec = 2.5
    t = t_(sec)
    out = np.zeros(len(t))
    for k in range(14):
        f0 = rng.uniform(110, 260)
        ph = np.cumsum(f0 * (1 + 0.05 * np.sin(2 * np.pi * rng.uniform(2, 5) * t))) / SR
        voice_ = lowpass(np.sign(np.sin(2 * np.pi * ph)), rng.uniform(700, 1600))
        out += voice_ * (0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(1.5, 4) * t + rng.uniform(0, 6))) ** 2
    shape = np.sin(np.pi * t / sec) ** 1.2
    return _hall(out / 14 * shape + lowpass(rng.standard_normal(len(t)), 2000) * shape * 0.05, 0.4)



# Film-Geräusche (22.12., Elf, Weihnachtsfilme): alles selbst erzeugt
def traffic():
    """New Yorker Straße: Rauschen, ein Auto fährt vorbei, zwei Hupen"""
    sec = 3.5
    t = t_(sec)
    n = rng.standard_normal(len(t))
    bed = lowpass(n, 500) * 0.35
    pas = np.exp(-((t - 1.6) / 0.6) ** 2)  # Auto fährt vorbei
    car = lowpass(rng.standard_normal(len(t)), 300 + 900 * pas) * pas * 0.9
    out = bed + car
    for at, d in ((0.5, 0.35), (2.3, 0.15)):
        h = t_(d)
        tone = np.sign(np.sin(2 * np.pi * 410 * h)) + np.sign(np.sin(2 * np.pi * 520 * h))
        tone = lowpass(tone, 2200) * np.minimum(1, h / 0.01) * np.minimum(1, (d - h) / 0.02) * 0.35
        i = int(at * SR)
        out[i:i + len(tone)] += tone
    return _hall(out, 0.25, 1.5)


def burp():
    """langer Cartoon-Rülpser: tiefer, rauer Ton, der wackelt und am Ende kippt"""
    sec = 1.6
    t = t_(sec)
    f = 95 - 20 * (t / sec) + 8 * np.sin(2 * np.pi * 3.5 * t) + 4 * rng.standard_normal(len(t)).cumsum() / 300
    ph = np.cumsum(f) / SR
    saw = 2 * (ph % 1) - 1
    rough = 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 27 * t))  # Knarren (Stimmbänder flattern)
    shape = np.minimum(1, t / 0.05) * np.minimum(1, (sec - t) / 0.15) * (1 - 0.3 * t / sec)
    return lowpass(saw * rough, 900) * shape


def camera():
    """Filmklappe "klack", danach surrt die Kamera (Filmtransport ratternd)"""
    sec = 1.8
    out = np.zeros(int(sec * SR))
    clack = lowpass(rng.standard_normal(int(0.06 * SR)), 4500) * env(int(0.06 * SR), 0.0002, 70)
    clack[: int(0.02 * SR)] += sweep(900, 400, 0.02) * 0.6
    out[: len(clack)] += clack
    t = t_(1.3)
    whir = (np.sin(2 * np.pi * 24 * t) > 0.6) * lowpass(rng.standard_normal(len(t)), 3000) * 0.25 + np.sin(2 * np.pi * 120 * t) * 0.05
    whir *= np.minimum(1, t / 0.2) * np.minimum(1, (1.3 - t) / 0.2)
    out[int(0.4 * SR): int(0.4 * SR) + len(whir)] += whir
    return _hall(out, 0.2, 1.0)


def phone():
    """altes Telefon mit Glocken: Klöppel schlägt schnell zwischen zwei Glocken, zweimal"""
    sec = 2.8
    out = np.zeros(int(sec * SR))
    t = t_(1.0)
    bell = sum(np.sin(2 * np.pi * f * t) * g for f, g in ((1450, 1), (1460 * 2.7, 0.3), (1100, 0.6)))
    strike = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 20 * t))
    ring = bell * strike * np.minimum(1, t / 0.01) * np.minimum(1, (1.0 - t) / 0.08) * 0.35
    for at in (0.0, 1.6):
        i = int(at * SR)
        out[i:i + len(ring)] += ring[: len(out) - i]
    return _hall(out, 0.25, 1.2)


def crickets():
    """Grillen in der Nacht: zwei Grillen zirpen versetzt, leises Nachtrauschen"""
    sec = 3.5
    t = t_(sec)
    out = lowpass(rng.standard_normal(len(t)), 400) * 0.03
    for f, off, rate in ((4600, 0.0, 0.55), (4200, 0.27, 0.62)):
        at = off
        while at < sec - 0.2:
            for k in range(3):  # ein Zirp = 3 schnelle Pulse
                h = t_(0.025)
                p_ = np.sin(2 * np.pi * f * h) * np.sin(np.pi * h / 0.025) * 0.25
                i = int((at + k * 0.04) * SR)
                out[i:i + len(p_)] += p_
            at += rate
    return out


def train():
    """Dampfzug: Pfiff (Akkord mit Luft) und rhythmisches Tschuk-Tschuk mit Schienenklacken"""
    sec = 3.5
    t = t_(sec)
    out = np.zeros(len(t))
    w = t_(1.3)
    wh = sum(np.sin(2 * np.pi * f * w) for f in (440, 554, 659)) / 3
    wh = (wh * 0.8 + lowpass(rng.standard_normal(len(w)), 3000) * 0.25) * np.minimum(1, w / 0.15) * np.minimum(1, (1.3 - w) / 0.3) * 0.5
    out[: len(w)] += wh
    at = 0.2
    while at < sec - 0.2:
        ch = lowpass(rng.standard_normal(int(0.12 * SR)), 1800) * env(int(0.12 * SR), 0.005, 25) * 0.5
        i = int(at * SR)
        out[i:i + len(ch)] += ch
        at += 0.24
    for at in np.arange(0.4, sec - 0.3, 0.96):
        for d in (0, 0.12):
            c = clink(900) * 0.4
            i = int((at + d) * SR)
            out[i:i + len(c)] += c[: len(out) - i]
    return _hall(out, 0.3, 1.8)


def ice():
    """Eis knackt: scharfe Risse, dann knisternd, ein tiefes Ächzen darunter"""
    sec = 1.6
    out = np.zeros(int(sec * SR))
    t = t_(sec)
    out += sweep(70, 45, sec, 0.5) * np.sin(np.pi * t / sec) * 0.25  # Ächzen
    for k in range(30):
        at = rng.random() ** 1.5 * (sec - 0.1)
        n_ = int(rng.uniform(0.004, 0.02) * SR)
        c = (rng.standard_normal(n_) - lowpass(rng.standard_normal(n_), 1500)) * env(n_, 0.0002, rng.uniform(150, 400)) * rng.uniform(0.3, 1.0)
        i = int(at * SR)
        out[i:i + len(c)] += c
    return _hall(out, 0.35, 1.5)


def steps_snow():
    """vier Schritte im Schnee: weiches Knirschen"""
    sec = 2.4
    out = np.zeros(int(sec * SR))
    for k in range(4):
        n_ = int(0.28 * SR)
        grain = (rng.random(n_) < 0.08) * rng.standard_normal(n_)
        c = lowpass(grain + rng.standard_normal(n_) * 0.15, 2600) * np.sin(np.pi * np.arange(n_) / n_) ** 0.7
        i = int((0.05 + k * 0.55) * SR)
        out[i:i + n_] += c * (0.9 if k % 2 else 1.0)
    return out


def riser():
    """Steigerung (Spannung 23.12.): tiefe Fläche steigt in 4 s eine Quinte, Rauschen öffnet sich, wird lauter, endet hart (Musik fällt danach weg)"""
    sec = 4.0
    n_ = int(sec * SR)
    x = np.arange(n_) / n_
    tone = sum(sweep(f, f * 1.5, sec, 1.6) / (k + 1) for k, f in enumerate((55, 82.5, 110.3)))
    air = lowpass(rng.standard_normal(n_), 300 + 5000 * x ** 2) * 0.5
    return (tone * 0.6 + air) * x ** 2.2



# ---------- Musik (Brief: agents/music-brief.md): "Soft Secret", 90 BPM, d-Moll mit Septimen, 16 Takte, nahtlos ----------
# ofix 09.12.: Musik "nicht so eckig" -> keine gezupften/harten Anschläge mehr, nur runde Klänge (E-Piano, Fläche, Sinus-Bass, Mallet).
# Zwei Spuren gleicher Länge: "full" (mit Mallet-Motiv) und "bed" (ohne Motiv, läuft im Video).
BPM = 90
BEAT = 60 / BPM
midi = lambda m: 440 * 2 ** ((m - 69) / 12)


def soft_env(n: int, attack: float, decay: float, release: float = 0.08) -> np.ndarray:
    t = np.arange(n) / SR
    e = np.minimum(1, t / attack) * np.exp(-t * decay)
    r = int(release * SR)
    e[-r:] *= np.linspace(1, 0, r) ** 2  # weiches Ende, kein Abriss
    return e


def epiano(freq: float, sec: float = 1.6) -> np.ndarray:
    """E-Piano (Rhodes-artig): Sinus mit kurzem Glanz-Oberton und leichtem Tremolo, weicher Anschlag"""
    t = t_(sec)
    x = np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * 2 * freq * t) * np.exp(-t * 4) + 0.06 * np.sin(2 * np.pi * 7 * freq * t) * np.exp(-t * 20)
    return lowpass(x * (1 + 0.12 * np.sin(2 * np.pi * 4.5 * t)), 2600) * soft_env(len(t), 0.012, 1.4)


def mallet(freq: float, sec: float = 1.4) -> np.ndarray:
    """weiches Marimba-/Vibrafon-Mallet für das Motiv: runder Grundton, Oberton klingt schnell weg"""
    t = t_(sec)
    x = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * 4 * freq * t) * np.exp(-t * 14)
    return x * (1 + 0.08 * np.sin(2 * np.pi * 5 * t)) * soft_env(len(t), 0.008, 2.2)


def bass(freq: float, sec: float) -> np.ndarray:
    """runder Sinus-Bass, gebunden (kein Zupfen)"""
    t = t_(sec)
    return (np.sin(2 * np.pi * freq * t) + 0.15 * np.sin(2 * np.pi * 2 * freq * t)) * soft_env(len(t), 0.03, 0.25, 0.15)


def pad(freqs: list[float], sec: float) -> np.ndarray:
    """warme Fläche: verstimmte Sägezähne, stark gefiltert, langsamer Einsatz und Ausklang"""
    t = t_(sec)
    out = np.zeros(len(t))
    for f in freqs:
        for d in (0.996, 1.0, 1.004):
            out += 2 * ((np.cumsum(np.full(len(t), f * d)) / SR) % 1) - 1
    shape = np.minimum(1, t / 0.9) * np.minimum(1, (sec - t) / 0.6)
    return lowpass(out, 700) * shape / len(freqs)


def reverb_ir(sec: float = 2.4, seed: int = 0) -> np.ndarray:
    r = np.random.default_rng(seed)
    t = t_(sec)
    ir = r.standard_normal(len(t)) * np.exp(-t / 0.6)
    ir[: int(0.02 * SR)] = 0  # Vorverzögerung
    return lowpass(ir, 3500) / np.sqrt(np.sum(ir ** 2))


def loop_reverb(x: np.ndarray, wet: float) -> np.ndarray:
    """Hall mit Faltung im Kreis: die Hallfahne am Loop-Ende klingt am Anfang weiter, kein Knacks beim Wiederholen"""
    out = np.empty_like(x)
    for ch in range(2):
        ir = np.zeros(len(x))
        h = reverb_ir(seed=ch)
        ir[: len(h)] = h
        out[:, ch] = x[:, ch] + wet * np.real(np.fft.ifft(np.fft.fft(x[:, ch]) * np.fft.fft(ir)))
    return out


# Akkorde mit Septimen (MIDI, Grundton zuerst): A-Teil Dm7 Bbmaj7 Gm7 A7, B-Teil Bbmaj7 Fmaj7 Gm7 A7
PROG = [[50, 53, 57, 60], [46, 50, 53, 57], [43, 46, 50, 53], [45, 49, 52, 55]] * 2 + [[46, 50, 53, 57], [41, 45, 48, 52], [43, 46, 50, 53], [45, 49, 52, 55]] * 2
# Motiv in Achteln (None = Pause), ruhiger als vorher: lange Töne statt Achtel-Ketten
MOTIF = [
    [69, None, 74, None, 77, None, 76, None], [74, None, None, None, None, None, 69, None],
    [70, None, 74, None, 72, None, 70, None], [69, None, None, None, None, None, None, None],
    [69, None, 74, None, 77, None, 79, None], [77, None, None, None, 74, None, None, None],
    [74, None, 70, None, 74, None, 76, None], [73, None, None, None, None, None, None, None],
    [77, None, None, 74, 81, None, None, None], [79, None, 77, None, 76, None, None, None],
    [74, None, None, 70, 77, None, None, None], [76, None, None, None, 73, None, None, None],
    [77, None, None, 74, 81, None, None, None], [79, None, 77, None, 76, None, None, None],
    [74, None, 77, None, 76, None, 74, None], [73, None, None, None, None, None, None, None],
]


def music():
    bars = len(PROG)
    n = int(bars * 4 * BEAT * SR)
    bed = np.zeros((n, 2))
    lead = np.zeros((n, 2))
    hum = np.random.default_rng(11)

    def add(buf, sig, at, pan=0.0, gain=1.0):
        s = int(at * SR) % n
        e = s + len(sig)
        for a, b2, off in ((s, min(e, n), 0), (0, max(0, e - n), n - s)):  # Überhang an den Anfang (nahtloser Loop)
            if b2 > a:
                buf[a:b2, 0] += sig[off:off + b2 - a] * gain * (1 - pan) / 2
                buf[a:b2, 1] += sig[off:off + b2 - a] * gain * (1 + pan) / 2

    for bar, ch in enumerate(PROG):
        B = bar >= 8
        t0 = bar * 4 * BEAT
        v = lambda: hum.uniform(0.8, 1.0)  # leichte Anschlags-Unterschiede
        # Bass: halbe Noten, Grundton und Quinte, gebunden
        root = ch[0] - 12
        for k, m in enumerate([root, root + 7]):
            add(bed, bass(midi(m), 2 * BEAT + 0.1) * 0.55, t0 + k * 2 * BEAT)
        # E-Piano: gebrochener Akkord in Achteln, aufwärts und zurück, Töne klingen ineinander
        arp = [ch[0], ch[1], ch[2], ch[3], ch[2], ch[1], ch[2], ch[3]]
        for k, m in enumerate(arp):
            add(bed, epiano(midi(m + 12)) * (0.22 if k % 2 == 0 else 0.15) * v(), t0 + k * BEAT / 2, pan=-0.3 + 0.6 * (k % 4) / 3)
        # Fläche: A-Teil leise, B-Teil etwas voller (Steigerung ohne Härte)
        add(bed, pad([midi(m) for m in ch], 4 * BEAT + 0.6), t0, gain=0.16 if B else 0.09)
        # Puls: nur ein sehr weicher, tiefer Kick auf 1 und 3, keine Becken, kein Shaker
        for b in (0, 2):
            add(bed, sweep(70, 42, 0.35, 0.5) * soft_env(int(0.35 * SR), 0.006, 9) * (0.5 if B else 0.35), t0 + b * BEAT)
        # Motiv (nur Spur "full"): Mallet
        for k, m in enumerate(MOTIF[bar]):
            if m is not None:
                add(lead, mallet(midi(m)) * 0.3 * v(), t0 + k * BEAT / 2, pan=0.15)
    bed, lead = loop_reverb(bed, 0.3), loop_reverb(lead, 0.4)
    return bed + lead, bed


def button():
    """Schlussakkord d-Moll (passt zur Musik): E-Piano-Akkord, Sinus-Bass, Mallet obendrauf, mit Hall, kein harter Anschlag"""
    sec = 3.0
    out = np.zeros(int(sec * SR))
    b = bass(midi(38), sec) * 0.9
    out[: len(b)] += b
    for i, m in enumerate((62, 65, 69, 72)):
        p = epiano(midi(m), sec - i * 0.03) * 0.35
        out[int(i * 0.03 * SR): int(i * 0.03 * SR) + len(p)] += p
    ml = mallet(midi(74), sec - 0.12) * 0.4
    out[int(0.12 * SR): int(0.12 * SR) + len(ml)] += ml
    wet = np.convolve(out, reverb_ir())[: len(out)]
    return (out + 0.35 * wet) * np.minimum(1, (sec - t_(sec)) / 0.5)


# ---------- Musik 2: "Tiptoe Christmas" (Home Alone, 10.12.): weihnachtlich-leicht, verschmitzt, C-Dur, 112 BPM, geswingt ----------
# Eigene Komposition, gleiche Bausteine wie oben (rund, nicht eckig): weiche Zupftöne statt hartem Pizzicato, Celesta-Motiv, leise Schellen.
X_BPM = 112
X_BEAT = 60 / X_BPM
# A-Teil: C A7 Dm7 G7 (klassische Weihnachts-Kadenz), B-Teil: F Fm6 C G7 (Moll-Subdominante = "verschneit")
X_PROG = [[48, 52, 55, 60], [45, 49, 52, 55], [50, 53, 57, 60], [43, 47, 50, 53]] * 2 + [[41, 45, 48, 53], [41, 44, 48, 50], [48, 52, 55, 60], [43, 47, 50, 53]] * 2
# Motiv: auf Zehenspitzen (kurze Töne, chromatische Nachbarn = verschmitzt)
X_MOTIF = [
    [72, None, 76, None, 79, None, 78, 79], [81, None, 79, None, 76, None, None, None],
    [74, None, 77, None, 81, None, 80, 81], [79, None, None, None, None, None, None, None],
    [72, None, 76, None, 79, None, 78, 79], [84, None, 81, None, 79, None, 76, None],
    [77, None, 76, None, 74, None, 71, None], [72, None, None, None, None, None, None, None],
    [77, None, 81, None, 84, None, None, None], [80, None, None, None, 77, None, None, None],
    [76, None, 79, None, 84, None, 83, 84], [86, None, None, None, 79, None, None, None],
    [77, None, 81, None, 84, None, None, None], [80, None, None, None, 77, None, None, None],
    [76, None, 79, None, 84, None, 83, 84], [74, None, 77, None, 79, None, None, None],
]


def soft_pluck(freq: float, sec: float = 0.5) -> np.ndarray:
    """weicher Zupfton (wie gedämpftes Pizzicato, aber ohne Kratzen): Sinus + Oberton, 4 ms Anschlag"""
    t = t_(sec)
    x = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * 2 * freq * t) * np.exp(-t * 12)
    return x * soft_env(len(t), 0.004, 6, 0.05)


def jingle(sec: float = 0.14) -> np.ndarray:
    """eine Schelle: mehrere hohe, unharmonische Teiltöne, klingen schnell aus"""
    t = t_(sec)
    x = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in rng.uniform(5200, 9800, 6))
    return x * soft_env(len(t), 0.002, 30, 0.03) / 6


def music_christmas():
    bars = len(X_PROG)
    n = int(bars * 4 * X_BEAT * SR)
    bed = np.zeros((n, 2))
    lead = np.zeros((n, 2))
    hum = np.random.default_rng(12)
    sw = lambda k: k * X_BEAT / 2 + (k % 2) * X_BEAT * 0.16  # Swing: Achtel auf "und" etwas später

    def add(buf, sig, at, pan=0.0, gain=1.0):
        s0 = int(at * SR) % n
        e = s0 + len(sig)
        for a, b2, off in ((s0, min(e, n), 0), (0, max(0, e - n), n - s0)):  # nahtloser Loop
            if b2 > a:
                buf[a:b2, 0] += sig[off:off + b2 - a] * gain * (1 - pan) / 2
                buf[a:b2, 1] += sig[off:off + b2 - a] * gain * (1 + pan) / 2

    for bar, ch in enumerate(X_PROG):
        B = bar >= 8
        t0 = bar * 4 * X_BEAT
        v = lambda: hum.uniform(0.8, 1.0)
        # Bass: Viertel, Grundton - Terz - Quinte - chromatisch zum nächsten Grundton ("Zehenspitzen")
        nxt = X_PROG[(bar + 1) % bars][0] - 12
        root = ch[0] - 12
        for k, m in enumerate([root, ch[1] - 12, ch[2] - 12, nxt + (1 if nxt < ch[2] - 12 else -1)]):
            add(bed, soft_pluck(midi(m), 0.6) * 0.6 * v(), t0 + k * X_BEAT)
        # Nachschläge auf 2 und 4: weicher Zupf-Akkord
        for b in (1, 3):
            for j, m in enumerate(ch[1:]):
                add(bed, soft_pluck(midi(m + 12), 0.3) * 0.12 * v(), t0 + b * X_BEAT + j * 0.006, pan=-0.35 + 0.35 * j)
        # Schellen: Achtel geswingt, leise, Betonung auf 2 und 4; im B-Teil etwas dichter
        for k in range(8):
            if B or k % 2 == 1 or k in (2, 6):
                add(bed, jingle() * (0.16 if k in (2, 6) else 0.09) * v(), t0 + sw(k), pan=0.4)
        # warme Fläche nur im B-Teil
        if B:
            add(bed, pad([midi(m) for m in ch], 4 * X_BEAT + 0.6), t0, gain=0.1)
        # Motiv (nur "full"): Celesta = Mallet eine Oktave höher
        for k, m in enumerate(X_MOTIF[bar]):
            if m is not None:
                add(lead, mallet(midi(m + 12), 1.0) * 0.22 * v(), t0 + sw(k), pan=0.15)
    bed, lead = loop_reverb(bed, 0.28), loop_reverb(lead, 0.4)
    return bed + lead, bed



# ---------- Musik 3: "Tick Tock Panic" (Toy Story 2, 10.12.): spannend, aber verschmitzt und leicht, a-Moll -> C-Dur, 120 BPM ----------
# Kein Loop-Teppich, sondern ein Bogen über 24 Takte (48 s): A ticken + Schleichen, B steigende Panik, C Erleichterung in Dur.
T_BPM = 120
T_BEAT = 60 / T_BPM
T_PROG = ([[45, 48, 52]] * 2 + [[45, 48, 52], [44, 47, 50]]) * 2 +          [[45, 48, 52], [46, 50, 53], [47, 50, 53], [48, 52, 55], [49, 52, 55], [50, 53, 57], [51, 54, 57], [52, 56, 59]] +          [[41, 45, 48], [43, 47, 50], [48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50], [48, 52, 55], [48, 52, 55]]
# Schleich-Motiv (A-Teil): kurze, chromatische Töne
T_SNEAK = [[69, None, 72, None, 71, None, 70, None], [69, None, None, None, 64, None, None, None]]
# Erleichterungs-Motiv (C-Teil): langsamer, steigend
T_RELIEF = [[72, None, None, None, 77, None, 76, None], [74, None, None, None, 71, None, None, None],
            [76, None, None, None, 79, None, 84, None], [81, None, None, None, None, None, None, None]]


def tick(f: float = 2400, sec: float = 0.05) -> np.ndarray:
    """weiches Uhr-Ticken: kurzer, gefilterter Holzklick"""
    t = t_(sec)
    return lowpass(np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t), 3500) * env(len(t), 0.0008, 120)


def music_tense():
    bars = len(T_PROG)
    n = int(bars * 4 * T_BEAT * SR)
    bed = np.zeros((n, 2))
    lead = np.zeros((n, 2))
    hum = np.random.default_rng(13)

    def add(buf, sig, at, pan=0.0, gain=1.0):
        s0 = int(at * SR) % n
        e = s0 + len(sig)
        for a, b2, off in ((s0, min(e, n), 0), (0, max(0, e - n), n - s0)):  # nahtlos, falls das Video länger ist
            if b2 > a:
                buf[a:b2, 0] += sig[off:off + b2 - a] * gain * (1 - pan) / 2
                buf[a:b2, 1] += sig[off:off + b2 - a] * gain * (1 + pan) / 2

    for bar, ch in enumerate(T_PROG):
        part = "A" if bar < 8 else "B" if bar < 16 else "C"
        t0 = bar * 4 * T_BEAT
        v = lambda: hum.uniform(0.8, 1.0)
        rise = (bar - 8) / 7 if part == "B" else 0  # 0..1 innerhalb der Panik
        root = ch[0] - 12
        if part in "AB":
            # Uhr: Tick-Tack auf Achteln, in der Panik Sechzehntel
            steps = 8 if part == "A" else 16
            for k in range(steps):
                add(bed, tick(2400 if k % 2 == 0 else 1700) * (0.25 + 0.1 * rise) * v(), t0 + k * 4 * T_BEAT / steps, pan=0.3 if k % 2 else -0.3)
            # Bass-Ostinato: weich gezupft, A Viertel, B Achtel (treibt)
            pat = [root, root, root + 7, root] if part == "A" else [root, root + 12, root, root + 12] * 2
            for k, m in enumerate(pat):
                add(bed, soft_pluck(midi(m), 0.35) * 0.55 * v(), t0 + k * 4 * T_BEAT / len(pat))
            # Fläche mit Zittern (Tremolo), in der Panik lauter
            fl = pad([midi(m) for m in ch], 4 * T_BEAT + 0.5)
            fl *= 1 + (0.5 * rise) * np.sin(2 * np.pi * 7 * t_(len(fl) / SR))
            add(bed, fl, t0, gain=0.08 + 0.12 * rise)
            if part == "B":  # weicher Puls auf jedem Schlag
                for b in range(4):
                    add(bed, sweep(75, 45, 0.3, 0.5) * soft_env(int(0.3 * SR), 0.005, 10) * (0.25 + 0.25 * rise), t0 + b * T_BEAT)
            if part == "A":  # Schleich-Motiv auf Zupftönen (nur "full")
                for k, m in enumerate(T_SNEAK[bar % 2]):
                    if m is not None:
                        add(lead, soft_pluck(midi(m), 0.3) * 0.25 * v(), t0 + k * T_BEAT / 2, pan=0.2)
        else:
            # Erleichterung: Uhr hört auf, E-Piano breit gebrochen, warmer Bass, Mallet-Motiv
            add(bed, bass(midi(root), 4 * T_BEAT + 0.1) * 0.5, t0)
            for k, m in enumerate([ch[0], ch[1], ch[2], ch[1] + 12, ch[2] + 12, ch[1] + 12, ch[2], ch[1]]):
                add(bed, epiano(midi(m + 12)) * 0.16 * v(), t0 + k * T_BEAT / 2, pan=-0.3 + 0.6 * (k % 4) / 3)
            add(bed, pad([midi(m) for m in ch], 4 * T_BEAT + 0.5), t0, gain=0.12)
            for k, m in enumerate(T_RELIEF[(bar - 16) % 4]):
                if m is not None:
                    add(lead, mallet(midi(m)) * 0.28 * v(), t0 + k * T_BEAT / 2, pan=0.15)
    bed, lead = loop_reverb(bed, 0.25), loop_reverb(lead, 0.35)
    return bed + lead, bed



# ---------- Musik 4: "Star Canvas" (Jodorowsky's Dune, 17.12.): Weltraum, groß, aber leise unter der Stimme, d-Moll, 80 BPM ----------
# Breite Flächen, tiefer Bordun, Glitzer-Arpeggio wie Sterne, weiche Pauken-Schwellungen; B-Teil mit warmem "Horn"-Chor. Eigene Synthese.
E_BPM = 80
E_BEAT = 60 / E_BPM
# A: Dm Bb F C (zweimal), B: Gm Bb Dm A (zweimal)
E_PROG = [[50, 57, 62, 65], [46, 53, 58, 62], [41, 53, 57, 60], [48, 55, 60, 64]] * 2 + [[43, 55, 58, 62], [46, 53, 58, 62], [50, 57, 62, 65], [45, 57, 61, 64]] * 2
# Hornmelodie (nur "full"), eine Note pro halbem Takt, None = halten/Pause
E_THEME = [[62, 69], [70, None], [65, 72], [67, None], [62, 69], [70, 74], [72, None], [67, None],
           [67, 70], [74, None], [69, 77], [76, None], [74, 79], [77, 74], [69, None], [73, None]]


def horn(freq: float, sec: float) -> np.ndarray:
    """warmer Blechbläser-Chor: verstimmte Sägezähne, dunkel gefiltert, langsamer Einsatz"""
    t = t_(sec)
    x = sum(2 * ((np.cumsum(np.full(len(t), freq * d)) / SR) % 1) - 1 for d in (0.997, 1.0, 1.003)) / 3
    shape = np.minimum(1, t / 0.35) * np.minimum(1, (sec - t) / 0.4)
    return lowpass(x, 650 + 350 * shape) * shape


def swell(sec: float = 2.0) -> np.ndarray:
    """weiche Pauken-Schwellung: tiefer Ton mit Rausch-Wirbel, schwillt an statt zu knallen"""
    t = t_(sec)
    shape = np.sin(np.pi * np.minimum(1, t / sec)) ** 2
    roll = lowpass(rng.standard_normal(len(t)), 220)
    return (np.sin(2 * np.pi * 55 * t) * 0.6 + roll * 0.8) * shape


def music_epic():
    bars = len(E_PROG)
    n = int(bars * 4 * E_BEAT * SR)
    bed = np.zeros((n, 2))
    lead = np.zeros((n, 2))
    hum = np.random.default_rng(14)

    def add(buf, sig, at, pan=0.0, gain=1.0):
        s0 = int(at * SR) % n
        e = s0 + len(sig)
        for a, b2, off in ((s0, min(e, n), 0), (0, max(0, e - n), n - s0)):  # nahtloser Loop
            if b2 > a:
                buf[a:b2, 0] += sig[off:off + b2 - a] * gain * (1 - pan) / 2
                buf[a:b2, 1] += sig[off:off + b2 - a] * gain * (1 + pan) / 2

    for bar, ch in enumerate(E_PROG):
        B = bar >= 8
        t0 = bar * 4 * E_BEAT
        v = lambda: hum.uniform(0.75, 1.0)
        # tiefer Bordun: Grundton zwei Oktaven tief, ganzer Takt
        add(bed, bass(midi(ch[0] - 12), 4 * E_BEAT + 0.2) * 0.5, t0)
        # breite Fläche links/rechts leicht versetzt
        fl = pad([midi(m) for m in ch], 4 * E_BEAT + 0.8)
        add(bed, fl, t0, pan=-0.5, gain=0.14 if B else 0.11)
        add(bed, fl, t0 + 0.02, pan=0.5, gain=0.14 if B else 0.11)
        # Sterne: hohes Arpeggio in Sechzehnteln, sehr leise, wandert durchs Stereobild
        stars = [ch[1], ch[2], ch[3], ch[2] + 12]
        for k in range(16):
            m = stars[k % 4] + 24
            add(bed, mallet(midi(m), 0.7) * 0.05 * v(), t0 + k * E_BEAT / 4, pan=np.sin(2 * np.pi * (bar * 16 + k) / 23) * 0.8)
        # Pauken-Schwellung in jeden zweiten Takt hinein (Weite, kein Knall)
        if bar % 2 == 1:
            add(bed, swell(2 * E_BEAT) * (0.35 if B else 0.22), t0 + 2 * E_BEAT)
        # B-Teil: warmer Horn-Chor auf dem Akkord (bleibt dunkel und tief)
        if B:
            for j, m in enumerate(ch[:3]):
                add(bed, horn(midi(m), 4 * E_BEAT + 0.3), t0, pan=-0.3 + 0.3 * j, gain=0.05)
        # Hornmelodie (nur "full")
        for k, m in enumerate(E_THEME[bar]):
            if m is not None:
                hold = 2 if (k == 0 and E_THEME[bar][1] is not None) else 4
                add(lead, horn(midi(m), hold * E_BEAT), t0 + k * 2 * E_BEAT, gain=0.16)
    bed, lead = loop_reverb(bed, 0.45), loop_reverb(lead, 0.5)
    return bed + lead, bed


def thud():
    """Baustellen-Ramme: tiefer Schlag in den Bauch, Obertöne damit Handy-Lautsprecher ihn tragen, kurzer Stahl-Klang"""
    sec = 1.1
    n = int(sec * SR)
    body = sweep(70, 38, sec, 0.35) * env(n, 0.002, 5.5)
    body = np.tanh(body * 3.0)  # Sättigung: Obertöne 110-300 Hz, hörbar ohne Bass
    body += 0.6 * np.tanh(2 * sweep(190, 120, sec, 0.4)) * env(n, 0.002, 9)  # Mittel-Schlag fürs Handy
    knock = lowpass(rng.standard_normal(n), 2200) * env(n, 0.0005, 45)
    ring = sum(np.sin(2 * np.pi * f * t_(sec)) * g for f, g in ((431, 1), (1093, 0.5), (1747, 0.3))) * env(n, 0.001, 14)
    return body + 0.5 * knock + 0.12 * ring


def hum():
    """Kleiner Motor (Staubsauger, leise): Brummton mit Obertönen, Luftrauschen, leichtes Schwanken"""
    sec = 2.4
    t = t_(sec)
    f = 118 * (1 + 0.006 * np.sin(2 * np.pi * 3.1 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = sum(np.sin(k * ph) / k for k in range(1, 9))
    air = lowpass(rng.standard_normal(len(t)), 2500) - lowpass(rng.standard_normal(len(t)), 300)
    e = np.minimum(1, t / 0.25) * np.minimum(1, (sec - t) / 0.4)
    return (0.6 * tone + 0.5 * air) * e


if __name__ == "__main__":
    root = Path(__file__).resolve().parent.parent / "public"
    (root / "sfx").mkdir(parents=True, exist_ok=True)
    (root / "music").mkdir(parents=True, exist_ok=True)
    for name, fn in [("whoosh", whoosh), ("pop", pop), ("boing", boing), ("thump", thump), ("boom", boom), ("bubbles", bubbles),
                     ("rattle", rattle), ("swirl", swirl), ("tada", tada), ("sting", sting), ("button", button),
                     ("stamp", stamp), ("tear_off", tear_off), ("swing", swing), ("fly", fly),
                     ("delete", delete), ("vanish", vanish), ("wrap", wrap), ("drive", drive),
                     ("drop", drop), ("switch_on", switch_on), ("slam", slam), ("count", count), ("assemble", assemble), ("spray", spray), ("spill", spill), ("coins", coins),
                     ("bells", bells), ("knock", knock), ("chains", chains), ("wind", wind), ("door", door), ("glass", glass),
                     ("heartbeat", heartbeat), ("lights_out", lights_out),
                     ("swoosh", whoosh), ("gunshot", gunshot), ("crowd", crowd),
                     ("traffic", traffic), ("burp", burp), ("camera", camera), ("phone", phone), ("crickets", crickets),
                     ("train", train), ("ice", ice), ("steps_snow", steps_snow), ("riser", riser), ("thud", thud), ("hum", hum)]:
        sf.write(root / "sfx" / f"{name}.wav", fade_edges(norm(fn())), SR)
        print("sfx", name)
    import pyloudnorm  # Lautheit nach ITU BS.1770 (LUFS), damit die Pegel in SoundLayer.tsx stimmen
    for cue, fn in (("adventure", music), ("christmas", music_christmas), ("tense", music_tense), ("epic", music_epic)):  # Auswahl pro Video: story.music
        full, bed = fn()
        g = 10 ** ((-17 - pyloudnorm.Meter(SR).integrated_loudness(bed)) / 20)  # "bed" (läuft im Video) auf −17 LUFS, "full" mit gleichem Faktor
        for name, m in ((f"{cue}-full", full), (f"{cue}-bed", bed)):
            m = np.tanh(m * g * 1.1) / 1.1  # Spitzen weich begrenzen
            sf.write(root / "music" / f"{name}.wav", m.astype(np.float32), SR)
            print(f"music {name}.wav: {len(m) / SR:.1f} s, {pyloudnorm.Meter(SR).integrated_loudness(m):.1f} LUFS, Spitze {20 * np.log10(np.abs(m).max()):.1f} dBFS")
