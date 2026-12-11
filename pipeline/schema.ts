// Datenformat eines Top-5-Rankings. Gemini liefert genau dieses JSON, Remotion rendert es.
export type RankItem = {
  rank: number;        // 5 = zuerst gezeigt, 1 = Höhepunkt am Ende
  name: string;        // kurzer Name, max. ~28 Zeichen
  fact: string;        // ein überraschender Satz, max. ~90 Zeichen
  stat?: string;       // optionale Zahl/Kennzahl, z. B. "85 km/h"
  emoji?: string;      // ein passendes Emoji als Platzhalter-Bild
  clip?: string;       // optional: Dateiname eines Clips aus inbox/ (später)
};
export type Ranking = {
  topic: string;
  hook: string;        // erste 2 Sekunden, max. ~60 Zeichen
  items: RankItem[];   // genau 5, sortiert von 5 nach 1
  outro: string;       // Frage an die Zuschauer, max. ~60 Zeichen
  sources: string[];   // Quellen für die Fakten
  youtube: { title: string; description: string; tags: string[] };
};

export const rankingJsonSchema = {
  type: "object",
  properties: {
    topic: { type: "string" },
    hook: { type: "string" },
    items: {
      type: "array", minItems: 5, maxItems: 5,
      items: {
        type: "object",
        properties: {
          rank: { type: "integer" }, name: { type: "string" }, fact: { type: "string" },
          stat: { type: "string" }, emoji: { type: "string" },
        },
        required: ["rank", "name", "fact"],
      },
    },
    outro: { type: "string" },
    sources: { type: "array", items: { type: "string" } },
    youtube: {
      type: "object",
      properties: {
        title: { type: "string" }, description: { type: "string" },
        tags: { type: "array", items: { type: "string" } },
      },
      required: ["title", "description", "tags"],
    },
  },
  required: ["topic", "hook", "items", "outro", "sources", "youtube"],
} as const;

export function validateRanking(r: Ranking): string[] {
  const errs: string[] = [];
  if (!r.items || r.items.length !== 5) errs.push("Es müssen genau 5 Plätze sein.");
  r.items?.forEach((it) => {
    if (it.name.length > 32) errs.push(`Name zu lang: ${it.name}`);
    if (it.fact.length > 110) errs.push(`Fakt zu lang (Platz ${it.rank})`);
  });
  if (r.hook.length > 70) errs.push("Hook zu lang.");
  if (/hypnocash/i.test(JSON.stringify(r))) errs.push("Interner Codename im Inhalt!");
  return errs;
}
