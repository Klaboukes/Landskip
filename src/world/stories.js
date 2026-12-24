// Something worth knowing of every place on the globe: what made the land, the weather or the sea what it is there. By the
// name of its picture (pictureOf in places.js): a region, or one of its marks that has a name of its own. The part before
// the bar is on the card of the globe; both are in the panel of the place one is in. Two short sentences each at most,
// some 170 letters, and only what is well established, as in lore.js.

import {LANDS} from './newlands.js';

const STORIES = `
boreal: The taiga is the largest forest on land: a belt of spruce, pine, larch and birch right round the north of the Earth. | Its winters are long, its summers short and light. Much of it stands on ground that the ice sheets left behind, full of lakes and bogs.
boreal-fennoscandia: This land is still rising. An ice sheet pressed it down, and since that melted it comes up again, in places by nearly a centimetre a year. | Finland alone has more than a hundred thousand lakes, most of them in hollows that the ice scraped out.
boreal-russia: One of the largest bogs on Earth lies here, the Vasyugan. It is larger than Switzerland. | The rivers flow north over land that is nearly flat. In spring they thaw first where they come from, and the meltwater floods the forest.
temperate: The ocean keeps the winters mild here. Just as far north on the other side of it, in Labrador, the sea freezes. | The purple heaths look wild, but people made them: where forest had been cleared, grazing and burning kept the trees away for thousands of years.
savanna: More than a million wildebeest follow the rain round the plains here every year, with zebras and gazelles among them. | Fire and grazing animals keep the trees apart. Grass grows from its foot and not from its tip, so it comes back after both.
tropical: The trade winds blow over these seas nearly all year, always from the east. For centuries sailing ships planned their voyages by them. | Many of the low islands were built by living things: they are broken coral, heaped up by the waves.
tropical-caribbean: The trade winds carry dust from the Sahara right across the ocean, and it feeds the soil of the islands. | Much of the white sand was once coral: parrotfish bite it off the reef and grind it fine.
tropical-southseas: Some three thousand years ago people sailed out from here over the open ocean, and found the islands of the Pacific one by one. | The Solomon Islands lie in the Coral Triangle, where more kinds of coral grow than anywhere else.
mediterranean: Here the rain falls in winter, and summer is the dry season. Many plants rest in the heat and grow in the cool months. | Small leathery leaves save water. The oils that make the hills smell of herbs also keep grazing animals off.
mediterranean-west: The bark of the cork oak is peeled off by hand every nine years or more, and the tree grows it again. | In the Camargue, where the Rhône meets the sea, thousands of flamingos nest on the salt lagoons.
mediterranean-east: Some olive trees here are thought to be two thousand years old, and still bear fruit. | On summer nights loggerhead turtles come ashore to lay their eggs, often near the beach where they hatched themselves.
desert: Few deserts are as green as this one. Rain comes twice a year: gently in winter, and in thunderstorms in summer. | At its edge lies the Gulf of California, a long warm sea full of life.
desert-sonora: A saguaro may be fifty years old before it flowers for the first time, and can live for a hundred and fifty. | Rain comes twice a year, gently in winter and in thunderstorms in summer. That is why this desert is so green.
desert-baja: This land broke away from the mainland millions of years ago, and still moves some centimetres to the north-west every year. | The boojum, a tree like a carrot upside down, grows almost nowhere else. Grey whales come to the lagoons in winter to have their calves.
tundra: No tree stands here. Below the surface the ground stays frozen all year, and roots cannot go deep. | In summer the sun does not set for weeks, and all that flowers or breeds has to hurry.
tundra-canada: Each spring great herds of caribou walk hundreds of kilometres to the place where their calves are born, the same one year after year. | Summer thaws only the top of the ground. The water cannot sink away, and so the land is full of pools.
tundra-greenland: Four fifths of Greenland lie under ice, in places three kilometres thick. What lives here lives along the edge. | The north-east is the largest national park on Earth, with muskoxen and hardly any people.
tundra-svalbard: The sun stays up here for some four months in summer, and stays away for nearly as long in winter. | The reindeer have short legs and round bodies, and live nowhere else. There are no wolves to run from.
japan: The cherry blossom moves over the islands like a slow wave, from the south in March to Hokkaido in May. | In winter the wind from Siberia takes up water over the sea and lets it fall on the west coast as snow, metres deep.
prairie: Much of a prairie is under the ground: the roots of its tall grasses go down two metres and more. | Tens of millions of bison once grazed here. Before 1900 only some hundreds were left, and all that live now descend from those.
alpine: Some of these peaks were once the floor of a sea, pushed up as Africa moved against Europe. There are shells in the rock. | The flowers of the heights grow in low cushions and mats, where it is warmer and stiller than in the air above.
mangrove: This is the largest mangrove forest on Earth, and twice a day the tide comes in among its trees. | Their roots stand up out of the mud to breathe. The tigers here swim from island to island.
reef: The largest thing that living animals have built: it goes on for more than two thousand kilometres. | On a few nights a year, some days after a full moon, most of its corals let go of their eggs at once.
kelp: Giant kelp can grow half a metre in a day, from a floor some thirty metres down up to the light. | Sea otters eat the urchins that eat the kelp. Where the otters were hunted out, whole forests disappeared.
kelpcoast: Cold water wells up from the deep along this coast. It feeds the sea, and cools the air, so that fog comes in over the shore in summer. | Grey whales pass close by twice a year, between the Arctic and the lagoons of Baja California.
antarctic: Most of the ice on Earth lies on this land, in places more than four kilometres thick. Only its rim is ever bare. | All winter the sea here freezes over. In summer it is full of krill, and nearly every animal of this coast lives on that.
`;

export const STORY = new Map(
  (STORIES.trim() + Object.entries(LANDS).map(([key, {PLACE}]) => [
    `\n${key}: ${PLACE.story}`, ...(PLACE.marks || []).map(mark => `\n${key}-${mark.parts[0]}: ${mark.story}`)
  ].join('')).join(''))
    .split('\n').map(line => {
    const at = line.indexOf(':');
    return [line.slice(0, at), line.slice(at + 1).split('|').map(part => part.trim())];
  })
);
