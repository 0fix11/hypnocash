// Wird von pipeline/build-prop.ts neu geschrieben. Nicht von Hand pflegen.
import type { GenProp } from "./types";
import microphone from "./microphone";
import pistol from "./pistol";
import sword from "./sword";

export const GEN: Record<string, GenProp> = { microphone, pistol, sword };
