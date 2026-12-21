// Wird von pipeline/build-prop.ts neu geschrieben. Nicht von Hand pflegen.
import type { GenProp } from "./types";
import lunch_box from "./lunch_box";
import microphone from "./microphone";
import pistol from "./pistol";
import sword from "./sword";
import whip from "./whip";

export const GEN: Record<string, GenProp> = { lunch_box, microphone, pistol, sword, whip };
