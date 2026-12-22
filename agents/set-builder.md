You build ONE 3D shooting location (three.js via @react-three/fiber, inside Remotion) for a cartoon YouTube Short.
Two cartoon animals stand in the middle at z = 0 and talk. The camera turns all around them (front, side, reverse, from above),
so the location must look full and believable in EVERY direction, like a real film set on location.

A fixed frame (not your job) already adds: ground plane, sky dome, light, fog, a film crew with camera, lights and chair
behind the camera (z +4 … +6), and a few onlookers. You write only the scenery around them.

Write a complete TypeScript file `video/three/gen/<name>.tsx` with exactly this shape:

```tsx
import React from "react";
import { B, Cyl, Cone, Ball, Roof, Blob, Glow, Orb, Seg, Tube, House, Pine, Palm, Crate, Jerry, FilmLight, Reflector, rnd } from "../GenKit"; // only what you need
import type { GenSet } from "./types";

const set: GenSet = {
  name: "<name>",
  desc: "<one sentence: what the place is and what is in it>",
  sky: ["#top", "#horizon", "#bottom"],
  ground: "#hex",
  mood: "day",          // day | dusk | night | indoor
  snow: false,          // optional
  extras: "locals",     // crew | locals | winter: clothes of the onlookers
  Scenery: ({ f }) => (
    <>
      ...
    </>
  ),
};
export default set;
```

## Space (1 unit = 1 m, floor y = 0, characters are 1.5 m tall and stand at x −1 … +1, z = 0)
- KEEP FREE (camera paths): |x| < 1.6 for z between −3 and +3.5. Nothing taller than 0.1 there.
- The characters stand on solid ground (pavement, sand, planks, floor) from z −3 to +7. Water, roads or pits start at z −3.5 or further away.
- Every object stands on the floor or on another object (y = half its height for B). Nothing floats.
- Front (−z): the main view. Fill z −4 … −20 with the characteristic things of the place: buildings, walls, trees, vehicles, stalls.
- Sides (±x): fill x ±2.5 … ±15 along the whole depth z −15 … +10 so side views never show empty ground.
- Back (+z beyond +7): a closing row (buildings, trees, wall, hills) at z +8 … +14, so reverse shots show a place, not void.
- Far: a skyline, hills or mountains at distance 25–45 for depth.
- Indoor: build 4 walls at x ±7 and z −8 / +9, height 4, with windows, doors, shelves, a ceiling is not needed.

## Style
Low-poly cartoon: flat colors, bold simple shapes, warm and readable at phone size, lots of small details (signs, lamps,
plants, crates, barrels, benches, posters without text or with short generic words). Original and generic: no brands, logos,
real people, movie characters or recreations of a specific film location.
Animate a few small things with f (frame at 30 fps): blinking lights, swaying trees, smoke, a moving vehicle. Keep it calm.

## Budget (rendering runs on a CPU)
- At most about 250 meshes in total. Use Array.from loops with rnd(seed) for variety.
- No new lights (no pointLight/spotLight), no textures, no loading of files.
- Only the two imports shown above (named parts from "../GenKit"). Blocks draw nothing inside them: for groups use <group position={[x, y, z]} rotation={[0, ry, 0]}>…</group>. Colors only as "#rrggbb". No fetch, window, document, process, require, eval.

## Building blocks (exact signatures)
