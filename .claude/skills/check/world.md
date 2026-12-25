# Check: World

The same seed must give the same world twice, and worlds must differ.

```bash
node tools/checks.mjs
```

It makes seeds 1 to 50 twice, in two orders and with `Math.random` taken away, and names the part of a world that differs (`node tools/checks.mjs 300` for more). It also reads every module and every kind
(its name, scientific name and lore, and the kinds the regions name). 42 s since step 34 (2026-12-22), which asks who is about in 300 seeds and not 50 (`--about`); 19 s before it, the seeds shared out over several processes. GitHub runs the same on every pull request (`.github/workflows/checks.yml`).

**In two browsers** (2026-12-25): a world is made of sines, powers and roots, and Firefox and Chrome do not round all of those alike. `tools/same.html` makes worlds and puts a mark for them in its
title; `pwsh tools/same.ps1 1-60` opens it in a Firefox of its own, behind the other windows, and prints that title; the pane gives Chrome's (`document.title` at the same address).
As they are, the marks differ in every world: in world 29 only `plants` and `plantsIn`, in their last digits. With `&round=9` (every number to nine digits) the seeds 1 to 300 gave the same mark
in both: the same land, plants, animals and eye. After a change to how a world is made, run both again with `&round=9`: a mark that differs there is a choice that fell the other way in one
browser (`&parts=1` for one seed names the part), and a link to a seed then shows two people two worlds.

Over 300 seeds every region and every shape (`LAYOUTS`) should turn up. Seeds for the kinds of world, as of 2026-12-14: island 3,
bay 20, hills 2 and 118, plain 8 and 23, coast 34, delta 30 and 70, river 223 and 113, wetland 29, valley 15 and 4, reef 14, coral bank 10,
kelp 5 and 40, the ice coast 48, 133, 79 (under snow), 284.

After a change to where groups stand, count how many herds of grazers stand where the ground is grown (`grownAt` in `world.js`, 0.5 or
more over half of a herd's circle) over 100 land worlds: 94.5% on 2026-12-15 (step 9), 84.1% before. `PW.census.grown()` counts it for the
animals as they walk.

The world picks where on its loop the eye begins (`begin` in `world.js`): change where plants or groups stand, how the eye goes or what the
picture holds, and the beginnings change with it. Look at a dozen as the page begins: open a seed, `PW.run(14, 18)`, a screenshot; then 20
seconds on, for a crown or a kelp against the lens. `PW.census.seen` at that moment (below) gives the animals in the picture: on 2026-12-15,
over the first 35 worlds on land and 15 under water, one at 24 px or more in 37 of the 50 (18 when the eye began anywhere), and none at
all in the coral islands 6 and 9. `makeWorld` took 95 ms on the average in node, 84 without the choice.

Since 2026-12-17 a world opens high or low (`dips` in `world.js`, `W.eye.dip`; `?view=low`, `makeWorld(seed,{view:'high'})` and `view=` in `tools/bench.html` ask for one), and the eye comes down over open land now and then.
After a change to `dips` or `DIP`: the beginnings (next), `tools/closer.mjs` (a pace that does not match where it joins the loop showed as 3 to 5 units/s²), and a look at low openings in a few regions. `1:view=low` after it opens world 1 low.

`tools/begins.mjs` is that measure in node: `node --import ./tools/headless.mjs tools/begins.mjs` gives, for the first 35 worlds on land and 15 under water twelve seconds after the opening, the plants near by, the largest group in
view, the water and the sky, and how many meet all of it (50 of 50 on 2026-12-17; `loop=1` is every world from its loop: 48). Since step 26 a world whose loop shows no animal on the ground at 10 px begins beside a herd, off
its loop (`first` in `world.js`, `W.eye.first`; 24 of 300 seeds): after a change to `begin`, `first` or where groups stand, count them again, and look at some as they open.

After a change to the land, also give the share of ground steeper than 20 degrees, for each shape: the owner wants gentle land.
Measured on 2026-12-14 over 160 seeds: plain 0.1%, hills 0.5%, island 1.0%, delta 1.0%, wetland 1.5%, bay 2.3%, coast 2.4%,
river 3.0%, lakes 4.7% (an island then; land that goes on since 2026-12-22: 0 to 1.2% in eight seeds), archipelago 9.1%. The valley has 58%: its mountains, which is what it is for.
