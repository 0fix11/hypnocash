"""Ton-Mastering des fertigen Videos: Lautheit auf -14 LUFS (YouTube), True Peak unter -1 dBTP, Bild bleibt unverändert.

Aufruf: .venv-tts/Scripts/python pipeline/master.py runs/<id>/final.mp4   (überschreibt die Datei, misst vorher/nachher)
Remotions ffmpeg hat keinen loudnorm-Filter, darum: Ton auspacken -> hier messen/begrenzen -> wieder einpacken.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
import pyloudnorm
import soundfile as sf
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import resample_poly

TARGET, CEIL = -14.0, 10 ** (-1.5 / 20)  # -1.5 dBTP: Reserve für die AAC-Kodierung
FFMPEG = ["npx", "remotion", "ffmpeg"]


def true_peak_env(y: np.ndarray) -> np.ndarray:
    """Spitzen zwischen den Samples (4x überabgetastet, ITU BS.1770) je Original-Sample"""
    up = np.abs(resample_poly(y, 4, 1, axis=0)).max(axis=1)
    return up[: len(y) * 4].reshape(-1, 4).max(axis=1)


def limit(y: np.ndarray, sr: int) -> np.ndarray:
    look = int(0.005 * sr)  # 5 ms Vorausschau: Absenkung beginnt vor der Spitze, kein Knacksen
    need = np.minimum(1, CEIL / np.maximum(true_peak_env(y), 1e-9))
    g = uniform_filter1d(minimum_filter1d(need, 2 * look + 1), look + 1)  # geglättet, bleibt <= need
    return y * np.minimum(g, need)[:, None]


def master(y: np.ndarray, sr: int) -> np.ndarray:
    meter = pyloudnorm.Meter(sr)
    for _ in range(3):  # Begrenzer senkt die Lautheit etwas, darum nachregeln
        y = limit(y * 10 ** ((TARGET - meter.integrated_loudness(y)) / 20), sr)
    return y


def stats(y: np.ndarray, sr: int) -> str:
    return f"{pyloudnorm.Meter(sr).integrated_loudness(y):.1f} LUFS, True Peak {20 * np.log10(true_peak_env(y).max()):.1f} dBTP"


if __name__ == "__main__":
    t = np.linspace(0, 1, 48000)
    test = master(np.stack([np.sin(2 * np.pi * 440 * t)] * 2, 1) * 0.1, 48000)  # Selbsttest
    assert abs(pyloudnorm.Meter(48000).integrated_loudness(test) - TARGET) < 0.5 and true_peak_env(test).max() <= CEIL + 1e-3

    mp4 = Path(sys.argv[1]).resolve()
    raw, done, tmp = mp4.with_name("audio-raw.wav"), mp4.with_name("audio-master.wav"), mp4.with_name("final-master.mp4")
    subprocess.run(FFMPEG + ["-y", "-loglevel", "error", "-i", str(mp4), "-vn", "-c:a", "pcm_s24le", str(raw)], check=True, shell=sys.platform == "win32")  # unter Linux nimmt shell=True nur das erste Listenelement
    y, sr = sf.read(raw)
    print("vorher :", stats(y, sr))
    y = master(y, sr)
    print("nachher:", stats(y, sr))
    sf.write(done, y, sr, subtype="PCM_24")
    subprocess.run(FFMPEG + ["-y", "-loglevel", "error", "-i", str(mp4), "-i", str(done), "-map", "0:v", "-map", "1:a",
                             "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", str(tmp)], check=True, shell=sys.platform == "win32")  # unter Linux nimmt shell=True nur das erste Listenelement
    tmp.replace(mp4)
    raw.unlink()
    print("gemastert:", mp4)
