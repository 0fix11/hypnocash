// Datenformat für "The true stories behind famous movies": Gemini liefert Geschichte + Storyboard.
import { GEN } from "../video/story/gen/index.ts"; // KI-Requisiten (pipeline/build-prop.ts)
import { GEN_SET_NAMES } from "../video/three/gen/names.ts"; // KI-Drehorte (pipeline/build-set.ts)
import { PROP_RULES } from "../video/story/Props.tsx"; // erlaubte Aktion/Ort je Requisite (Szenerie pflegt die Liste)
export const WHO = ["tim", "bruno", "pip"] as const;
export const HATS = ["none", "beret", "cowboy", "crown", "tophat", "police", "beanie", "santa", "fedora", "bush_hat", "head_wrap", "elf_hat"] as const;
/** Kostüm pro Figur und Szene (video/characters/Cast.tsx): winter = Mütze + Schal, suit = Anzug + Krawatte, santa = Weihnachtsmann */
export const OUTFITS = ["default", "winter", "suit", "santa", "cardigan", "artist", "explorer", "swordsman", "elf", "trainer", "grinch_half", "grinch_full", "statue", "winter_frozen"] as const; // grinch_*: Tims Maske in Stufen (Schnitt, Maskenwagen)
export const ACTIONS = ["talk", "point", "shocked", "celebrate", "idle", "sick", "sit", "lie", "punch_leg", "stand_up", "tongue", "animate"] as const; // animate = beugt sich vor und bewegt mit beiden Händen vorsichtig eine kleine Puppe; sick = grünlich-blass mit Schweiß; sit = sitzt im Stuhl; lie = liegt am Boden; punch_leg = schlägt sich aufs Bein; stand_up = springt vom Stuhl auf (Schnitt)
export const PROPS = ["shark", "boat", "barrel", "film_camera", "money_bag", "clock", "calendar", "trophy", "robot", "popcorn", "explosion", "script", "question", "music", "stamp", "paint_can", "bill", "computer", "car", "toy", "air_cushion", "tv", "storyboard_book", "stopwatch", "armor", "cereal_box", "snow_machine"] as const;
/** Was die Requisite tut: startet, wenn Tim das Stichwort (cue) sagt. Zeichnung in video/story/Props.tsx (Szenerie). */
export const PROP_ACTIONS = ["appear", "sink", "surface", "swim", "attach_barrels", "break", "roll", "explode", "spill", "spin_fast", "tear_off", "fall", "stamp", "swing", "grow", "fly", "delete", "wrap", "drive", "vanish", "pickup", "drop", "switch_on", "slam", "count", "deny", "assemble", "spray"] as const;
/** Wo die Requisite ist: im Wasser, auf dem Boden, in der Hand einer Figur (holder) oder frei (nur explosion/question/music) */
export const PLACES = ["water", "ground", "hand", "air"] as const;
export const SETTINGS = ["film_set", "office", "desert", "city_night", "space", "ocean", "courtroom", "studio", "jungle", "snow", "snowy_street", "living_room_xmas", "animation_studio", "home_office", "night_road", "highrise", "workshop", "cinema", "desert_location", "nyc_street_winter", "makeup_trailer", "stop_motion_stage", "nyc_parade", "construction_site", "nyc_float"] as const;

export type CastInScene = {
  who: (typeof WHO)[number];
  role: string;
  hat: (typeof HATS)[number];
  action: (typeof ACTIONS)[number];
  outfit?: (typeof OUTFITS)[number]; // fehlt = "default"
  glasses?: boolean; // Brille, zu jedem Kostüm
  sick?: boolean; // krank: blass-grünliches Gesicht, Schweißtropfen
};
export type PropInScene = {
  kind: (typeof PROPS)[number];
  label: string;
  action: (typeof PROP_ACTIONS)[number];
  place: (typeof PLACES)[number];
  holder?: (typeof WHO)[number]; // nur bei place "hand"
  cue: string; // ein Wort aus narration, bei dem die Aktion startet
};
/** Drehbuch-Einstellung (Schnitt): ab dem Stichwort zeigt die Kamera genau diesen Moment. Fehlt shots, plant der Schnitt selbst.
 *  establish = Ort weit, extreme = Augen/Gesicht (Spannung), insert = Detail auf prop0/prop1, ots = über die Schulter von "on". */
export const SHOT_KINDS = ["establish", "wide", "medium", "close", "extreme", "insert", "ots", "reaction", "pov"] as const; // pov = eigene Pfote/Hand groß (on = Figur)
export const ANGLES = ["eye", "low", "high", "side", "reverse"] as const; // Blickwinkel im 3D-Set: Augenhöhe, von unten, von oben, seitlich, Gegenschuss (andere Seite des Sets)
export type ScriptedShot = { t?: number; auto?: boolean; angle?: (typeof ANGLES)[number]; cue: string; kind: (typeof SHOT_KINDS)[number]; on?: (typeof WHO)[number] | "prop0" | "prop1"; act?: (typeof ACTIONS)[number] };
/** Erzähl-Takt der Szene (Skript): hilft Schnitt und Ton, Spannung zu bauen. */
export const BEATS = ["setup", "plant", "rule", "complication", "escalation", "turn", "payoff", "twist"] as const;
/** Dialogzeile: wer spricht (Figur aus der Szene oder "narrator" = Tims Erzählstimme) und was. narration = alle Zeilen hintereinander. */
export type Line = { who: (typeof WHO)[number] | "narrator"; text: string };
/** Spannungsstufe der Stimme (Ton-Sitzung, tts_cb.py); fehlt = Ton leitet sie selbst ab */
export const DELIVERY = ["whisper", "low", "normal", "loud"] as const;
/** Geräusche als Teil der Geschichte: SFX startet auf dem Stichwort (wie props.cue). Lautmalerei nie sprechen lassen, sondern hier. */
export const SFX = ["bells", "knock", "chains", "wind", "door", "glass", "heartbeat", "lights_out", "swoosh", "gunshot", "crowd", "traffic", "burp", "camera", "phone", "crickets", "train", "ice", "steps_snow", "riser", "thud", "hum"] as const;
export type Sound = { sfx: (typeof SFX)[number]; cue: string };
/** Einblendung (Schnitt): where = Ort/Zeit-Badge (bleibt, bis eine Szene ein neues hat), counter = roter Zähler-Kasten, key = Wort aus narration, im Untertitel rot */
export type Counter = { value: string; label: string; source?: string };
/** veraltet, durch where/counter ersetzt; bleibt, bis StoryVideo umgestellt ist */
export type Hud = { place?: string; counter?: string };
/** Statisten dieser Szene (Szenerie zeichnet sie in jedem Set): was die Leute am Drehort gerade tun */
export const EXTRA_KINDS = ["lying", "sit", "bucket", "watch", "recoil", "amazed", "point", "run", "cheer"] as const; // run = läuft vom Bildrand weg, cheer = springt jubelnd (Szenerie 14c06ce)
export const EXTRA_LOOKS = ["crew", "locals", "winter"] as const;
export type Extra = { kind: (typeof EXTRA_KINDS)[number]; look: (typeof EXTRA_LOOKS)[number]; n: number };
export type Scene = { extras?: Extra[]; hud?: Hud; where?: string; counter?: Counter; key?: string; delivery?: (typeof DELIVERY)[number]; sounds?: Sound[]; narration: string; caption: string; setting: (typeof SETTINGS)[number]; cast: CastInScene[]; props: PropInScene[]; shots?: ScriptedShot[]; beat?: (typeof BEATS)[number]; lines?: Line[] };
/** Erzählstimme eines Abschnitts (aus pipeline/tts.py): Datei relativ zum Run-Ordner, Wort-Zeiten in Sekunden */
export type VoiceClip = { file: string; duration: number; words: { word: string; start: number; end: number; who?: "narrator" | (typeof WHO)[number] }[] }; // who fehlt = narrator
export const LANGS = ["en", "de"] as const;
export const MUSIC = ["adventure", "christmas", "tense", "epic"] as const;
/** Pflicht-Hinweis am Ende der YouTube-Beschreibung, je Sprache */
export const DISCLAIMER = { en: "Characters are cartoon dramatizations.", de: "Die Figuren sind gezeichnete Nachstellungen." } as const;
export type Story = {
  lang?: (typeof LANGS)[number]; // fehlt = "en"
  mode?: "narrator" | "you" | "cast"; // Erzählform: Tim erzählt (alt) | Du-Form, Zuschauer ist die Hauptfigur | Figuren spielen und sprechen (lines)
  roulette?: boolean; // Movie-Roulette als Einstieg vor dem Hook (video/three/Roulette3D.tsx); Standard an (ofix 18.12.2026), false = aus
  three?: boolean; // 3D-Sets (video/three/Sets3D.tsx), wo es sie gibt, sonst 2D; Standard an (ofix 18.12.2026), false = aus
  music?: (typeof MUSIC)[number]; // Musikbett (SoundLayer); fehlt = Standard
  movie: string;
  short?: string; // Kurzname für die Leiste oben (z. B. "THE GRINCH"); fehlt = aus dem Titel ohne Füllwörter (Schnitt)
  year: number;
  hook: string;
  scenes: Scene[];
  outro: string;
  sources: string[];
  youtube: { title: string; description: string; tags: string[] };
  voice?: VoiceClip[]; // [Hook, Szene 1..n, Outro]; fehlt = stummes Video mit geschätzten Zeiten
  intro?: Intro; // Figuren rätseln während des Roulettes, dann Reaktion mit Filmname (ofix 23.12.2026)
  introVoice?: { spin: VoiceClip; reveal: VoiceClip }; // füllt die Stimme-Sitzung
};
export type Intro = { spin: Line[]; reveal: Line };

/** Schritt A „Drehbuch“ (agents/drehbuch.md): nur Text, kleines Schema. Schritt B „Regie“ macht daraus die volle Story. */
export type Script = {
  movie: string; short?: string; year: number; candidates?: string[]; angle: string; stakes: string; clock: string;
  hook: string; intro?: Intro; scenes: { beat: (typeof BEATS)[number]; lines: Line[]; narration?: string }[];
  outro: string; sources: string[]; youtube?: Story["youtube"];
};
const lineSchema = { type: "object", properties: { who: { type: "string", enum: [...WHO, "narrator"] }, text: { type: "string" } }, required: ["who", "text"] };
export const scriptJsonSchema = {
  type: "object",
  properties: {
    candidates: { type: "array", items: { type: "string" } },
    angle: { type: "string" }, stakes: { type: "string" }, clock: { type: "string" },
    movie: { type: "string" }, short: { type: "string" }, year: { type: "integer" }, hook: { type: "string" },
    intro: { type: "object", properties: { spin: { type: "array", items: lineSchema }, reveal: lineSchema }, required: ["spin", "reveal"] },
    scenes: { type: "array", items: { type: "object", properties: { beat: { type: "string", enum: BEATS }, lines: { type: "array", items: lineSchema } }, required: ["beat", "lines"] } },
    outro: { type: "string" },
    sources: { type: "array", items: { type: "string" } },
    youtube: { type: "object", properties: { title: { type: "string" }, description: { type: "string" }, tags: { type: "array", items: { type: "string" } } }, required: ["title", "description", "tags"] },
  },
  required: ["candidates", "angle", "stakes", "clock", "movie", "short", "year", "hook", "intro", "scenes", "outro", "sources", "youtube"],
};

/** Ist das Drehbuch brauchbar? Wirft, dann nimmt der Router das nächste Modell. Füllt narration je Szene. */
export function checkScript(s: Script) {
  if (!s?.hook || !s.outro || !s.movie || !Array.isArray(s.scenes)) throw new Error("Drehbuch unvollständig");
  s.scenes = s.scenes.filter((sc) => Array.isArray(sc?.lines) && (sc.lines = sc.lines.filter((l) => l?.text?.trim() && [...WHO, "narrator"].includes(l.who))).length);
  if (s.scenes.length < 8) throw new Error(`Drehbuch hat nur ${s.scenes.length} Szenen`);
  s.scenes = s.scenes.slice(0, MAX_SCENES);
  s.scenes.forEach((sc) => { if (!BEATS.includes(sc.beat)) sc.beat = "escalation"; sc.narration = sc.lines.map((l) => l.text.trim()).join(" "); });
}

const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;
/** Intro prüfen; fehlt es oder ist es zu lang: Ersatzzeilen, je Film eine andere */
export function fixIntro(s: { movie: string; intro?: Intro }): Intro {
  const ok = (l?: Line) => l && WHO.includes(l.who as (typeof WHO)[number]) && l.text?.trim();
  const i = s.intro;
  if (i && Array.isArray(i.spin) && i.spin.length >= 1 && i.spin.length <= 2 && i.spin.every(ok) && words(i.spin.map((l) => l.text).join(" ")) <= 7 && ok(i.reveal) && words(i.reveal.text) <= 3) return i; // Roulette max 6,5 s, gemessen von Stimme: spin ≤ 7, reveal ≤ 3 Wörter
  const spins: Line[][] = [
    [{ who: "bruno", text: "Which movie is it?" }],
    [{ who: "pip", text: "Ooh, I know this one!" }],
    [{ who: "bruno", text: "Spin, spin, spin…" }, { who: "pip", text: "Stop!" }],
    [{ who: "pip", text: "Please be a good one…" }],
  ];
  const h = [...s.movie].reduce((a, c) => a + c.charCodeAt(0), 0);
  const name = s.movie.split(":")[0].trim();
  return { spin: i?.spin?.length && i.spin.every(ok) && words(i.spin.map((l) => l.text).join(" ")) <= 7 ? i.spin.slice(0, 2) : spins[h % spins.length], reveal: { who: "tim", text: words(name) <= 3 ? `${name}!` : "Oh, this one!" } };
}

/** Text aus dem Drehbuch wörtlich zurück in die inszenierte Story: Regie (B) darf kein Wort ändern. */
export function mergeScript(staged: Story, script: Script): Story {
  const out = JSON.parse(JSON.stringify(staged ?? {})) as Story;
  out.mode = "you";
  out.movie = script.movie; out.year = script.year; if (script.short?.trim()) out.short = script.short.trim().toUpperCase().slice(0, 18); out.hook = script.hook; out.outro = script.outro;
  out.sources = script.sources?.length ? script.sources : out.sources ?? [];
  out.youtube = script.youtube?.title ? script.youtube : out.youtube ?? { title: `${script.movie}: the true story`, description: "", tags: [] };
  out.intro = fixIntro(script);
  const old = Array.isArray(out.scenes) ? out.scenes : [];
  out.scenes = script.scenes.map((t, i) => {
    const b = old[i] ?? { caption: "", setting: old[i - 1]?.setting ?? old[0]?.setting ?? "film_set", cast: [], props: [], shots: [] } as unknown as Scene;
    const sc = { ...b, beat: t.beat, lines: t.lines.map((l) => ({ who: l.who, text: l.text.trim() })) } as Scene;
    sc.narration = sc.lines!.map((l) => l.text).join(" ");
    sc.cast = Array.isArray(sc.cast) ? sc.cast : [];
    for (const l of sc.lines!) if (l.who !== "narrator" && !sc.cast.some((c) => c.who === l.who)) {
      if (sc.cast.length >= 3) sc.cast.splice(sc.cast.findIndex((c) => !sc.lines!.some((x) => x.who === c.who)), 1);
      sc.cast.push({ who: l.who, role: "", hat: "none", action: "talk" });
    }
    if (!sc.cast.length) sc.cast = [{ who: "tim", role: "", hat: "none", action: "talk" }];
    return sc;
  });
  return out;
}

/** Erzählform "you"/"cast" braucht mehr Szenen (Geschichte statt Bericht, ofix 21.12.2026) */
export const MAX_SCENES = 14;
/** Unter 60 s (ofix 01.01.2027): gemessen ca. 0,53 s pro Wort inkl. Roulette. Auftrag sagt 80–100, ab hier wird gekürzt */
export const MAX_WORDS = 108;
export const spokenWords = (s: { hook: string; outro: string; scenes: { narration?: string }[] }) =>
  [s.hook, ...s.scenes.map((sc) => sc.narration), s.outro].join(" ").split(/\s+/).filter(Boolean).length;
// Längen stehen nur im Prompt und in validateStory: Grenzen im Schema machen es für Gemini zu komplex (Fehler 400)
const str = (_maxLength: number) => ({ type: "string" });
export const storyJsonSchema = {
  type: "object",
  properties: {
    lang: { type: "string", enum: LANGS },
    mode: { type: "string", enum: ["you"] }, // neue Stories immer Du-Form (ofix 22.12.2026)
    movie: str(40),
    year: { type: "integer" },
    hook: str(60),
    scenes: {
      type: "array",
      minItems: 5,
      maxItems: MAX_SCENES,
      items: {
        type: "object",
        properties: {
          narration: str(140),
          beat: { type: "string", enum: BEATS },
          delivery: { type: "string", enum: DELIVERY },
          where: str(28),
          extras: { type: "array", items: { type: "object", properties: { kind: { type: "string", enum: EXTRA_KINDS }, look: { type: "string", enum: EXTRA_LOOKS }, n: { type: "integer" } }, required: ["kind", "look", "n"] } },
          counter: { type: "object", properties: { value: str(10), label: str(20), source: str(30) }, required: ["value", "label"] },
          key: str(20),
          shots: {
            type: "array",
            items: { type: "object", properties: { cue: str(20), kind: { type: "string", enum: SHOT_KINDS }, on: { type: "string", enum: [...WHO, "prop0", "prop1"] }, act: { type: "string", enum: ACTIONS }, angle: { type: "string", enum: ANGLES } }, required: ["cue", "kind", "angle"] },
          },
          sounds: { type: "array", items: { type: "object", properties: { sfx: { type: "string", enum: SFX }, cue: str(20) }, required: ["sfx", "cue"] } },
          lines: {
            type: "array",
            items: { type: "object", properties: { who: { type: "string", enum: [...WHO, "narrator"] }, text: str(140) }, required: ["who", "text"] },
          },
          caption: str(28),
          setting: { type: "string", enum: [...SETTINGS, ...GEN_SET_NAMES] },
          cast: {
            type: "array",
            items: {
              type: "object",
              properties: {
                who: { type: "string", enum: WHO },
                role: str(20),
                hat: { type: "string", enum: HATS },
                outfit: { type: "string", enum: OUTFITS },
                glasses: { type: "boolean" },
                sick: { type: "boolean" },
                action: { type: "string", enum: ACTIONS },
              },
              required: ["who", "role", "hat", "action"],
            },
          },
          props: {
            type: "array",
            items: {
              type: "object",
              properties: {
                kind: { type: "string", enum: [...PROPS, ...Object.keys(GEN)] },
                label: str(14),
                action: { type: "string", enum: [...new Set([...PROP_ACTIONS, ...Object.values(GEN).flatMap((g) => Object.keys(g.actions))])] },
                place: { type: "string", enum: PLACES },
                holder: { type: "string", enum: WHO },
                cue: str(20),
              },
              required: ["kind", "label", "action", "place", "cue"],
            },
          },
        },
        required: ["narration", "caption", "setting", "cast", "props", "beat", "shots"],
      },
    },
    outro: str(80),
    sources: { type: "array", minItems: 2, items: { type: "string" } },
    youtube: {
      type: "object",
      properties: { title: str(90), description: str(800), tags: { type: "array", items: { type: "string" } } },
      required: ["title", "description", "tags"],
    },
  },
  required: ["mode", "movie", "year", "hook", "scenes", "outro", "sources", "youtube"],
};

/** Stichwort vergleichbar machen: klein, erstes Wortstück ("record-breaker" -> "record"); Umlaute zählen als Buchstaben (Deutsch) */
const WORD_SPLIT = /[^a-z0-9$'äöüß]+/;
export const cueWord = (w: string) => (w ?? "").toLowerCase().split(WORD_SPLIT).filter(Boolean)[0] ?? "";

export function validateStory(s: Story): string[] {
  const e: string[] = [];
  const maxScenes = s.mode === "you" || s.mode === "cast" ? MAX_SCENES : 7; // alte Erzählform bleibt bei 5–7
  if (s.scenes.length < 5 || s.scenes.length > maxScenes) e.push(`5–${maxScenes} Szenen nötig, sind ${s.scenes.length}`);
  if (s.hook.length > 60) e.push("Hook zu lang");
  s.scenes.forEach((sc, i) => {
    if (sc.narration.length > 200) e.push(`Szene ${i + 1}: Erzähltext zu lang`);
    if (sc.caption.length > 28) e.push(`Szene ${i + 1}: Caption zu lang`);
    if (sc.beat && !BEATS.includes(sc.beat)) e.push(`Szene ${i + 1}: beat "${sc.beat}" unbekannt (${BEATS.join(", ")})`);
    (sc.extras ?? []).forEach((x) => { if (!EXTRA_KINDS.includes(x.kind) || !EXTRA_LOOKS.includes(x.look) || !(x.n >= 1 && x.n <= 4)) e.push(`Szene ${i + 1}: extras {kind ${EXTRA_KINDS.join("|")}, look ${EXTRA_LOOKS.join("|")}, n 1–4}`); });
    if ((sc.where?.length ?? 0) > 28) e.push(`Szene ${i + 1}: where zu lang (max 28)`);
    if (sc.counter && (sc.counter.value.length > 10 || sc.counter.label.length > 20)) e.push(`Szene ${i + 1}: counter zu lang (value 10, label 20)`);
    if (sc.key && !sc.narration.toLowerCase().split(WORD_SPLIT).includes(cueWord(sc.key))) e.push(`Szene ${i + 1}: key "${sc.key}" kommt im Erzähltext nicht vor`);
    if (sc.delivery && !DELIVERY.includes(sc.delivery)) e.push(`Szene ${i + 1}: delivery "${sc.delivery}" unbekannt`);
    (sc.sounds ?? []).forEach((x) => {
      if (!SFX.includes(x.sfx)) e.push(`Szene ${i + 1}: Geräusch "${x.sfx}" unbekannt (${SFX.join(", ")})`);
      if (!sc.narration.toLowerCase().split(WORD_SPLIT).includes(cueWord(x.cue))) e.push(`Szene ${i + 1}: Geräusch-Stichwort "${x.cue}" kommt im Erzähltext nicht vor`);
    });
    if (sc.lines?.length) {
      if (sc.lines.map((l) => l.text.trim()).join(" ") !== sc.narration.trim()) e.push(`Szene ${i + 1}: narration muss genau alle lines hintereinander sein`);
      sc.lines.forEach((l) => { if (l.who !== "narrator" && !sc.cast.some((c) => c.who === l.who)) e.push(`Szene ${i + 1}: Sprecher "${l.who}" ist nicht in der Szene`); });
    }
    const who = sc.cast.map((c) => c.who);
    sc.cast.forEach((c) => { if (c.outfit && !OUTFITS.includes(c.outfit)) e.push(`Szene ${i + 1}: Kostüm "${c.outfit}" unbekannt (${OUTFITS.join(", ")})`); });
    if (new Set(who).size !== who.length) e.push(`Szene ${i + 1}: Figur doppelt`);
    if (!sc.cast.length || sc.cast.length > 3) e.push(`Szene ${i + 1}: 1–3 Figuren nötig`);
    if ((sc.props ?? []).length > 2) e.push(`Szene ${i + 1}: höchstens 2 Requisiten`);
    const said = sc.narration.toLowerCase().split(WORD_SPLIT);
    (sc.shots ?? []).forEach((sh, k) => {
      const at = `Szene ${i + 1}, Shot ${k + 1}`;
      if (!said.includes(cueWord(sh.cue))) e.push(`${at}: Stichwort "${sh.cue}" kommt im Erzähltext nicht vor`);
      if (!SHOT_KINDS.includes(sh.kind)) e.push(`${at}: Einstellung "${sh.kind}" unbekannt (${SHOT_KINDS.join(", ")})`);
      if (sh.on && !(who as string[]).includes(sh.on) && !(sh.on === "prop0" && sc.props?.[0]) && !(sh.on === "prop1" && sc.props?.[1])) e.push(`${at}: "${sh.on}" ist nicht in der Szene`);
      if (sh.kind === "insert" && !sh.on?.startsWith("prop")) e.push(`${at}: insert braucht on = prop0/prop1`);
      if (sh.act && !ACTIONS.includes(sh.act)) e.push(`${at}: act "${sh.act}" unbekannt`);
      if (sh.t !== undefined && !(typeof sh.t === "number" && sh.t >= 0)) e.push(`${at}: t muss eine Zahl ≥ 0 sein`);
    });
    (sc.props ?? []).forEach((p, k) => {
      const at = `Szene ${i + 1}, Requisite ${k + 1}`;
      if (!said.includes(cueWord(p.cue))) e.push(`${at}: Stichwort "${p.cue}" kommt im Erzähltext nicht vor`);
      if (p.place === "hand" && !who.includes(p.holder!)) e.push(`${at}: Hand braucht eine Figur aus der Szene (holder)`);
      const rule = PROP_RULES[p.kind];
      if (rule && !rule.actions.includes(p.action)) e.push(`${at}: ${p.kind} kann nicht "${p.action}" (erlaubt: ${rule.actions.join(", ")})`);
      if (rule && !rule.places.includes(p.place)) e.push(`${at}: ${p.kind} nicht "${p.place}" (erlaubt: ${rule.places.join(", ")})`);
      if ((p.action === "sink" || p.action === "surface" || p.action === "swim") && p.place !== "water") e.push(`${at}: ${p.action} geht nur im Wasser`);
      if (p.place === "water" && sc.setting !== "ocean") e.push(`${at}: Wasser nur im Setting ocean`);
    });
  });
  const lang = s.lang ?? "en";
  if (!LANGS.includes(lang)) e.push(`Sprache "${lang}" unbekannt (en oder de)`);
  if (s.music !== undefined && !MUSIC.includes(s.music)) e.push(`Musik "${s.music}" unbekannt (${MUSIC.join(", ")})`);
  if (s.outro.length > 80) e.push("Outro zu lang");
  if (s.youtube.title.length > 90 || !s.youtube.title.trim().endsWith("#shorts")) e.push("Titel: max. 90 Zeichen und am Ende #shorts");
  if (DISCLAIMER[lang] && !s.youtube.description.trim().endsWith(DISCLAIMER[lang])) e.push(`Beschreibung muss mit "${DISCLAIMER[lang]}" enden`);
  if (s.youtube.tags.length < 5 || s.youtube.tags.length > 10) e.push("5–10 Tags nötig");
  if (!s.sources.length) e.push("Mindestens 1 echte Quelle nötig"); // erfundene Links streicht facts.ts
  if (JSON.stringify(s).toLowerCase().includes("hypnocash")) e.push("Codename im Text");
  return e;
}

/** Qualität der Du-Form (Raiders-Niveau, ofix 22.12.2026). Geht mit in die eine Reparatur-Runde, blockiert aber keinen Lauf:
 *  was danach noch fehlt, füllt polishStory() im Code auf, der Rest steht nur im Protokoll. */
export function qualityIssues(s: Story): string[] {
  if (s.mode !== "you") return [];
  const q: string[] = [];
  s.scenes.forEach((sc, i) => { if ((sc.shots ?? []).length < 2) q.push(`Szene ${i + 1}: mindestens 2 shots`); });
  s.scenes.forEach((sc, i) => { if (sc.narration.length > 140) q.push(`Szene ${i + 1}: Erzähltext zu lang (max 140 Zeichen)`); }); // über 200 blockiert validateStory
  const angles = new Set(s.scenes.flatMap((sc) => (sc.shots ?? []).map((x) => x.angle).filter(Boolean)));
  if (angles.size < 4) q.push(`mindestens 4 verschiedene angles im Video (sind ${angles.size})`);
  const settings = new Set(s.scenes.map((sc) => sc.setting));
  if (settings.size > 2) q.push(`höchstens 2 Settings, ein durchgehender Drehort (sind ${settings.size}: ${[...settings].join(", ")})`);
  if (!s.scenes.some((sc) => sc.counter)) q.push("mindestens ein counter (Zähler, was auf dem Spiel steht)");
  if (!s.scenes[0]?.where) q.push("Szene 1 braucht where (Ort · Zeit)");
  const beats = s.scenes.map((sc) => sc.beat);
  if (!beats.includes("plant")) q.push("eine Szene mit beat plant fehlt");
  if (!beats.includes("payoff")) q.push("eine Szene mit beat payoff fehlt");
  if (s.scenes.flatMap((sc) => sc.sounds ?? []).length < 3) q.push("mindestens 3 Geräusche (sounds)");
  if (s.scenes.flatMap((sc) => sc.lines ?? []).filter((l) => l.who === "bruno" || l.who === "pip").length < 2) q.push("Bruno/Pip brauchen mindestens 2 eigene kurze Zeilen (lines)");
  const timLines = s.scenes.flatMap((sc) => sc.lines ?? []).filter((l) => l.who === "tim").length;
  if (timLines > 2) q.push(`höchstens 2 tim-Zeilen (du sprichst laut), sind ${timLines}; sonst erzählt der narrator in der Du-Form`);
  if (s.scenes.every((sc) => sc.cast.every((c) => !c.outfit || c.outfit === "default"))) q.push("Kostüme: alle default, Kostüm soll zum Film passen und sich mit der Geschichte ändern");
  const words = spokenWords(s);
  if (words < 70 || words > MAX_WORDS) q.push(`80–100 gesprochene Wörter (sind ${words})`);
  return q;
}

/** Ist die KI-Antwort überhaupt eine ganze Story? Wirft, dann nimmt der Router das nächste Modell. */
export function checkShape(s: any) {
  if (!s?.hook || !s.outro || !s.movie || !s.youtube?.title || !Array.isArray(s.scenes) || s.scenes.filter((x: any) => x?.narration || x?.lines?.length).length < 5) throw new Error("Story unvollständig");
}

/** Ersatzmodelle halten das Schema nicht sicher ein: fehlende Felder auffüllen, halbe Einträge streichen, damit die Prüfung nicht abstürzt. */
export function cleanStory(s: Story): Story {
  const arr = <T,>(a: T[] | undefined, ok: (x: T) => unknown) => (Array.isArray(a) ? a.filter((x) => x && ok(x)) : []);
  s.scenes = arr(s.scenes, (sc) => sc.narration || sc.lines?.length);
  for (const sc of s.scenes) {
    if (sc.lines) sc.lines = arr(sc.lines, (l) => l.who && l.text);
    if (!sc.lines?.length) delete sc.lines;
    sc.narration ||= (sc.lines ?? []).map((l) => l.text.trim()).join(" ");
    sc.caption ??= "";
    if (![...SETTINGS, ...GEN_SET_NAMES].includes(sc.setting)) sc.setting = "film_set";
    sc.cast = arr(sc.cast, (c) => WHO.includes(c.who));
    sc.cast.forEach((c) => { if (!HATS.includes(c.hat)) c.hat = "none"; if (!ACTIONS.includes(c.action)) c.action = "talk"; });
    if (!sc.cast.length) sc.cast = [{ who: "tim", role: "", hat: "none", action: "talk" }];
    sc.props = arr(sc.props, (p) => ((PROPS as readonly string[]).includes(p.kind) || p.kind in GEN) && p.action && p.place && p.cue);
    if (sc.shots) sc.shots = arr(sc.shots, (x) => x.cue && x.kind);
    if (sc.sounds) sc.sounds = arr(sc.sounds, (x) => x.sfx && x.cue);
    if (sc.extras) sc.extras = arr(sc.extras, (x) => x.kind && x.look);
    if (sc.counter && (sc.counter.value == null || !sc.counter.label)) delete sc.counter;
    else if (sc.counter) sc.counter.value = String(sc.counter.value);
  }
  s.sources = arr(s.sources, (x) => typeof x === "string");
  s.youtube.description ??= ""; s.youtube.tags = arr(s.youtube.tags, (x) => typeof x === "string");
  return s;
}

/** Was die KI nach der Reparatur noch offen lässt, im Code ergänzen, damit kein Lauf daran scheitert (ohne neue KI-Anfrage). */
export function polishStory(s: Story): Story {
  if (s.mode !== "you" && s.mode !== undefined) return s;
  s.mode = "you";
  // ein durchgehender Drehort: alles außer den 2 häufigsten Settings auf das häufigste
  const n = new Map<string, number>();
  s.scenes.forEach((sc) => n.set(sc.setting, (n.get(sc.setting) ?? 0) + 1));
  const top = [...n.entries()].sort((a, b) => b[1] - a[1]).map((x) => x[0]);
  // Ein dritter und vierter Ort bleibt, wenn die Szene ihn mit eigener Ortsangabe (where) bewusst setzt (Jumanji: Dschungel)
  s.scenes.forEach((sc) => { if (!top.slice(0, 2).includes(sc.setting) && !(top.length <= 4 && sc.where) && !sc.props.some((p) => p.place === "water")) sc.setting = top[0] as Scene["setting"]; });
  if (!s.scenes[0].where) s.scenes[0].where = `${s.movie.toUpperCase().slice(0, 20).trim()} · ${s.year}`;
  // Ungültige Beigaben streichen statt den Lauf scheitern zu lassen (Text und Fakten bleiben unberührt)
  s.scenes.forEach((sc) => {
    if (sc.lines?.length) {
      sc.lines.forEach((l) => { if (l.who !== "narrator" && !sc.cast.some((c) => c.who === l.who)) l.who = "narrator"; });
      sc.narration = sc.lines.map((l) => l.text.trim()).join(" ");
    }
    const said = sc.narration.toLowerCase().split(WORD_SPLIT), inText = (w: string) => said.includes(cueWord(w));
    sc.cast = sc.cast.filter((c, i, a) => a.findIndex((x) => x.who === c.who) === i).slice(0, 3);
    sc.cast.forEach((c) => { if (c.outfit && !OUTFITS.includes(c.outfit)) c.outfit = "default"; });
    sc.props = sc.props.filter((p) => {
      const rule = PROP_RULES[p.kind], wet = ["sink", "surface", "swim"].includes(p.action);
      return inText(p.cue) && (p.place !== "hand" || sc.cast.some((c) => c.who === p.holder)) && (!rule || (rule.actions.includes(p.action) && rule.places.includes(p.place)))
        && (!wet || p.place === "water") && (p.place !== "water" || sc.setting === "ocean");
    }).slice(0, 2);
    sc.shots = (sc.shots ?? []).filter((x) => inText(x.cue) && SHOT_KINDS.includes(x.kind) && (x.kind !== "insert" || x.on?.startsWith("prop"))
      && (!x.on || sc.cast.some((c) => c.who === x.on) || (x.on === "prop0" && sc.props[0]) || (x.on === "prop1" && sc.props[1])));
    sc.shots.forEach((x) => { if (x.act && !ACTIONS.includes(x.act)) delete x.act; });
    if (sc.sounds) sc.sounds = sc.sounds.filter((x) => SFX.includes(x.sfx) && inText(x.cue));
    if (sc.extras) sc.extras = sc.extras.filter((x) => EXTRA_KINDS.includes(x.kind) && EXTRA_LOOKS.includes(x.look)).map((x) => ({ ...x, n: Math.min(4, Math.max(1, Math.round(x.n) || 1)) }));
    if (sc.key && !inText(sc.key)) delete sc.key;
    if (sc.delivery && !DELIVERY.includes(sc.delivery)) delete sc.delivery;
    if (sc.beat && !BEATS.includes(sc.beat)) delete sc.beat;
    if (sc.counter && (sc.counter.value.length > 10 || sc.counter.label.length > 20)) delete sc.counter;
    if ((sc.where?.length ?? 0) > 28) sc.where = sc.where!.slice(0, 28).trim();
    if (sc.caption.length > 28) sc.caption = "";
  });
  const y = s.youtube, dis = DISCLAIMER[s.lang ?? "en"];
  y.title = `${y.title.replace(/#shorts/gi, "").trim().slice(0, 81).trim()} #shorts`;
  if (dis && !y.description.trim().endsWith(dis)) y.description = `${y.description.replace(dis, "").trim()} ${dis}`;
  y.tags = y.tags.slice(0, 10);
  const fit = fitStaging(s);
  if (fit.length) console.log(`   Regie im Code: ${fit.join("; ")}`);
  const cycle = ANGLES;
  let k = 0, last = "";
  s.scenes.forEach((sc, i) => {
    sc.shots ??= [];
    const words = sc.narration.split(/\s+/).map((w) => w.replace(/[^\p{L}\p{N}$']/gu, "")).filter((w) => cueWord(w));
    if (!sc.shots.length && words.length) sc.shots.push(i === 0 || sc.setting !== s.scenes[i - 1].setting ? { cue: words[0], kind: "establish" } : { cue: words[0], kind: "medium", on: sc.cast[0].who });
    if (sc.shots.length < 2 && words.length > 1) {
      const used = new Set(sc.shots.map((x) => cueWord(x.cue)));
      const cue = [...words].reverse().find((w) => !used.has(cueWord(w)));
      const other = sc.cast.find((c) => c.who !== "tim");
      if (cue) sc.shots.push(other ? { cue, kind: "reaction", on: other.who } : { cue, kind: "close", on: sc.cast[0].who });
    }
    // fehlende Winkel abwechselnd setzen, nie zweimal derselbe hintereinander
    for (const sh of sc.shots) {
      if (sh.angle && sh.angle !== last) { last = sh.angle; continue; }
      if (sh.angle) continue;
      let a = cycle[k++ % cycle.length];
      if (a === last) a = cycle[k++ % cycle.length];
      sh.angle = a; last = a;
    }
  });
  return s;
}

// ---- Regie-Prüfung im Code (ohne KI, ofix 23.12.2026: Grinch ist der Maßstab) ----
const NUM: Record<string, number> = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const MULT: Record<string, number> = { hundred: 100, thousand: 1e3, million: 1e6, billion: 1e9, k: 1e3, m: 1e6, mil: 1e6, mio: 1e6, b: 1e9, bn: 1e9 };
/** Alle Zahlen eines Textes, als Ziffern oder Wörter ("twenty million" = 20000000, "ninety-two" = 92, "150" = 150) */
export function numbersIn(text: string): number[] {
  const out: number[] = [];
  const toks = text.toLowerCase().replace(/(\d),(\d{3})/g, "$1$2").replace(/\b([a-z]+) point ([a-z]+)\b/g, (m, a, b) => (a in NUM && b in NUM ? `${NUM[a]}.${NUM[b]}` : m)) // "one point three billion" = 1.3 billion
    .match(/\d+(\.\d+)?|[a-z]+|[.!?;:,]/g) ?? []; // Satzzeichen trennen Zahlen
  let cur: number | null = null, total = 0;
  const flush = () => { if (cur !== null || total) out.push(total + (cur ?? 0)); cur = null; total = 0; };
  for (const t of toks) {
    if (/^\d/.test(t)) { flush(); cur = Number(t); }
    else if (t in NUM) cur = cur !== null && cur % 100 >= 10 && NUM[t] >= 10 ? cur * 100 + NUM[t] : (cur ?? 0) + NUM[t]; // "nineteen ninety-seven" = 1997
    else if (t in MULT && (cur !== null || total)) { const v: number = (cur ?? 1) * MULT[t]; if (MULT[t] >= 1e3) { total += v; cur = null; } else cur = v; }
    else if (t === "and" && cur !== null) continue;
    else flush();
  }
  flush();
  return out;
}
/** Zahl einer Einblendung ("20 MILLION", "HOUR 8", "$65M", "200+"), null = keine Zahl */
const ILL = /\b(sick|ill|illness|fever|flu|vomit\w*|poison\w*|nause\w*|dysentery|disease|doctor|hospital|pain\w*|hurts?|burns?|itch\w*|glue|torture|freez\w*|frozen|cold|exhaust\w*|faint\w*|dizzy)\b/i;
export const counterNumber = (v: string) => numbersIn(v.replace(/\$/g, " "))[0] ?? null;

const POSE: [RegExp, (typeof ACTIONS)[number]][] = [[/\b(sit|sits|sitting|seated|sat)\b/i, "sit"], [/\b(lie|lies|lying|collapse[sd]?)\b/i, "lie"], [/\b(stand up|stands up|jump up|jumps up|get up|gets up)\b/i, "stand_up"], [/\bpunch\w* (your|his|her) (own )?leg\b/i, "punch_leg"]];
const RAIDERS_ONLY = new Set(["explorer", "swordsman"]);

/** Bild zeigt, was der Satz sagt: Figuren ohne Aufgabe raus, Haltung passend zum Satz, Einblendung nie gegen die gesprochene Zahl, Kurzname. Eindeutiges wird behoben. */
export function fitStaging(s: Story): string[] {
  const fixed: string[] = [];
  const raiders = /raiders|indiana jones|lost ark/i.test(s.movie);
  if (!s.short?.trim()) { // nur eindeutige Kurzform setzen, sonst rechnet der Schnitt sie aus dem Titel
    const k = s.movie.split(":")[0].replace(/^dr\.? seuss'?s? /i, "").toUpperCase().trim();
    if (k.length <= 18) { s.short = k; fixed.push(`short = ${k}`); } else fixed.push("short fehlt (Titel zu lang, Schnitt kürzt)");
  }
  s.scenes.forEach((sc, i) => {
    const at = `Szene ${i + 1}`;
    // Figur ohne Aufgabe: keine echte Rolle, redet nicht, hält nichts, keine Einstellung auf sie (tim = du bleibt)
    const GENERIC = /^(|assistant|helper|crew|crew member|bystander|extra|friend|onlooker|observer|background|witness)$/i;
    const busy = (w: string) => w === "tim" || !GENERIC.test(sc.cast.find((c) => c.who === w)?.role?.trim() ?? "") || sc.lines?.some((l) => l.who === w) || sc.props.some((p) => p.holder === w) || sc.shots?.some((x) => x.on === w);
    const idle = sc.cast.filter((c) => !busy(c.who));
    if (idle.length && sc.cast.length > idle.length) { sc.cast = sc.cast.filter((c) => busy(c.who)); fixed.push(`${at}: ohne Aufgabe raus (${idle.map((c) => c.who).join(", ")})`); }
    // Raiders-Kostüm nur bei Raiders
    sc.cast.forEach((c) => { if (!raiders && c.outfit && RAIDERS_ONLY.has(c.outfit)) { c.outfit = "default"; fixed.push(`${at}: Raiders-Kostüm bei ${c.who} entfernt`); } });
    // Krank (grünes Gesicht) nur, wenn die Geschichte von Krankheit, Schmerz oder Kälte handelt, sonst erschrocken
    if (!ILL.test([s.hook, ...s.scenes.map((x) => x.narration)].join(" "))) {
      const n = [...sc.cast, ...(sc.shots ?? [])].filter((c) => { const x = c as { action?: string; act?: string; sick?: boolean }; const hit = x.action === "sick" || x.act === "sick" || !!x.sick; if (x.action === "sick") x.action = "shocked"; if (x.act === "sick") x.act = "shocked"; if (x.sick) x.sick = false; return hit; }).length;
      if (n) fixed.push(`${at}: krank ohne Grund, jetzt erschrocken`);
    }
    // Haltung passend zum Satz (du = tim, sonst die erste Figur)
    const doer = sc.cast.find((c) => c.who === "tim") ?? sc.cast[0];
    for (const [re, pose] of POSE) {
      if (re.test(sc.narration) && doer && !sc.cast.some((c) => c.action === pose) && !sc.shots?.some((x) => x.act === pose)) { doer.action = pose; fixed.push(`${at}: ${doer.who} ${pose}`); break; }
    }
    // Stempel zeigt sonst immer "YES", auch wenn die Szene eine Absage erzählt (Guardians)
    for (const p of sc.props) if (p.kind === "stamp" && p.action === "stamp" && /\b(no|denied|rejected|refused|declined|cancell?ed)\b/i.test(p.label ?? "")) { p.action = "deny"; fixed.push(`${at}: Stempel zeigt jetzt DENIED`); }
    // Einblendung darf der gesprochenen Zahl nie widersprechen: Zahl muss in der Szene (oder davor) gesagt werden
    if (sc.counter) {
      const n = counterNumber(sc.counter.value), said = numbersIn([s.hook, ...s.scenes.slice(0, i + 1).map((x) => x.narration)].join(" "));
      if (n !== null && !said.includes(n)) { fixed.push(`${at}: Einblendung "${sc.counter.value}" passt zu keiner gesagten Zahl, gestrichen`); delete sc.counter; }
    }
  });
  return fixed;
}

/** Sekunden pro Szene: Lesetempo ohne Ton ca. 2,1 Wörter/s plus Zeit zum Hinschauen */
export const sceneSeconds = (sc: Scene) => Math.max(4.5, sc.narration.split(/\s+/).length / 2.1 + 1.5);

/** Zeilen fürs Story-Prompt: KI-Requisiten im selben Format wie die Liste in agents/story-autor.md */
export const genPropPrompt = () => {
  const g = Object.values(GEN);
  return g.length ? `\n\nMore props you may use (same rules):\n${g.map((x) => `  - ${x.kind}: ${Object.keys(x.actions).join(", ")} | ${x.places.join(", ")} (${x.desc})`).join("\n")}\n` : "";
};
