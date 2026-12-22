// Datenformat für "The true stories behind famous movies": Gemini liefert Geschichte + Storyboard.
import { GEN } from "../video/story/gen/index.ts"; // KI-Requisiten (pipeline/build-prop.ts)
import { PROP_RULES } from "../video/story/Props.tsx"; // erlaubte Aktion/Ort je Requisite (Szenerie pflegt die Liste)
export const WHO = ["tim", "bruno", "pip"] as const;
export const HATS = ["none", "beret", "cowboy", "crown", "tophat", "police", "beanie", "santa", "fedora", "bush_hat", "head_wrap", "elf_hat"] as const;
/** Kostüm pro Figur und Szene (video/characters/Cast.tsx): winter = Mütze + Schal, suit = Anzug + Krawatte, santa = Weihnachtsmann */
export const OUTFITS = ["default", "winter", "suit", "santa", "cardigan", "artist", "explorer", "swordsman", "elf"] as const;
export const ACTIONS = ["talk", "point", "shocked", "celebrate", "idle", "sick"] as const; // sick = grünlich-blass mit Schweiß (Schnitt)
export const PROPS = ["shark", "boat", "barrel", "film_camera", "money_bag", "clock", "calendar", "trophy", "robot", "popcorn", "explosion", "script", "question", "music", "stamp", "paint_can", "bill", "computer", "car", "toy", "air_cushion", "tv", "storyboard_book", "stopwatch", "armor", "cereal_box", "snow_machine"] as const;
/** Was die Requisite tut: startet, wenn Tim das Stichwort (cue) sagt. Zeichnung in video/story/Props.tsx (Szenerie). */
export const PROP_ACTIONS = ["appear", "sink", "surface", "swim", "attach_barrels", "break", "roll", "explode", "spill", "spin_fast", "tear_off", "fall", "stamp", "swing", "grow", "fly", "delete", "wrap", "drive", "vanish", "pickup", "drop", "switch_on", "slam", "count", "deny", "assemble", "spray"] as const;
/** Wo die Requisite ist: im Wasser, auf dem Boden, in der Hand einer Figur (holder) oder frei (nur explosion/question/music) */
export const PLACES = ["water", "ground", "hand", "air"] as const;
export const SETTINGS = ["film_set", "office", "desert", "city_night", "space", "ocean", "courtroom", "studio", "jungle", "snow", "snowy_street", "living_room_xmas", "animation_studio", "home_office", "night_road", "highrise", "workshop", "cinema", "desert_location", "nyc_street_winter"] as const;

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
export type ScriptedShot = { angle?: (typeof ANGLES)[number]; cue: string; kind: (typeof SHOT_KINDS)[number]; on?: (typeof WHO)[number] | "prop0" | "prop1"; act?: (typeof ACTIONS)[number] };
/** Erzähl-Takt der Szene (Skript): hilft Schnitt und Ton, Spannung zu bauen. */
export const BEATS = ["setup", "plant", "rule", "complication", "escalation", "turn", "payoff", "twist"] as const;
/** Dialogzeile: wer spricht (Figur aus der Szene oder "narrator" = Tims Erzählstimme) und was. narration = alle Zeilen hintereinander. */
export type Line = { who: (typeof WHO)[number] | "narrator"; text: string };
/** Spannungsstufe der Stimme (Ton-Sitzung, tts_cb.py); fehlt = Ton leitet sie selbst ab */
export const DELIVERY = ["whisper", "low", "normal", "loud"] as const;
/** Geräusche als Teil der Geschichte: SFX startet auf dem Stichwort (wie props.cue). Lautmalerei nie sprechen lassen, sondern hier. */
export const SFX = ["bells", "knock", "chains", "wind", "door", "glass", "heartbeat", "lights_out", "swoosh", "gunshot", "crowd", "traffic", "burp", "camera", "phone", "crickets", "train", "ice", "steps_snow"] as const;
export type Sound = { sfx: (typeof SFX)[number]; cue: string };
/** Einblendung (Schnitt): where = Ort/Zeit-Badge (bleibt, bis eine Szene ein neues hat), counter = roter Zähler-Kasten, key = Wort aus narration, im Untertitel rot */
export type Counter = { value: string; label: string; source?: string };
/** veraltet, durch where/counter ersetzt; bleibt, bis StoryVideo umgestellt ist */
export type Hud = { place?: string; counter?: string };
export type Scene = { hud?: Hud; where?: string; counter?: Counter; key?: string; delivery?: (typeof DELIVERY)[number]; sounds?: Sound[]; narration: string; caption: string; setting: (typeof SETTINGS)[number]; cast: CastInScene[]; props: PropInScene[]; shots?: ScriptedShot[]; beat?: (typeof BEATS)[number]; lines?: Line[] };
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
  year: number;
  hook: string;
  scenes: Scene[];
  outro: string;
  sources: string[];
  youtube: { title: string; description: string; tags: string[] };
  voice?: VoiceClip[]; // [Hook, Szene 1..n, Outro]; fehlt = stummes Video mit geschätzten Zeiten
};

/** Erzählform "you"/"cast" braucht mehr Szenen (Geschichte statt Bericht, ofix 21.12.2026): bis ca. 75 s */
export const MAX_SCENES = 14;
// Längen stehen nur im Prompt und in validateStory: Grenzen im Schema machen es für Gemini zu komplex (Fehler 400)
const str = (_maxLength: number) => ({ type: "string" });
export const storyJsonSchema = {
  type: "object",
  properties: {
    lang: { type: "string", enum: LANGS },
    mode: { type: "string", enum: ["narrator", "you", "cast"] },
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
          counter: { type: "object", properties: { value: str(10), label: str(20), source: str(30) }, required: ["value", "label"] },
          key: str(20),
          shots: {
            type: "array",
            items: { type: "object", properties: { cue: str(20), kind: { type: "string", enum: SHOT_KINDS }, on: { type: "string", enum: [...WHO, "prop0", "prop1"] }, act: { type: "string", enum: ACTIONS } }, required: ["cue", "kind"] },
          },
          sounds: { type: "array", items: { type: "object", properties: { sfx: { type: "string", enum: SFX }, cue: str(20) }, required: ["sfx", "cue"] } },
          lines: {
            type: "array",
            items: { type: "object", properties: { who: { type: "string", enum: [...WHO, "narrator"] }, text: str(140) }, required: ["who", "text"] },
          },
          caption: str(28),
          setting: { type: "string", enum: SETTINGS },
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
        required: ["narration", "caption", "setting", "cast", "props", "beat"],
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
  required: ["movie", "year", "hook", "scenes", "outro", "sources", "youtube"],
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
    if (sc.narration.length > 140) e.push(`Szene ${i + 1}: Erzähltext zu lang`);
    if (sc.caption.length > 28) e.push(`Szene ${i + 1}: Caption zu lang`);
    if (sc.beat && !BEATS.includes(sc.beat)) e.push(`Szene ${i + 1}: beat "${sc.beat}" unbekannt (${BEATS.join(", ")})`);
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
  if (s.sources.length < 2) e.push("Mindestens 2 Quellen nötig");
  if (JSON.stringify(s).toLowerCase().includes("hypnocash")) e.push("Codename im Text");
  return e;
}

/** Sekunden pro Szene: Lesetempo ohne Ton ca. 2,1 Wörter/s plus Zeit zum Hinschauen */
export const sceneSeconds = (sc: Scene) => Math.max(4.5, sc.narration.split(/\s+/).length / 2.1 + 1.5);

/** Zeilen fürs Story-Prompt: KI-Requisiten im selben Format wie die Liste in agents/story-autor.md */
export const genPropPrompt = () => {
  const g = Object.values(GEN);
  return g.length ? `\n\nMore props you may use (same rules):\n${g.map((x) => `  - ${x.kind}: ${Object.keys(x.actions).join(", ")} | ${x.places.join(", ")} (${x.desc})`).join("\n")}\n` : "";
};
