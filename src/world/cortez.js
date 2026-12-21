// THE GULF OF CALIFORNIA, the sea of the desert shore: rocky reefs with sea fans and yellow cup corals, forests of golden
// sargassum, beds of pink rhodoliths, and more large fish than any sea about it. nature.js takes its kinds up into the
// catalogue, and gives REEF to its region (desert).
import {rgb, tree, evergreen, cushion, flower, flock, fish, glider} from './kinds.js';

export const FLORA = {
  gulfweed: tree('Gulf sargassum', 'Sargassum sinicola', 'dome', 1, 2.6, 0.6, evergreen([rgb(0.72, 0.52, 0.12), rgb(0.6, 0.46, 0.14)]),
    rgb(0.42, 0.3, 0.1), {weed: 1}
  ),
  elegantcoral: tree('Elegant cauliflower coral', 'Pocillopora elegans', 'dome', 0.5, 1.2, 1.4,
    evergreen([rgb(0.6, 0.56, 0.26), rgb(0.72, 0.44, 0.4), rgb(0.52, 0.42, 0.24)]), rgb(0.4, 0.32, 0.18), {knobs: 1}
  ),
  panamicporites: tree('Panamic lobe coral', 'Porites panamensis', 'dome', 0.4, 1, 1.7, evergreen([rgb(0.58, 0.64, 0.16), rgb(0.46, 0.56, 0.22)]),
    rgb(0.36, 0.36, 0.18)
  ),
  gardinercoral: tree('Giant pavona coral', 'Pavona gigantea', 'dome', 0.6, 1.5, 1.6, evergreen([rgb(0.7, 0.42, 0.18), rgb(0.62, 0.36, 0.24)]),
    rgb(0.36, 0.26, 0.18)
  ),
  pacificfan: tree('Panamic sea fan', 'Pacifigorgia agassizii', 'fan', 0.4, 0.9, 1.3,
    evergreen([rgb(0.8, 0.26, 0.4), rgb(0.62, 0.24, 0.6), rgb(0.95, 0.5, 0.14)]), rgb(0.4, 0.12, 0.2)
  ),
  whitegorgonian: tree('White gorgonian', 'Leptogorgia alba', 'fan', 0.5, 1.2, 0.9, evergreen(rgb(0.93, 0.92, 0.86)), rgb(0.7, 0.68, 0.6)),
  browngorgonian: tree('Yellow-polyp gorgonian', 'Muricea austera', 'fan', 0.5, 1.2, 0.95, evergreen([rgb(0.9, 0.62, 0.16), rgb(0.74, 0.46, 0.16)]),
    rgb(0.5, 0.32, 0.12)
  ),
  yellowblack: tree('Galapagos black coral', 'Antipathes galapagensis', 'wands', 0.8, 2, 0.9, evergreen([rgb(0.96, 0.8, 0.2), rgb(0.84, 0.74, 0.3)]),
    rgb(0.7, 0.56, 0.16), {twigs: 9, thick: 1.3}
  ),
  orangecup: tree('Orange cup coral', 'Tubastraea coccinea', 'dome', 0.2, 0.42, 1.8, evergreen([rgb(0.99, 0.5, 0.06), rgb(0.99, 0.68, 0.08)]),
    rgb(0.7, 0.26, 0.06)
  )
};
export const LOW = {
  rhodolith: cushion('Rhodolith', 'Lithophyllum margaritae', 0.07, 0.16, rgb(0.78, 0.36, 0.48), null, 'field'),
  chocolatestar: flower('Chocolate chip star', 'Nidorellia armata', 0.1, 0.17, rgb(0.86, 0.66, 0.4), null, 'meadow'),
  panamicstar: flower('Panamic cushion star', 'Pentaceraster cumingi', 0.12, 0.2, rgb(0.92, 0.26, 0.12), null, 'meadow'),
  tanstar: flower('Tan sea star', 'Phataria unifascialis', 0.07, 0.12, rgb(0.5, 0.42, 0.66), null, 'meadow'),
  pencilurchin: flower('Slate pencil urchin', 'Eucidaris thouarsii', 0.12, 0.2, rgb(0.44, 0.22, 0.16), null, 'meadow'),
  crownurchin: flower('Crowned urchin', 'Centrostephanus coronatus', 0.12, 0.24, rgb(0.14, 0.08, 0.26), null, 'meadow')
};
const ink = rgb(0.05, 0.05, 0.07),
  gold = rgb(0.99, 0.8, 0.08);
export const FAUNA = {
  scissortail: fish('Scissortail chromis', 'Azurina atrilobata', 0.12, [110, 220], rgb(0.4, 0.46, 0.54), {
    belly: rgb(0.7, 0.74, 0.76), finc: rgb(0.3, 0.33, 0.4), tail: rgb(0.12, 0.13, 0.17), mk: [['p', 1, 0.3, 0.76, 0.76, 0.8, 0.8, rgb(0.97, 0.97, 0.95)]],
    deep: 0.36, alt: [2, 7], speed: 0.6, hover: 1, rad: [5, 10], groups: [2, 3]
  }),
  panamicsergeant: fish('Panamic sergeant major', 'Abudefduf troschelii', 0.17, [40, 100], rgb(0.66, 0.84, 0.86), {
    col2: ink, belly: rgb(0.9, 0.95, 0.94), finc: rgb(0.5, 0.56, 0.56),
    mk: [
      ['s', 0.2, 0.74, 0.66, 0.42, rgb(0.97, 0.86, 0.12)], ['b', 0.2, 0.25, 0.02], ['b', 0.33, 0.38, 0.02], ['b', 0.46, 0.51, 0.01],
      ['b', 0.59, 0.64, 0], ['b', 0.72, 0.76, 0]
    ],
    deep: 0.52, alt: [2, 6], speed: 0.6, hover: 1, rad: [5, 10], groups: [2, 3]
  }),
  yellowtailsurgeon: fish('Yellowtail surgeonfish', 'Prionurus punctatus', 0.4, [40, 110], rgb(0.6, 0.64, 0.68), {
    col2: ink, belly: rgb(0.7, 0.74, 0.76), finc: rgb(0.5, 0.54, 0.58), tail: gold,
    mk: [['b', 0.1, 0.13, 0.05], ['b', 0.2, 0.225, 0.03], ['p', 26, 0.035, 0.28, 0.78, -0.7, 0.8]], deep: 0.48, alt: [1.5, 4], speed: 0.6, groups: [2, 3]
  }),
  kingangel: fish('King angelfish', 'Holacanthus passer', 0.28, [1, 3], rgb(0.06, 0.1, 0.26), {
    col2: rgb(0.97, 0.97, 0.95), belly: rgb(0.08, 0.14, 0.34), finc: rgb(0.1, 0.24, 0.62), tail: gold,
    mk: [['b', 0.3, 0.33, 0], ['p', 1, 0.13, 0.22, 0.22, 0, 0, gold]], deep: 0.58, alt: [1.5, 5], speed: 0.6, hover: 1, rad: [6, 11], groups: [3, 5]
  }),
  cortezangel: fish('Cortez angelfish', 'Pomacanthus zonipectus', 0.4, [1, 2], rgb(0.36, 0.38, 0.4), {
    col2: gold, belly: rgb(0.44, 0.46, 0.46), finc: rgb(0.28, 0.3, 0.34), tail: rgb(0.96, 0.86, 0.5),
    mk: [['b', 0.17, 0.22, 0.02, ink], ['b', 0.23, 0.3, 0.02], ['b', 0.31, 0.38, 0.02, ink]], deep: 0.62, alt: [1.5, 4], speed: 0.5, hover: 1, rad: [6, 11],
    groups: [2, 3]
  }),
  barberfish: fish('Barberfish', 'Johnrandallia nigrirostris', 0.17, [14, 40], rgb(0.98, 0.88, 0.36), {
    col2: ink, belly: rgb(0.95, 0.92, 0.72), finc: rgb(0.96, 0.88, 0.5), tail: rgb(0.96, 0.9, 0.6), mk: [['s', 0.2, 0.84, 0.86, 0.2], ['h', 0.05]], deep: 0.62,
    alt: [2, 5], speed: 0.6, hover: 1, rad: [4, 8], groups: [1, 3]
  }),
  cortezrainbow: fish('Cortez rainbow wrasse', 'Thalassoma lucasanum', 0.12, [30, 90], rgb(0.24, 0.3, 0.2), {
    col2: rgb(0.99, 0.86, 0.12), belly: rgb(0.95, 0.4, 0.34), finc: rgb(0.7, 0.6, 0.3), tail: rgb(0.8, 0.7, 0.3), mk: [['s', 0.05, 0.82, 0.3, 0.2]], deep: 0.25,
    alt: [1.5, 4], speed: 0.6, hover: 1, rad: [4, 8], groups: [2, 3]
  }),
  giantdamsel: fish('Giant damselfish', 'Microspathodon dorsalis', 0.28, [1, 2], rgb(0.24, 0.32, 0.46), {
    belly: rgb(0.3, 0.4, 0.54), finc: rgb(0.5, 0.62, 0.8), tail: rgb(0.3, 0.4, 0.56), deep: 0.56, alt: [1.2, 2.5], speed: 0.5, hover: 1, rad: [4, 7], groups: [2, 4]
  }),
  mexicanhogfish: fish('Mexican hogfish', 'Bodianus diplotaenia', 0.45, [1, 3], rgb(0.95, 0.5, 0.42), {
    col2: rgb(0.24, 0.1, 0.1), belly: rgb(0.98, 0.8, 0.6), tail: gold, finc: rgb(0.96, 0.66, 0.4), mk: [['s', 0.1, 0.8, 0.5, 0.07], ['s', 0.1, 0.8, 0.05, 0.07]],
    deep: 0.33, alt: [1.5, 4], speed: 0.7, hover: 1, rad: [6, 11], groups: [2, 4]
  }),
  leopardgrouper: fish('Leopard grouper', 'Mycteroperca rosacea', 0.7, [2, 5], rgb(0.44, 0.38, 0.3), {
    col2: rgb(0.76, 0.6, 0.42), belly: rgb(0.66, 0.6, 0.5), finc: rgb(0.36, 0.3, 0.24), mk: [['p', 30, 0.05, 0.12, 0.8, -0.6, 0.85]], deep: 0.31, alt: [2, 5],
    speed: 0.7, hover: 1, rad: [7, 12], groups: [2, 3]
  }),
  goldengroup: fish('Gulf grouper', 'Mycteroperca jordani', 1.1, [1, 1], rgb(0.4, 0.37, 0.33), {
    col2: rgb(0.24, 0.21, 0.18), belly: rgb(0.56, 0.52, 0.46), mk: [['p', 9, 0.2, 0.24, 0.76, -0.2, 0.7]], deep: 0.32, alt: [2, 4], speed: 0.6, hover: 1,
    rad: [8, 13], groups: [1, 1]
  }),
  panamicporkfish: fish('Panamic porkfish', 'Anisotremus taeniatus', 0.25, [30, 80], rgb(0.99, 0.82, 0.14), {
    col2: rgb(0.3, 0.6, 0.9), belly: rgb(0.99, 0.88, 0.4), finc: gold, tail: gold,
    mk: [
      ['b', 0.1, 0.14, 0.04, ink], ['b', 0.25, 0.29, 0.02, ink], ['s', 0.3, 0.8, 0.6, 0.06], ['s', 0.3, 0.8, 0.3, 0.06], ['s', 0.3, 0.8, 0, 0.06],
      ['s', 0.3, 0.76, -0.3, 0.06]
    ],
    deep: 0.46, alt: [1.5, 3], speed: 0.4, hover: 1, rad: [4, 8], groups: [1, 3]
  }),
  yellowsnapper: fish('Yellow snapper', 'Lutjanus argentiventris', 0.45, [14, 40], rgb(0.94, 0.56, 0.4), {
    belly: rgb(0.98, 0.84, 0.4), finc: gold, tail: gold, mk: [['r', 0.44, rgb(0.98, 0.8, 0.2)], ['s', 0.05, 0.1, 0.12, 0.06, rgb(0.4, 0.6, 0.86)]], deep: 0.36,
    alt: [1.5, 3], speed: 0.4, hover: 1, rad: [4, 8], groups: [1, 2]
  }),
  bumpparrot: fish('Bumphead parrotfish', 'Scarus perrico', 0.6, [2, 6], rgb(0.2, 0.56, 0.6), {
    col2: rgb(0.1, 0.36, 0.5), belly: rgb(0.4, 0.7, 0.66), finc: rgb(0.3, 0.56, 0.8), tail: rgb(0.2, 0.5, 0.66), mk: [['p', 18, 0.06, 0.25, 0.8, -0.5, 0.7]],
    deep: 0.4, alt: [1.5, 4], speed: 0.7, groups: [1, 2]
  }),
  munkray: glider("Munk's devil ray", 'Mobula munkiana', 1, [30, 80], rgb(0.24, 0.22, 0.26), {
    belly: rgb(0.92, 0.92, 0.9), fr: {tf: -0.15, bulge: 1.6, hollow: 0.5}, alt: [4, 9]
  }),
  oceanicmanta: glider('Giant oceanic manta ray', 'Mobula birostris', 4.6, [1, 2], rgb(0.05, 0.05, 0.07), {
    belly: rgb(0.86, 0.86, 0.84), patch: rgb(0.8, 0.82, 0.83), spot: rgb(0.08, 0.08, 0.1), alt: [6, 12]
  }),
  cownose: glider('Golden cownose ray', 'Rhinoptera steindachneri', 0.8, [12, 34], rgb(0.6, 0.46, 0.26), {belly: rgb(0.94, 0.92, 0.86), alt: [3, 7]}),
  roundstingray: glider("Bullseye round stingray", 'Urobatis concentricus', 0.45, [1, 2], rgb(0.62, 0.5, 0.34), {belly: rgb(0.92, 0.9, 0.84), alt: [0.8, 1.6]}),
  brandt: flock("Brandt's cormorant", 'Urile penicillatus', 1.2, [8, 24], rgb(0.05, 0.05, 0.06), {vee: 1, alt: [3, 12], needs: 'sea'})
};

/* THE SEA: as `reef` of tropical in nature.js, where every name in it is said */
export const REEF = {
  where: 'the Gulf of California',
  layouts: ['bay', 'island', 'archipelago', 'coast'],
  less: 0.35,
  land: {island: 0.55},
  shelf: {out: 4.8, uneven: 3.6},
  depth: [1.6, 11],
  slope: {from: 9, foot: 30},
  water: {a: 'emerald', b: 'blue', t: 0.5, haze: 1.05},
  rock: rgb(0.16, 0.11, 0.08),
  high: 8,
  deep: {pacificfan: 2, whitegorgonian: 1.6, yellowblack: 1.6, browngorgonian: 1.4},
  trees: ['gulfweed', 'elegantcoral', 'panamicporites', 'gardinercoral', 'pacificfan', 'whitegorgonian', 'browngorgonian'],
  treeN: [6, 7],
  lead: [['gulfweed', 1.1]],
  between: [
    ['pacificfan', 1.6], ['browngorgonian', 1.3], ['whitegorgonian', 0.9], ['yellowblack', 0.5], ['orangecup', 1], ['elegantcoral', 0.8],
    ['gulfweed', 0.6], ['corallinepink', 0.8], ['tanstar', 0.3], ['panamicstar', 0.25], ['chocolatestar', 0.25], ['pencilurchin', 0.35],
    ['crownurchin', 0.3]
  ],
  meadow: 'rhodolith',
  fauna: ['sealion', 'greenturtle', 'oceanicmanta', 'cownose', 'goldengroup'],
  faunaN: [4, 5],
  shoals: ['yellowtailsurgeon', 'panamicsergeant', 'trevally', 'scissortail', 'bumpparrot', 'moorishidol', 'panamicporkfish'],
  shoalN: [5, 7],
  garden: [
    [['scissortail', 'panamicsergeant', 'cortezrainbow'], [8, 10]], [['yellowtailsurgeon'], [2, 3]],
    [['panamicporkfish', 'yellowsnapper', 'barberfish'], [6, 8]], [['trevally'], [1, 1]], [['munkray', 'cownose'], [1, 1]],
    [['kingangel', 'cortezangel', 'moorishidol', 'giantdamsel'], [9, 11]], [['mexicanhogfish', 'leopardgrouper', 'bumpparrot', 'goldengroup'], [7, 9]],
    [['sealion', 'hawksbill', 'oceanicmanta', 'roundstingray'], [3, 4]]
  ]
};
export const LORE = `
Gulf sargassum: Its forests rise on small floats in winter and spring, and are gone by late summer. Young groupers grow up in them.
Elegant cauliflower coral: It built the reef of Cabo Pulmo. Since fishing stopped there the fish have come back many times over.
Panamic lobe coral: It lives further north in this sea than any other reef coral. Cold winters and hot summers do not kill it.
Giant pavona coral: Its surface is one smooth skin with small stars in it. It may form columns as tall as a diver.
Panamic sea fan: It is a net spread across the current. Its colour comes from tiny needles of chalk in its skin.
White gorgonian: It bends with every surge and springs back. Its skeleton is made of the same stuff as horn.
Yellow-polyp gorgonian: With its animals drawn in it is brown, and with them out it is gold.
Galapagos black coral: Only the skeleton is black. Alive it is a yellow bush, and it can grow for centuries.
Orange cup coral: It needs no sunlight and lives on what it catches. At night it opens into a bed of golden flowers.
Rhodolith: It is a seaweed that turns itself to stone and rolls about like a ball. Beds of them shelter young scallops.
Chocolate chip star: Its dark knobs look like chips on a biscuit. It eats sponges, corals and algae.
Panamic cushion star: It is stiff and heavy as a shoe. It creeps over the sand and takes what it finds.
Tan sea star: It can shed an arm, and that arm can grow a new star. It grazes on coralline algae.
Slate pencil urchin: Its thick spines wedge it into a crack by day. Algae and small sponges grow on them.
Crowned urchin: It comes back to the same hole before every dawn. Its hollow spines glint violet.
Scissortail chromis: Its tail opens and shuts like scissors as it swims. The cloud pours into the reef when a jack goes by.
Panamic sergeant major: The males turn blue when they guard eggs. Whole gangs of hogfish try to steal them.
Yellowtail surgeonfish: Hundreds graze over the rocks together like cattle. Three small knives sit on each side of the tail.
King angelfish: It cleans hammerheads and manta rays. The white bar looks drawn with a ruler.
Cortez angelfish: The young have yellow and blue hoops, and clean other fish. The grown ones are grey and gold.
Barberfish: Large fish hang still and let it pick their skin clean. That is how it got its name.
Cortez rainbow wrasse: They spawn in a sudden rush upward, some dozens together. It is one of the most common fish here.
Giant damselfish: It tends a garden of algae and bites off all that does not belong. In spring the male turns pale before his nest.
Mexican hogfish: Old males grow a hump on the head and long streamers on the fins. It tosses stones aside to find crabs.
Leopard grouper: One in a hundred is golden all over, and stays so. In spring it hunts anchovies at the surface at dawn.
Gulf grouper: It lives nearly fifty years and may weigh as much as a man. It is now rare.
Panamic porkfish: It rests in striped schools by day. It grunts with its teeth when it is caught.
Yellow snapper: It hunts at night and rests in caves by day. The young live among mangroves.
Bumphead parrotfish: Its forehead grows out with age. Its jaws make sand of the reef.
Munk's devil ray: Thousands gather in spring and leap from the water, and land with a slap. No one is sure why.
Giant oceanic manta ray: It may span seven metres. It has the largest brain of any fish, and comes to look at divers.
Golden cownose ray: It travels in formation, wing tip to wing tip. It stirs the sand with its fins to bare the clams.
Bullseye round stingray: Dark rings lie on its back like a target. It lies buried in the sand of shallow bays.
Brandt's cormorant: In spring its throat turns a bright blue. Long lines of them fly low over the water.
`;
