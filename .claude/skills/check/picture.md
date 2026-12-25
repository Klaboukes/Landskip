# Check: Picture

Figures here are the latest and the limits; older ones are in this file's history.

Look at several regions and seasons, not one: a drift view and one close view of a wood and of a herd (seeds for each region: the World check). After a change to the brush or the light, look at one world under water too, at a valley in winter
(the brightest picture), and at the skies (below): a night and a grey day show what a day hides. Many worlds on one sheet, along their loop: `tools/tour.js`; one animal or place from several sides: `tools/around.js`.

## Animals and plants, near by

Look at an animal the way the eye does, through a long lens, from where the eye goes: the detail it gets goes by how large it stands on the picture, lens included. Let the eye find a herd itself and paint that moment:

```js
for(let i=0;i<15000;i++){PW.drift(.2,5);if(PW.visit.own&&PW.visit.ph==='look'&&PW.visit.zoom>.9*PW.visit.p.Z)break}
PW.run(3,10);PW.near.G&&PW.near.G.d.name   // then take a screenshot
```

Add `&&PW.near.G.d.name.includes('zebra')` to wait for one kind. `PW.look(x, y, z, yaw, pitch, 8)` sets any view by hand; `PW.census()` gives the place of the first animal of each group on the ground, `PW.census.air()` the groups in the air.
Look at fish from the side, and once head-on.

**All kinds, small, to find the one painted as if by another hand:** `tools/contact.js` (its head says how): 48 kinds to a sheet.

**Side by side, whatever lives in this world:** `tools/sheet.js` (the `kind` skill, section 2; `tools/sheet.md`) makes labelled sheets. Underneath it, for a row of your own:

- `PW.census.parade(['bison','reddeer','zebra'], x, z, {walk, graze, sit, live, rad, gap})` stands kinds (keys of `FAUNA`) nose to tail along x in place of the world's animals, and returns them. `walk`: straight on, at `v` (9: a gallop);
  `live`: each rests, grazes and walks about within `rad`; `sit`: those that sit up do. Pick ground with short grass (a tundra plain in summer), or the legs are hidden.
  - Waders: `wet:true` moves each until it stands in the shallows. Birds on the water are always moved to where they float; `male:false` shows the ducks' plumage.
  - What swims hangs `up` over the floor and swims where it is; `h:Math.PI/2` turns fish to face an eye at +z.
  - Birds in the air hold still `up` over the ground (20), facing `h`, wings going; with `walk` they fly round a circle `rad` wide at `v` (6 m/s); `n` of a kind flies as a flock.
- `PW.chase=cam=>{...}` keeps the eye beside something from frame to frame.
- `PW.lineup(['oak','birch','spruce'], x, z, {season, a, gap})` (`flora.js`) does the same for plants (keys of `FLORA`), `a` the way the row runs; look from the side the sun is on. Low plants (keys of `LOW`) stand as patches of `n` (7), and
  `gap` 1.3 is close enough: from 6 units they are as large as through the long lens.
- A reload brings the world's own animals and plants back.

## How many animals stand in the picture

After a change to how many there are or where they live, over a whole loop. `PW.census.seen` holds, for the last frame painted: birds and fish at 8 px or more (on a screen 768 high), those at 24 px or more, then the same two for the animals of
the ground and the water.

```js
PW.free();PW.eye.pause=false;const f=PW.census.seen,t0=PW.now,s=[0,0,0,0];
for(let i=0;i<78;i++){PW.drift(10,10);PW.paint.render(t0+i*10,.1);for(let k=0;k<4;k++)s[k]+=f[k]}
s.map(v=>(v/78).toFixed(1))
```

Compare with the code before the change: there are no figures here from after the animals got their true size. An animal of 8 px is a speck: what counts for the eye is the 24 px number, and a herd more than 150 away adds nothing to it.

## The scan and the black light

`tools/scan.js`, in the pane, does both, and one loop of the eye (some 20 s a world):

```js
const C = await import('/tools/scan.js'); C.scan([[20, {biome: 'antarctic'}], [3, {biome: 'kelp'}]], 20);   // 20 stops; wait until C.state.done is 2, then read C.state.rows
```

Do it in three kinds of world, with 20 stops (its standard is 8): a bad pixel is rare, one view in twenty or less. What the rows must give:

- **`seen`, the scan for runaway values**: `neg` and `over` both 0. The glow turns one over-bright pixel into a pale blob, a negative one into a dark box, and the water spreads a bad pixel of the mirror into boxes. Nothing may be above 4 or
  below zero. No stroke puts out more than 3.7 (the brush stops it there), so the sun reads 3.70; a night 1.8, a grey day 1.8. `bad` holds the first of them: the pixel (from the bottom left), its value, and the view to give to `PW.look`.
- **`black`, the black light**: 0 from every view. Every colour must come from the world's light; one that does not shows at night as a thing that shines (flower heads, the lip of a fish, a bird's eye). The world gets a light that is black,
  and whatever is left in the picture is such a colour. `PW.paint.debug.U.uExpo.value=30` makes it visible. The moon and the stars are lights with a colour of their own (`LOOKS.moon.disc`): `tools/scan.js` puts them out too; by hand a night
  reads some 1.2 from its stars, which is no fault.

**Which layer a bad pixel comes from.** For a layer of strokes, set its mesh's `geometry.instanceCount` to 0 and scan again (`mesh.visible` is set again every frame and proves nothing; a layer filled again every frame, like the animals, gets
its count back). The flat ground, the sea sheet and the sky dome are not strokes: paint one mesh alone, after a whole frame has set the light, and read `d.picture`:

```js
const d=PW.paint.debug,m=d.scene.children.find(m=>m.renderOrder===3&&!m.geometry.isInstancedBufferGeometry);   /* the flat ground; the dome has order 0, the sea sheet 5 */
PW.paint.render(PW.now,0);m.layers.enable(1);d.camera.layers.set(1);d.renderer.setRenderTarget(d.picture);d.renderer.clear();d.renderer.render(d.scene,d.camera);
d.renderer.setRenderTarget(null);d.camera.layers.set(0);m.layers.disable(1)
```

The picture holds half floats: read it into a `Uint16Array` (a `Float32Array` comes back as zeros), and mind the sign in the top bit. A cause to know: a colour that a shader takes from the corners of a triangle and that differs between them
is carried on past the edge, and came out negative; `centroid` cures it. Strokes carry theirs `flat`.

**Which stroke shines in the black light.** Every mesh of `PW.paint.debug.scene.children` with `userData.arr` holds its strokes, 32 numbers each; the colours (12 to 14 and 16 to 18) must be 0 (the flakes, render order 8.6, take theirs from
`uFlake`). Animals are painted anew each frame: look at many moments. Causes so far: a constant added to or mixed into a lit colour (`+.02`, `mix3(c,[1,1,1],.2)`; use `GLINT` in `paint.js`, the white of the world's light), and an unlit colour
mixed with a lit one. Not covered: what only shows through the long lens.

## Flicker

`tools/sheet.js` counts it: of the picture's pixels, how many go up and then down again (or down and up) by 4 levels of 255 or more from one frame to the next.

- `S.still(view)`, a view `{x, y, z, yaw, pitch}` that holds still: moved a centimetre a frame / turned by .0004 (the eye's own pan) / still.
- `S.flicker(n)`, over `n` frames with the eye where it is and the animals moving: the mean of a frame and the most. For something that happens (a leap, a splash). Take it twice: two runs of one version differ by 6.

**Compare the same view before and after, or under two skies (`PW.sky`), never one number alone.** To know the size of it, on 2026-12-15, of 1.23 million pixels, moved / turned / still:

| View | fair | night | storm |
| --- | --- | --- | --- |
| prairie 8 as it opens | 2571 / 9190 / 296 | 2547 / 9468 / 257 | 2979 / 11903 / 402 |
| palm shore 168 from 7 units up, fronds against the sky | 19911 / 11310 / 347 | 12179 / 10496 / 322 | 11609 / 13100 / 498 |

- Falling snow adds 10 to 40. Toward the sun or the moon while turning: some 3500.
- Under water the net of light on the floor moves as well: to measure what sways, set `PW.paint.debug.U.uShadow.value=0` first.
- **Paint that moves counts too**, in proportion to how fast it goes (four-legged animals at 30 m: some 2900 pixels for each metre a second). So compare views with animals only at the same pace and beat, or per metre a second:
  `PW.census.parade(keys,x,z,{walk:1,v:1.4})`; without `walk` birds beat on the spot.

## Skies

A world's sky (`W.sky`, from `skyOf` in `world.js`) comes from dice of its own, thrown last, so a change to it leaves the land, the kinds, their places and the eye's loop as they were (check that with the World check before and after). Seeds whose
own sky is each kind, as of 2026-12-15:

| Sky | Seeds |
| --- | --- |
| fair: the sun anywhere | 2 prairie, 17 Alps |
| before: a low sun before the eye | 6 coral island, 1 tundra |
| behind: a low sun behind the eye | 13 Japan, 20 desert |
| noon | 27 coral island, 39 Alpine valley |
| grey | 23 savanna, 36 tundra (111 temperate, with mist) |
| mist in the low ground | 12 Alps, 22 temperate lakes (4 a valley in Japan, 29 the mangrove) |
| rain far off | 8 prairie, 62 Japan |
| storm: the sky before one | 11 temperate, 60 desert |
| snow that falls | 28 prairie, 216 Japan (125 an Alpine valley) |
| night | 3 coral island (waxing moon), 30 savanna (half), 53 prairie (full), 119 coral island (thin), 73 savanna (half moon, mist) |
| under water: a low sun, a grey sky, a night | 45 reef; 14 reef; 275 reef (thin moon) |

After a change to the sky, the light, or to how any family is painted, look at every sky in two regions, as the world opens and a minute on, and measure:

- **How often.** Over the first 100 land worlds no look (`W.light.a`) may take more than a quarter (golden had 17, the most, on 2026-12-15).
- **The scan and the black light** (above) under each sky, also looking at the sun: `PW.look` from where the eye is toward `PW.paint.SUN` at pitches -.25 to .2.
- **Flicker** (above), the same view under two skies.
- **Speed.** The weather may cost half a millisecond a frame at the most. In Firefox, `168:mist`, `29:mist` and `28:snow` against the same worlds as `:fair`, on mains power (on its battery the laptop's GPU runs four times slower). With
  `tools/bench.ps1` a world with a sky is `:28:snow` (what stands before the first colon is a folder of older code, `.old/:28:snow`). On 2026-12-15: mist 0.25 to 0.35 ms more, falling snow 0.35, rain far off or a night 0.15. Mist is
  compiled into the shaders only of a world that has it (`MIST`; `weather` in `brush.js`): a term of the air that every stroke reckons costs 0.3 ms in every world, even behind an `if` on a uniform.

## What happens in a world

Each has a way to be taken out, to compare the same view with it and without it.

| What | Seeds | To ask it | Without it | Measured |
| --- | --- | --- | --- | --- |
| A shower | 717, 748, 42, 715, 451 | `PW.W.shower` (`at`: the second it is nearest, again every 780) | `const C=await import('/src/paint/curtain.js');C.shower.off=true`, and paint once | `pwsh tools/bench.ps1 '717&shower=1'`: the frame with / without it at four moments, and the page's own pace |
| Starlings (`swarm.js`) | 389, `#murmuration-7` | `PW.census.swarm.state()`, `.pace(300)`, `.middle()` | `geometry.instanceCount=0` on the mesh of render order 7.3 | the middle bird 10.5 to 12.4 m/s for a starling's 11; flicker, eye still, 505 of 786 thousand pixels |
| Flamingos (`flamingos.js`, `BAND` in `brush.js`) | 470, 314, 590 | `PW.census.flamingos`: `band` (`rises`: when a sheet goes up), `bandAt(i, t)` | `mesh.geometry.instanceCount=0` | flicker, only while no sheet is up: seed 470 from 120 m, 69, 60 without the band |
| The great school (`shoal.js`, `school.js`) | 465, 904, 974 | `PW.census.shoal.state()`, `.pace(n)`, `.fish(i, t)` | `.afar` (the mesh of all), `.near` (a mesh for each box) | see below |

`PW.live(seconds)` runs the time on where the pane is hidden and the world is slow. Of the school only the boxes that may hold a fish of 25 px or more are shown near by (`gather`): after a change to that, take many views and ask of every
fish of 26 px or more in the picture whether it is there. Put the eye beside the school by its `state()`: 40 m off, 22, 13 and 7 are the four looks of it.

## On a phone

A phone has three pixels of the screen to one of the page and the picture has one and a half, so every pixel of it is seen. There the brush paints finer (`FINE`: `fine` in `brush.js`, `resize` in `paint.js`). To see it, the pane at 360x640, then

```js
Object.defineProperty(window,'devicePixelRatio',{value:3});PW.paint.resize();const B=await import('/src/paint/brush.js');B.fine(false)   // as it was; B.fine(true): as a phone has it
```

and enlarge a screenshot: without it the rims and bristles have teeth two pixels wide, and crowns far off are bare diamonds. After a change to `a`, `fr` or `h` in the fragment shader the same must be done in `bodyAt`. How fast a real phone
paints was not measured.
