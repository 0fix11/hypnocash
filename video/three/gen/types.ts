// Drehorte, die eine KI (pipeline/build-set.ts) baut. Eine Datei pro Ort in video/three/gen/<name>.tsx.
// Der Rahmen (video/three/GenFrame.tsx) liefert Boden, Himmel, Licht, Filmteam im Gegenschuss und Statisten;
// die KI baut nur die Szenerie rundherum (Scenery).
import type React from "react";

export type GenSet = {
  name: string; // snake_case, eindeutig (wird zum setting)
  desc: string; // ein Satz fürs Story-Prompt: was der Ort ist
  sky: [string, string, string]; // Himmel oben, Horizont, ganz unten (Innenraum: Farben weit hinter den Wänden)
  ground: string; // Bodenfarbe
  mood: "day" | "dusk" | "night" | "indoor";
  snow?: boolean; // fallender Schnee
  extras?: "crew" | "locals" | "winter"; // Kleidung der Zuschauer-Statisten, die der Rahmen aufstellt
  /** Szenerie um die Spielfläche. Maßstab 1 = 1 m, Boden y = 0, Figuren stehen bei z = 0. f = Frame (30 fps). */
  Scenery: React.FC<{ f: number }>;
};
