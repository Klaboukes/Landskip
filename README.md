<img src="pictures/logo.png" width="180" alt="The logo: sky, evening glow, a low sun and land, one brush stroke each">

# Landskip

**[Look at it in your browser](https://klaboukes.github.io/Landskip/)**: nothing to install. It needs WebGL 2, and is happiest on a computer with a graphics card.

[![A maple wood in autumn colours along a shore with reeds, under an evening sky of violet and orange, painted in rough strokes](pictures/maple-season.jpg)](https://klaboukes.github.io/Landskip/#21)

A painted world: a picture to leave open and look at now and then. It paints a small world in rough brush strokes: a sky, a sea, gentle land,
the trees and flowers of one region of the Earth, and the animals that live there. A slow eye drifts round it, and now and then goes to a herd,
a wader or a turtle for a closer look. Some worlds lie under water: a reef, a kelp forest.

- **Real plants and animals**, more than eight hundred kinds of animal in thirty-three regions, each at its true size, in the seasons and places where it lives. The larger ones move at their true pace.
- **One wind** goes through each world: the grass, the crowns, the clouds, the water and the birds agree on it. Under water it is the swell.
- **A sky of its own**: a low sun, noon, mist, rain far off, snow, a storm coming, a night with a moon. Or let the day go by, twenty minutes from one morning to the next.
- **Something happens** in some of them: starlings come in to roost, geese pass over, flamingos rise from a soda lake, a shower crosses the plain.
- **It can be heard**: wind, waves and rain, made by the page itself. No animal calls.
- **The picture goes by the machine**: a strong one paints more strokes, a weak one fewer, and the page finds out by itself.

[What there is to see](docs/WORLDS.md) tells more, with worlds to go and look at.

<table>
<tr>
<td width="50%"><a href="https://klaboukes.github.io/Landskip/#26"><img src="pictures/prairie-winter.jpg" alt="Dark spruces and bare trees on pink snow under a violet sky"></a><br>Prairie potholes, winter, last light: <a href="https://klaboukes.github.io/Landskip/#26">world 26</a></td>
<td width="50%"><a href="https://klaboukes.github.io/Landskip/#102"><img src="pictures/tundra-summer.jpg" alt="A herd of reindeer on the tundra by a river, the sun low"></a><br>Open tundra, brief summer: <a href="https://klaboukes.github.io/Landskip/#102">world 102</a></td>
</tr>
<tr>
<td width="50%"><a href="https://klaboukes.github.io/Landskip/#30"><img src="pictures/savanna-night.jpg" alt="Umbrella thorns, zebras and buffaloes by a river under a half moon"></a><br>Delta in a great lake, a half moon: <a href="https://klaboukes.github.io/Landskip/#30">world 30</a></td>
<td width="50%"><a href="https://klaboukes.github.io/Landskip/#38"><img src="pictures/coral-reef.jpg" alt="Schools of fish over corals of many colours and barrel sponges"></a><br>Coral reef, bright shallows: <a href="https://klaboukes.github.io/Landskip/#38">world 38</a></td>
</tr>
<tr>
<td width="50%"><a href="https://klaboukes.github.io/Landskip/#185"><img src="pictures/desert-spring.jpg" alt="Saguaros and palo verdes on a desert plain in flower"></a><br>Desert plain, desert spring, rose dawn: <a href="https://klaboukes.github.io/Landskip/#185">world 185</a></td>
<td width="50%"><a href="https://klaboukes.github.io/Landskip/#12"><img src="pictures/alpine-autumn.jpg" alt="Yellow and red trees along a river in the mist, snowy peaks behind"></a><br>River in the foothills, autumn: <a href="https://klaboukes.github.io/Landskip/#12">world 12</a></td>
</tr>
<tr>
<td width="50%"><a href="https://klaboukes.github.io/Landskip/#232"><img src="pictures/cypress-autumn.jpg" alt="Rust-red cypresses hung with moss along black water with lily pads"></a><br>Cypress swamp, late autumn, rose dawn: <a href="https://klaboukes.github.io/Landskip/#232">world 232</a></td>
<td width="50%"><a href="https://klaboukes.github.io/Landskip/#57"><img src="pictures/patagonia-autumn.jpg" alt="Red beeches round a turquoise lake, granite towers behind"></a><br>Lake under the towers, autumn, last light: <a href="https://klaboukes.github.io/Landskip/#57">world 57</a></td>
</tr>
<tr>
<td width="50%"><a href="https://klaboukes.github.io/Landskip/#640"><img src="pictures/rain-forest.jpg" alt="Pale giants over the canopy of a rain forest, mist behind them"></a><br>Rain forest hills, the drier months, mist in the low ground: <a href="https://klaboukes.github.io/Landskip/#640">world 640</a></td>
<td width="50%"><a href="https://klaboukes.github.io/Landskip/#120"><img src="pictures/tibet-storm.jpg" alt="A blue river through a dry steppe, white peaks in the sun under a black sky"></a><br>River of the plateau, autumn, before the storm: <a href="https://klaboukes.github.io/Landskip/#120">world 120</a></td>
</tr>
</table>

Each picture is a link to its world.

Every world comes from one number, its seed. The same seed always gives the same world: the same land, light, season, plants
and animals in the same places. A new seed gives another world.

*Landskip* is the old English spelling of landscape, from the Dutch *landschap*: a painters' word, for the picture and not the land.

## Running it yourself

It needs a web server, because browsers do not load modules from a file.

```powershell
python tools/serve.py
```

Then open http://localhost:8765/ in a browser.

## Using it

The page opens on a painted globe, with a mark where each of the thirty-three regions lies. It turns by itself, or under your hand. A click on a mark says where that is, in which seasons it can be seen, who lives there and what some of its worlds are called: which of them it will be is left to chance; "All places" lists the regions by name, to click instead. A click on
a season paints a world of it, and a second click on the mark or the name one in any season. "Anywhere" gives a world as N does, and the last world of an earlier visit is marked with a ring and has a button. If nobody touches
anything, the globe picks a place by itself after 40 seconds. An address with a number goes straight to its world.

Inside a world, move the mouse: at the left stands what is told, its name with the place on the globe under it, and at the right what is done, five painted icons (a new world, the Earth, hold still, sound, more). They go away again when the mouse rests. As a world opens they show by themselves for some seconds.
In the middle, at the foot, it says what the eye is on its way to see.

A click on the name opens the panel of the place: what is worth knowing of that part of the Earth, three animals to go and see, and the lists of all that live and grow there. Each list has the label of one kind on top:
its portrait, its scientific name and something worth knowing of it. "More" has the settings (whether another world follows by itself, whether the day goes by, 30 or 60 frames a second, how rich
the picture is) and the keys; a row there with one key can be clicked instead, for a photograph or full screen by the mouse.

| Key or action | What it does |
| --- | --- |
| N | A new world, unlike the last ones: none of the last six regions, and not the shape of the last two |
| W, A, S, D | Fly ahead, left, back and right from where the eye looks: look down and W goes down. While W or S is held the eye turns to the mouse cursor. A tap is a small step; a key that is held gathers speed where there is room. It can go down to half a metre over the ground or the water and right up to an animal, and glides along the edge of the land. Thirty seconds after the last key it goes back to its loop |
| E, Q | Straight up, straight down; the view stays as it is, to set a picture right |
| Scroll wheel | Draw the lens in, up to ten times, or open it |
| Arrow keys | Turn the head: left, right, up and down |
| G | The Earth, over the picture: choose another place, or go back to the world you are in. Left alone for 40 seconds it goes back by itself |
| I | About this place: the panel that the name of the world opens |
| A click on a name in either list | The eye goes to one of them for a closer look, and then back to its loop. A click on the same name while it looks takes it on to another of that kind |
| The mouse on a name | Its label comes on top of the list: its portrait, its scientific name, something worth knowing of the kind, and whether the eye can go to it |
| H or ? | The keys, in the panel of "More". A click beside an open panel, its cross, or Esc puts it away |
| Space | Hold the eye still, or let it drift again. An eye that is held can still be steered, and stays where it is left |
| F | Full screen |
| P | A photograph of this moment: painted once more, four times as fine and with every stroke there is, and saved as a file by the browser, 7680x4320 in a window of that shape. The picture stands still for two or three seconds and then goes on |
| M | Hear the world, or silence. Off until you turn it on, and remembered; a browser gives no sound before your first click or key |
| Drag | Look round; the eye finds its own way back after a few seconds |

On a phone or a tablet a tap shows the name and the icons, dragging looks round, and two fingers draw the lens in as they part and open it as they close. The first tap on a name in a list puts it on the label, the second sends the eye.

The settings are remembered:

| Setting | What it does |
| --- | --- |
| Go on to another world after a round | Another world by itself after the eye has gone its loop round once (the standard). It waits until the eye is back on its loop, nothing is steered or held, and the mouse rests |
| Let the day go by | The sun goes on, from the next world on; off until you turn it on. `?day=1` in the address asks for it for one visit |
| 60 frames a second | 30 is the standard, 60 is for a machine with power to spare. Where the sixty do not come for some seconds the world goes on at thirty, and the next world is tried at sixty again. `?fps=60` in the address sets it for one visit |
| How rich a picture | As this machine carries it (automatic, until you choose), the standard, richer, the richest, or lighter for a slow machine. The strokes go there softly, the pixels with the next world. `?scale=1` in the address paints at the standard for one visit |

The keys that steer are meant by their place on the keyboard: on a French one W, A, S, D and Q are Z, Q, S, D and A.

**Where a click on a name takes the eye.** It picks one of the kind that is near and stands clear, travels there, looks for a quarter of a minute through its long lens, and goes back. Beside a school of fish, a turtle or a ray it swims along;
a whale it waits for, as long as that stays under; birds in the air it meets where they will pass. Space, pressed while it looks, lets it stay for as long as you like; W, A, S, D, E or Q takes the eye over, and another name sends it there instead.
A pale name cannot be clicked: no place was found from which one of that kind shows well.

The seed is in the address after `#`, so a world can be kept or passed on as a link. An address without a number opens on the globe, from where the last world is one click away.
The starlings can be asked for in any world by their name before the seed (`#murmuration-57`; `#murmuration` alone is world 1): that world is then made a temperate reed marsh in autumn or winter.

A world's sky comes from its seed. To look at one sky on any world, `?sky=night` in the address (before the `#`) gives every world of that
visit that sky: `fair`, `before`, `behind`, `noon`, `grey`, `mist`, `rain`, `storm`, `snow` or `night`; `night:half` also names the moon
(`crescent`, `half`, `gibbous`, `full`). `?view=low` or `?view=high` gives every world of the
visit that opening, low over the grass or high and wide, where it has room for it.

## The files

No build step: plain ES modules, and three.js from `vendor/`. Every script in `src/` begins with a comment that says what it holds.

| Where | What is in it |
| --- | --- |
| `index.html` | The page and its style |
| `src/` | `main.js` (the page at work, the keys, when the eye looks closer by itself), `ui.js` (what lies over the picture), `atlas.js` (the Earth to choose a world from), `wait.js` (the wait for a world), `sketch.js` (the portrait on a label) |
| `src/world/` | A world from its seed: `world.js` makes it; `nature.js` has the regions with their plants and animals, and the files beside it the seas, the shore, the ice and the small life; the eighteen regions that came later have a file each (`newlands.js` lists them); the wind, the day, and what happens in a world |
| `src/eye/` | The loop the eye goes, how it is steered, and how it finds a place to look from |
| `src/paint/` | The brush (`brush.js`: every mark is one stroke, drawn by one shader), the sky, the land, the water, the light and the weather (`paint.js`), the globe, the photograph, and how rich a picture this machine can carry |
| `src/plants/`, `src/animals/` | A file for each family: how it is built, how it moves, how it is painted. `flora.js` and `fauna.js` hold them together |
| `src/sound/` | What can be heard from where the eye is, and the sound of it |
| `pictures/` | The pictures in this file, the logo and the icons, and what is painted while a world is made. `places/` has one picture for each region, 640x360, by its key in `nature.js`: a new region needs one. All are painted with the project's own brush (`tools/logo.html`, `icons.html`, `cursors.html`, `ground.html`; when the strokes in `tools/logo.js` change, `pictures/wait/` is made again) |
| `fonts/` | [Landskip Brush](fonts/README.md), the font in which every word on the page is written |
| `tools/` | The server (`serve.py`), the checks that need no browser (`checks.mjs`, which GitHub runs on every pull request), and what measures speed, motion and the eye. Each says at its head how it is used |
| `docs/` | [What there is to see](docs/WORLDS.md), [where every kind lives and where that was looked up](docs/RANGES.md), and the [roadmap](docs/ROADMAP.md) |
| `vendor/` | three.js |

## Thanks

The look grew from ["Oil paint"](https://patch.gg/blendi/oil-paint) by Blendi Byl: a three.js scene painted as brush strokes pinned in the world, not a filter laid
over a rendered picture. An early study for this project ran on that painter (MIT); the brush here was then written from scratch.

## Licence

Copyright (C) 2026 Klaboukes. Landskip is free software under the GNU General Public License, version 3 ([LICENSE](LICENSE)): you may use it, study it, change it
and pass it on, and who passes on a changed version gives its source along under the same licence. It comes without any warranty.

The name Landskip and its logo say which version is this one. Under section 7(e) of the licence no right is given to use them as the name or the mark of another version.

The font in `fonts/` is apart from this: it is under the SIL Open Font License ([fonts/OFL.txt](fonts/OFL.txt)), so that any project may use it, also one that is not free software.

What is in `vendor/` keeps its own licence: three.js is under the MIT licence. Its text lies beside it.
