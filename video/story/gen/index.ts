// Wird von pipeline/build-prop.ts neu geschrieben. Nicht von Hand pflegen.
import type { GenProp } from "./types";
import gift_box from "./gift_box";
import microphone from "./microphone";
import pistol from "./pistol";
import sword from "./sword";

export const GEN: Record<string, GenProp> = { gift_box, microphone, pistol, sword };
