# The Studio cars' kit

The code that builds City Limits' cars at their most detailed: the Studio 2 models (590,000 to 890,000 triangles
each: the body, a finished cabin, the whole underside, the engine bay, every wheel and brake) and, for the three cars
that have no Studio 2 yet, their Studio models (520,000 to 620,000). Nothing here is a model file: it is the builders,
and a car is built from them in a background worker the first time it is wanted (4 to 10 seconds).

- `src/` is Salt Mini Plus's `models/src`, copied unchanged from that repo at commit `ba6be97` (2 Dec 2026), without
  the cars City Limits doesn't have (the Beacon, the muscle car, the pickup, the Trail, the wagon, the SUV Race):
  - `src/game/`: the game's own builders as Road Not Found has them (each car's shape, wheelbase and track)
  - `src/hd/`: the Studio kit
  - `src/cars/<car>/`: each car's own Studio detail; a `9x_s2` file is its Studio 2
- `s2make.js` is Salt & Sand's own `s2Make` (the page's `S2MAKE_SRC`, as it is): it builds one car with the kit and
  hands it back in the game's mesh form, in pieces (body, glass, hood, liner, engine, wheel, brake).

`tools/build.mjs` joins `src/` in the Studio viewer's order (game, hd, then each car's folder, files by name) into the
page as text for the worker. `node tools/s2_check.mjs` builds every car here in Node and prints its triangles.

| Build | Model | Triangles |
| --- | --- | --- |
| Stock SUV | Studio 2 | 808,095 |
| SUV Sleeper | Studio 2 | 892,380 |
| SUV Rock & Mud | Studio 2 | 790,531 |
| Coupe | Studio 2 | 707,820 |
| Coupe GT | Studio 2 | 653,405 |
| Hatch | Studio 2 | 597,831 |
| Hatch Group B | Studio 2 | 653,575 |
| Wedge | Studio 2 | 590,493 |
| Wedge Night Runner | Studio 2 | 637,948 |
| Electric sedan | Studio | 522,140 |
| Hypercar | Studio | 623,113 |
| Hypercar Track | Studio | 558,287 |
| Electric Race | the game's own | no Studio model exists |

To bring in a newer kit: replace `src/` from Salt Mini Plus, run `node tools/s2_check.mjs`, then `node tools/build.mjs`.
