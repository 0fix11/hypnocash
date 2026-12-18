// Wird von pipeline/build-prop.ts neu geschrieben. Nicht von Hand pflegen.
import type { GenProp } from "./types";
import pistol from "./pistol";
import sword from "./sword";

export const GEN: Record<string, GenProp> = { pistol, sword };
