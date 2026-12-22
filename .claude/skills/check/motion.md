# Check: Motion

Claude sees stills only, in any browser. On 2026-12-20 the wind was called seen from two of them, and the owner could hardly see any. So whatever moves is measured with the effect and without it, at the same moments and from the same view, and looked at as one strip of eight frames.

In the pane at 1536x864 on a screen of 1.25 pixels to one (1920x1080 on one of 1), the world opened with `?scale=1` before its number (`/?scale=1#143`), painted for 20 seconds or more, the eye held at the height it has by itself, not from high up:

```js
window.M=await import('/tools/motion.js');PW.near.off=true;const v={...PW.cam};PW.look(v.x,v.y,v.z,v.yaw,v.pitch,50);PW.run(1);
await M.motion('wind-143',{without:M.noWind})   /* 15 seconds of work: more than 8 frames, or a longer gap, may pass the half minute a call has */
```

- `gap` is the time between two frames of the strip: 1 second for wind, water and flocks, .1 to .2 for a gait or a wing. (`S.strip` in `tools/sheet.js` shows one stride of one kind, close by.)
- `box: [x, y, width, height]`, in shares of the picture from its top left, takes a part of it: a herd is lost in the numbers of the whole picture.
- `without` switches the effect off and gives back a function that puts it on again; `M.noWind` is the example. It serves what hangs on a uniform. A layer filled again every frame, or an animal's way, is compared with the older code: a copy
  of it in `.old/` (kept out of git), the same view, the same call.

The answer holds the path of the strip: read that one picture, once for a change. Under the frames it has two maps, with and without: the lighter a place, the more often it changed. They show **where** it moves, which the frames do not. The numbers are pixels in a hundred:

| Number | What it says |
| --- | --- |
| `moves` | changed by more than 12 of 255 from one frame of the strip to the next. The prairie 143 with a second between: .3 with no wind; at .6 to 1.0 the owner could hardly see the wind; 4.8 to 9.1 when it was made stronger, and then the trees were too much for them. Near the number without it, nobody sees it |
| `step`, `most`, `mostAt` | changed by 4 or more from one thirtieth of a second to the next: the middle one, the largest, and the second it came. The largest far above the middle is a jolt or a pop: look at that moment. A jump of the eye of 7 cm, put in to try it, gave 6.95 against .33 |
| `flicker` | went up and came down again within two thirtieths of a second. Paint that moves counts too: compare it with the number without the effect |

On 2026-12-22, 143 from where its eye was after 20 seconds, the wind with / without: `moves` 1.55 / .03 and 2.19 / .25 (birds in the picture), `step` .25 / .01, `flicker` .02 / .01. With an effect that switches nothing off both rows are the same to the last figure.

**What it does not say:** whether it is calm, or beautiful, or right for the animal. The owner judges that in Firefox, in motion. Say in the report what the numbers were, and that this was not judged.
