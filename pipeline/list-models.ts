import { geminiClient } from "./gemini.ts";
const ai = geminiClient();
const pager = await ai.models.list();
for await (const m of pager) {
  if (m.name?.includes("gemini")) console.log(m.name, "|", m.displayName);
}
