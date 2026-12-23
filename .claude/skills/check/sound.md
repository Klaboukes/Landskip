# Check: Sound

**Never through the speakers for a measure**, and nobody has to hear it: `tools/listen.html` writes the page's own ear and voices (`src/sound/`) into an `OfflineAudioContext`, some forty times faster than time.
Open it in the pane; the answer stands on the page and in `window.done`:

- `tools/listen.html?seeds=35,102,17,64,38&secs=180`: a shore, a plain in wind, a wood, rain far off, under water, three minutes each along the eye's loop (`&from=` seconds on; a loop is 780). `81:storm` gives a world a sky.
- `&change=1`: the same worlds one after the other in one sound, with the second the page stands still to make each, and the switch: on, off, on again halfway, off.
- `&fault=1`: a jump of 6 dB and one false sample put in on purpose. The measures must find them (jump over 4.9, at 20.4 s; step over 9, at 30.3 s with `secs=60`); if not, they say nothing.
- `&wav=1`: 20 seconds of each through the server, as `PW.shot` (named `.jpg`; rename to `.wav`), for the owner to listen to.

What it must give: **jump** under 3 dB between neighbouring windows of 0.4 s (0.4 s is the ear's own window for loudness; 3 dB is a doubling of the power, about the least that is plainly heard as louder; the steepest
the ear is allowed, `PACE.level` in `ear.js`, is 5 dB a second, 2 in a window, and the rest is the noise's own unrest); **step** under some 8 (the largest step between two samples against the usual one of the 0.05 s round it); **peak** under 1;
and the worlds apart from each other in their `bands`, or where those are near, in their `sway` and `rhythm` (a shore 8.5 s, wind 4 s).
What it does not give: whether it is good to hear. That is for the owner's ears.

Over many worlds the ear can be run without sound, in node (`survey`, `heard` and `calm` need no browser); `tools/checks.mjs` listens to each of its worlds so, and looks whether the world is still the same afterwards.

**On the page**: `?sound=silent` in the address turns it on for that visit with an output that goes nowhere (the browser still wants a click first; `PW.sound.state()` says how it stands). M, M again while it still sinks, M after that; N; the
tab hidden and shown. **The frame**: `pwsh tools/bench.ps1 29 '29&sound=1'`; the title must say `sound running`.
