# Roadmap: out into the world

Steps 37 to 43, 64 and 65. Their status and their order are in the table of `ROADMAP.md`.

Asked for by the owner on 2026-12-15: to draw some public attention to the project, as open source. The link preview, the pictures in `README.md`, the licence (GPL-3.0) and the repository's description and
topics are there since that day. What follows is left. Posting is the owner's own, at their word that the project is ready; the sweep does not have to be finished for it, save where a step says so.
Drafts of the posts and a list of worlds to link to are in `POSTS.md` on the owner's computer, which git leaves out.

## 37. It runs on a real phone

Many who follow a link hold a phone. On 2026-12-15 only a window of a phone's size was tried, on the laptop's own graphics card: the page fits, and that says nothing of the speed, the heat or the touch. The owner opens the site on a real
one; what is wrong there is mended. If a phone cannot carry it, it gets fewer strokes (the low end of the scale of step 65, which is built before it), or the page says kindly that it is at its best on a computer.

Done when: on the owner's phone worlds 21, 38 and 29 paint themselves on and drift without a jolt for two minutes, the buttons and the lists can be used by finger, and a phone without WebGL 2 gets words it can understand
(now it is told to start a web server).

## 38. Clips

Four to six, silent, of 15 to 30 seconds: that the picture moves and does not flicker shows in no still. One each of a land in strong colour (21), snow (26), the reef (38), a herd through the long lens, and dolphins or a night. Recorded from the page
itself at the screen's size and a steady 30 frames a second, with nothing on the picture, and begun once the world is painted, or with the painting itself as the beginning. They stay out of the repository, or it grows with every one.

Done when: the owner finds each good enough to post; none drops a frame; each is small enough for the places of step 41.

## 39. A newcomer begins in a chosen world

Who opens the site for the first time gets any world there is, the plainest too. Let the first visit begin in one of some ten that the owner picked; the button, N and every later visit go as they do now, and a link with a number goes before
all. A change to `world.js` gives these numbers other worlds: the list is then looked through again, and so are the pictures in `README.md`, each of which is a link to its world.

Done when: a browser that has never seen the page begins in a world of the list, ten times out of ten; a link and a second visit do as before.

With the globe of step 64 as the opening screen this step falls away, or becomes the worlds the globe offers first.

## 40. The picture on GitHub

The owner's, by hand, for GitHub has no other way: Settings, General, Social preview, `pictures/preview.jpg`. A link to the repository shows it from then on; a link to the site has its own already.

Done when: a link to the repository and one to the site both show the picture, in a message to oneself.

## 41. The first posts

The owner's. In this order, some days apart and each with another world: r/generative, r/threejs and the forum of three.js, Mastodon and Bluesky; what comes back is mended first, then Show HN on Hacker News, where the text has to be the owner's
own (generated text is not allowed there) and someone has to be there to answer that day. Later itch.io, a long quiet video, and a few letters about curious things on the web. Read the rules of each place on the day, and say that it was made with Claude.

Done when: the posts of the first round and the one on Hacker News are out, and what people reported is on this roadmap or mended.

## 42. Nature lovers

The owner's. People who know birds, plants and the sea, and teachers: the real species are what sets this apart, and they will see each fault in them. So it waits for step 34, or every night world has the day's animals about. Ask them for corrections.

Done when: it is shown in two such places, and the corrections are in `nature.js` or on this roadmap.

## 43. Something to come back for

The owner's, with help where wanted: one world a week, with its number, a clip and one of its species; an invitation to send in the number of the best world one has found; and an article on how to paint a moving world without flicker, which may go further than the
project itself.

Done when: the article is out, and the weekly world has run for a month, or is struck out here because it was no pleasure.

## 64. The Earth to choose a world from

Offered on 2026-12-18 and taken by the owner: "the globe would be a good opening screen, instead of opening in a random world". Nothing says now that the fourteen regions are places on the Earth. A small painted globe, a few strokes of
the project's own brush for land and sea, with the regions marked where they lie. It turns; a click on a region gives a world of it, in a season one may choose where there are several. The globe then goes away softly and the world is painted
on as every world is: no flight down.

**It is the opening screen.** Now the page opens in a world at once: the number in the address, else the last world, else a new one (`main.js`). With this step an address without a number opens on the globe. It is the one thing that stands
before the picture, by the owner's word, and `CLAUDE.md` gets a line for it; so it is a picture itself: painted on, turning slowly, nothing that flickers or pops. Inside a world it is also a panel like the lists: hidden until the mouse
moves, opened by a button and a key, the region one is in marked.

**Beside the globe** (the owner: "some UI clutter, like the keys explanation and anything else you think fits there"), in the light glass of the panels, on one screen of 1366x768 and of a phone:

- the name and the logo, and one line of what this is;
- the keys, as H gives them;
- what is remembered: 30 or 60 frames (R), go on by itself or stay (O), later the sound (62) and how rich the picture is (65);
- the region under the mouse: its name, where it lies, its seasons, a kind or two that live there;
- small, at the foot: the source on GitHub and the licence.

Nothing moves but the globe, and nothing has to be read before one may go on.

**To settle with the owner when it is built:**

- A link with a number goes straight to its world, as now: the pictures in `README.md` and every link passed on depend on it.
- A later visit: the globe again, with the last world marked and one click away, or the last world at once as now.
- Someone who does not choose: after a while the globe picks a region itself, so that a page left open still becomes a picture.
- Step 39 falls away, or its ten worlds become what the globe offers first. It is not dropped until this is built.

It needs: where each region lies (`nature.js`; an underwater world lies in its sea), and a seed for a region and a season, found by trying numbers (`dice` in `world.js` says both without making the world), with the rule of N for the shape.
The address keeps a plain number, so the seed still fixes the world. If a globe does not read well, a flat painted map does the same.

Done when: a browser that opens the page without a number sees the globe, ten times out of ten, and a link with a number its world; every region is reached in two clicks, and the world that comes is of that region and season, 50 times
out of 50; it fits 1366x768 without scrolling and works by touch; opening and closing it costs no frame over 33 ms and nothing pops; the owner finds the globe by the same hand as the picture.

## 65. The picture a machine can carry, and a photograph

Offered on 2026-12-18 and shaped by the owner: a photograph from where the eye stands, which may be richer than the live picture, "as long as we ourselves never advertise it as something you can see in the live version (or maybe a really
high end machine could?)". It can: one scale of richness, of which the live picture takes what the machine can pay and the photograph takes all.

Widened on 2026-12-19, at the owner's question whether the budget should go by the machine one has. It should, and downwards too: the owner's laptop has a graphics card of its own, many who follow a link have none, and they get dropped
frames now. The 25 ms stays the measure for building (`ROADMAP.md`, "The budget"); this step is what a viewer gets.

- **The scale.** The live picture drops strokes with distance to stay within its frame (`RANKD` in `paint.js`, `uLod` in `brush.js`): a budget, not a law. One number sets how many are kept and how fine they are: 1 is the standard, what the
  owner's laptop shows now, and it goes below 1 as well as above. Where strokes go, a lower picture is the higher one with strokes left out, never other strokes, so that they agree in every mass and colour. It is painting alone: a seed gives
  the same world at every scale. All that is painted now is the picture at 1, and none of it is redone for this step.
- **Above 1: what is painted already.** Only what grows has an order in which its strokes go (`RANK` in `brush.js`: trees, shrubs, corals, low growth), so only that gets richer: in one view of world 21 88,700 of 130,100 tree strokes are
  drawn (step 55), half as many again at the most. Near trees, animals, sky and water stay as they are. No second, richer set of artwork is painted for strong machines: more strokes on large animals (step 56) were a modest gain, for what is
  wrong there is the shape of the masses. Detail that is ever added for above 1 comes last in the order and has dice of its own, so that the picture at 1 does not change.
- **Below 1: strokes alone will not do.** On battery the owner's laptop took 3.5 times as long for a frame (838147, below); at that rate the palm shore 104 goes from 14 ms to some 50, and trees were only 45% of a frame in the mangrove
  (step 24). What gives way, in this order: the pixels (`setQuality` in `paint.js`, which only the bench uses now) and the mirror; the strokes of far trees and shrubs; the low growth. Animals keep their shape and their number. How much
  each gives back is to be measured on the weak card first: the order is a proposal until then.
- **Found by itself, by measuring.** Not by the machine's name: a browser gives the card's name roughly or not at all, and a name says nothing of the battery, the heat, or which of a laptop's two cards runs the page. The catch: at a fixed
  30 a frame of 8 ms and one of 20 look alike from outside; missed frames say that it is too heavy, never how much room is left. To be tried, in this order: timing some frames with the card made to finish each one, while a world is
  painted on; the card's own timer (`EXT_disjoint_timer_query_webgl2`) where the browser has it, which is not checked for Firefox; one level up, and back if frames are missed. Some 4 ms stay spare, as in the budget. A key like R sets the
  scale by hand, remembered; set by hand it still falls back if the frames do not hold.
- **Nothing pops when it changes.** The scale has two parts. Where strokes fade with distance (`uLod`) is a number in the shader and may move softly at any time. How many are kept (`RANKD`, `prune` in `flora.js`) is settled when a tile is
  built. So it goes up only as a new world is painted on, and down softly at any time, by the fade first. Never up and down by turns: after a fall it stays down for that world.
  The pixels and the mirror cannot go softly: another size shows at once. They are set as a world is painted on; if the frames fail in the middle of one, its strokes give way, and the next world begins with fewer pixels.
- **Fewer strokes must still read.** The first strokes in the order carry the plant: with the wrong ones kept the far woods were 10% darker (step 24). Each family is looked at at the bottom of the scale beside the standard, for its form
  and its tone; from this step on that is one of the measures of `/kind` for every new plant.
- **The photograph.** A key, and a button hidden like the rest: this moment, from where the eye stands and through its lens, at the top of the scale and at 7680x4320, saved as a file. The world's name, number and place go in a corner or in
  the file's name: the owner chooses. The live picture stands still for the second it takes and goes on without a jolt in the eye's path.
- **Its own.** It may not fit the card's memory at once (4 GB on the owner's): painted in tiles and joined, with no seam. The glow, the mirror and a stroke's width are reckoned in pixels of the screen and must be scaled, or the photograph
  is a thinner picture and not a finer one.
- **What is said of it.** A photograph is never shown as what the page looks like: the pictures in `README.md` and in posts stay live frames at the standard, or say that they are photographs.

**Settled with the owner on 2026-12-21:** what is made is designed, measured and judged at 1. The owner's laptop stays at 1, in light worlds too (the page cannot know whose machine it is: there the key is set to 1, and remembered), and goes
higher only by the key. The time that is free in open land (17 to 20 ms, of which the budget allows up to 10) is spent on the standard picture, so that everyone whose machine holds the standard sees it, and not on a scale above it.

**To settle with the owner when it is built:**

- What a stronger machine gets first: more strokes, or 60 frames (R). They spend the same spare time. Proposed: strokes, since beauty goes first.
- R as "60 where it holds", offered on 2026-12-19 in place of a sign that tells the user whether 60 would do: it cannot be known without trying (a frame timed at 30 read 50 a second where frames back to back made 118), it differs by
  world (that day on the owner's laptop, on mains: world 838147 8.5 ms a frame, world 12 with its mist 24.3) and it turns when the charger is pulled (838147 on battery: 29.6 ms). So R stays the user's wish, remembered; at 60 the page
  counts the frames that really come, goes back to 30 for that world if too many are late over some seconds, and tries again in the next world. It never tries 60 unasked. The counter (M) shows which one it got.
- A screen with more pixels than the picture has now (2.1 million, `PIXELS` in `paint.js`): finer pixels first, or more strokes. To be looked at side by side.

Done when: a photograph of five worlds (a wood, open land, a shore, under water, a night) shows no seam, blob or box, and agrees in every mass and colour with the live frame of the same moment; the owner finds it good on the screen at its
full size; on the owner's laptop at scale 1 the standard is unchanged (the same frames, within the measure's spread); live at the top of the scale, on a machine that holds it, the picture agrees with the photograph; on a weaker card (the
laptop's built-in one, which Windows can give to Firefox) the heaviest world finds its scale by itself and drifts for two minutes with no frame over 33 ms, and three loads of it find the same scale; at the
bottom of the scale each family of plants still reads as its form, and the woods keep their tone (mean brightness within 7% of the standard, as in step 24); a change of scale, by itself or by the key, is recorded and shows no pop.
