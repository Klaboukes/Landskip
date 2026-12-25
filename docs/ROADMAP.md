# Roadmap

What is still to be done, in the order it is best done. Begun on 2026-12-14. A step keeps its number wherever it stands; its section is in the file the table names.

| # | Step | Status | After | Section in |
| --- | --- | --- | --- | --- |
| 65 | The picture a machine can carry, and a photograph | busy: built on 2026-12-22; left are a card that is really weak and the owner's eye | | `ARCHIVE` |
| 37 | It runs on a real phone | to do | 65 | `PUBLIC` |
| 40 | The picture on GitHub | to do (the owner) | | `PUBLIC` |
| 41 | The first posts | to do (the owner) | 37, 40 | `PUBLIC` |
| 42 | Nature lovers | to do (the owner) | 34, 41 | `PUBLIC` |
| 43 | Something to come back for | to do (the owner) | 41 | `PUBLIC` |

**Why this order** (set on 2026-12-18; the owner picks otherwise at will). First what guards the rest (67, built on 2026-12-20) and what was weakest in the picture there is (58, built on 2026-12-20): everything new stands on that picture. Then the wind (63, built on 2026-12-20, and again the same day so that it is seen), which betters every
world, and is what the day and the sound lean on; and the first spectacle (46, built on 2026-12-20), which finds the way to move a crowd for all the others. Then the source is made readable (66, built on 2026-12-20), before the large new things are written into it. The owner's own
steps (40 to 43) wait for the owner's word, not for their place in the table. **The spectacles are closed** (the owner, 2026-12-20): of four that were built only the starlings were worth keeping, the one that plays in the sky of a world this project was made for; the others each needed a world built for them. The time goes to the landscapes. What happens in a world now happens in one the seed gives (69 to 73, and the starlings since that day): the rule is at the head of their sections in `ROADMAP-LAND.md`.

| File in `docs/` | What is in it |
| --- | --- |
| `ROADMAP-LAND.md` | nothing now but the rule for what happens in a world: the picture, and what happens in it, are built |
| `ROADMAP-TIME.md` | nothing now: the wind, the sound and the day are built |
| `ROADMAP-PUBLIC.md` | steps 37 and 40 to 43: out into the world |
| `ROADMAP-SWEEP.md` | what the first sweep (2026-12-15 to 17) left to do, to measure or to look at |
| `ROADMAP-WEAKEST.md` | kinds and pictures that are weak, a row each: search it for the kind or the source file |
| `ROADMAP-LATER.md` | ideas and faults found on the way; `(→ 34)` says which step takes one up |
| `ROADMAP-ARCHIVE.md` | the steps that are built or dropped, with their records; never read as a whole |

**A step that paints a family** begins with "By `/kind`": that skill is the one standard for it (a line-up, a frame for each build, the measures), and all of it belongs to the step's "Done when" without being written out again.

## The budget

The rule is in `CLAUDE.md`: 30 frames a second, and the heaviest world under 25 ms a frame in Firefox on the owner's laptop. It is a measure for building, not what every viewer gets (set on 2026-12-19): it holds on that one
machine, so that a step's share means the same from one day to the next, and the picture that fits it is the standard. What another machine is given of that picture, less or more, is the scale of step 65, found there by measuring its
frames; the bench measures at the standard. Step 65 is built (2026-12-22): `pace.js`, and the bench opens every page at the standard (`?scale=1`).

The shares given out on 2026-12-14 and 2026-12-17 are spent: those steps are built. On 2026-12-25 all 33 lands were measured (one or two worlds of each, at most four places along the loop, no closer looks through the lens), at the pixels of a 1920x1080 screen.
A world may use 21 ms: 25, less the 4 that stay spare. The dearest place of each land:

| Lands | A frame, ms | Left under 21 |
| --- | --- | --- |
| Open ocean, Namib, Tibet, Sahara | 10.5 to 11.5 | 9 to 10 |
| Altiplano, savanna, Iceland, red centre | 12.8 to 13.3 | 8 |
| Boreal, tropical, Galapagos, steppe, mangrove | 15.0 to 15.6 | 5 to 6 |
| Antarctic, tundra, Japan, temperate, Kamchatka | 16.0 to 16.7 | 4 to 5 |
| Cypress, prairie, Madagascar, reef, kelp forest, New Zealand, Pantanal, Patagonia | 17.8 to 20.4 | 1 to 3 |
| After the changes of that day: Alps 17.5, desert coast 17.8, the Cape 18.0, kelp coast 20.0, Mediterranean 20.9 (before: 21.5 to 24.6) | 17.5 to 20.9 | 0 to 3 |
| After them: Amazon 20.2, Borneo 22.2 (before: 21.7, and Borneo 22.9 at the beginning of its loop, which is not its dearest place) | 20.2 to 22.2 | 0.8, and 1.2 too much |

All but the last two rows are from before those changes, so there is a little more left there than it says. `tools/sweep.mjs` measures it anew; `speed.md` of the skill `check` says when it may run.

What was changed that day. **Strokes are no longer marked as changing in every frame** (`strokeMesh`): most likely the browser sent the strokes of the still land to the card again and again. 0.4 ms in the Amazon, 1 to 5 in the other worlds measured. **The mirror image is painted only while water is in sight**
(`insight.js`): 1 to 3 ms in the views without water. Where there is water it leaves out the pieces of wood that are not in view, as the picture does, and its trees have fewer strokes (`thin`): 0.7 to 1.2 ms where a wood stands by water. The same for the trees in the picture itself (from 50 to
200 units off for 70 to 280) gave Borneo 1.6 ms and was not kept: a tall tree against the sky turned to rags. **Broken colour in the marks that stand large** (`uRich` in `brush.js`): 0.1 ms at the most. **Fuller open land** in Tibet, the Altiplano and Iceland:
shrubs in groups and stones by the way of the eye (`near`, `blocks`), in the first two thicker turf (`full`).

**The best way to spend what is left**, as reckoned then: the open lands, near the eye (cracked clay, small stones, small plants; for the open ocean swell, foam and sky). Not more trees nor more large animals: what a frame costs is mostly strokes, and the woods are the dearest already.

Step 58 (2026-12-20) took 1.4 ms of the mangrove's (11.3 ms now), 0.5 of a palm shore's and 0.1 of open land's. About 4 ms always stay spare, so that no single frame jolts. It is not one sum for all worlds: the eye comes down over open land (52), which is also the cheapest, and stays high over a closed wood, where fine ground would not be seen.

| What | Step | Open land | Closed forest, palm shores |
| --- | --- | --- | --- |
| The ground close to the eye | 53 | 6 to 7 ms, of which the first version takes 0 to 3.7 | none (0.3 ms measured) |
| Light and shade on what grows | 54 | built: nothing that could be measured | the same |
| Fuller woods in the middle distance | 55 | built: not measured there | built: 1.0 to 1.2 ms (104 at 14.3, the mangrove 12.6, 168 at 9.9) |
| Animals that stand large | 56 | built: nothing that could be measured | the same |

The shares are estimates: each step measures before and after, and says so before it takes more. Step 55 (2026-12-21) left the palm shore 104 at 14.3 ms and the mangrove at 12.6. Not worth spending on: more pixels (the picture has all
those of the owner's screen; a larger screen is step 65's), more glow or blur (it softens the strokes), more large animals (the land could not feed them). Reefs have 19 ms free and no share yet. A world where something happens (the starlings; 69 to 73) is an open one, and its crowd may spend what such a world has free.
