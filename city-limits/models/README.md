# The traffic car

`coupe_t5000_s2.js` is Salt Mini Plus's traffic Coupe, copied unchanged from that repo at commit `ba6be97`
(`models/coupe-traffic/data/coupe_t5000_s2.js`): the game's own Coupe cut down to 4,976 triangles (the four wheels
counted in) with the Studio 2 car's surface baked onto it as three pictures (colour with a paint mask, normals in the
car's own axes with the lamps' glow, occlusion + roughness + metal + clear coat). It is the car that traffic test
settled on for anything seen at a distance. `tools/build.mjs` puts it in the page; `src/render/trafficcar.js` draws it.
