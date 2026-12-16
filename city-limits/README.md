# City Limits

Night racing in and around a little desert town under a full moon: the town's streets and street lights,
the desert round it, and the salt flats past that, forever. A career (or free play) of challenges, jobs
for the town's people and a garage full of parts. No other cars on the road yet.

Open `dist/city-limits.html` in a browser with WebGL2 (a phone held sideways, or a laptop).

## What it's made of

- **Drawing:** Shiftlight 3's renderer (`src/render`, `src/render/glsl`) at its two lightest tiers only:
  **Mobile** (the phone default) and **Low** (the laptop default). Moon shadows in cascades, every street
  light in the cluster grid, headlights with a real low-beam cut-off, the reflection probe, haze, TAA with
  dynamic resolution, bloom and auto exposure. Low adds motion blur, a sharper probe and more haze steps.
- **Cars, physics, engines:** Dirt Sleeper HD's modules (`hd/`), joined into one ES module by
  `tools/build.mjs` (`build/hd.gen.js`). Four driving levels (Kids, Middle, Realistic, Sim), the
  Digital Engine's live synth for every engine, untouched, with Back Forty's "Fuller" tone after it and the
  "Like the bay" listener by default.
- **The physics, brought up to Salt & Sand's and Mud Lab 22.4's** (Dec 2026). City Limits already drove on an
  earlier copy of the physics those two use (Dirt Sleeper Mini 4's, `hd/40_physics.js`), so this is their later
  work brought in, not a different engine. Driven normally, every car does exactly what it did, bit for bit
  (`tools/physcheck.mjs`); what changed:
  - *From Salt & Sand:* its `40_physics.js` and `41_ground.js` as they are. An automatic no longer sits banging
    the limiter in a gear whose wheels won't stop spinning: after three hits, or half a second on it, it takes the
    next gear, and doesn't drop straight back. A car tumbling fast in the air no longer spins itself up until the
    numbers run out (a black screen): the tumble keeps the energy it had and tops out at six turns a second. A
    launch off the trans-brake starts no higher than just under the limiter. And the step makes far less garbage.
  - *From Mud Lab 22.4:* rollovers that roll like a car. A car on its side used to have its wheels still
    "touching", so the springs threw it back into the air (the Rock & Mud set down on its side jumped 0.9 m and
    never lay still). Past about 70 degrees between the car's up and the land's the wheels let go; between about
    52 and 70 they take the weight gradually. The land's up is taken broadly (2.2 m each way round the car), and
    only once the car leans, so a wheel on a rock face still pushes. The other side of that: a car that gets
    further over than that in the air is no longer bounced back onto its wheels by one tyre.
  - *The ground under it, City Limits' own:* a physics step asks the world for the ground about 80 times (every
    tyre, across its footprint), and each answer looked through every road point within 30 m and made a `Map` and
    a few objects doing it: a step cost 250 to 560 microseconds on the desert against 10 to 15 on a flat plane,
    and the collector ran 400 to 850 times in a minute's driving. The roads now have a second, tight hash for
    "is this point on a road" (`RoadIndex.on`), nothing in the query makes garbage, and the rock mounds and the
    bog are only looked at near them: 60 to 95 microseconds a step, 15 to 45 collections a minute. The ground it
    gives is the same ground, bit for bit, at a million points (`tools/groundcheck.mjs`).
- **Traffic** (Dec 2026), the way Salt Mini Plus's Salt Flats settled it, on City Limits' own roads. Cars drive
  Limits Boulevard round the town, both ways, and the Salt Road east and west, out to where the paving ends and back.
  - Each keeps its lane and its speed (about 38 mph in town, 60 on the Salt Road, a little over or under by the
    driver), slows for a bend, keeps a time gap to the car ahead and to you when you are in its lane ahead of it.
  - They are solid: a car is a wall to the physics. One you touch stops, and moves on once you are clear of it.
  - **The car is the low-triangle one made for distance**: Salt Mini Plus's traffic Coupe (`models/`), the game's
    own Coupe cut down to 4,976 triangles with the Studio 2 surface baked on, each in a paint of its own, its lamps
    lit at night and at golden hour. Up to 64 are drawn, the wheels left off past 220 m; the nearest three throw
    their headlamps on the road.
  - **MENU > Driving > Traffic**: Off, Light (a car every 400 m, 26 cars), Medium (200 m, 54) or Heavy (100 m, 109).
    It starts on Light. A challenge clears the road while you run it and puts the traffic back after.
  - `src/game/roadtraffic.js` (the lanes, the drivers, the boxes) and `src/render/trafficcar.js` (the drawing).
- **Day and dusk** (Dec 2026): the game still opens on its full-moon night, and now has the two times of day Salt &
  Sand and Mud Lab have beside theirs. **High noon**: the town switched off, the desert in sunlight, the salt white
  on the horizon. **Golden hour**: the sun low in the west, long shadows, the windows and the neon just coming on,
  your headlights on. MENU > Graphics > Time of day, or T on a keyboard; the choice is kept. The numbers are in
  `src/game/env.js` (the sun, the sky and the haze are that engine's; the exposure is aimed a little higher for
  the desert's dark earth).
- **The Studio cars** (Dec 2026): every car at its most detailed, as Salt & Sand and Mud Lab's bay show them. The
  page carries no model of them: it carries the kit that builds them (`s2/`: Salt Mini Plus's `models/src` and Salt &
  Sand's own `s2Make`, 936 KB of text) and builds a car in a background worker the first time you drive it (4 to 10
  seconds; the game's own car stands in, and a line on the screen says when the Studio one comes on).
  - **Studio 2** for the nine builds that have one: the SUV (Stock, Sleeper, Rock & Mud), the Coupe (Stock, GT), the
    Hatch (Stock, Group B), the Wedge (Stock, Night Runner). 590,000 to 890,000 triangles each against the game's
    own 46,000 to 61,000: the body, a finished cabin behind real glass, the whole underside, the engine bay, the
    wheels and the brakes behind them.
  - **Studio** (520,000 to 620,000 triangles) for the electric sedan and the two hypercars, which have no Studio 2
    yet. The Electric Race has neither and stays the game's own. `s2/README.md` has the table.
  - Drawn by `src/render/s2.js` (the worker, the pieces up to the graphics card one a frame, the last two cars kept)
    and `src/render/hdcar.js` (each piece placed from the physics: what turns of a wheel, and what only steers). The
    car shader (`glsl/hdcar.js`) has the Studio kit's surfaces (ids 70 to 108) with Salt & Sand's numbers, and the
    windows and clear lenses are laid over the cabin in the renderer's glass pass.
  - **In the garage** a rig is drawn as the Studio car of the build it was laid over: the paint is yours, the
    tyres' size is yours (the wheels are scaled to it), and the suspension sits where the physics puts it. The
    wheels' style and the arch flares are the build's own, as modelled.
  - **MENU > Graphics > Car model** switches between Studio and the game's own. Studio is the start on a laptop and
    off on a phone: a car is about 100 MB on the graphics card, and its shadows are drawn from the whole model.
- **Car drawing:** `src/render/hdcar.js` and `glsl/hdcar.js` draw the Dirt Sleeper meshes in Shiftlight's
  light (every Dirt Sleeper material, mud, liveries, plus a glow strip and underglow).
- **The world:** `src/world/clmap.js` + `clcity.js` (Shift City's generator made small: 6 x 6 blocks inside
  Limits Boulevard, palms, no expressway), `terrain.js` (the desert on an 8 m grid that the mesh and the
  physics share, five roads with graded profiles, jumps, rock mounds, boulders, scrub, cacti, power lines,
  reflector posts, CITY LIMITS signs, a gas station and a diner), `flats.js` (Shiftlight's endless flats,
  starting at 1.65 km), `clworld.js` (all of it for the renderer and the physics).
- **The game:** `src/game/main.js` (loop, cameras, title, HUD, dust and smoke, the run and job screens),
  `env.js` (the full moon), `menu.js` (pause menu with the job and every challenge), `sound.js` (engine bus
  and the electric voice).

## Career, garage, challenges, jobs

- **Two modes** (`src/game/profile.js`, saved as `cl-career` and `cl-free`). Career: a stock SUV and
  $2,500; challenges and jobs pay; money buys parts and cars at the dealer (hatch $9,000, coupe $24,000,
  electric $32,000, wedge $42,000, hypercar $68,000; the last three open only through a job). Free play:
  every car and every part, the money is a score.
- **Garage** (`src/game/garage.js`): Dirt Sleeper HD's parts and ratings (`hd/56_parts.js`, `57_ratings.js`)
  with City Limits' own (`hd/58_clparts.js`): parts for the electric car (motors, inverters, software,
  reduction gears), the wedge (a 5.7 V12 stroker) and the hypercar (a 5.6 V10), tyres, rides and kits for
  each, night paints, and an underglow slot. Each car keeps one rig; what you buy stays bought. A part you
  don't own goes on for a look first, with the bill. Six ratings (dirt, gravel, mountain, rocks, mud, asphalt)
  and the figures, with what a change does.
- **Challenges** (`src/game/chaldefs.js`, `chalrun.js`): 14 round the town and the desert: Limits Loop, Main
  Avenue Quarter, Downtown Dash, Neon Row Drift, Salt Road Run, the Salt Road speed trap, Ridge Road Climb,
  Wash Road, Rim Trail North, Rim Trail Lap, The Bog, Boulder Field, Big Air, Flying Mile. Cyan columns of
  light mark the starts (gold once you hold the gold); stop in the ring to start, or pick one from the pause
  menu. Lit gates, an arrow to the next, medals. Medal times come from robots (`tools/par.mjs` writes
  `src/game/pars.js`): bronze a little slower than the stock SUV, gold a little slower than the build made
  for that ground.
- **Jobs** (`src/game/quests.js`): Marisol at the garage, Deke at the gas station, Rosa at the diner, Vince
  and the Neon Row crew, Old Hal out on the salt. 14 jobs in five strings: deliveries against the clock,
  finding things, medals they want to see. A light in their colour means they have work; the next place is
  green. Three of them open the electric car, the wedge and the hypercar.
- **Lights in the world** (`src/game/markers.js`): neon geometry the renderer draws as dynamic world meshes.

## The 13 cars

| Car | Builds |
| --- | --- |
| SUV | Stock (the 4.6 V8 truck), Sleeper, Rock & Mud |
| Coupe | Stock, GT |
| Hatch | Stock, Group B |
| Electric (new) | Stock: two motors, 750 hp, one gear. Race: widebody, wing, slicks, three motors, 1,100 hp |
| Wedge (new) | Stock: late-80s mid-engine 5.2 V12, pop-up lamps. Night Runner: twin-turbo 5.7 V12, widebody, wing, neon slash, underglow |
| Hypercar (new) | Stock: modern mid-engine 5.2 V10, AWD. Track: 5.6 V10, shark fin, big wing, slicks |

The new bodies are `hd/34_ev.js`, `35_wedge.js`, `36_hyper.js`; their builds, engines and chassis
`hd/37_newbuilds.js`; the electric drive and its sound `hd/45_ev.js`. All original designs: no real
badges, names or signature details.

## Build and check

Needs Node 18 or newer. `npm install` fetches esbuild (the build) and Playwright (only the screenshot and
in-page check tools). `build/` is made by the build and isn't kept; `dist/city-limits.html` is the whole game
in one file (3.8 MB: 0.9 the game, 0.9 the Studio cars' kit, 2 the traffic car's pictures).

```
npm install
node tools/build.mjs                 # dist/city-limits.html (--lite: no Studio cars' kit and no traffic, about 3 MB smaller)
node tools/proving.js [ids]          # 0-60, quarter mile, top speed, 60-0 on flat tarmac
node tools/drive_check.mjs [ids] [level]   # robots on every road: distance, stuck, rolls, NaNs
node tools/worldcheck.mjs            # world sizes, timings, ground samples
node tools/physcheck.mjs olddir [ids] [level]   # two copies of hd/ stepped side by side: where they first differ
node tools/crash_check.mjs [ids] [olddir]   # a rollover, a car set on its side, a long tumbling fall, measured
node tools/groundcheck.mjs [oldsrc] [points]   # the ground against an older checkout's src/, bit for bit
node tools/tour.mjs dir places|cars  # screenshots (headless, software GL: slow)
node tools/cars.mjs dir ids yaw      # the cars on the title spot, no HUD
node tools/s2_check.mjs [ids]        # every Studio car built here in Node: its model, triangles, pieces
node tools/studio_shot.mjs dir [ids] [yaws]   # each car in the page as the game's own, then as its Studio model
node tools/phone.mjs dir             # a Pixel 7a held sideways: title and touch controls
node tools/par.mjs [ids] [--show]    # robots set the medal times (src/game/pars.js)
node tools/game_check.mjs dir [phone]   # garage, a job, a challenge run, in the page
node tools/marks_shot.mjs dir [phone] [shots]   # the garage and the lights in the world
```

Saves use `cl-` keys only (`cl-settings`, `cl-engine`, `cl-career`, `cl-free`).
