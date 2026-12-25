# Check: Speed

The rule (`CLAUDE.md`): 30 frames a second on the owner's laptop, and the heaviest world under 25 ms a frame in Firefox at
the screen's size. The time is there to be spent on beauty; the roadmap shares it out ("The budget").

**Taking turns.** All sessions share one laptop, so a measurement takes a turn on the whole machine (`tools/turns.mjs`, a queue in the temp folder; a turn ends with its process, however that ends, and nothing is ever left to clear). `tools/bench.ps1` has one alone, for the whole
of one call; `tools/checks.mjs` shares one with other checks, never with a bench. Both wait by themselves, first come, first served, and say who is before them. **Start a bench in the background** (`run_in_background`): the wait can be longer than the ten minutes a command in front may take.
`node tools/turns.mjs` says who has a turn and who waits. For anything else that is measured, in the pane (here, and in `picture.md`) or by hand in Firefox:

- `node tools/turns.mjs hold 10 "the fungi in the pane"`, in the background: once its output says `your turn`, measure; stop the task when done. It ends by itself after those ten minutes.
- `node tools/turns.mjs alone "what it is" -- node some-script.mjs` has a turn while that command runs (`shared` for work that only loads the processor).

To open a world for the owner: `node tools/show.mjs <port> <seed>`, in the background; it waits for its turn too, and keeps benches off for two minutes so that the world paints itself on. **A page from localhost holds its picture still while a bench runs** (`tools/aside.js`;
the console says so), also in the pane: that is no fault. The mouse or a key wakes it for five minutes, and the bench then does that run again. During a `hold` pages paint on, for one of them may be what is measured.

What takes no turn cannot be held back: the owner's own Firefox, a pane that paints, a branch from before 2026-12-23. `bench.ps1` looks what others use of the card and the processors before each run (it waits three minutes a call at the most) and during it, and
marks the line `NOT QUIET`, with who it was. Such a figure is a guide, no more. The line also has the card's clock, which the card sets itself: on 2026-12-23 it stayed at 855 MHz for an hour with nothing beside it, and the mangrove read 24 ms, the palm shore 27 to 33 for its 9.8.
Figures at different clocks cannot be set side by side, and one at 855 says nothing about the 25 ms. What was seen on 2026-12-24 and 25: with the owner at the laptop the card ran at 1575 to 1950 MHz under a bench (the mangrove 14.2 ms, the newest worlds 15 to 22), in the Lenovo's quiet
mode (Fn+Q, blue) as in its fast one (red): that key makes no difference. An hour after the owner had left it was at 855 again (the mangrove 24.4), on mains, with no screen active
(`Get-CimInstance -Namespace root\wmi WmiMonitorBasicDisplayParams` lists none, and the bench's first figure after `fps` reads 67 where it reads 120 with the screen on): so it is most likely the closed lid or
the dark screen that holds the clock down, which was not tried by hand. A figure for the 25 ms is taken with the owner there; old against new at one clock can be set side by side at any time. Do not close what is someone else's.

**In Firefox, the figure that counts.** With the server running, open `tools/bench.html?seeds=29,30,14` in Firefox
(`Start-Process firefox ...` on the server's port) and leave the window uncovered: each world paints on for 40 seconds, at
the window's full resolution, and the result comes into the window's title, which a script can read:

```powershell
(Get-Process firefox | Where-Object MainWindowTitle).MainWindowTitle
```

A Firefox window is seldom the whole screen: add `&mp=2.07` to measure at the pixels of a 1920x1080 screen whatever the window's size
(`mp=1.5` is the size the page had there before 2026-12-15, when it was held to 1.5 megapixels). Each run opens a window of its own; the title of the one that ran last says `mp=` when it was given.

**A covered window.** Firefox on Windows stops painting a window that another one covers, and the bench then never ends. A profile whose `user.js` has
`user_pref("widget.windows.window_occlusion_tracking.enabled", false);` goes on painting when covered (start Firefox with `-no-remote -profile <folder> -new-instance`; steps 30 to 36 of the sweep ran all their benches so, in one
shared profile). The bench itself was left as it is (step 36). `tools/bench.ps1` does all of that (since step 63, at the owner's wish that the windows stay out of the way): one world to a window, in that profile, each window opened without taking the keyboard
and put behind the others; `pwsh tools/bench.ps1 .old/:29 29` takes a copy of older code in a folder and this checkout: old, new, new, old, and then says what the difference is, or `NOT RELIABLE` when two runs of the same code differ by more than 0.3 ms, or by more than 4% of a frame dearer than some 8 ms. Behind other windows a frame never read under 8.6 ms (two worlds, old and new, six runs alike; the pane had 6.7 for one of them): for a world cheaper than that let the window stand in front.
 A window that is minimised stops painting: `tools/bench.ps1` shows it again, behind the others. A world may be asked for twice (`seeds=29,29`, since step 36): each page gets an address of its own.

**To compare two versions, add `&still=1`** (since step 28): the eye stays where the world begins, the same picture in every run (a `=` after the seed in the title says so). Left to itself the eye goes to its own
looks by its own dice (step 26), the picture after 40 seconds is another each time, and with it the frame: in step 28 one version gave the mangrove 5.4 and 9.8 ms in two runs. Take the versions in turn, a few runs
of each, and the old one again in the same hour. **One world to a window** (`seeds=29`, a fresh Firefox for each), or `&same=1`: the worlds after the first are opened in the same page, as the N key does
(a `+` after the seed). Several pages one after the other in one window cannot be trusted: in step 28 the second and third came out 2 to 4 ms dearer in some runs, for the old code too. Since 2026-12-17 the bench takes a page down before it opens the next (`gone`: its WebGL context given up, its frame replaced, so that no page is kept in the frame's history); one run then gave the savanna delta 6.8 ms as the first page and 6.8 as the fourth. One run only: until more agree, keep to one world to a window or `same=1` for a figure that counts. On 2026-12-17, still, one to a
window: the mangrove 29 10.2 ms, the palm shore 168 9.8, the savanna delta 30 6.8, the same to 0.1 ms from run to run. After step 36 (woods on land drawn in pieces, `CELLS` in `flora.js`): the mangrove 9.8 ms where it had 10.7 that hour, the savanna delta 6.8 for 7.1.

`&at=330` with `still=1` (since step 32) moves the eye that many seconds along its loop first, without painting, and holds it there (a `>330` after the seed): the cost of a frame at another place than the beginning. On reef 14 the dearest
place is at 330: 6.4 ms on 2026-12-17 before step 32, against 5.5 where the world begins.

**The bench measures at the standard** (since step 65): it opens each page with `?scale=1`, and nothing is then found out or given way by itself. `&scale=4` measures the top of the scale, `&scale=.35` a poorer one (strokes only). Outside
the bench a page finds its scale by itself: put `?scale=1` in the address of whatever is measured or compared, also in the pane. `?slow=1` paints every frame once more unseen (2: twice more), a slow machine to try the scale on;
`PW.pace.state()` says what was found. A frame that is waited for by itself (`readPixels` after one frame) reads the processor and the card one after the other: 24 ms for a mangrove whose frames back to back take 10.

`seeds=28:snow,29:mist` gives a world a sky (the heaviest weather: falling snow, mist, a night with its stars).
`done nv | 29 1921x880 7.9ms fps 120/8.3 88/33.3 47/25 32/33.3 | ...` is per world: the picture's size, the cost of a frame
with frames rendered back to back, then frames a second / the slowest 1% in ms with 0, 1, 2 and 3 frames more each refresh.
`nv` means Firefox runs on the NVIDIA GPU; anything else is a fault of the machine's settings, not of the page. The real cost
of a frame is about the one at which the frames a second fall: on 2026-12-14 the mangrove 10 ms, the savanna 6.
On 2026-12-15, after far trees kept a third of their strokes (step 24), back to back at `mp=2.07`: the mangrove 7.4 ms, the
savanna 5.1, the reef 4.3. To see a far tree as it was before, in the pane: the tree material's `uRank` (`RANKD` in `paint.js`)
with `x` and `y` set to 1e5 keeps every stroke.

## All lands at once: the sweep

`node tools/sweep.mjs <land> ...` measures one world of each land named, at four places along its loop, and prints the dearest place of each, what is left of the 21 ms a world may use (25, less the 4 that stay spare), and
what the plants, the low growth, the ground and the mirror take of it. `all` measures the 33 lands. **It is no part of a normal check, and `all` runs only when the owner asks for it**: it takes the graphics card for most of an hour. A
session may propose it before the budget is shared out anew, and does not start it by itself. After work on one land, that land alone. The last figures stand in `docs/ROADMAP.md` ("The budget"): look there first.

What it cannot see: one seed stands for a whole land (another shape or season of it may be dearer), four places are not the whole loop, and the closer looks through the lens are not in it.

What was learned from the first one, 2026-12-25:

- **On the battery a frame takes about three times as long** (Kamchatka 723: 50.6 ms, and 16.7 on mains). `bench.ps1` looks at the mains each second and marks such a run `ON BATTERY`: throw it away and run it again yourself.
- **Never paint a world on by `PW.run` before a timing**: let it come by itself, some 35 seconds. World 602 painted on in a hurry read 31 to 32.5 ms, and 16 left to itself. It came from how the strokes lay in the card's memory
  (`DynamicDrawUsage`) and is mended in `strokeMesh` (14.6 both ways); pages of before that day still have it.
- **Firefox asks whether to open in its troubleshooting mode** when it is started while Shift is held. The run then ends without a figure: close that window and run that world again.
- **What a frame costs is mostly strokes, not pixels**: with a sixteenth of the pixels it still cost half to nine tenths. Fewer or simpler strokes help, a smaller picture hardly.

## In the pane

**In the pane, to compare two versions.** Render frames back to back and wait once at the end. Never wait after each frame:
that adds idle time the page never has and gave 13 to 15 ms for a frame that costs 6 to 10.

```js
const d=PW.paint.debug,gl=d.renderer.getContext(),px=new Uint8Array(4);let t=PW.now;
const run=n=>{for(let i=0;i<n;i++){t+=1/30;PW.paint.render(t,1/30)}gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)};
run(200);const t0=performance.now();run(60);({ms:(performance.now()-t0)/60,size:[d.picture.width,d.picture.height]})
```

Warm up first (the 200 frames): the GPU lowers its clock when idle, and the first figure after a pause comes out up to half
again too high. Measure the two versions in turn, three times each, and take the middle. To see what a part costs, hide its
meshes just before each `renderer.render` (wrap it: `render()` sets `visible` again every frame) and take the difference.
Say that the pane was in the background if it was: the number is then a guide, not a fact.

Measure the heaviest kinds too, not an island alone: a mangrove wetland (seed 29: woods past the map on every side) and a reef (seed 14). On 2026-12-14, in one sitting at 1280x960, waiting after each frame (so compare these only with each other): island 8 ms, valley 9.5, reef 7.7, and the mangrove 13.5 before a world's plants were capped at 10000 (after it, 14% over the island). No world may have plants without end: `plant()` in `world.js` holds the cap, and `animals()` one for the animals (`MOST`). On 2026-12-14, with three and a half times the animals on the ground, old and new in one sitting: savanna delta 8.0 and 8.5 ms, mangrove 13.2 and 14.0, kelp 7.3 and 7.3.

## The frame's clock

After a change to the frame loop in `main.js`: the world must get the time that went by, on any screen. In a browser, a world
open and running (`PW.run` and the checks step by a fixed time and cannot see this):

```js
const t0=performance.now(),n0=PW.now;await new Promise(r=>setTimeout(r,25000));(PW.now-n0)/((performance.now()-t0)/1000)
```

must read 1.00. Until 2026-12-24 what was left over after a frame was given to the world twice: 1.116 on a screen of 104 Hz,
and by the loop as written 1.23 on 59.94 Hz in a saw-tooth of sixteen seconds; only 60, 120 and 240 Hz were right.
