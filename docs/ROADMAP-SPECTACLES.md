# Roadmap: spectacles

Steps 46 to 51, 60 and 61: many small things moving as one, each in a world of its own. Their status is in the table of `ROADMAP.md`.

Asked for by the owner on 2026-12-16 and dropped on 2026-12-17: the river crossing (44) was built twice and did not work well enough in this style, and the salmon (45) were not begun. Both are in the archive. What suits the
brush better are the spectacles.

Put on the roadmap by the owner on 2026-12-17, after the crossing was rebuilt: "much better now", but they are not convinced that more scenes of that kind should follow, and asked which spectacles
of nature suit this style better. What the crossing taught: the brush is good at many small things that move as one shape, and at light, dust and water as masses; it is poor at one animal doing one
fast thing (a strike, a splash). So in each of these the shape of the crowd is the picture, and nothing hangs on a split second. The monarchs are the owner's idea, the other five were offered and taken.
The order is the one they were offered in, the surest fit first; the owner picks. Two more, 60 and 61, were offered on 2026-12-18 and taken for later.

**Each gets a world of its own** (the owner, 2026-12-17: "Don't paint these in existing worlds, each spectacle gets it's own dedicated world"): land, light, hour and season made for it, as the
river of the crossing was (`W.gorge` in `world.js` at tag `river-crossing-2026-12-17`), and the eye's loop laid where it is seen best. None is added to the worlds there are, and a seed that gives another world keeps giving it. **How a world
with a spectacle is reached** (settled with the first, step 46, 2026-12-20): by its name, never by a seed alone. `SCENES` in `world.js` names each with its region, shape and seasons; `makeWorld(seed, {scene})` makes it, the address is
`#murmuration-57` (`#murmuration` alone is seed 1), and N gives one a time in fourteen when none of the last six worlds was one (`SPECTACLE_ONE_IN` in `main.js`). In such a world the eye stays on a small loop of its own and takes no closer looks by itself
(`roost` in `world.js` is the example). True size, true pace, real kinds and "a world that could be" hold as everywhere;
nothing flickers or pops. One of a crowd that stands small is a stroke or two (`mote` in `fauna.js`, kept from the crossing, is one for animals on four legs). **A crowd that moves as one** goes by `swarm.js` (step 46): a track laid out by
distance and given to the brush as a texture, every one of the crowd put in its place by the vertex shader from the time alone, no work for the page; 93,000 starlings cost 5.5 ms a frame in the pane, and their world 12 to 13 ms in Firefox. The record of step 46 (`ROADMAP-ARCHIVE.md`) says what was tried and what the numbers were. **A light that an animal makes** goes by `fireflies.js` (step 51, built on 2026-12-20): a soft glow each, placed and lit by the vertex shader from the time alone, in a colour of its own; six thousand cost 0.3 ms a frame. **A crowd that hangs and flies** goes by `monarchs.js` (step 47, built on 2026-12-20): the mass that hangs is the crowd itself, a mark each, hung where the tree's own boughs are painted (`boughWatch` in `trees.js`), a mesh to each tree so that only those on the picture are drawn, and a short way through the brush for a mark of a few pixels; each one that flies has a perch in it and a place in the air, and the vertex shader puts it between the two by how long the sun has been on its perch (the shadows of the world's own clouds, `cloudSh`). 140,000 butterflies leave a frame in Firefox at 12 to 15 ms; in one mesh, with the full brush on each, it was 28.6.

Each is done when: it is seen in its own world, at 30 frames a second within the budget, with the measures of `/check` that fit it, and the owner has watched it in Firefox and finds it good.

## 47. Monarchs on their wintering firs

Monarch butterflies (*Danaus plexippus*) in the oyamel fir woods (*Abies religiosa*) of the mountains of Michoacan, in winter: boughs and trunks hung with them, orange and closed grey-brown, and when
the sun reaches a tree thousands lift off and drift in the light between the trunks, then settle again. Slow: the calmest of the six. The world: a steep fir wood at 3,000 m, seen from inside, shafts
of sun. Its own: the first insect and the first wood the eye is in rather than over; butterflies that hang as a mass and fly as single ones; new kinds (the monarch, the fir, the milkweed is not there in winter).

Done when (as for every spectacle): it is seen in its own world, at 30 frames a second within the budget, with the measures of `/check` that fit it, and the owner has watched it in Firefox and finds it good.

**2026-12-20: built, and the mass that hangs built a second time the same day. `busy`: the owner has not found it good.** Of the first build the owner said: "the orange blobs representing clusters of hanging
monarchs are not very good at all", and the scene "substandard compared to the rest of the project". It had been set to `done` and archived before they had watched it; here their eye is the measure, and the
counts said nothing about it. If the second build does not hold either, the scene is parked under a tag, as the river crossing was.

**The world** (`SCENES.monarchs` and `grove` in `world.js`, `#monarchs-1`): a region of its own, the oyamel fir forest (`oyamel` in `BIOMES`, `staged`: no seed gives it, only the scene), hills, the dry winter, a noon sky with
the sun 46 to 51 degrees up and clouds that come and go. Eight new kinds: the monarch; the oyamel fir (a frame of its own in `trees.js`, `SPIRE.oyamel`: a fir of a closed wood, its lower trunk bare) and the smooth-bark Mexican pine;
escobilla and roldana (in flower in winter) under them; zacaton, pineapple sage and a fern moss on the floor. The animals are kinds there were: white-tailed deer, coyote, raven, red-tailed hawk, turkey vulture.
`grove` picks a level, dry, high place with the most firs round it and no pond within 60 m, clears a glade of 8 m with an uneven rim, leaves no tree but a fir within 17 m, makes the firs within 32 m old ones, and names the
nearest 16 the colony. The eye goes a small loop in the glade, 2 to 3 m from its middle and 7 to 7.7 m over the ground (2.5 to 3.4 in the first build): under the lowest boughs, so that a hung bough is 4 to 6 m from it, and it
looks across the glade, 6 to 14 degrees upward.

**The butterflies** (`monarchs.js`, `MONARCH` in `brush.js`). The mass that hangs is the butterflies themselves: 101,000 to 120,000 by the seed, each a mark of its own, a shut wing wide, turned its own way. They hang where the
fir is painted: `spire` in `trees.js` tells of a colony tree where each bough runs (`boughWatch`), and `hangOn` hangs them along the outer part of a bough, in a row of two to five bunches drawn to a point under it, and in
sleeves round the trunk below the crown; on the side that faces the glade, 600 to the square metre, a bough hung or bare, as many boughs as the tree's share fills (a tree nearer the glade has more). Under each bunch one dark
plain mark, the shade between the wings. Each leans with its bough in the wind, by the sum the tree's own marks lean by, and has the shade of its crown; where the sun is on it it opens its wings, slowly, and the bunch turns
from brown to orange. The first build had some 95 marks of leafage on a tree instead, their flecks a wing wide: the blobs. Those that fly as well, 27,500 to 34,000, have two marks each (the wings; far off one touch from tip to
tip), a perch in a bunch and a place in the open air beside the tree. The brush puts one between the two from the time alone: by how much sun its perch has had over the last twenty seconds (the same sum as the shadows of the
clouds, `cloudSh`, so the firs darken and the butterflies settle together), and in turns of its own of one to two minutes. So a shadow that crosses the wood settles them, the sun that follows lifts them off, and a bunch thins
as they go. In the air they beat 2.6 times a second in bouts and glide between. A wing's colour is its pigment under the world's light, with some of the sun through it from behind. **Shafts of sun**: 14 long soft touches of
the world's light along the way the sun shines, down to the floor of the wood, none where the eye goes; a cloud's shadow where one falls puts it out (`SHAFT` in `brush.js`). `sunOn`, `aloftAt` and `placeAt` in `monarchs.js` are
the shader's sums again, for measuring (`PW.census.monarchs`: `state()`, `pace()`, `place(i)`).

**What 130,000 marks cost, and what was done about it.** With every butterfly in one mesh and the whole brush on each mark a frame in Firefox was 28.6 ms (14.1 before). Three things brought it back. Those that hang and stay have
a material of their own without the sums of flying (`MOSTAY`), and a mesh to each tree, drawn only while the tree is on the picture: a third of the colony at a time. A butterfly's mark under 12 pixels wide is one touch with a
broken rim in its two tones, not the full brush; over 24 it has all of it, between some of each. And none of them is painted into the mirror image, which a wood has no water for.

**Measured, second build** (the pane, `#monarchs-2` unless said). The eye over a whole loop: 0.03 units/s, 0.0004 units/s², pan 0.87 degrees a second, tilt 0.06, change of the pan 0.007. The scan, 160 views, level and
upward, picture and mirror: nothing under 0 or over 4, the most 3.70 (the sun). The black light, 160 views with 56% in the air: 0. Their pace: the middle one 1.0 m/s in the sun and 0.65 in shadow, nine in ten under 2.0, the
fastest 3.2. Flicker, 16 frames of 1.44 million pixels, more than half of those that fly in the air: eye still 64,579, with those that hang alone 238, with no butterflies 222; moved 100,778 against 18,227; with time a tenth as
fast 8,128 against 152, so it is paint that moves. That is four times the first build (16,497 against 1,501): the eye is among them now. In Firefox at the pixels of a 1920x1080 screen (`tools/bench.ps1`): `#monarchs-1` 13.9
ms, `-2` 11.5, `-3` 15.1, the murmuration 10.5 in the same sitting. The limit is 25. A tree is hung once: 16 times for 16 trees after a minute. `node tools/checks.mjs`: 606 kinds in 15 regions, all is well. Worlds 1 to 60,
`#murmuration-7` and `-11`, `#fireflies-1` and `-2` are to the last number what they were before the step. The nearest pond: 80 to 100 m in seeds 1 to 4, 60 in seed 5. Of the first build: over twelve minutes 6% to 62% of
those that fly were in the air, ten shadows passing; that sum is unchanged.

**The pulsating.** On the owner's recording of the first build something pulsated in the middle of the picture. Found: one cluster mark along a bough went from a thin line to a broad lens in a fifth of a second and back within
a second; it was not the recording (its sharpness steady) and did not show in the pane with the eye still. The cause was not found: the owner called the search off. Those marks of leafage are gone; whether the pulsating
went with them is not checked.

**Not checked.** How it moves, by eye. Whether so much in the air is restful with the eye among them. A phone. `tools/paces.mjs` (it stops at a wader). The click on a name in this world. The picture in seeds beyond 1 and 2.
The frame time while a fir is painted and hung (a tenth of a second's work, once a tree, as the world opens).

**To look for.** A sleeve has straight sides, as the trunk has: it may read as a box round it. The masses are gold ochre in the sun, where the wings are open; a real colony is greyer. From 7 m up the eye sees out between
the trunks: in seed 1 a pond far off. A fir near the eye is large leaf marks. A butterfly at its true size is a speck beyond 20 m.

## 48. Flamingos on a soda lake

Lesser flamingos (*Phoeniconaias minor*; in `nature.js` already, standing and flying) on a soda lake of the Rift Valley (Bogoria, Nakuru, Natron): a pink band of hundreds of thousands along the
shore of still, pale water, feeding in step, and a sheet of them that runs over the water and takes off. The world: a flat lake under bare hills, steam from hot springs, the birds mirrored. Its own:
the band far off as a mass of colour that becomes birds as the eye comes near; the run before the take-off.

## 49. Snow geese lifting off a marsh

Snow geese (*Anser caerulescens*; in `nature.js` already) on migration, resting on a marsh or on stubble (the Platte, the Skagit, Bosque del Apache): a white field of them on the ground and the
water, and then all of it rising at once, white against a dark sky, wheeling and coming down again. The world: flat wet land, a storm sky or a low red sun. Its own: the same as the flamingos'
take-off, louder; a share of blue geese among the white.

## 50. Bats leaving a cave at dusk

Mexican free-tailed bats (*Tadarida brasiliensis*) pour out of a cave at sunset (Bracken Cave, Carlsbad): a ribbon of millions that winds away over the land to the horizon for half an hour, with a
hawk or two waiting at the mouth. The world: dry hill country with a cave mouth in a hollow, the last light. Its own: the first bat, a cave mouth (the ground has one height: the mouth is painted, not
dug), and a ribbon that keeps its shape while every animal in it moves on.

## 60. A bait ball of sardines

Offered on 2026-12-18 and taken for later. Sardines (*Sardinops sagax*; in `nature.js` already, a school of 300 to 600) driven into a ball near the surface, as in the sardine run off South Africa in winter: tens of thousands, a stroke each,
that turn as one and flash silver where their sides catch the light, open into a hollow where a hunter goes through and close again behind it. Common dolphins (*Delphinus delphis*) round it from below, Cape gannets (*Morus capensis*) come down
from above as white streaks with a trail of bubbles; the ball is the picture, no single strike need be seen well. The world: open blue water under a bright surface, no floor in view. Its own: the first spectacle under water; a school as a
cloud that keeps its shape (the way of moving a crowd that 46 finds); the flash from the world's light; new kinds (the two hunters, or those of another sea if the ball is laid there).

## 61. A herd far off, under its dust

Offered on 2026-12-18 and taken for later. Blue wildebeest (*Connochaetes taurinus*; in `nature.js` already) on the move over the short-grass plains of the Serengeti: tens of thousands as dark lines that wind to the horizon, with zebras among
them, and over them the dust they raise, lit by a low sun. Seen from far and from a rise: no animal stands large, the lines and the dust are the picture. It is what was good in the crossing (the dust, the herd as a mass) without the river and
the strike. The world: a wide open plain in the dry season, a few kopjes, the sun low. Its own: `mote` in `fauna.js` for one of the crowd; dust as a mass that drifts with the wind and takes the world's light; lines that follow the land and keep
moving on while their shape stays; whether so many can eat there ("a world that could be": they pass through and do not stay).
