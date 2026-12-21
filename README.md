# Hypnocash

Automatische Pipeline für den YouTube-Kanal **The Movie Meerkat**: Idee, Story mit Faktencheck, Stimme, Animation (Remotion, 3D mit three.js), Schnitt, Ton und Upload nach Freigabe. Läuft über GitHub Actions (`.github/workflows/`).

## Fremdes Material und Lizenzen
- Musik: "Quirky Dog" – Kevin MacLeod (incompetech.com), bearbeitet (`public/music/quirky-bed.wav`), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). In den Videobeschreibungen steht die kurze Nennung.
- Übrige Musik und Soundeffekte in `public/` sind selbst erzeugt (`pipeline/sfx.py`, `pipeline/music_loop.py`).
- Stimme: Vorlage `pipeline/voices/tim-ref*.wav` ist mit Kokoro (Apache-2.0) erzeugt. Deutsche Piper-Stimme „Thorsten“ (`pipeline/voices/piper/`) von Thorsten Müller, CC0.
- Figuren, Requisiten, 3D-Räume und Dioramen sind eigene Entwürfe. Filmtitel werden nur genannt, keine Filmbilder, Logos oder Figuren aus Filmen.

Schlüssel liegen nur in `.env` (lokal) und in GitHub Secrets, nie im Repo.
