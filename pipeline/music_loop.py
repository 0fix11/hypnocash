# Kanal-Musik (ofix 18.12.2026, Version 3): Loop aus dem Anfang von "Quirky Dog" von Kevin MacLeod (incompetech.com),
# CC BY 4.0, bearbeitet. Quelle: https://incompetech.com/music/royalty-free/mp3-royaltyfree/Quirky%20Dog.mp3
# Aufruf: .venv-cb/Scripts/python pipeline/music_loop.py "<Quirky Dog.mp3>"  ->  public/music/quirky-bed.wav
# 32 Takte à 177 BPM (43,4 s), nahtlos; jeder Akkord haelt 4 Takte; eigene Percussion setzt nach und nach ein.
import glob, json, sys
import numpy as np, soundfile as sf, librosa, pyloudnorm as pyln
from scipy.signal import resample_poly, butter, sosfilt, sosfiltfilt
from math import gcd
SR = 48000; db = lambda x: 10 ** (x / 20); L = pyln.Meter(SR).integrated_loudness
def load(p, secs=-1):
    sr = sf.info(p).samplerate; y, _ = sf.read(p, always_2d=True, frames=int(secs * sr) if secs > 0 else -1)
    if y.shape[1] == 1: y = np.repeat(y, 2, 1)
    g = gcd(SR, sr); return resample_poly(y, SR // g, sr // g, axis=0)
src = load(sys.argv[1], 16)
s0 = int(np.argmax(np.abs(src).max(1) > .02))
BAR = round(240 / 177 * SR)  # 177 BPM: Teil bei 6,49 s kehrt nach 72 Takten (97,63 s) wieder
PRE, XF = int(.006 * SR), int(.006 * SR)          # kurz vor dem Anschlag schneiden, 6 ms ueberblenden
src = np.pad(src, ((SR, 0), (0, 0))); s0 += SR
h = np.stack([librosa.effects.harmonic(src[:, c]) for c in (0, 1)], 1); p = src - h
def shifted(n): return np.stack([librosa.effects.pitch_shift(h[:, c], sr=SR, n_steps=n, n_fft=4096) for c in (0, 1)], 1)[:len(src)] + p
# Akkorde = Riff versetzt (Halbtoene); Stufen VII, III, VI geliehen wie im Rock
SEMI = {"IV": 5, "V": 7, "VII": -2, "III": 3, "VI": -4}
V = {"o": src, **{k: shifted(n) for k, n in SEMI.items()}}
low = lambda x: sosfiltfilt(butter(4, 420, "low", fs=SR, output="sos"), x, axis=0) + .5 * p
V["lp"] = low(src); V["lpVI"] = low(V["VI"])
riff = slice(s0, s0 + 4 * BAR)                     # Akkorde gleich laut wie das Original, gedaempfter Teil 2 dB leiser
for k in V: V[k] = V[k] * db(L(src[riff]) - L(V[k][riff]) - (2 if k.startswith("lp") else 0))
def cut(v, i):
    a = s0 + (i - 1) * BAR - PRE; seg = V[v][a:a + BAR + XF].copy(); r = np.linspace(0, 1, XF)[:, None]
    seg[:XF] *= np.sqrt(r); seg[-XF:] *= np.sqrt(1 - r); return seg
# jeder Akkord haelt 4 Takte (5,4 s); Reihenfolge der Riff-Takte wechselt, Takt 4 = Pause im Riff
form = [(c, i) for c, order in [("o", (1,2,3,4)), ("o", (2,1,3,4)), ("IV", (1,2,3,4)), ("o", (1,3,2,4)),
        ("lpVI", (1,2,3,4)), ("VII", (1,2,1,4)), ("o", (1,2,3,4)), ("IV", (2,1,3,4))] for i in order]
N = len(form) * BAR; y = np.zeros((N, 2))
def add(pos, s, g=1.):
    np.add.at(y, (np.arange(len(s)) + int(pos)) % N, s * g)       # modulo = Ausklang laeuft ueber die Loop-Naht
for k, (v, i) in enumerate(form): add(k * BAR - PRE, cut(v, i))
# eigene Percussion, setzt nach und nach ein
rng = np.random.default_rng(7)
def noise(d, lo, hi, dec):
    n = int(d * SR); return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), rng.standard_normal((n, 2)), axis=0) * np.exp(-np.arange(n) / SR / dec)[:, None]
clap = noise(.22, 900, 4500, .05); clap[:int(.01 * SR)] += noise(.01, 900, 4500, .004); clap *= .16 / np.abs(clap).max()
hat = noise(.06, 7000, 14000, .015); hat *= .05 / np.abs(hat).max(); tamb = noise(.12, 5000, 12000, .04); tamb *= .06 / np.abs(tamb).max()
B = BAR / 4; add0 = add; add = lambda pos, s, g=1.: add0(pos + .017 * SR, s, g)  # Anschlag des Riffs liegt 17 ms nach dem Raster
for k in range(32):
    q = k // 4
    if q in (1, 2, 3, 5, 6, 7) and k % 4 != 3:
        for b in (1, 3): add(k * BAR + b * B, clap)
    if q in (2, 3, 6, 7):
        for e in range(8): add(k * BAR + e * B / 2, hat, 1 if e % 2 else .6)
    if q in (5, 6, 7):
        for b in (0.5, 1.5, 2.5, 3.5): add(k * BAR + b * B, tamb)
    if k in (15, 19, 31):                                          # kleiner Wirbel zurueck ins Riff
        for j, b in enumerate((2, 2.5, 3, 3.25, 3.5, 3.75)): add(k * BAR + b * B, clap, .5 + .1 * j)
y *= db(-16.8 - L(y)); y *= min(1, .89 / np.abs(y).max())   # gleiche Lautheit wie die anderen Musikbetten
sf.write("public/music/quirky-bed.wav", y, SR, subtype="PCM_16")  # SoundLayer nutzt nur die bed-Spur
print("quirky: %.1f s, %.1f LUFS" % (N / SR, L(y)))
