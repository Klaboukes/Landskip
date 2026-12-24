# What there is to see

What a world of Landskip can have in it. The [README](../README.md) says what the project is and how to use it. A number is a world: `#389` is https://klaboukes.github.io/Landskip/#389.

Contents: [The regions](#the-regions) · [The shape of a world](#the-shape-of-a-world) · [The light, the sky and the wind](#the-light-the-sky-and-the-wind) · [What happens in some worlds](#what-happens-in-some-worlds) ·
[Plants](#plants) · [Animals](#animals) · [Under water](#under-water) · [What can be heard](#what-can-be-heard) · [How rich the picture is](#how-rich-the-picture-is)

## The regions

Thirty-three regions. The first fifteen: boreal lake country, temperate woodland, savanna, coral island, Mediterranean shore, desert shore, the kelp coast
of California, Arctic tundra, the hills of Japan, prairie, the Alps, the mangroves of the Sundarbans, the shore of the Antarctic
Peninsula with its icebergs and penguins, and two under water: the Great Barrier Reef and a kelp forest off California. Each has its seasons, its own
trees, shrubs, grasses and flowers, and its own animals: herds that graze, birds in flight, waders in the shallows, swans and
ducks on the water, crabs and sanderlings along the sea, whales and dolphins out on it; under water corals, sea fans and
kelp, schools of fish, rays, turtles and jellyfish. All of them are real species; `src/world/nature.js` is the list, with
those of four seas, and of the shore, in files of their own beside it (`caribbean.js`, `midsea.js`, `cortez.js`, `kelpcoast.js`, `shore.js`), those of the ice in `antarctic.js`, and
more small life for every region with land in `plenty.js`.

The others came on 2026-12-24, where the globe was still empty. Each is whole in a file of its own, with its kinds, its lore and its story (`src/world/newlands.js` lists them, and taking its line
out there takes the land out):

| Land | What is there | Worlds to look at |
| --- | --- | --- |
| Patagonia | granite towers and blue ice behind lakes of glacier water; southern beeches that burn red in autumn; guanacos, condors; lens-shaped clouds | [`#57`](https://klaboukes.github.io/Landskip/#57), [`#41`](https://klaboukes.github.io/Landskip/#41) |
| The Pantanal | grassland under water, palms, pink and yellow trumpet trees; jabirus, capybaras, yacare caimans asleep on the banks, hyacinth macaws, water hyacinths afloat | [`#256`](https://klaboukes.github.io/Landskip/#256), [`#189`](https://klaboukes.github.io/Landskip/#189) |
| The Altiplano | red and white lakes under volcanoes, cushions of llareta, giant cacti; three kinds of flamingo, vicuñas; the salt flat of Uyuni, dry or as a mirror after rain | [`#244`](https://klaboukes.github.io/Landskip/#244), [`#140`](https://klaboukes.github.io/Landskip/#140) |
| Galápagos | ropes and slabs of black lava round turquoise coves, tree prickly pears; marine iguanas, giant tortoises, blue-footed boobies that dance, small penguins on the lava, frigatebirds | [`#411`](https://klaboukes.github.io/Landskip/#411), [`#354`](https://klaboukes.github.io/Landskip/#354) |
| The cypress swamps | bald cypress on its buttresses in black water, hung with Spanish moss, rust red in autumn; or the open sawgrass; alligators, anhingas, spoonbills | [`#213`](https://klaboukes.github.io/Landskip/#213), [`#257`](https://klaboukes.github.io/Landskip/#257) |
| The Sahara | palm lakes under star dunes; or towers and arches of sandstone on a plain of sand, green for a while after rain; dromedaries, dorcas gazelles, sandgrouse | [`#1820`](https://klaboukes.github.io/Landskip/#1820), [`#1822`](https://klaboukes.github.io/Landskip/#1822) |
| The Namib | red dunes over white clay pans with dead camel thorns, gravel plains, hills with quiver trees; gemsbok, springbok, the great nests of weavers | [`#358`](https://klaboukes.github.io/Landskip/#358), [`#167`](https://klaboukes.github.io/Landskip/#167) |
| Madagascar | rows of Grandidier's baobabs, a lagoon, or the spiny forest of the south-west; ring-tailed lemurs, sifakas that dance over the ground | [`#69`](https://klaboukes.github.io/Landskip/#69), [`#160`](https://klaboukes.github.io/Landskip/#160) |
| The Kazakh steppe | wild tulips in spring, silver feather grass in the wind, salt lakes with a crimson rim, snow; saiga, wild horses, demoiselle cranes | [`#638`](https://klaboukes.github.io/Landskip/#638), [`#616`](https://klaboukes.github.io/Landskip/#616) |
| Tibet | a cold steppe under a chain of white peaks, blue lakes, the shadows of clouds; wild yaks, kiangs, chiru, black-necked cranes | [`#120`](https://klaboukes.github.io/Landskip/#120), [`#103`](https://klaboukes.github.io/Landskip/#103) |
| Borneo | a rain forest seen from the air, pale giants over its canopy, mist between its ridges, a brown river; proboscis monkeys, hornbills, elephants | [`#640`](https://klaboukes.github.io/Landskip/#640), [`#604`](https://klaboukes.github.io/Landskip/#604) |
| Kamchatka | snow-striped volcanoes, one of them now and then steaming, stone birches over tall herbs; rivers red with salmon and a bear in them; Steller's sea eagles | [`#709`](https://klaboukes.github.io/Landskip/#709), [`#724`](https://klaboukes.github.io/Landskip/#724) |
| The red centre | red earth and rock, spinifex, ghost gums and desert oaks, carpets of flowers after rain; red kangaroos, emus, clouds of budgerigars | [`#109`](https://klaboukes.github.io/Landskip/#109), [`#144`](https://klaboukes.github.io/Landskip/#144) |
| New Zealand | tree ferns and nikau palms under tall podocarps by the sea; or tawny tussock, braided rivers and milky blue lakes under the Southern Alps; keas, takahē, paradise shelducks, crested penguins on the west coast in winter and spring | [`#512`](https://klaboukes.github.io/Landskip/#512), [`#496`](https://klaboukes.github.io/Landskip/#496) |
| Iceland | black sand and moss on lava, braided meltwater, table mountains of dark layers, ice behind them, sea stacks off the shore, lupins and cranesbill; the small horses, whooper swans, puffins | [`#2124`](https://klaboukes.github.io/Landskip/#2124), [`#2113`](https://klaboukes.github.io/Landskip/#2113) |
| The open ocean | no land at all: a long swell under a wide sky. The Sargasso Sea has golden weed in lines down the wind, heaped clouds, dolphins and tropicbirds; the Southern Ocean has albatrosses, storms with light under them, an iceberg far off and southern lights. By day the eye goes down through the surface twice on its round: whales from below, sharks, tuna, dolphins and turtles in the one, sperm whales, fur seals and krill in the other | [`#2016`](https://klaboukes.github.io/Landskip/#2016), [`#2009`](https://klaboukes.github.io/Landskip/#2009) |
| The Amazon | a river too wide to see over, with white beaches at low water; forest that stands in the flood; a lake of giant water lilies; kapoks high over all of it; pink river dolphins, hoatzins, red howlers, black caimans | [`#2223`](https://klaboukes.github.io/Landskip/#2223), [`#2258`](https://klaboukes.github.io/Landskip/#2258) |
| The Cape | heath of proteas, pincushions and restios before table mountains with a cloth of cloud, and the flower flats of the West Coast in spring; sugarbirds, African penguins, ostriches, right whales off the shore | [`#2310`](https://klaboukes.github.io/Landskip/#2310), [`#2300`](https://klaboukes.github.io/Landskip/#2300) |

**Where in its region.** Nineteen of the regions are several lands or seas, and a world lies in one of them by its seed; the line under its title says which. Japan is Hokkaido, Honshu, Kyushu or Sado, and the red-crowned
crane is of the first alone, the crested ibis of the last; a savanna is a soda lake of the Rift Valley with its lesser flamingos, the plains, or Saadani in Tanzania, where the great animals come down to the sea; the desert is the Sonoran Desert, inland, or Baja California with the Gulf before it; the
tundra is Arctic Canada, Greenland or Svalbard; a coral island is of the Caribbean or of the South Seas. What a part has is in `src/world/parts.js`; where every kind was looked up, and what is still open, in
[RANGES.md](RANGES.md).

**Which kinds, and when.** A world takes some of its region's kinds: about eleven trees
and shrubs, ten grasses and flowers, a few kinds that cover the ground (mosses, clover, daisies, crowberry) and seventeen animals: some ten of the larger ones, and besides them the small life of the place (partridges and quails, doves, martins, terns, shanks, ducks,
rabbits, fewer where little grows), each only in the seasons it is really there: in winter the bears and marmots
sleep, the cranes, most geese and ducks have flown, and the whales of the polar sea have gone out to the ice edge.
The herds that stay graze where they have scraped the snow away with a
hoof, and the lichen and the sedge under it show; muskoxen graze where the wind has blown the ground bare. A hare crouches over its long hind legs, hops, and sits up to look about, the mountain hare white in winter; a marmot sits bolt upright on
its haunches; macaques and baboons sit down where they rest, hands on their knees.

**Where the eye begins.** The eye goes round each world on a loop of its own, and begins at the place
on it where the first half minute shows the most: land, sky and water, plants near and far, flowers, and a herd, a flock or a
school. Where the loop shows no animal on the ground at all (a coral island, whose waders stand on the shore), the world begins
beside a herd instead, and the eye makes for its loop from there. Some worlds open on a high, wide view and others low over the
grass, as the seed has it; and now and then, where the land is open, the eye comes down from the one to the other and rises again before
the trees.

## The shape of a world

A region has the shapes that suit it:

| Shape | What it is |
| --- | --- |
| island, bay, archipelago, atoll | Land with the sea all round |
| coast, delta | A shore with the land behind it; in a delta a river parts into arms |
| lakes, plain, hills, river, wetland | Wide lakes with the land going on behind them, meadows with ponds, rolling hills, a river through its meadows, as much water as land |
| valley | A valley floor with mountains standing round it, snow on the tops |
| dunes | Dunes standing round level ground: white clay pans in the Namib, lakes with palms in the Sahara |
| saltflat | The Altiplano alone: a salt crust to the horizon with islands of cacti, and in the rains a sheet of water that mirrors the sky |
| ocean | The open ocean alone: no land at all, a long swell to the horizon on every side |
| reef, bank | Under water: coral heads on a sandy floor, or a rise of the sea floor |

Only a land that lies by a sea has the shapes of the first row of the table, or a coast: the Great Plains, the taiga beyond the Urals, the soda lakes and the Sonoran Desert are
far from any, and have none. In the desert no pond lies and no brook runs: where one would be is a wash, a bed of dry sand.

In all but the first row the land goes on past what the eye visits, to the horizon. In the Alps a chain of mountains stands there,
far behind the pastures and the rivers of the foothills.

## The light, the sky and the wind

A world has a sky, from its seed, its region and its season. The sun may stand low before the eye, so that the land is dark against it and the grass glows where the light comes through,
or low behind it, or high at noon over short shadows and heaped clouds. The sky may be closed and grey, with a soft light and hardly a shadow;
mist may lie in the low ground, the crowns of the trees standing out of it; rain may fall far off, in veils under a bank of cloud; a dark bank
may stand over land that is still in the sun, before a storm, its shade on the land far off; and where snow lies, snow may fall from one even grey,
the flakes pale against the sky and grey flecks against the snow. Or it is night: a moon in one of four shapes,
stars that do not twinkle, the Milky Way among them, a path of light on the water, the land in the moon's silver-blue. A low sun lays such a path on the water too. No snow falls in the tropics; the sun stays low
over the tundra, which has no night in its summer and a long one in its winter. Under water the sky shows as the light that comes through the
surface, each a picture of its own: gold-green water and a warm floor under a low sun, dull water without a net of light under a grey sky, and at night
water that is nearly black, with the reef in the moon's silver before it.

Who is about goes by the hour and the weather. At night the vultures, swifts and gulls are gone; deer, elephants and boar go on feeding, gazelles and bison lie down, geese and cranes stand asleep in the shallows and swans
float with the head laid back. A barn owl goes low over the meadow, drops into the grass or, where trees grow, on an old broken stub, looks about and flies on, bats fly round the trees or over in a stream, and on a reef the parrotfish sleep on the floor while red soldierfish come out. Lions lie by day. No bird that
sails on warm air is up under a closed sky, in rain or snow, or before a storm.

**A day that goes by.** The light of a world stands still: a seed's evening stays an evening. With "Let the day go by" in the settings its day goes by instead. The world opens under its own sky, and from there the sun goes on: down,
through dusk into a night with a moon and stars that turn, and up again, a whole day in twenty minutes; in summer on the tundra it only sinks to the skyline. Shadows turn and lengthen, the hills' shade goes round
the valley, and under water the light comes and goes with the day above. The weather drifts with it, a spell of some minutes at a time and as often as the region and the season have it: the sky closes
and opens, rain hangs far off, a storm's wall stands over against a low sun, snow falls where snow lies, and on some mornings mist fills the low ground until the sun has burnt it off. The animals go by it: herds move to the water at dusk, some lie down for the night, in about half the worlds gulls, crows, egrets or others fly in to roost in the last light and out again after sunrise, the birds of the day go and those of the night
come, and so do the fish of a reef; none comes or goes where the eye would see it happen from near by. The list of names has those that are there at the time.

**The wind.** A wind blows through each world, one way, fixed by its seed. On a windy day it comes in puffs, one every few seconds: waves of light and
shade run through the grass, reeds swing over, the leaves of a crown toss and turn their pale side, and dark cat's paws cross the water. Now
and then a gust comes over the land and all of it bends far over. The clouds and their shadows, mist, falling snow and a
whale's blow go the same way; a bird that rests turns to face it, and one that soars hangs into it. On a still day it stays still.

Under water, and on the reef of a coral island, the swell does what the wind does on land: every eight seconds or so a wave passes overhead and
the water goes to and fro under it, in sets of higher and lower waves. The sea grass lies over and comes up again, sea fans nod, whips and kelp
swing, the fingers of an anemone stream one way and then the other, each as far as it gives; the corals of stone stand still.

## What happens in some worlds

Nothing is built for it: it comes where the seed gives a world in which it can happen.

**Starlings.** Where a seed gives a reed marsh of the temperate land in autumn or winter, it is seen at the hour the starlings come in to roost. Over the marsh,
toward a low evening sun, some ninety thousand common starlings (*Sturnus vulgaris*) come in from far off, wheel over the reeds as one
dark cloud that folds, stretches and pours, and at last fall into the reed bed; the sky is empty for half a minute, and the next flock
comes in from another side. Twice while a flock wheels a peregrine comes down through it, and the cloud opens round the falcon. Every
bird is one stroke, at its true size and at the pace a starling flies, 11 metres a second.
[`#389`](https://klaboukes.github.io/Landskip/#389) is one, on an autumn evening; so are 478 and 595. One new world in fourteen (N) is such a one, if none of the last six was.

**Geese and cranes that pass over.** In spring and autumn geese and cranes pass over on their way elsewhere: cranes over the Mediterranean, the north and the temperate land, sandhill cranes and
snow geese over the prairie, white-fronts over Japan. A line of some dozens comes out of the haze on one side of the sky, high, at its true pace, and goes into it on the other. It bends as it goes, one arm grows as the other
shortens, and birds take turns at the point. The first comes some minutes after a world opens, the next every four to eight. The eye does not turn to it: it is there to be found
([`#63`](https://klaboukes.github.io/Landskip/#63) has cranes after two minutes).

**A flock that rises.** On the lakes and marshes of the prairie some hundreds of snow geese rest in spring and autumn, and lapwings on temperate ground by the water from autumn to spring, all with their heads to the wind. Now and then something
startles them: they go up, a wave that runs through the crowd, wheel for a minute as one sheet that is light when it turns one way and dark when it turns the other, and come down into the wind, each on the spot it left. Then they
rest for minutes ([`#2`](https://klaboukes.github.io/Landskip/#2) and [`#1205`](https://klaboukes.github.io/Landskip/#1205) after four minutes, geese; [`#1176`](https://klaboukes.github.io/Landskip/#1176) after three and a half, lapwings).

**Flamingos.** Along the soda lakes of the Rift Valley, three in four of them, two to four thousand lesser flamingos stand in the shallows: from afar a pink ribbon along the shore, from near by birds, heads down, that wade slowly all the same way and then all back.
Now and then a few hundred at one end run over the water, go up, wheel and come down again, while the others feed on ([`#314`](https://klaboukes.github.io/Landskip/#314) after three and a half minutes, [`#470`](https://klaboukes.github.io/Landskip/#470) after six). In the Camargue
some hundreds of greater flamingos do the same ([`#590`](https://klaboukes.github.io/Landskip/#590)). So do those on the salt lakes of the Kazakh steppe ([`#616`](https://klaboukes.github.io/Landskip/#616) after two and a half minutes),
and James's flamingos stand along the red lagoons of the Altiplano ([`#140`](https://klaboukes.github.io/Landskip/#140)).

**A shower.** Over some open land, the prairie and the Kazakh steppe from spring to autumn, the savanna in its wet season, the tundra in summer and autumn and the Amazon all year, a shower crosses: a broad cloud with a dark foot and grey curtains of rain under it, that comes up on
the wind from far off, at the wind's own pace. The land under it darkens and what stands behind it is veiled; before it runs a gust, and behind it the light comes back on ground that is wet and shines here and there until it has dried.
It goes by beside the eye and not over it, and comes again every thirteen minutes
([`#748`](https://klaboukes.github.io/Landskip/#748) after two minutes, [`#717`](https://klaboukes.github.io/Landskip/#717) after four and a half, [`#42`](https://klaboukes.github.io/Landskip/#42) after three and a half).

**A great school.** In a kelp forest by day the Pacific sardines (*Sardinops sagax*), where a seed has them, are one great school of some forty thousand. From afar
it is a shade in the water that keeps its shape, lies longer or rounder, and turns as one; a wave of leaning goes over it now and then, and where
the fish lean their sides mirror the light from above and the school is silver. Near by every one is a fish, with its tail, its eye and its row of spots. A
California sea lion goes about it, up for air and through its middle, and the school opens before it and closes behind it.
[`#465`](https://klaboukes.github.io/Landskip/#465) is one; so are 904 and 974.

**The ice coast.** On the shore of the Antarctic Peninsula five to eighteen hundred gentoo, Adélie or chinstrap penguins nest in ragged groups, on rock their droppings have stained pink. They call in waves, preen, mend their
nests, stand up and turn round; others stand about in knots or stroll between the groups. Parties go down the path to the sea, wade in, lie down on the water, dive and leap out further off, and come home again.
Icebergs lie aground where the eye looks longest, blue on the side away from the sun; crabeater seals lie on the floes between them, Weddell seals on the beach, and killer whales,
humpbacks and minkes go round where the water is free of ice (`#48`, `#133`, and `#284` under snow). Mountains of ice stand round it, but to one side lies the open sea, with great flat bergs on the horizon.

In nine of ten of those worlds the eye goes under the ice too. The icebergs go on down as blue walls to the bed they stand on, the floes, slabs broken and pushed up into ridges, hang down as deep as three metres and let the light through, and the penguins that waddle on land
fly past in small parties, under the ice and round the bergs, each with a thread of bubbles behind it. Below them lie giant strap weed, sponges, sea stars and urchins; Weddell seals, a leopard seal now and then, krill, icefish and jellyfish pass (`#48` after two minutes; `#407` and `#153` later on their way).

**Salmon.** In summer and autumn sockeye salmon come up the lakes and rivers of Kamchatka in some worlds: red shoals that hold against the water, a back or a fin through the surface here and there, and a bear or two that wade in among them
and look down ([`#724`](https://klaboukes.github.io/Landskip/#724), [`#718`](https://klaboukes.github.io/Landskip/#718) by night).

## Plants

**Trees and shrubs.** A tree grows as its kind does: an oak's broad crown on crooked limbs, a beech's tall
egg, a birch's white trunk under leaf that hangs, a Scots pine's clouds of needles high on a bare trunk, a stone pine's dome, a spruce's
cone, an umbrella thorn's flat layers, a baobab's bottle; each crown a few masses of leaf, lit on the side the sun is on, and in winter its
limbs and twigs. A coconut palm leans and bows up to a head of feathers that hang, a fan palm wears a skirt of its dead
leaves, a doum palm forks; bamboo stands in clumps with its leaf in sprays; a saguaro lifts its arms, an organ pipe rises in many stems, a
prickly pear sprawls in pads; and a shrub has the habit of its kind: a dense dome, a cushion on the ground, arching canes, a thorn's open
layers, a broom's green rods, a mangrove on its roots. A wood keeps its leaf, its lights and its boughs to some way off, and thins slowly from there. From further off a crown is a few marks of the brush, each with its bristles and the body of its paint, as a stroke of the sky has;
the shaded side of a spruce or a shrub takes the colour of the light the sky gives. A tree past the edge of the land the eye travels over is that tree too, in its first few strokes, so a far wood holds when the eye looks at it through its long lens. Shrubs stand in thickets, with open ground between them.

**The meadow.** Near the eye, and through its lens, the meadow comes apart into its plants: tussocks with their seed
heads, poppies and daisies on their stems, spikes of lupine and foxglove, beds of reeds and papyrus. Tufts and loose flowers stand in patches, thick here and thin there. What grows
is what is out in that season: strawberries flower in spring and bear in summer. In the Alps beech and hazel stand low, arolla pine and alpenrose under the last trees. The ground
between them is swept as the sky is: along the lie of the land, and over level ground one way over a wide stretch, with a long stroke among the short ones.

**Fungi.** In summer and autumn giant puffballs lie white in the short grass, and fairy ring champignons stand along a ring of
darker, thicker grass, fed by the fungus under it; in autumn fly agarics come up in troops under birches, pines, spruces and larches, the young ones a red
egg, the old ones nearly flat. They stand where the eye comes nearest, and none where snow lies.

## Animals

**Herds.** Herds stand where their food grows: grazers on the grass, not on
the sand or the rock, browsers among the trees and shrubs, boars in the wood, and waders in still shallows where no surf runs. What an animal eats changes with the season: elands, elephants and impalas graze after the rains and go to the trees when the grass has dried, an
elephant lifting its trunk to the leaves; red deer, sika and mountain hares browse where snow lies. Ibex, chamois and bighorn sheep are only where there are crags. No herd stands on top of another of its kind.
A moose or a deer stands at a shrub with its mouth in the leaves. A fox stands still, listening, then leaps and comes down
nose first on a mouse. When a lion or a wolf comes near, the heads of a herd come up, and if it comes nearer the herd walks off. Swans and Egyptian geese graze
on the grass by the water, and a V of geese or cranes now and then comes down, grazes for a few minutes, and goes up again. A flamingo sleeps on one leg, its head on its back.
In a hard winter the lakes are ice, with snow on it; on the prairie and in the Alps the middle of a deep lake or a river stays open.

**Waders and birds on the water.** Waders stalk through the
shallows on feet that stay where they are put, and reach down to feed: a heron watches the water and strikes, a
flamingo sweeps its bill upside down, an ibis probes; cranes in snow feed where the ground is blown bare. Birds on the water ride as low as
their kind does and steer like boats: swans and dabbling ducks tip up, their tails in the air, divers, loons, grebes and coots go
under and come up a little way on, pelicans scoop; a soft wake opens behind them and rings go out where they dive. A duck beside her drake is
brown and mottled, each kind's in her own way: the eider barred, the goldeneye with a brown head, the long-tailed duck with a dark cheek.

**Birds in the air.** Birds in the air fly
as their kind does: geese row on in a V, pelicans sail low in a line and each beats its wings when the one before it did, gulls
glide between a few beats on wings bent at the wrist, crows row on broad wings with spread fingers, swifts, swallows and starlings wheel in a loose cloud, storks and flamingos fly
with neck and legs stretched out, and so do cranes, which only pass over, in a line, in the seasons they travel; vultures, eagles and buzzards circle on the warm air, banking into the turn, the long feathers at
their wing tips spread like fingers, a vulture's wings held up in a shallow V, a turkey vulture rocking. A wing goes down slower than
it comes up.

**True pace.** Each animal goes at the pace of the real one: a bison walks at 1.5 m/s and an elephant at 1.3, a crane takes two steps a second with its head held still in the air
for the first part of each, a mallard paddles at half a metre a second, a greylag flies at 17 m/s and beats its wings four times a second, a sardine cruises at 0.8. Only the small
birds are held back: a starling's wings beat three times a second, not eleven (`tools/paces.mjs` prints every kind's pace and beat beside the true one).

**Whales and dolphins.** Out at sea a whale comes up to breathe a few times and dives: its back rolls through the surface from the head to the tail, each kind
by its own back, fin and blow: a humpback's knobbly head, small fin on a hump and bushy blow; a fin whale's long back, its fin far back
and a tall straight blow; a minke's small faint one; a grey whale's mottled back with knuckles instead of a fin and a blow shaped like a
heart; a bowhead's broad smooth back and a V; a beluga's white back and a narwhal's mottled one, with no fin, and a small puff; a sperm whale's square head, dark wrinkled skin and a blow that leans forward. A blow
rises in a moment, hangs and drifts off on the wind. Before a deep dive the back arches, and a humpback, a grey whale and a bowhead lift
their flukes out of the water as they go down, a humpback's ragged along their edge. Dolphins roll through the surface with their fins, and some leap clear, a spinner turning
over in the air, and fall back with a splash that is gone in two seconds. One that swims just under the surface shows through the water as a dark shape before it comes up; a porpoise rolls quickly with its small fin, an Irrawaddy dolphin slowly with its round head.

**On the shore.** On the sand and the mud by the sea live small ones, a few centimetres across, each on its own coast: ghost crabs that run sideways for their burrow, fiddler crabs in crowds on the mangrove's mud, the
males waving their one large claw, mudskippers, hermit crabs in the shell of a snail, green shore crabs on the temperate coasts, and flocks of sanderlings that run down the beach after a wave and up again before
the next. They are painted no larger than they are: a click on the name brings the eye near, now and then it goes by itself, and an eye steered down to the beach finds them.

## Under water

**Turtles, rays and jellyfish.** A
turtle rows with its front flippers and steers with its hind ones, and where the floor is near one now and then settles on it to
rest, a green turtle grazing in the sea grass; rays fly on wings that rise and fall in a wave, sail between beats and lean into
their turns; a jellyfish's bell closes quickly and opens slowly, lifting it a little each time, and its arms and threads trail after.

**Fish.** Each fish is built on the frame of its family, with its own fins, tail and marks, and bends where its family bends: a tuna at the
tail alone, a jack in its rear half, a shark along most of its body; wrasses, damselfish and tangs row with their breast fins, a sea
lion flies with its fore flippers, a whale and a dolphin beat their flukes up and down. A school weaves as one, each fish turning where
the one ahead of it turned; fish that hover over a coral swim to a place, hang there a while with their fins working, and go on.
Barracuda, jacks, batfish, bannerfish, blacksmith, halfmoon and opaleye slow to a drift when the eye comes near, as they do round a
diver, and go on again once it has gone.

**The Great Barrier Reef.** Three stretches of the eye's loop are gardens, grown over as closely as the reef of a coral island, with open sand and meadows of sea grass between
them, where dugongs graze. It has kinds the island has not: the potato cod, the common
coral trout, the harlequin tuskfish, the diagonal-banded sweetlips, the scribbled angelfish, the Barrier Reef anemonefish in its bubble-tip anemone; the lyre gorgonian, the flexible leather coral and the
flowerpot coral, which go with the swell; and Halimeda, the green alga of chalk plates that covers the floor behind the outer reefs.

**The coral island.** A coral island of the South Seas is a reef with a little land on it, seen from the air: a few low islands on a wide
shelf of clear water, corals all over its bed, and now and then a shark, a ray or a turtle passing under the surface.
The eye goes out over the water there, higher than elsewhere, and looks down into it; and where the shelf under its
loop is deep enough it goes under once or twice a loop, swims a while over the corals and comes up again. Sent to a fish, a ray, a turtle or a jellyfish there,
or looking closer at one by itself, the eye goes under to it as well.
Where it goes under, and about the homes of the fish, the bed is grown over as a garden: great corals side by side, soft corals,
fans, sponges, anemones and crusts between them, sea grass on the patches of sand, a few thousand fish in clouds and schools, clownfish in their anemones, and by
ones and twos an emperor angelfish, a clown triggerfish, a lionfish, a cuttlefish or a hawksbill turtle. Humpback whales keep to the
deep water off the edge of the shelf; the dolphins come into the lagoon.

**Seas with a life of their own.** Not the South Seas alone: four more shores, the ice coast and the open ocean are one world above and below the water, and the eye goes under there as it does round
a coral island. Each has its own bed, its own fish, and its own colour of water:

| Sea | Where | What grows on the bed | Who swims there |
| --- | --- | --- | --- |
| The Caribbean | the coral island, in its other part | elkhorn, staghorn and pillar coral, sea fans and sea plumes, tube sponges, turtle grass | grunts, blue tangs, queen and French angelfish, parrotfish, reef sharks, nurse sharks, eagle rays |
| The Mediterranean | Mediterranean shore, where it has a sea | meadows of Neptune grass, wracks, coralline rock, violescent and yellow sea fans, red coral, fan mussels | salema, damselfish, sea perch, bream, groupers, the monk seal, the fried egg jellyfish |
| The Gulf of California | the desert, on the shores of Baja California | Gulf weed, lobe and pavona corals, Panamic sea fans, orange cup coral, rhodoliths | king and Cortez angelfish, surgeonfish, porkfish, devil rays, giant mantas, sea lions |
| The open ocean | far from any land, by day | nothing: there is no bed in sight, the blue goes down into the dark (`openwater.js`) | in the trade winds sperm and fin whales, a whale shark, bluefin tuna, dolphins, blue sharks, sunfish, devil rays, turtles and mauve stingers; in the Southern Ocean sperm whales, fur seals and krill. The waves lie down round the eye as it goes through the surface |
| California | kelp coast | a forest of giant and bull kelp that reaches the surface, pink coralline rock, anemones, gorgonians, surf grass | garibaldi, rockfish, sheephead, kelp bass, leopard sharks, seals and sea lions |

What a sea is like stands in `reef` of its region, or of the part of it; the comment THE SEA ROUND THE LAND in `world.js` says what each word there means.
The kelp forest under water has the new kinds of the kelp coast as well.

**The kelp forest and the mangrove.** In a kelp forest the sun comes down through gaps in the canopy, so that one kelp stands gold in the light and the next dark in the shade, with pools of sun on the floor between them; and the eye looks up at the surface now and then. In a mangrove it goes along the creeks, three or four metres over the water, past the
roots and the bare mud of the ebb. On the coast of California and on a coral island it comes down into a few clearings on its way.

## What can be heard

M, or the icon "Sound", turns it on. The page makes the sound itself, as roughly as its strokes; nothing in it is a recording. The wind is the one that is seen:
a gust that bends the grass is heard to come over and pass, high and fine in grass, lower and dry in reeds and palms, a rush in a crown of leaves, a sough in needles. Where the eye passes
a sea shore the waves come in and run out, in sets of higher and lower ones; a pond laps; rain that falls far off is a soft hush from where it stands. Under water all of that is
a dull murmur that swells as a wave goes over. No animal calls. Nothing begins at once: it comes up over some seconds, goes over slowly from one world into the next, and sinks away when the
page is hidden or the sound turned off.

## How rich the picture is

The picture goes by the machine it is painted on. What grows far off is painted with fewer strokes than what is near; a strong machine paints more of them (or finer pixels, on a screen larger than 1920x1080), a weak one fewer, and with fewer pixels. The page finds out
by itself, by measuring how long a frame takes at the moment between two worlds when the canvas is bare; if frames come late all the same, strokes far off fade until they do not. It is one picture all the way: a poorer one is the richer
one with strokes left out, and the animals keep their shape and their number. The settings set it by hand ("How rich a picture").
