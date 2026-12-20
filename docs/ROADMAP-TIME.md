# Roadmap: time, wind and sound

Steps 59, 62 and 63: what makes a world one place in time. Their status is in the table of `ROADMAP.md`. Step 63, the wind, is built and landed, and back here: the owner hardly sees it.

Offered on 2026-12-18, when the owner asked what would show the work best if nothing were fixed, and taken for later. The wind came first (step 63, built on 2026-12-20): the day and the sound both lean on it (`wind.js`: the sound of the wind can follow `gustAt` where the eye is).

## 63. One wind through the whole picture

The owner, 2026-12-18: "The wind idea is very nice". Now the wind is a strength only (`wind` in `W.light`, `uWind` in `brush.js`): every mark sways by a phase of its own place, so the land ripples everywhere at once and alike, and nothing goes
anywhere. Falling snow and mist drift by a direction of their own (`paint.js`), a whale's blow by the sun's. Here the wind gets a direction, fixed by the seed, and gusts that travel along it: a band of stronger wind that is seen coming over
the land. The grass bends as it passes, then the trees, the water darkens under it (a cat's paw), and behind it all comes to rest again. Everything that drifts goes the same way: clouds and their shadows, mist, snow, rain, a blow, later dust
(61). Birds that soar hang into it, and a flock on the ground or the water stands facing it, as they really do. One field of wind that the shaders and the animals both read, so that they cannot disagree. A gust comes on and goes softly:
it is a slow wave, never a jolt, and a still day stays still.

Done when: in a windy world of open grass, one with trees and one with water the owner can point where the wind comes from, and sees a gust cross from grass to trees to water; snow, mist, cloud shadows and a blow drift the same way in every
world over 100 seeds; nothing flickers or pops; the heaviest world stays under 25 ms.

**2026-12-20, the owner, having looked at it in Firefox: "I can hardly see any wind effects."** It was landed as it is and is back on the roadmap for a closer look: built, measured, and not good enough. So "Done when" is not met: its first
part is the owner's to see, and they do not see it. What the record below calls seen was seen in the pane with the eye held still, a lull beside a gust at the same view; in motion, with the eye drifting, it does not carry. Where to look
first when it is taken up: how far a mark leans (a blade of 60 cm moves some 20 cm at its tip, a crown a few decimetres), how strong the silver is (a third toward the grey of a mark's own tone, less on a crown), how much the water darkens
(a quarter), how long a gust blows at a place (some ten seconds in every half minute) and how many worlds have gusts at all (80 of 251 on land have next to none). Watch it as the owner does, in Firefox and in motion, before and after, and
ask for a recording (`/recording`) of a world where they looked for it.

**2026-12-20: built.** Before: the wind was a strength; every mark swayed to and fro by a beat of its own place, alike everywhere, and falling snow, mist, the shadows of the clouds, the clouds and a whale's blow each went a way of their own.
Now a world has a wind (`W.wind`, from `windOf` in the new `src/world/wind.js`): a bearing from dice of its own, the same under any sky; the strength its sky leaves it; and how much of it comes in gusts (none in a light wind). Gusts are bands
330 m apart that lie across the wind and travel with it at its speed (4.5 to 12 m/s), their fronts bent, one strong and the next weak: `gustAt`, one sum, in the scripts and, written from the same numbers, in the brush (`uGale`). **What reads it:**
every mark that sways leans the way the wind blows, a little in a lull and far over under a gust, and trembles about that; grass, the ground paint of a field of grass (it is told where grass covers it: number 28 of a ground stroke) and, less, a
crown turn toward silver as the gust passes, the grey of their own tone, so in any light; the sea sheet and its flecks darken and the flecks shorten (a cat's paw; not on ice); clouds, their shadows, mist, falling snow, the surf's foam and a
whale's blow drift along it; far rain leans with as much of it as blows across the eye's line; a wader that rests turns to face it with small steps and a bird that rests on the water comes round head to it (not one that feeds, sleeps on one
leg or holds still to be looked at); a bird that soars goes slowly over the ground where it flies against the wind and fast with it behind (by up to a third of its pace), on a circle as much wider as that needs. Under water there is no
wind: what grows there sways with the swell as it did.

**Measured.** 300 seeds: every world has a wind whose step is one long; of the 251 on land, 80 have under a fifth of their wind in gusts and 96 over four fifths; `tools/checks.mjs` now fails a world without one, or whose wind turns under
another sky. One bearing: no shader and no script has a drift of its own left on land (`uGale`, `WIND`); a snow sky of world 28 had its flakes along the wind to the last digit. **Soft:** at the hardest wind a gust changes by 0.21 a second
at a place at the most, five seconds from nothing to full. **Seen** (the pane, the eye held, a lull against a gust at the same view): prairie 143 from 45 m up, a band of silver across the field and a second one behind it; the green meadow of
palm shore 104, the same; the sea of tundra 114, a darker band across the middle distance with shorter, darker flecks. A crown changes little: `ROADMAP-WEAKEST.md`. **Sound:** picture scan, 80 views with their mirrors each: 1.79 (143), 3.70 (104,
the sun), 1.61 (28 under snow), nothing below zero or over 4; the black light leaves 0 in 48 views of 143, of 104 and of 28; no error in the console under snow, mist, a night or rain. **Flicker** (pixels of 1.23 million that go up and down again,
the eye moved a centimetre a frame / still, from 12 m up): the meadow of 104 under a gust 26038 / 129, with the gust taken out 25726 / 120, with no wind at all 26074 / 7: no more. The noon prairie 143: 29450 / 273 under a gust, 19834 / 192
without; the old code had 16448 / 432 at another moment. That rise is the silver itself (27207 with the lean taken out): full sun burns that field out to one flat yellow whose brush marks do not count, and in the
band they show again. Marks that trembled more under a gust, and a sheen that differed from mark to mark, were tried and taken back. **Birds:** a bateleur of 14 m/s in a wind of 6.8 goes 11.3 to 16.7 m/s over the ground, turning at 6.7 m/s²
at the most (35 degrees of bank, as before), the change of that under 0.75 a second. Every name clicked (`tools/visits.mjs`): savanna 30, 24 of 24 with a link, speed 7.4, acceleration 2.55, turn times the lens 7.28; palm shore 104, 22 of 24
as in the old code (two terns, before too). **Speed** (Firefox, `mp=2.07`, the eye held, old and new in turn): the mangrove 29, the heaviest, 14.3 and 12.1 ms old, 11.4, 11.2 and 11.5 new, of the 25 allowed; palm shore 168 and prairie 143 8.6 old and new,
which is as low as the bench reads with its window behind the others (the pane: 143 at 6.7 new, 6.6 old). The wind costs nothing that can be measured.

**Not checked:** all of it in motion over minutes, which is what "Done when" asks of the owner: whether the wind's way can be pointed at, whether a gust is seen to cross from grass to trees to water, and whether the silver band on a
sunlit field is calm; the leaning rain, which no view had in it; a resting bird as it turns; a phone. **To look for:** `#143` (a prairie at noon with ponds, a hard wind), `#104` (a palm shore), `#114` (tundra lakes); a gust
passes every half minute or so. **Left:** a flock that has come down does not face the wind, a soaring bird does not drift off with it, the water under a gust keeps its mirror, the wind never turns (`ROADMAP-LATER.md`).

## 59. A day that passes

Offered on 2026-12-18, when the owner asked what would show the work best if nothing were fixed, and taken for later. A world has one sky now, fixed by its seed (`SKIES` in `world.js`). Here the sun travels: dawn, day, dusk and night in some twenty
minutes, and the weather drifts through. The seed fixes the day as it fixes the sky now: where the sun rises, which weather comes and when. Every colour comes from the world's light already, and sky and water are repainted over their old colour;
what is new is that the land's strokes, the shade and the mirror follow a light that moves, with nothing that flickers or steps. The animals follow the day: grazers go to the water at dusk, birds to their roost, the kinds of the night come out
(step 34 says who is about when). After 33 and 34: each sky must be good by itself first. It breaks what `CLAUDE.md` says of a sky fixed by the seed, so that line is rewritten with it. A spectacle keeps the hour it was made for.

Done when: over a whole day in three worlds, on land and under water, the owner sees no step, flicker or pop in the light; the black light of `/check` finds nothing at any hour; no kind is about at an hour it would not be; the heaviest world
stays under 25 ms at every hour, and no single frame jolts when the light is brought up to date.

## 62. The world is heard

Offered and taken with step 59. The picture is silent. Sound made by the page itself (Web Audio), no recordings: wind that follows the weather and what it blows through (grass, leaves, reeds), surf that follows the shore the eye passes, rain, the
muffled world under water. As rough as the strokes: an impression, no voices of animals at first (a call that is wrong for its kind is worse than none; real calls would need recordings and their licences). It changes as slowly as the eye moves, and
nothing clicks or begins at once: that is the flicker of sound. A browser gives no sound before a click, so it is off until the owner turns it on, with a control that is hidden like the rest. The sound comes from the seed and from where the eye is,
and changes nothing in the world. It does not run on the thread that paints.

Done when: in five worlds (a shore, a plain in wind, a wood, rain, under water) the owner can tell with closed eyes which is which and finds it restful for ten minutes; no click or jump in loudness is heard or measured over a loop and from one
world to the next; a frame costs no more than 0.5 ms more with the sound on.
