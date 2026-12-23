// Wird von pipeline/build-prop.ts neu geschrieben. Nicht von Hand pflegen.
import type { GenProp } from "./types";
import gift_box from "./gift_box";
import lunch_box from "./lunch_box";
import memo_pad from "./memo_pad";
import paper_bag from "./paper_bag";
import microphone from "./microphone";
import pistol from "./pistol";
import soda_bottle from "./soda_bottle";
import soda_can from "./soda_can";
import sword from "./sword";
import whip from "./whip";

export const GEN: Record<string, GenProp> = { gift_box, lunch_box, memo_pad, microphone, paper_bag, pistol, soda_bottle, soda_can, sword, whip };
