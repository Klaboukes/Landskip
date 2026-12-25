# Check: Eye

The drifting eye is measured, not judged by eye. Figures here are the latest and the limits; older ones are in this file's history.

## The loop

One whole loop takes 780 seconds. `PW.drift(seconds, fps)` moves the eye without painting, so a loop takes a second. `tools/scan.js` steps it at 0.1 s and gives speed, acceleration, pan, tilt and least height of each world (`eye` in its
rows, with the picture scan; how to call it stands at its head). By hand: `PW.free();PW.eye.pause=false`, then `PW.drift(.1,10)` and log `PW.cam` (`x y z yaw pitch`); `PW.near.off=true` keeps closer looks out of it.

In node, with no browser: a whole loop of each world, the second each worst was at, and the steps the eye was inside a tree (`in a post`: a post of `sight.js`, its crown as wide all the way up as at its widest). 15 seconds a world:

```bash
node --import ./tools/headless.mjs tools/loop.mjs 44 6 23 1-20
```

Measure more than one shape of world: an island, one whose land goes on past the map (a wetland has the most water's edges), a valley, one under water. The worst of ten shapes on 2026-12-14:

| | Measured | At most |
| --- | --- | --- |
| Speed | 2.8 units/s | 5 |
| Acceleration | 0.7 units/s² | 6 |
| Pan | 0.7 °/s | 2 |
| Tilt | 1.0 °/s | 2 |
| Least height over the ground | 9 units | not under 6 |

On 2026-12-25, with `tools/loop.mjs`: 227 worlds of every region that are not along a creek (seeds 1 to 200 and more islands and savannas) come to speed 2.15, acceleration 0.30, pan 0.96 and tilt 1.76 (a dive off the coral island 27); the eye
is in no tree (in a kelp for 3 s on a dive off the kelp coast 190, as before). 38 worlds along a creek: speed 4.22 and acceleration 1.66 (the rivers of the Amazon and the cypress swamp), pan 1.6, tilt 1.09.

- Lower on purpose: a low view (`dips`) comes to 5, and along the creeks of a mangrove (`W.creek`) the eye goes 3 to 5 over the water the whole way (pan 1.6 °/s there at the most). Over a reef round the land it dives, so its least height is below
  zero: look at the places over land alone.
- Under water it keeps close over the floor (3 units at the least) and stays 3.5 or more under the surface.
- **A jump in acceleration is a fault even when the speed is low**: it is a sudden start. Height that followed the ground by a plain ease gave 34 units/s² (the damped spring in `ride`, `eye.js`, cured it); a wood that began at once at the
  water's edge gave 4.
- **The height of the loop is `W.eye.high`** (`evenLoop` in `world.js`): `highAt` along it, kept four seconds to both sides, no steeper than 1.2 units/s, smoothed, never lower than `highAt`. `highAt` has steps: off a shore where the wood
  stands to the water's edge it fell 20 units in 4 seconds (the coral island 6: 3.2 units/s, tilt 2.3 °/s; now 1.5 and 1.0). Not under water, nor along a creek. What is left: a dive that has little water goes down and comes up in
  less time (`quick` in `dives`), from 50 units over a wooded shore at 2 units/s (the island 27: tilt 1.76 °/s).
- **A tree by its way: the loop goes over it** (`overCrowns`, `W.eye.lift`: 3 units over its top, up and down in half a minute each). A tree alone in the open is no wood to `highAt`, and the eye went through the rim of its crown in 6
  of 20 savannas (23, 25, 73, 138, 387, 436). Not on the way down to a dive or up from it.
- The loop still goes through a kelp now and then: known, in `ROADMAP-LATER.md`.
- **The gaze of the loop turns no faster than `PAN`** (`world.js`: 1.6 °/s), in any world. Where the low stretch of a creek begins or ends the gaze goes from across the land to the creek ahead, with the loop's own turn or against
  it: that was 3.05 °/s in the cypress glades 44 and 3.08 in the mangrove 171, and over 2 in 12 of 24 cypress and mangrove worlds (2026-12-24). Now it goes from the one to the other by its bearing, not by the place it looks at
  (`plainGaze`), and where it would still turn too fast its bearing is smoothed along the loop until it does not (`calmGaze`, `W.eye.turn`): the head begins to turn sooner and is done later, by 15° at the most. 38 creek worlds on
  2026-12-25 (cypress, mangrove, Amazon, Borneo): 1.6 at the most, the turn 1.68. A gaze that was calm is left as it was.

## Its own closer looks

Now and then the eye leaves its loop for a look of its own (`wander` in `main.js`; `fancy`, `OWN`, `tightLens`, `legsSeen`, `hiddenByCrowns` in `visit.js`; `CALM` in `eye.js`). It is a visit with `PW.visit.own` set. The limits are the loop's, there and back, and:

| | Measured (2026-12-17, 20 worlds, 1200 s each) | At most |
| --- | --- | --- |
| Speed; acceleration | 3.67 units/s; 1.48 units/s² | 5; 6 |
| Pan; tilt | 1.87 °/s; 1.70 | 2; 2 |
| Turn times the lens (through a long lens the picture slips that much faster) | 6.98 °/s | 8 |
| Change of the pan | 2.05 °/s² | 3, and no single step that stands out |
| The lens | 0.15 a second | 0.25 |

```bash
node --import ./tools/headless.mjs tools/closer.mjs 8 30 113 14 secs=900
```

Along a creek the loop looks only 25 to 45 units ahead, so each unit of height is two degrees of tilt: on the way back the eye's height changes no faster there than `EASE` in `eye.js` (the Amazon 954 tilted 3.64 °/s before
2026-12-24, 1.70 after; the way back from 20 units over the loop takes a minute).

gives these for each world with the second each happened at, animals moving, nothing painted. It lists each look (when, the kind, how long, the lens, how far from the loop, why it ended) and the fewest looks and kinds in any 400 seconds;
`roam=90` or `every=40,80` after the seeds tries a value of `OWN`. On 2026-12-17: 3 to 10 looks a world with the lens in, 7.5 on the average, two or more in every 400 seconds in 11 of the 20. Two runs differ (the eye's dice, a search cut
in slices by the clock): take the whole set, not one world. Test with keys, Space, a click and N in the middle of a look.

- `PW.near.on` is 1 from the moment it leaves until the lens opens, `PW.near.G` the group, `PW.eye.zoom` the lens, `PW.eye.calm` true until it is all the way back. `PW.near.why` says why a look ended: time; hid (the animal went behind
  something); mates (one of its herd did, and the lens could not keep it out); fast (it walked off faster than the head follows); late (90 seconds without the lens in); off.
- `PW.near.off=true` keeps it on its loop, and so does `OWN.roam = 0`.
- Animals do not walk during `PW.drift`: use `PW.live(seconds, fps)`, which moves eye and animals without painting. Fish swim only while the picture is painted: `PW.run(.1, 10)`, in one call without a pause, for between two calls the page
  paints frames of its own, and those showed as 7 to 17 units/s² that were not there.
- After a change to how fast a kind goes: also `tools/paces.mjs` (the `kind` skill) and `tools/visits.mjs` below. A bird that flies faster leaves the eye fewer places to wait for it.

**Whether grass or trees hide the animals looked at:** `tools/hidden.js`, in the pane: `const H=await import('/tools/hidden.js'); H.drive(30,10)` drives a world through ten looks; `H.state` has the share of each animal that is hidden (`over`:
how many over a quarter). How it reads that off the picture stands at its head. A hidden pane stands still: keep it awake by a script that waits on the promise, half a minute at a time. On 2026-12-17, two runs of ten looks each: savanna 30,
5 of 47 views over a quarter and 0 of 42; prairie 8, 0 of 44 and 4 of 37; reef 14, 0 of 139 and 1 of 148.

## Steered

The eye is taken over where it is (`eye.hand`, `take` in `eye.js`), with its height and its lens, also in the middle of a closer look. W, A, S, D, E, Q move it, the arrows turn its head, the wheel is the lens (`wheel` in `visit.js`), and while W
or S is held it turns to the mouse cursor once that has moved (`followed` in `main.js`, `FOLLOW` in `eye.js`). Only the ground, the water, corals and trunks hold it (`NEAR`, `least`). Thirty seconds after the last key (`HOLD`) it goes back.

```bash
node --import ./tools/headless.mjs tools/steered.mjs 8 14 15 30 113
node --import ./tools/headless.mjs tools/rim.mjs 8 15 5
```

`steered.mjs`: the takeover, flying level, straight down, random keys with the wheel, and the way back. `rim.mjs`: how soon it answers, and how it goes along the edge of the land. On 2026-12-23:

| | Measured | Must be |
| --- | --- | --- |
| Speed; acceleration with random keys | 13 units/s; up to 31 units/s² with opposite keys at full speed, 10 to 17 as one key is let go | it is the hand's own doing |
| The last stop over the ground (`eye.hard`) | never needed | never needed |
| E held: 90% of its speed; gone after letting go | 0.9 s; 0.8 s | about that (the owner found slower ones sluggish) |
| W held: half of its gathered speed; gone | 0.6 s; 1.0 s | about that |
| A tap | 0.3 to 0.4 units | a small step |
| At the rim: stood still; the head turns | 0 of 24; 4.2 °/s | 0 |
| The way back to the loop (2026-12-18): acceleration | 1.7 units/s² | 6 |

`SWIFT` (13) is as high as the painting can follow: at 16 some 4% of the low growth 52 to 82 units off was not painted yet on the palm shore 168, at 13 none.

To try the keys themselves, in the pane, all in one call:

```js
const key=(on,c)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:c,key:'x'})),p=[],fps=30;PW.free();PW.near.off=true;
const log=s=>{for(let i=0;i<s*fps;i++){PW.drift(1/fps,fps);const c=PW.cam;p.push([c.x,c.y,c.z,c.yaw,c.pitch])}};
key(1,'KeyW');log(20);key(1,'ArrowRight');log(5);key(0,'ArrowRight');key(0,'KeyW');for(let i=0;i<30;i++){key(i%2<1,'KeyW');log(1.25)}key(0,'KeyW');log(90)   /* the last 90 s: rest, the way back, the loop */
```

What to try: a key hammered at every pace (a press every 1.25 s is the worst), opposite keys, keys held through a turn, several together, uneven frames (1/60 to 1/10 s), a key in the middle of a closer look and as the head turns to one. Where:
a valley's wall, the edge of the land, between kelps, over a tree alone. `PW.eye.free` is true while it is off its loop, `PW.eye.over` until its height is the loop's again, `PW.eye.goal={x,z}` sends it to a place.

Whether it keeps its pace while it paints what it comes to: `tools/bench.html?seeds=168,29,30,14&steer=1&mp=2.07` in Firefox gives, drifting and then steered at full speed, frames a second / the middle / slowest 1% / longest, in ms. On
2026-12-15 all four gave 30.0 / 33 / 33 / 42 both ways.

## Sent to a name

A click on a name in a list sends the eye to one of that kind (`visit.js`). `tools/visits.mjs` clicks every name of the worlds it is given, in node; its head says how it is used and what it prints:

```bash
node --import ./tools/headless.mjs tools/visits.mjs 8 30 14 5 127:biome=alpine/season=summer/layout=valley bad=1
```

A world takes some 40 seconds and one core; run worlds side by side in processes of their own. Every name with a line must come to 60 px or more on a screen 768 high (an animal: as its strokes are really painted, its middle in the picture,
for three seconds at the least). Two worlds of every region and season (70), on 2026-12-15, the worst of each:

| | There | On the way back | At most |
| --- | --- | --- | --- |
| Speed, up and down counted with it | 7.9 units/s | 5.6 | 8 |
| Acceleration | 3.8 units/s² | 2.1 | 6 |
| Its change from one frame to the next, at 30 a second (at 10) | 0.20 (0.65) | 0.11 (0.39) | no step that stands out |
| The turn; times the lens | 7.1 °/s; 7.5 | 6.4; 6.8 | 8 |
| The lens | 0.20 a second | 0.20 | 0.25 |
| From the click until it first stands at 60 px | plants 20 s (nine of ten within 35), animals 36 (62), the longest 181 | back on the loop after some 60 to 85 s in all | |

Of 1677 names 1654 could be clicked; of the 23 others all but two are birds in the air. Of the 1654, three failed, and seven (birds, whales) reached 60 px for two to three and a half seconds only. A name may stand for two kinds (white
stork: on the ground and in the air). A second click on the name it looks at takes it on to another of that kind, within the same limits.

A small bird that flies fast is waited for further off, from all but its own height (`LEVEL`), and looked at through a longer lens than the rest: as long as its span and its pace ask for, 16 at the most (`AIRMAX`, `airLens`; the figures below were measured with 24, which was turned back the same day: through a lens of 21 a parakeet is a few thin strokes on leaves enlarged to blurs. With 16 the parakeets and some dozen other small fast kinds are again without a place; not counted anew). From where the lens of
the others shows a parakeet large it has passed in two seconds. On 2026-12-25 in 44 worlds (every region but the tropical islands, every shape but the atoll), the animals alone, with the scratch measure of that day (as `tools/visits.mjs`, with the
layers of the fish, the jellyfish and the skeins counted as well): of 709 names 13 had no link (before: 77 of 712), 4 clicks found nothing (8), and 36 never stood at 60 px for three seconds (39; most of these are fish, krill, whales and flamingos
in a band, whose strokes the measure does not find, and birds on the water that come to 45 to 58 px). Pale after 300 s in 70 worlds of eight regions: 19 of 955 animals (116 of 965). On four visits through a lens of 20 to 22 (white-winged parakeets, a redwing)
the turn times the lens was 7.3 at the most, the speed 7.4, the acceleration 2.1. A place is found 0.4 s after the click (nine of ten within 2.3 s, the longest 28). Still without a place: the smallest that wheel (New Zealand fantail, southern red
bishop now and then), the desert sparrow and the white-crowned wheatear, a flock that is about to come down or has just gone up (geese), and 6 of 795 plants (of four of them every one stands further out than the eye may go).

Whatever is changed here: look for a value that is not a number after hundreds of visits with keys pressed in between; the eye never finds its way back from one.

In the pane, `PW.send('Moose')` is a click on that name; `PW.visit` its state (`ph`: go, look, out, stay; `p`: the plan; `f`: how high the thing stands, as a share of the picture; `zoom`; `why` it ended); `PW.names()` the two lists, each
name with `go`. Then look at it: is it the thing itself that one sees, at a height that shows its side, with nothing across it. In the middle of it, try:

- another name, on the way and in the look; N; a click in a closer look;
- W on the way and in the look; a drag and an arrow (the head comes back after two and a half seconds);
- Space before the click (it goes there and is held there), on the way (it stops; again: it goes on) and in the look (it stays as long as it is held).

**The cost of a frame with the lens in:** `tools/bench.html?visit=1` in Firefox, at five names of each world, and how the page keeps its pace on the way (two worlds at a time: a window's title is cut off after some 250 letters). On
2026-12-15, in 168, 29, 8 and 14: 3.1 to 14.1 ms with the lens in (the limit is 25), 30.0 frames a second drifting and sent.

**After a change to how many fish there are**, or to which of them are painted whole (`crowded` in `fishes.js`: a fish in a school of more than 500 gets its masses and fins only once few enough fit in the picture; `FAINT` in `fauna.js`: a
school whose fish are under a pixel long is neither moved nor painted): `tools/bench.html?seeds=75,58&visit=1&mp=2.07&names=fusilier,sardine,blacksmith` (`names`: a part of a name will do). On 2026-12-18 the reef 75 (9087 fish) 13.3 ms
drifting and 9.9 beside its fusiliers, the kelp 58 11.8, 4.9 beside the sardines and 8.1 at the blacksmiths; all kept 30 frames a second.
