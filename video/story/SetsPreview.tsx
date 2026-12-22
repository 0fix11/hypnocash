// Vorschau-Blätter für Szenen und Requisiten (nur zum Prüfen, nicht im Video)
import React from "react";
import { AbsoluteFill } from "remotion";
import { Background } from "./Backgrounds";
import { PropActor } from "./Props";
import { PROPS, SETTINGS } from "../../pipeline/story-schema";

const Tile: React.FC<{ w: number; h: number; s: number; label: string; children: React.ReactNode }> = ({ w, h, s, label, children }) => (
  <div style={{ width: w, height: h, position: "relative", overflow: "hidden", border: "4px solid #161616" }}>
    <div style={{ width: 1080, height: 1920, scale: String(s), transformOrigin: "0 0", position: "absolute" }}>{children}</div>
    <div style={{ position: "absolute", bottom: 4, left: 6, fontFamily: "Arial Black", fontSize: 22, color: "#fff", WebkitTextStroke: "4px #161616", paintOrder: "stroke fill" }}>{label}</div>
  </div>
);

export const SetsSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#222", flexDirection: "row", flexWrap: "wrap", alignContent: "flex-start" }}>
    {SETTINGS.map((k) => (
      <Tile key={k} w={270} h={480} s={0.25} label={k}>
        <Background setting={k} />
      </Tile>
    ))}
  </AbsoluteFill>
);

export const PropsSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#FFF6E5", flexDirection: "row", flexWrap: "wrap", alignContent: "flex-start" }}>
    {PROPS.map((k) => (
      <Tile key={k} w={270} h={380} s={0.5} label={k}>
        <div style={{ position: "absolute", left: -270, top: -200, width: 1080, height: 1920 }}>
          <PropActor p={{ kind: k, label: "", action: "appear", place: "air", cue: "" }} slot={0} />
        </div>
      </Tile>
    ))}
  </AbsoluteFill>
);

/* Aktionsblatt: jede Kachel zeigt eine Requisiten-Aktion im passenden Ort (Stichwort bei Frame 20, Schleife 150 Frames) */
import { Bruno, Pip, Tim } from "../characters/Cast";
import { FEET_Y, LAYOUT } from "./Camera";
import type { CastInScene, PropInScene, Scene } from "../../pipeline/story-schema";
import { ExtrasCtx, type SceneExtra } from "../three/Extras2D";

const CHAR = { tim: Tim, bruno: Bruno, pip: Pip };
type Demo = { title: string; setting: Scene["setting"]; p: Omit<PropInScene, "label" | "cue">; cast?: CastInScene["who"][] };
const DEMOS: Demo[] = [
  { title: "Hai sinkt", setting: "ocean", p: { kind: "shark", action: "sink", place: "water" } },
  { title: "Fässer am Hai", setting: "ocean", p: { kind: "shark", action: "attach_barrels", place: "water" } },
  { title: "Hai schwimmt", setting: "ocean", p: { kind: "shark", action: "swim", place: "water" } },
  { title: "Boot sinkt", setting: "ocean", p: { kind: "boat", action: "sink", place: "water" } },
  { title: "Roboter kaputt", setting: "film_set", p: { kind: "robot", action: "break", place: "ground" } },
  { title: "Kamera läuft", setting: "film_set", p: { kind: "film_camera", action: "roll", place: "ground" } },
  { title: "Geld kippt", setting: "office", p: { kind: "money_bag", action: "spill", place: "ground" } },
  { title: "Uhr rast", setting: "office", p: { kind: "clock", action: "spin_fast", place: "ground" } },
  { title: "Tage reißen ab", setting: "office", p: { kind: "calendar", action: "tear_off", place: "ground" } },
  { title: "Pokal fällt", setting: "studio", p: { kind: "trophy", action: "fall", place: "ground" } },
  { title: "Explosion", setting: "desert", p: { kind: "explosion", action: "explode", place: "air" } },
  { title: "Tim hält Skript", setting: "film_set", p: { kind: "script", action: "tear_off", place: "hand", holder: "tim" }, cast: ["tim"] },
  { title: "Stempel: YES", setting: "office", p: { kind: "stamp", action: "stamp", place: "ground" } },
  { title: "Pip stempelt", setting: "office", p: { kind: "stamp", action: "stamp", place: "hand", holder: "pip" }, cast: ["pip"] },
  { title: "Farbeimer pendelt", setting: "snow", p: { kind: "paint_can", action: "swing", place: "air" } },
  { title: "Rechnung wächst", setting: "office", p: { kind: "bill", action: "grow", place: "hand", holder: "tim" }, cast: ["tim"] },
  { title: "Rechnung reißt", setting: "office", p: { kind: "bill", action: "tear_off", place: "ground" } },
  { title: "Daten gelöscht", setting: "animation_studio", p: { kind: "computer", action: "delete", place: "ground" } },
  { title: "Computer in Decke", setting: "home_office", p: { kind: "computer", action: "wrap", place: "ground" } },
  { title: "Auto fährt", setting: "night_road", p: { kind: "car", action: "drive", place: "ground" } },
  { title: "Auto lädt Computer ein", setting: "night_road", p: { kind: "car", action: "pickup", place: "ground" } },
  { title: "Sturz aufs Luftkissen", setting: "film_set", p: { kind: "air_cushion", action: "drop", place: "ground" } },
  { title: "Fernseher geht an", setting: "highrise", p: { kind: "tv", action: "switch_on", place: "ground" } },
  { title: "Buch klappt zu", setting: "office", p: { kind: "storyboard_book", action: "slam", place: "ground" } },
  { title: "Stoppuhr zählt $", setting: "desert", p: { kind: "stopwatch", action: "count", place: "ground" } },
  { title: "Stempel: DENIED", setting: "office", p: { kind: "stamp", action: "deny", place: "ground" } },
  { title: "Rüstung baut sich", setting: "workshop", p: { kind: "armor", action: "assemble", place: "ground" } },
  { title: "Flocken: CRUNCH", setting: "film_set", p: { kind: "cereal_box", action: "spill", place: "ground" } },
  { title: "Kunstschnee", setting: "cinema", p: { kind: "snow_machine", action: "spray", place: "ground" } },
  { title: "Spielzeug zerfällt", setting: "animation_studio", p: { kind: "toy", action: "vanish", place: "ground" } },
  { title: "Skript fliegt", setting: "film_set", p: { kind: "script", action: "fly", place: "hand", holder: "tim" }, cast: ["tim", "bruno"] },
];

const DemoTile: React.FC<{ d: Demo }> = ({ d }) => {
  const cast: CastInScene[] = (d.cast ?? []).map((who) => ({ who, role: "", hat: "none", action: "talk" }));
  const { x, size } = LAYOUT[cast.length] ?? LAYOUT[1];
  const h = (size * 680) / 440;
  return (
    <Tile w={360} h={480} s={1 / 3} label={d.title}>
      <div style={{ position: "absolute", left: 0, top: -380, width: 1080, height: 1920 }}>
        <Background setting={d.setting} />
        {cast.map((c, i) => {
          const C = CHAR[c.who];
          return <div key={c.who} style={{ position: "absolute", left: x[i] - size / 2, top: FEET_Y - h * 0.92, width: size }}><C size={size} pose={{ expr: "happy", prop: "none" }} /></div>;
        })}
        <PropActor p={{ ...d.p, label: "", cue: "" }} slot={0} setting={d.setting} cast={cast} start={20} />
      </div>
    </Tile>
  );
};

export const ActionsSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#222", flexDirection: "row", flexWrap: "wrap", alignContent: "flex-start" }}>
    {DEMOS.map((d) => <DemoTile key={d.title} d={d} />)}
  </AbsoluteFill>
);

/* Kostümblatt: jede Figur in jedem Kostüm (Prüfung der Rig-Teile costume/scarf und der Mützen) */
const OUTFIT_LIST = ["default", "winter", "suit", "santa", "cardigan", "explorer", "swordsman", "elf"] as const;
export const OutfitSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#FFF6E5", flexDirection: "row", flexWrap: "wrap", alignContent: "flex-start" }}>
    {(["tim", "bruno", "pip"] as const).flatMap((who) =>
      OUTFIT_LIST.map((outfit) => {
        const C = CHAR[who];
        return (
          <div key={who + outfit} style={{ width: 270, height: 440, position: "relative", border: "3px solid #161616", boxSizing: "border-box" }}>
            <div style={{ position: "absolute", left: 15, top: 10, width: 240 }}><C size={240} pose={{ expr: "happy", prop: "none", outfit, glasses: outfit === "cardigan" }} /></div>
            <div style={{ position: "absolute", bottom: 4, left: 8, fontFamily: "Arial Black", fontSize: 22, color: "#161616" }}>{who} · {outfit}{outfit === "cardigan" ? " + glasses" : ""}</div>
          </div>
        );
      }),
    )}
    <div style={{ width: 270, height: 440, position: "relative", border: "3px solid #161616", boxSizing: "border-box" }}>
      <div style={{ position: "absolute", left: 15, top: 10, width: 240 }}><Tim size={240} pose={{ expr: "happy", prop: "none", outfit: "suit", hat: "fedora" }} /></div>
      <div style={{ position: "absolute", bottom: 4, left: 8, fontFamily: "Arial Black", fontSize: 22, color: "#161616" }}>tim · suit + fedora</div>
    </div>
    <div style={{ width: 270, height: 440, position: "relative", border: "3px solid #161616", boxSizing: "border-box" }}>
      <div style={{ position: "absolute", left: 15, top: 10, width: 240 }}><Bruno size={240} pose={{ expr: "happy", prop: "none", outfit: "artist", hat: "beret" }} /></div>
      <div style={{ position: "absolute", bottom: 4, left: 8, fontFamily: "Arial Black", fontSize: 22, color: "#161616" }}>bruno · artist + beret</div>
    </div>
    {([["tim", { outfit: "explorer", back: true }, "tim · back"], ["pip", { back: true, hat: "beret" }, "pip · back + beret"], ["bruno", { outfit: "swordsman", back: true }, "bruno · swordsman back"], ["tim", { outfit: "explorer", holsterEmpty: true }, "tim · holsterEmpty"]] as const).map(([who, extra, label]) => {
      const C = CHAR[who];
      return (
        <div key={label} style={{ width: 270, height: 440, position: "relative", border: "3px solid #161616", boxSizing: "border-box" }}>
          <div style={{ position: "absolute", left: 15, top: 10, width: 240 }}><C size={240} pose={{ expr: "happy", prop: "none", ...extra }} /></div>
          <div style={{ position: "absolute", bottom: 4, left: 8, fontFamily: "Arial Black", fontSize: 22, color: "#161616" }}>{label}</div>
        </div>
      );
    })}
  </AbsoluteFill>
);

/* Testblatt für KI-Requisiten (pipeline/build-prop.ts): 4 Momente der Aktion, Tim daneben als Größenvergleich, plus in Tims Hand */
import { Freeze } from "remotion";
import { GEN } from "./gen";
export type GenTestProps = { kind: string; setting?: Scene["setting"] };
export const GenPropTest: React.FC<GenTestProps> = ({ kind, setting = "office" }) => {
  const g = GEN[kind];
  if (!g) return <AbsoluteFill style={{ background: "#400", color: "#fff", fontSize: 60 }}>unbekannt: {kind}</AbsoluteFill>;
  const act = Object.keys(g.actions).find((a) => a !== "appear") ?? "appear";
  const len = g.actions[act];
  const cast: CastInScene[] = [{ who: "tim", role: "", hat: "none", action: "talk" }];
  const { x, size } = LAYOUT[1];
  const h = (size * 680) / 440;
  const place = (g.places.includes("ground") ? "ground" : g.places[0]) as PropInScene["place"];
  const tiles: { f: number; label: string; hand?: boolean }[] = [
    { f: 18, label: "vor der Aktion" }, { f: 20 + len * 0.35, label: `${act} 35%` },
    { f: 20 + len * 0.7, label: `${act} 70%` }, { f: 20 + len + 15, label: `${act} fertig` },
    ...(g.places.includes("hand") ? [{ f: 20 + len + 15, label: "in der Hand", hand: true }] : []),
  ];
  const scene = (tl: (typeof tiles)[number]) => (
    <>
      <Background setting={setting} />
      <div style={{ position: "absolute", left: (tl.hand ? x[0] : 220) - size / 2, top: FEET_Y - h * 0.92, width: size }}><Tim size={size} pose={{ expr: "happy", prop: "none" }} /></div>
      <PropActor p={{ kind: kind as PropInScene["kind"], label: "", cue: "", action: act as PropInScene["action"], place: tl.hand ? "hand" : place, holder: tl.hand ? "tim" : undefined }} slot={0} setting={setting} cast={tl.hand ? cast : []} start={20} anchor={tl.hand ? undefined : { x: 700, y: FEET_Y }} />
    </>
  );
  // Reihe 1: ganze Szene (Größe, Boden). Reihe 2: Nahaufnahme der Requisite (Details der Aktion), Ausschnitt 600×600 um die Requisite
  return (
    <AbsoluteFill style={{ background: "#222", flexDirection: "row", flexWrap: "wrap", alignContent: "flex-start", width: 1350 }}>
      {tiles.map((tl) => (
        <Freeze key={tl.label} frame={Math.round(tl.f)}>
          <Tile w={270} h={480} s={0.25} label={tl.label}>{scene(tl)}</Tile>
        </Freeze>
      ))}
      {tiles.length < 5 && <div style={{ width: 270, height: 480 }} />}
      {tiles.map((tl) => (
        <Freeze key={"z" + tl.label} frame={Math.round(tl.f)}>
          <Tile w={270} h={270} s={0.36} label={"nah: " + tl.label}>
            <div style={{ position: "absolute", left: tl.hand ? -(x[0] - 100) : -325, top: tl.hand ? -(FEET_Y - h * 0.95) : -(FEET_Y - 650), width: 1080, height: 1920 }}>{scene(tl)}</div>
          </Tile>
        </Freeze>
      ))}
    </AbsoluteFill>
  );
};

/* Drehort aus verschiedenen Blickwinkeln (3D): yaw/pitch wie bei Schnitt (Camera Shot) */
import { Use3D } from "./Backgrounds";
import { Camera } from "./Camera";
export const LocationViews: React.FC<{ setting?: Scene["setting"]; yaw?: number; pitch?: number; sick?: boolean; extras?: SceneExtra[]; outfit?: string }> = ({ setting = "desert_location", yaw = 0, pitch = 0, sick = false, extras, outfit = "explorer" }) => {
  const { x, size } = LAYOUT[2], h = (size * 680) / 440;
  const cast = [{ who: "tim", outfit, sick }, { who: "pip", hat: "beret" }] as const;
  return (
    <Use3D.Provider value>
      <ExtrasCtx.Provider value={extras}>
      <AbsoluteFill>
        <Camera setting={setting} shot={{ kind: "wide", from: 0, who: "tim", yaw, pitch }} next={120} cast={cast as never} bg={null}>
          {cast.map((c, i) => {
            const C = CHAR[c.who];
            return <div key={i} style={{ position: "absolute", left: x[i] - size / 2, top: FEET_Y - h * 0.97, width: size }}><C size={size} pose={{ expr: "smug", prop: "none", outfit: (c as { outfit?: never }).outfit, hat: (c as { hat?: never }).hat, sick: (c as { sick?: boolean }).sick }} /></div>;
          })}
        </Camera>
      </AbsoluteFill>
      </ExtrasCtx.Provider>
    </Use3D.Provider>
  );
};

/** Kontaktbogen eines Drehorts: eye, side, reverse, high nebeneinander (pipeline/build-set.ts, Bildprüfung) */
export const SetSheet: React.FC<{ setting?: string }> = ({ setting = "desert_location" }) => (
  <AbsoluteFill style={{ flexDirection: "row", background: "#000" }}>
    {([[0, 0], [22, 4], [168, 4], [10, 32]] as const).map(([yaw, pitch], i) => (
      <div key={i} style={{ position: "relative", width: 1080, height: 1920, flexShrink: 0 }}>
        <LocationViews setting={setting as Scene["setting"]} yaw={yaw} pitch={pitch} />
      </div>
    ))}
  </AbsoluteFill>
);
