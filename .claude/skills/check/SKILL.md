---
name: check
description: Test a change to the painted world - run the checks that fit what was touched (same seed same world, the picture, what moves in it, the drifting eye, a click on a name, speed, the page) and say plainly what was measured and what was not. Use after changing world.js, nature.js, brush.js, paint.js, flora.js, fauna.js, main.js, eye.js, visit.js or index.html and before showing or landing it, and when the owner says "/check", "test it", "does it still work", "is it still calm", "measure it", "controleer het".
argument-hint: "[nothing for what was changed | world | picture | motion | eye | speed | page | all]"
---

# Check

What needs no browser is in `tools/checks.mjs`; the rest is measured by hand. These are the measures that have caught real faults. Run the ones that fit what was touched; with `all`, every one. Each measure has a file of its own beside this one (`world.md`, `picture.md`, `motion.md`, `eye.md`, `speed.md`, `page.md`, `sound.md`): read only those the table names. A new figure takes the place of the old one there; git keeps the old. The skies are a part of `picture.md`; an eye that is steered, and one sent to a name, are parts of `eye.md`.

| Touched | Run |
| --- | --- |
| `world.js`, `nature.js` | World, Picture |
| `brush.js`, `paint.js`, `flora.js`, `trees.js`, `shrubs.js`, `herbs.js`, `sward.js`, `seabed.js`, `fauna.js` and the animals' files | Picture, Speed |
| The sky or the light (`skyOf` in `world.js`, `LOOKS`, `setLight`), or the colours a family is painted with | Picture with its Skies, Speed |
| Anything that moves or is moved: the wind, the water, a flock or a school, a gait, rain | Motion, besides what its file asks for |
| `main.js`, `eye.js` | Eye, Page |
| `visit.js`, `sight.js`, or how any animal moves (`PW.census`, `way`, `path`, `bout`) | Eye: Sent to a name |
| `index.html`, `ui.js` | Page |
| `ear.js`, `voices.js`, `sound.js`, `wind.js` | Sound (`wind.js`: Motion too) |

Always first: `node tools/checks.mjs` (a minute or two, on half of the cores): every module parses and finds the others, a world of every region is painted without a screen, a seed fixes its world, every kind has its names and its lore. GitHub runs it on every pull request too. While a bench of any session runs it waits, and says for whom (`speed.md`, "Taking turns"): then start it in the background.

## The browser

Use the preview pane (`.claude/launch.json`, server `painted-world`). If this session is not on screen the pane paints about one frame a second, so drive it by hand in the page's console:

- `PW.run(seconds, fps)` paints that much time at once. Run 40 seconds or so before judging a picture: the world paints itself on, and the animals come last.
- `PW.look(x, y, z, yaw, pitch, fov)` fixes the eye, `PW.free()` lets it drift again. `PW.census()` says where the animals are.
- A world is `/#<seed>`; set `location.hash`, then `location.reload()`.
- `PW.another(seed, {biome, part, layout, season, sky})` opens that seed as another kind of world, for looking at one kind without hunting
  for a seed: `PW.another(7, {biome:'reef', layout:'bank'})`. Follow it with `PW.run(3)`: the canvas goes bare first.
- `PW.sky('night')` opens the world on the easel again under that sky (`SKIES` in `world.js`; `'night:half'` also names the moon), and
  `?sky=mist` in the address gives it to every world of the visit. Neither shows on the page. The land, the plants and the
  eye's loop stay the seed's: the light, the sun's bearing and the weather change, and with the hour and the weather who is about (`hours.js`).
- A call that runs longer than half a minute fails with "Internal error": keep each `PW.run` to 20 seconds or so.
- After a `PW.run`, wait two or three seconds before a screenshot, so that the pane shows the last frame.
- No errors in the console, at any point.

## Report

Short and in plain words: what was run and what it gave, as numbers where there are numbers. Then what was not checked. A thing that moves is not "seen" from stills: give the numbers of Motion with it and without it. How it looks in motion over minutes nearly always belongs there: say so, and ask the owner to look, or to send a recording (`/recording`).
