You draw ONE animated prop for a cartoon YouTube Short (Remotion, React SVG, 1080x1920, 30 fps).

Write a complete TypeScript file `video/story/gen/<kind>.tsx` with exactly this shape:

```tsx
import React from "react";
import { OUT, Part, ell } from "../../characters/parts";
import type { GenProp } from "./types";

const cl = (v: number) => Math.min(1, Math.max(0, v));

const prop: GenProp = {
  kind: "<kind>",
  desc: "<one short sentence: what it is and what each action shows>",
  bottom: 150,            // px from (0,0) down to the bottom edge, so it stands on the floor
  places: ["ground"],     // any of "ground" | "hand" | "air"
  actions: { appear: 12, <action>: 40 }, // frames at 30 fps, 14–75
  art: (t, act, k) => {   // t = frame, act = current action, k = action progress 0..1 (1 = done)
    return <g>...</g>;
  },
};
export default prop;
```

Allowed imports: only the three lines above. No fetch, require, process, eval, window, document, images, fonts other than "Arial Black".

## Style (must match the existing props)
- Flat sticker style: dark outline `stroke={OUT}` width 8 on every main shape (5 on small details), round joins and caps.
- Main shapes with `<Part d="..." fill="#hex" />` (draws fill, cel shadow and outline). `ell(cx, cy, rx, ry)` gives an ellipse path for Part.
- Few clear colors, one white highlight stroke (`stroke="#fff" opacity={0.55}`) on big shapes.
- Centered on (0,0), about 300–420 px wide. `bottom` must equal the lowest y of the drawing.
- Simple, readable at phone size. No brand names, logos, movie characters or real people. Short generic labels are OK.

## Motion
- Idle motion should be subtle (`Math.sin(t / 12) * 3`).
- The action must be clearly visible at 35 %, 70 % and 100 % of k: something moves, opens, falls, lights up or changes. Use easing (`k * k`, `1 - (1 - k) ** 3`) and a small overshoot or squash at the end.
- When `act === "appear"` or k is 0, draw ONLY the idle prop: no tools, hands, effects or debris of the action yet. Extra objects of the action (scissors, sparks, pieces) enter only while k > 0.
- Size: a floor prop is about 350–450 px tall (the characters are about 600 px). Make it big, bold and readable, with the detail level of the reference props.
- Everything must be a pure function of t, act and k (no state, no random without a fixed seed).

Answer with the file content only, no explanation.
