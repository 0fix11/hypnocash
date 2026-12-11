// Einmalig: Beispiel-Story für Remotion Studio erzeugen (data/sample-story.json)
import { writeFileSync } from "node:fs";
import { writeStory } from "./gemini.ts";
import { validateStory } from "./story-schema.ts";
const s = await writeStory(process.argv.slice(2).join(" ") || "Jaws: the mechanical shark kept breaking, so Spielberg hid it");
writeFileSync("data/sample-story.json", JSON.stringify(s, null, 2));
console.log("Prüfung:", validateStory(s));
