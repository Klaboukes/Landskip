# Roadmap: time, wind and sound

Steps 59 and 62: what makes a world one place in time. Their status is in the table of `ROADMAP.md`. Step 63, the wind, is built (`ROADMAP-ARCHIVE.md`).

Offered on 2026-12-18, when the owner asked what would show the work best if nothing were fixed, and taken for later. The wind came first (step 63, built on 2026-12-20): the day and the sound both lean on it (`wind.js`: the sound of the wind can follow `gustAt` where the eye is).

## 59. A day that passes

Offered on 2026-12-18, when the owner asked what would show the work best if nothing were fixed, and taken for later. A world has one sky now, fixed by its seed (`SKIES` in `world.js`). Here the sun travels: dawn, day, dusk and night in some twenty
minutes, and the weather drifts through. The seed fixes the day as it fixes the sky now: where the sun rises, which weather comes and when. Every colour comes from the world's light already, and sky and water are repainted over their old colour;
what is new is that the land's strokes, the shade and the mirror follow a light that moves, with nothing that flickers or steps. The animals follow the day: grazers go to the water at dusk, birds to their roost, the kinds of the night come out
(step 34 says who is about when). After 33 and 34: each sky must be good by itself first. It breaks what `CLAUDE.md` says of a sky fixed by the seed, so that line is rewritten with it. A world where the starlings roost keeps its evening.

Done when: over a whole day in three worlds, on land and under water, the owner sees no step, flicker or pop in the light; the black light of `/check` finds nothing at any hour; no kind is about at an hour it would not be; the heaviest world
stays under 25 ms at every hour, and no single frame jolts when the light is brought up to date.

## 62. The world is heard

Offered and taken with step 59. The picture is silent. Sound made by the page itself (Web Audio), no recordings: wind that follows the weather and what it blows through (grass, leaves, reeds), surf that follows the shore the eye passes, rain, the
muffled world under water. As rough as the strokes: an impression, no voices of animals at first (a call that is wrong for its kind is worse than none; real calls would need recordings and their licences). It changes as slowly as the eye moves, and
nothing clicks or begins at once: that is the flicker of sound. A browser gives no sound before a click, so it is off until the owner turns it on, with a control that is hidden like the rest. The sound comes from the seed and from where the eye is,
and changes nothing in the world. It does not run on the thread that paints.

Done when: in five worlds (a shore, a plain in wind, a wood, rain, under water) the owner can tell with closed eyes which is which and finds it restful for ten minutes; no click or jump in loudness is heard or measured over a loop and from one
world to the next; a frame costs no more than 0.5 ms more with the sound on.
