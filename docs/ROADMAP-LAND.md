# Roadmap: the land, its skies and its animals

Steps 33, 34, 55 to 57 and 68 to 73: the picture itself, and what happens in it (58 is built: `ROADMAP-ARCHIVE.md`). Their status and their order are in the table of `ROADMAP.md`; what a frame may cost is under "The budget" there.

## 33. The weakest skies

Under water a grey day, a low sun and a night each as a picture of their own. Mist that reads as mist in every world that has it (12 hardly does). A snow sky in one even grey, and flakes that show on snow. The band of light under the stars. Lit land before a storm, also over a
wood. The sun's path on the water, and cloud shadows that agree with a bank of cloud.

Done when: the owner names each sky from its picture alone, on land and under water; the measures of step 20 hold.

## 34. Who is about at night, and in bad weather

A night has the day's animals: vultures circle on warm air that is not there. Who sleeps is away or lies down, waders roost, and the kinds of the night come by `/kind`: an owl, a nightjar, bats; on a reef at night soldierfish out and parrotfish asleep. No bird soars under a closed sky or
before a storm. What it takes is in `ROADMAP-LATER.md`.

Done when: over 300 seeds no kind is about at an hour or in a weather in which it would not be; a night still has at least one group of animals in view at the beginning.

## 68. Every kind where it really lives

Asked for by the owner on 2026-12-20, after the firefly scene (step 51) showed a red-crowned crane and a crested ibis on a stream in the hills of Honshu: the one breeds in Hokkaido, the other lives on Sado. A region here is wide
("the islands of Japan", "the Great Plains"), a world is one place in it, and its list of kinds (`BIOMES` in `nature.js`) was written for the region as a whole. Go through all 14 regions, kind by kind, plants as well as animals:
does it live there at all, in the kind of land the world is (`needs`, `hab`, the layouts), in the seasons it is given (`when`, `away`), and together with the others on the list (the trade-wind islands already draw one ocean
and leave out the birds of the other: `oceans`)? What does not is taken out, moved to the region or season it belongs to, or kept with a narrower place of its own (a part of the region that is drawn with the seed, as the oceans are).
A kind that leaves a list is replaced by one that does live there, by `/kind`, where the region would otherwise be poorer for it. Japan first: the crane, the ibis, Steller's sea eagle and the white-naped crane belong to Hokkaido,
Sado and Kyushu, and the firefly scene only left them out by a list of its own (that scene was removed on 2026-12-20).

Done when: for every kind in every region's list a line says where it was checked against (a range map, a field guide), no kind is left in a world of a place or season where it does not live, `node tools/checks.mjs` passes, and the
owner has the list of what was taken out, moved and added.

## 55. Fuller woods in the middle distance

A tree begins to drop strokes at 40 units and keeps a third of them at 200 (`RANKD` in `paint.js`). Begin later, and keep more. Mostly a change of numbers, so quick to try. About 3 ms in a closed wood.

Done when: a wood at 80 to 180 units reads fuller side by side with the old one, nothing pops as the eye comes near, and the palm shore 104 stays under 21 ms.

## 56. Animals that stand large

More strokes for head, coat and feathers, only for one that stands large on the picture, by `/kind`. About 1 ms, for few stand large at once.

Done when: in a closer look at a hoofed kind, a hunter and a large bird the owner finds them better than before.

## 57. Who lives on the shore

Asked for on 2026-12-18, when the shore got its weed, shells and driftwood (step 53): "maybe ... or even crabs", then "the crabs and other shore dwellers". Small animals of the water's edge, by `/kind`, as a new family with a file of its own:
they do not walk as the four-legged ones do. Real kinds only, where they really live, and only on a shore of the open sea (`W.toSea` in `world.js`; `salt` in `flora.js`), unless the kind lives on fresh water. To choose from: fiddler crabs, a crowd on the mud of
the mangrove, the male waving its one large claw; a ghost crab on the sand of the coral island; a shore crab and sandhoppers in the weed of the temperate coast; hermit crabs; mudskippers in the mangrove; small waders that run with the waves
(sanderlings), which belong to the waders' file. At their true size and pace: they are a few centimetres, so they are seen only by an eye that is low and near, and the step must say how they are found (a closer look, or only when the eye comes down).
A crab walks sideways, stops, and runs for its burrow: its feet do not slide and every change of speed is eased. No share of the frame was set aside: few are near enough to be painted at once.

Done when: on a warm sea shore from low down something small is alive at the water's edge, the kinds can be told apart on one sheet, no kind stands where it does not live, and the heaviest world that has them stays under 25 ms.

## What happens in a world (69 to 73)

Set on 2026-12-20, when the owner closed the spectacles (`ROADMAP-ARCHIVE.md`): "only the Starlings are really worth keeping ... the Starlings are set in the sky of a world that this project was created for, while the rest need
it's own scenes and worlds". **The rule: something that happens is welcome only if it can happen in a world as the seed lays it, with nothing built for it.** No region, shape, light or loop of the eye is made for it; the landscape stays
the picture, and what happens is in it. A world of the right region, shape and season has it by its seed (`SCENES` and `dice` in `world.js`: the starlings are the example, in every temperate wetland of autumn and winter), or it comes by
now and then in any world where it could (the geese, the shower). What the brush is good at holds as before: many small things that move as one shape, seen from far, and light, dust and water as masses; never one animal doing one
fast thing. True size, true pace, real kinds, "a world that could be"; nothing flickers or pops. A crowd that moves as one goes by `swarm.js`. Each is done when the owner has watched it in Firefox, in a world a seed gave, and finds
it good, within the budget of that world.

The owner named the first three on 2026-12-20, and asked whether some of the dropped spectacles could come back this way: the flamingos (48), the snow geese (49) and the sardines (60) can, as 72, 71 and 73. Not the bats (50: they need a
cave) and not yet the herd under its dust (61: large animals in tens of thousands, against "few large animals"; it could come back as dust over a herd the land can feed).

## 69. Geese that pass over in a line

A skein of geese or cranes crosses the sky once in a while, high, in a V or a long wavering line, calling range apart, and is gone: by day, in the seasons the kind migrates, in the regions it really passes over (snow geese and sandhill
cranes over the prairie, greylags and common cranes over the temperate land, brant along a coast). In place of a flock that flies its rounds over the world all season (the entry "Cranes that pass" in `ROADMAP-LATER.md`). The line is the
picture: it bends, one arm grows as the other shortens, birds change places at the point. With the wind they drift (`W.wind`). Its own: when one comes by (dice of the world, so the same seed has the same passages), from which side, and
that the eye need not be looking: it is found, not shown.

Done when: in three worlds of different regions a line passes that the owner takes for geese or cranes at once; the birds fly at their kind's pace; nothing pops in or out at the edge of the sky.

## 71. A flock that rises from the marsh

Was step 49 (snow geese lifting off a marsh), in a world of its own; now in the wetlands, deltas and lake shores the seed gives. Birds that rest on the water and the mud in a crowd (snow geese on the prairie marsh in spring and autumn;
lapwings, dunlins or knots on a temperate shore) go up all at once, wheel as one sheet that shows light and dark as it turns, and come down again where they were. Something sets them off, and need not be seen: an eagle over the marsh
is enough. After 69: it shares the birds in flight. Its own: the same birds on the ground and in the air (those that rest are those that rise, none appears); the moment of rising runs through the crowd as a wave, not all in one frame;
between two risings they rest for minutes.

Done when: in a seeded wetland the flock rises, wheels and settles, the count on the ground before and after is the same, and the owner finds it good in motion.

## 72. A band of flamingos along a lake

Was step 48 (flamingos on a soda lake), in a world of its own; now on the lakes the savanna already has. Lesser flamingos (*Phoeniconaias minor*; in `nature.js`, standing and flying) stand as a pink band along a shore: thousands, far
off a mass of colour that becomes birds as the eye comes near, mirrored in still water, feeding in step. Now and then a sheet of them runs over the water and goes up (the rising of 71). The same for the greater flamingo on a lagoon of
the Mediterranean. Left out of the old step: the soda lake, its bare hills and its steam. To settle first: whether a lake of the savanna can feed such a crowd ("a world that could be": they sieve algae from alkaline water, so only where
the region has such a lake).

Done when: in a seeded savanna world with a lake the band is seen from afar as one colour and near as birds, with no jump between the two, and the owner finds it good.

## 70. A shower that crosses the plain

Weather that happens, not weather that is: over open land (a plain, a prairie, a savanna) a shower comes up on the wind as a grey curtain under a dark-based cloud, crosses the land in some minutes, and goes; the land under it darkens,
the far side is veiled, and behind it the light comes back, with a wet shine on the ground while it lasts. It goes the way the wind blows and as fast (`W.wind`), with a gust before it. A sky of the seed (`SKIES`): which worlds have one, and when it
comes by, are fixed by it. After 33: the rain and the cloud bank it is made of are mended there. Its own: a curtain of rain as a mass of the world's light (no number of its own in a shader), which is painted on and off softly; animals
need not answer to it (step 34 says who is about in bad weather).

Done when: on a seeded plain the shower is seen coming, passing and gone, the eye still or moving, with the flicker count of `/check` no higher than the same view without it.

## 73. A great school that turns as one

Was step 60 (a bait ball of sardines), in a world of its own; now in the open water over a bank that the seed gives. Sardines (*Sardinops sagax*; in `nature.js`, a school of 300 to 600) in a school of tens of thousands, a stroke each: a
cloud that keeps its shape, turns as one and flashes silver where the sides catch the light, opens round a sea lion or a dolphin that goes through and closes behind it. No strike need be seen. It goes by `swarm.js`, as the starlings do,
with the flash from the world's light. Left out of the old step: the gannets from above and a sea made for it. The least sure of the five: the eye is nearer under water than it is to a flock in the sky, and a fish near the eye must still be a fish.

Done when: on a seeded bank the school is seen as a cloud from afar and as fish near, within the budget, and the owner finds it good in motion.
