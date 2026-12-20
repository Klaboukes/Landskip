# Roadmap: the land, its skies and its animals

Steps 33, 34, 55 to 57 and 68: the picture itself (58 is built: `ROADMAP-ARCHIVE.md`). Their status and their order are in the table of `ROADMAP.md`; what a frame may cost is under "The budget" there.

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
Sado and Kyushu, and the firefly scene only leaves them out by a list of its own (`not` in `SCENES`).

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
