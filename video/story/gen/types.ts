// Requisiten, die eine KI (pipeline/build-prop.ts) selbst baut. Eine Datei pro Requisite in video/story/gen/<kind>.tsx.
import type React from "react";

export type GenProp = {
  kind: string; // snake_case, eindeutig
  desc: string; // ein Satz fürs Story-Prompt: was es ist, was die Aktion zeigt
  bottom: number; // Abstand Mittelpunkt (0,0) → Unterkante in px (steht damit auf dem Boden)
  places: ("ground" | "hand" | "air")[];
  actions: Record<string, number>; // Aktion → Länge in Frames (30 fps); "appear" immer dabei
  /** Zeichnung um (0,0), ca. 400 px breit, Sticker-Stil. t = Frame, act = Aktion, k = Fortschritt 0..1 (1 = fertig) */
  art: (t: number, act: string, k: number, place?: string) => React.ReactNode;
  /** optional: Größe in der Hand relativ zur Bodengröße (z. B. 2 = doppelt so groß), Standard 1 */
  hand?: number;
};
