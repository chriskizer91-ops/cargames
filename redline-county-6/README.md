# Redline County 6: The Great Dune

One map: the town, the high country round it, the salt flats, the white sand dunes, the pass and the Great Dune's summit. Drive it in the Rock & Mud or the stock SUV, or fly the bush plane.

This folder holds the game as Christopher shared it on Dec 19, 2026, and look pass 1 on top of it.

![Before and after](docs/pictures/look-1-before-and-after.jpg)

## Play it

Open one of these in Chrome or Edge. Each is one file and needs no internet.

| File | What it is |
|---|---|
| `build/Redline-County-6-The-Great-Dune-Look-1.html` | The game with look pass 1 (23.8 MB). Its corner label ends "Look 1". |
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

Not yet tested on Christopher's laptop or Pixel 7a.

## How the look pass is kept

The game is one file, and that file is its source. So the pass is kept as a list of changes to the original, not as a second copy to edit by hand.

| File | What it holds |
|---|---|
| `look-1/changes.py` | Each change: the exact text in the original and what replaces it. The sand's shading, the plants' wind, the hooks that draw them, the corner label. |
| `look-1/life.js` | The new code that grows things on the sand: the six shapes, the rules for where each grows, and the drawing. |
| `look-1/build.py` | Applies the changes to the original and writes the file in `build/`. |

```
python3 look-1/build.py
python3 look-1/build.py --check
```

The first writes the build. The second builds in memory and compares with the file in `build/`; on Dec 19, 2026 they were the same, byte for byte. Every change must be found exactly once in the original, or the build stops and says which one.

In the game, `window.__rcLife()` in the browser's console gives the count of each plant in view.

## What comes next

1. The salt flats: the cracked crust with raised edges, and scrub at the margins.
2. The Great Dune and summit: rock breaking through the sand, snow in drifts.
3. The high country's trees: rougher bark, real branches near the truck.

![The four places before](docs/pictures/four-places-before.jpg)
