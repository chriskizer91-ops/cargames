# Redline County 6: The Great Dune

One map: the town, the high country round it, the salt flats, the white sand dunes, the pass and the Great Dune's summit. Drive it in the Rock & Mud or the stock SUV, or fly the bush plane.

This folder holds the game as Christopher shared it on Dec 19, 2026, and two look passes on top of it: the dunes, then the salt flats.

![Look 2, before and after](docs/pictures/look-2-before-and-after.jpg)

## Play it

Open one of these in Chrome or Edge. Each is one file and needs no internet.

| File | What it is |
|---|---|
| `build/Redline-County-6-The-Great-Dune-Look-2.html` | The game with look passes 1 and 2 (23.8 MB). Its corner label ends "Look 2". |
| `original/Redline-County-6-The-Great-Dune.html` | The game exactly as shared (23.7 MB). |

## Look pass 1: the dunes (Dec 19, 2026)

The trailhead already grew grass, ferns, flowers and trees. The salt, the dunes, the pass and the summit were bare ground. This pass carries the same idea out onto the sand.

- **Ripples.** The sand drew ruled ripples running one way across the ripples painted in its photograph running the other, which made a woven pattern. Now there is one set, running north and south as the west wind leaves them. They wander, fork, fade in patches and stop on slip faces.
- **Things on the sand.** Bunch grass, grey-green shrubs, soaptree yucca with and without a flower stalk, bleached dead wood, a low mat with purple flowers, and pebbles. They come in drifts, mostly in the hollows between dunes, never on a slip face, the road or the salt.
- **Shadows.** The plants cast them on Medium and above (the nearest shadow map only on Low, none on Mobile).
- **The Great Dune.** Plants thin out from 40 m above the flats and are gone by 200 m.
- **The phone setting** keeps the photograph's ripples, turned to run the right way.

Nothing new is solid: the truck drives through the plants and they do not bend.

### Checked

In a test browser without a graphics card, at 1280 by 720. Triangle counts are real; frame rates were not measured.

| Where | Result |
|---|---|
| Dunes, High | 139 plants in view, about 55,000 triangles; about 590,000 drawn in all |
| Dunes, Mobile | 106 plants, no plant shadows; about 310,000 drawn in all |
| The Pass | Grass and yucca along the road at the dune's foot |
| Trailhead, salt flats | No new plants, as intended |

![Look 1, before and after](docs/pictures/look-1-before-and-after.jpg)

## Look pass 2: the salt flats (Dec 19, 2026)

- **Ridges.** The salt was flat, with dark hairlines drawn where it had cracked. A real salt flat buckles upward: the cracks are low white ridges that join into many-sided pans a metre or two across. The crust now does that. Each ridge is about 15 cm wide and up to 2 cm tall, catches the sun as real relief, and rises and falls along its length.
- **Pans.** Each pan is a shade of its own, some stained tan where the mud shows through, with a darker damp line at the foot of each ridge.
- **Skin.** Lumps the size of a hand and pits the size of a pea, close up.
- **The salt's edge.** Nothing grows on open salt. Where the salt meets other ground there is a band of low red-green pickleweed, tufts of salt grass and a few pebbles, thicker the nearer the edge.
- **The high country's rim.** The ring of bare dirt between the high country and the salt or the sand grows as open sand does.

The phone setting draws no fine ground detail at all, so on Mobile and Low the salt is as it was, apart from the plants at its edge.

### Checked

| Where | Result |
|---|---|
| Salt flats, High | Pans and ridges out to about 40 m; no plants on open salt |
| The salt's edge, High | 53 plants in view, about 29,000 triangles |
| Dunes, High | 139 plants, the same as Look 1 |
| Trailhead | No new plants |
| Salt flats, Mobile | Runs; salt unchanged |

Not yet tested on Christopher's laptop or Pixel 7a.

## How the look passes are kept

The game is one file, and that file is its source. So the passes are kept as one list of changes to the original, not as a second copy to edit by hand.

| File | What it holds |
|---|---|
| `look/changes.py` | Each change: the exact text in the original and what replaces it. The sand's and the salt's shading, the plants' wind, the hooks that draw them, the corner label. |
| `look/life.js` | The new code that grows things on the sand and at the salt's edge: the six shapes, the rules for where each grows, and the drawing. |
| `look/build.py` | Applies the changes to the original and writes the file in `build/`. |

```
python3 look/build.py
python3 look/build.py --check
```

The first writes the build. The second builds in memory and compares with the file in `build/`; on Dec 19, 2026 they were the same, byte for byte. The Look 1 file is in this branch's history (commit `e02471c`). Every change must be found exactly once in the original, or the build stops and says which one.

In the game, `window.__rcLife()` in the browser's console gives the count of each plant in view.

## What comes next

1. The Great Dune and summit: rock breaking through the sand, snow in drifts.
2. The high country's trees: rougher bark, real branches near the truck.

![The four places before](docs/pictures/four-places-before.jpg)
