// Wird von pipeline/build-prop.ts neu geschrieben. Nicht von Hand pflegen.
import type { GenProp } from "./types";
import camera_row from "./camera_row";
import contact_lens from "./contact_lens";
import contract from "./contract";
import cowboy_doll from "./cowboy_doll";
import crowd_front from "./crowd_front";
import santa_float from "./santa_float";
import empty_seats from "./empty_seats";
import flagpole from "./flagpole";
import gift_box from "./gift_box";
import glue_brush from "./glue_brush";
import lunch_box from "./lunch_box";
import memo_pad from "./memo_pad";
import paper_bag from "./paper_bag";
import microphone from "./microphone";
import pistol from "./pistol";
import soda_bottle from "./soda_bottle";
import soda_can from "./soda_can";
import space_toy from "./space_toy";
import ranking_board from "./ranking_board";
import sword from "./sword";
import stop_motion_puppet from "./stop_motion_puppet";
import head_tray from "./head_tray";
import whip from "./whip";

export const GEN: Record<string, GenProp> = { camera_row, contact_lens, contract, cowboy_doll, crowd_front, santa_float, empty_seats, flagpole, gift_box, glue_brush, head_tray, lunch_box, memo_pad, microphone, paper_bag, pistol, ranking_board, soda_bottle, soda_can, space_toy, stop_motion_puppet, sword, whip };
