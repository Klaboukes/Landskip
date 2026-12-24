# Where every kind lives, and where that was looked up

Step 68 (2026-12-22) went through every kind of every region: does it live there, in that kind of land, in that season, beside the others? Where a region is several lands or seas, a world now
lies in one part of it (`src/world/parts.js`), drawn with its seed, and has only what lives in that part.

**A new kind needs a line here**, and a kind that leaves a region loses its line: `tools/checks.mjs` compares this file with the lists. The table of a region stands under its key.

How to read a line:

- *checked against* names what was really read. **Wikipedia**: the article of the kind, for what it says about its range. **WCVP**: the World Checklist of Vascular Plants (Kew), by country, as GBIF serves it. **GBIF** and
  **iNaturalist** with a number: how many sightings are recorded in a rough box round the region. **A search's summary**: what a web search said the page says; the page itself was not read.
- **Sightings only** is weak ground: it shows that the kind is seen there, not that it is wild there, nor how high, how deep or in which months. 2039 of the 2403 lines have no more than that (2026-12-24). No kind was taken out of a region or
  moved on such ground alone, but where the line says *open*.
- *open* is what could not be made sure. Such a kind stays where it was.

## What changed

**Taken out** (and what stands in its place):

| region | taken out | why | in its place |
| --- | --- | --- | --- |
| Japan | Yoshino cherry | a garden cherry, grown from cuttings | the Japanese hill cherry; in the north Sargent's cherry |
| Japan | ginkgo, Japanese apricot | brought from China, trees of temples and gardens | the mizunara oak; in the north the Jezo spruce and the Sakhalin fir |
| Japan | the azalea of gardens (*R. indicum*) | wild on a few river banks only | the torch azalea, wild from Hokkaido to Kyushu |
| savanna | red-hot poker (*K. thomsonii*) | a plant of the high mountains | an aloe of the dry bush |
| savanna | the shape `island` | no island in the sea has these herds | |
| prairie | the shapes `bay` and `island` | no water to the horizon on the Great Plains (2026-12-22) | |
| boreal | the shape `delta` beyond the Urals | the taiga of Western Siberia lies inland; its rivers reach the sea in the tundra (2026-12-22) | |
| desert | every shape by the sea in Sonora, and `lakes` | the Sonoran Desert is inland; its shores are Baja California now. No ponds, no brooks, no lasting snow (2026-12-22) | |
| South Seas | yellow tang, nohu | the one is of Hawaii and the north, the other has no record there | |
| South Seas | red mangrove (*R. mangle*) | of the Atlantic side | the spotted mangrove |
| both oceans | bougainvillea | a garden plant from Brazil | |
| Caribbean | sword fern, beach pea | of the Pacific | the giant sword fern, the bay bean |
| Caribbean | *Hymenocallis littoralis* | native farther south | *H. latifolia*, the same white flower |
| Mediterranean | red fescue | a grass of cooler land | thatching grass |
| Mediterranean | noble pen shell | nearly died out since 2016 | the rough pen shell |
| Gulf of California | grey whale | it keeps to the lagoons of the Pacific side | the fin whale, that stays in the Gulf all year |
| Gulf of California | the pink coralline of the Pacific reefs | of another ocean | more of the rest |
| mangrove | spot-billed pelican | breeds in the south of India, Sri Lanka and Cambodia; not on the bird list of the Sundarbans | the little cormorant |
| Barrier Reef | turtle grass, tape seagrass | they grow shallower than the bed of that sea (14 to 22 m) | paddle weed and fern seagrass |

**Moved to a part of its region:** Japan has Hokkaido (red-crowned crane, Steller's sea eagle, no macaque), Honshu, Kyushu (white-naped crane, no snow country) and Sado (crested ibis); the taiga Scandinavia with Finland, and the
Urals; the savanna the soda lakes (lesser flamingo), the plains and Saadani; the Mediterranean the west, the Camargue (its horses) and the east (monk seal, kri-kri, jackal, date palm); the desert Sonora (saguaro) and Baja
California (boojum); the tundra Arctic Canada, Greenland and Svalbard; the prairie the parkland, the shortgrass, the tallgrass and the foot of the Rockies; the Alps have bears in Trentino alone; the kelp has a cool
north (bull kelp, black rockfish) and a warm south (garibaldi, golden gorgonian).

**Added, new kinds:** those named above, and the Siberian spruce, the ivy-leaved cyclamen, the entire-leaved avens, Scheuchzer's cotton grass, the pink-footed and the barnacle goose, the great frigatebird, the bishop pine, the
island ironwood, the island fox and the black rockfish. **Added, kinds that other regions had:** in Japan the little egret, osprey, brown bear, mountain hare and white-tailed eagle; on the prairie the red fox, black-tailed jackrabbit and
bobcat; in the Alps the boar; in Svalbard the reindeer (it had caribou); on the kelp coast the bald eagle and thrift; in the kelp forest what the kelp coast's sea already had.

**Seasons:** the raccoon dog of Japan and the grey heron of the Alps stay in winter; the geese and swans of Honshu are gone by the cherry blossom, those of Hokkaido by winter; the sandhill cranes are not on the southern plains in summer.

**Food and ground** (2026-12-23, `shift`, `eats` and `needs` in `nature.js`). Every four-legged kind and every wader and water bird was gone through for what it eats and where it stands; those in doubt were looked up in a search's
summaries, not in the papers. Changed: eland, elephant and impala browse in the dry season and graze after the rains; red deer, sika and mountain hare browse under snow, the black-tailed jackrabbit in autumn and winter; the wild goat of Crete
browses (four fifths shrubs in spring, Theodorou 1971); the brush rabbit keeps to the brush; ibex, chamois and desert bighorn are only in worlds with crags, and never on the floor of the valley; the long-billed curlew
stands on the dry grass where it breeds (the prairie). Left as it was: the pronghorn, which eats herbs and low shrubs but in the open, where grazers stand.

**When and where the plants grow** (2026-12-23, `leaf`, `bloom`, `when`, `e`, `shift` and `belts`). Every plant was gone through for its size, its ground, its leaves and its flowers.
The doubtful ones were looked up, in summaries of searches, not in the floras themselves; where no source is named below it is common knowledge. Changed:
*in flower:* gorse in spring only (its main season; it flowers in winter too, thinly), the corn poppy of the temperate north in summer, oleander and *Iris ensata* in summer, yarrow from summer (in California from spring);
cotton grass and cloudberry no longer in autumn. Strawberry flowers in spring, bears in summer and has only leaves in autumn; wood sorrel flowers in spring, field pussytoes in spring, silverweed until summer.
*in leaf:* giant coreopsis is bare in summer; some California buckeyes are brown then. *size:* the arctic willow is a mat of 12 to 30 cm, not a bush of 40 to 90.
*ground:* Labrador tea on wet land, sea hibiscus, coco plum and Geiger tree by the shore, blue palo verde low along the washes, the Cretan date palm low by the water.
*the Alps:* beech, sycamore, silver fir and hazel (new) low down, larch higher, arolla pine, mountain pine, green alder and alpenrose under the treeline, edelweiss and moss campion at the top; the river in the
foothills has the low kinds and the pasture the high ones. Not sure: when the heads of *E. scheuchzeri* are shed (left in autumn); how high sea hibiscus, coco plum and Geiger tree go.
Left as it was: trees of the temperate and northern woods stand at about half to two thirds of the height they can reach.

**Savanna by the sea.** It is true in one place: Saadani in Tanzania, where a park of the savanna reaches the beach. Wildebeest, zebra, elephant, buffalo, giraffe and lion are there, gazelle and cheetah are not. The lesser flamingo is
seen there too, by the mouth of the Wami; its great flocks are on the soda lakes. So a bay or a coast is Saadani, and an island is no longer drawn.

## Still open

- Every line marked *open* below. The most to gain: whether ostrich and secretarybird are at Saadani (no sighting is recorded there); which plants stand on the shore of a soda lake; how deep the zoanthid and the urchin of the Azores go.
- Sado: that it has no fox, deer, boar, bear or monkey is said by a page for travellers and by the lack of sightings; its trees were not looked up one by one.
- The fishes and corals of the South Seas were researched for Fiji, Tonga and Samoa; for the Solomon Islands and Vanuatu, where most of the list is known, only sightings were counted.
- The depth of the corals of the Barrier Reef, and the months in which the flowers of all regions bloom, were not checked kind by kind.
- The whale of the coral islands is there from winter to spring; the one season of those worlds is the whole year.

## boreal

Parts: `fennoscandia` Norway, Sweden and Finland; `russia` the taiga beyond the Urals.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| spruce | Norway spruce, *Picea abies* | fennoscandia | WCVP; GBIF 187309 | in that part only |
| scotspine | Scots pine, *Pinus sylvestris* | all | sightings only (GBIF 198652) | lives there |
| birch | Silver birch, *Betula pendula* | all | WCVP; GBIF 82484 | lives there |
| rowan | Rowan, *Sorbus aucuparia* | all | WCVP; GBIF 130111 | lives there |
| euaspen | European aspen, *Populus tremula* | all | WCVP; GBIF 117389 | lives there |
| downybirch | Downy birch, *Betula pubescens* | all | WCVP; GBIF 106283 | lives there |
| greyalder | Grey alder, *Alnus incana* | all | WCVP; GBIF 107758 | lives there |
| goatwillow | Goat willow, *Salix caprea* | all | WCVP; GBIF 75558 | lives there |
| juniper | Common juniper, *Juniperus communis* | all | WCVP; GBIF 122588 | lives there |
| labtea | Labrador tea, *Rhododendron tomentosum* | all | WCVP; GBIF 77909 | lives there |
| tealeafwillow | Tea-leaved willow, *Salix phylicifolia* | all | WCVP; GBIF 61279 | lives there |
| dwarfbirch | Dwarf birch, *Betula nana* | all | WCVP; GBIF 74171 | lives there |
| grass | Meadow grass, *Poa pratensis* | all | WCVP; GBIF 32192 | lives there |
| tuftedhair | Tufted hair-grass, *Deschampsia cespitosa* | all | WCVP; GBIF 102512 | lives there |
| reed | Common reed, *Phragmites australis* | all | WCVP; GBIF 88546 | lives there |
| fireweed | Fireweed, *Chamaenerion angustifolium* | all | WCVP; GBIF 138019 | lives there |
| cottongrass | Cotton grass, *Eriophorum angustifolium* | all | WCVP; GBIF 69617 | lives there |
| heather | Heather, *Calluna vulgaris* | all | WCVP; GBIF 129601 | lives there |
| lingonberry | Lingonberry, *Vaccinium vitis-idaea* | all | WCVP; GBIF 155039 | lives there |
| cloudberry | Cloudberry, *Rubus chamaemorus* | all | WCVP; GBIF 74337 | lives there |
| globeflower | Globeflower, *Trollius europaeus* | all | WCVP; GBIF 48330 | lives there |
| cranesbill | Wood cranesbill, *Geranium sylvaticum* | all | WCVP; GBIF 100653 | lives there |
| bilberry | Bilberry, *Vaccinium myrtillus* | all | WCVP; GBIF 155420 | lives there |
| harebell | Harebell, *Campanula rotundifolia* | all | WCVP; GBIF 48430 | lives there |
| haircap | Common haircap moss, *Polytrichum commune* | all | sightings only (GBIF 44008) | lives there |
| woodmoss | Glittering wood-moss, *Hylocomium splendens* | all | sightings only (GBIF 51282) | lives there |
| crowberry | Crowberry, *Empetrum nigrum* | all | WCVP; GBIF 73846 | lives there |
| woodsorrel | Wood sorrel, *Oxalis acetosella* | all | WCVP; GBIF 89339 | lives there |
| silverweed | Silverweed, *Potentilla anserina* | all | WCVP; GBIF 8175 | lives there |
| moose | Moose, *Alces alces* | all | sightings only (GBIF 13695) | lives there |
| reindeer | Reindeer, *Rangifer tarandus* | all | Metsahallitus wild forest reindeer (a search's summary); GBIF 4678 | lives there |
| brownbear | Brown bear, *Ursus arctos* | all | sightings only (GBIF 8109) | lives there |
| whooper | Whooper swan, *Cygnus cygnus* | all | sightings only (GBIF 402791) | lives there |
| loon | Black-throated loon, *Gavia arctica* | all | sightings only (GBIF 121900) | lives there |
| crane | Common crane, *Grus grus* | all | sightings only (GBIF 280187) | lives there |
| beangoose | Taiga bean goose, *Anser fabalis* | all | sightings only (GBIF 19995) | lives there |
| eagle | White-tailed eagle, *Haliaeetus albicilla* | all | sightings only (GBIF 239582) | lives there |
| raven | Common raven, *Corvus corax* | all | sightings only (GBIF 288430) | lives there |
| mallard | Mallard, *Anas platyrhynchos* | all | sightings only (GBIF 379167) | lives there |
| wolf | Grey wolf, *Canis lupus* | all | sightings only (GBIF 834) | lives there |
| redfox | Red fox, *Vulpes vulpes* | all | sightings only (GBIF 14112) | lives there |
| mountainhare | Mountain hare, *Lepus timidus* | all | sightings only (GBIF 21600) | lives there |
| lynx | Eurasian lynx, *Lynx lynx* | all | sightings only (GBIF 6763) | lives there |
| osprey | Osprey, *Pandion haliaetus* | all | sightings only (GBIF 123024) | lives there |
| goldeneye | Common goldeneye, *Bucephala clangula* | all | sightings only (GBIF 388624) | lives there |
| tern | Arctic tern, *Sterna paradisaea* | all | sightings only (GBIF 190081) | lives there |
| minke | Common minke whale, *Balaenoptera acutorostrata* | fennoscandia | Wikipedia; MarLIN minke (a search's summary); GBIF 2 | in that part only |
| craneflight | Common crane, *Grus grus* | all | sightings only (GBIF 280187) | lives there |
| uralowl | Ural owl, *Strix uralensis* | all | sightings only (GBIF 123533) | lives there |
| larch | Siberian larch, *Larix sibirica* | russia | Wikipedia; WCVP; EUFORGEN; GBIF 1901 | in that part only |
| siberianfir | Siberian fir, *Abies sibirica* | russia | Wikipedia; WCVP; EUFORGEN; GBIF 1535 | in that part only |
| siberianspruce | Siberian spruce, *Picea obovata* | russia | Wikipedia; WCVP; GBIF 1733 | added |
| birdcherry | Bird cherry, *Prunus padus* | all | sightings only (GBIF Fennoscandia 100589, Western Siberia 4450) | added |
| leatherleaf | Leatherleaf, *Chamaedaphne calyculata* | all | sightings only (GBIF Fennoscandia 9958, Western Siberia 1141) | added |
| marshmarigold | Marsh marigold, *Caltha palustris* | all | sightings only (GBIF Fennoscandia 147973, Western Siberia 1871) | added |
| spottedorchid | Heath spotted orchid, *Dactylorhiza maculata* | all | sightings only (GBIF Fennoscandia 173794, Western Siberia 1207) | added |
| yarrow | Yarrow, *Achillea millefolium* | all | sightings only (GBIF Fennoscandia 203673, Western Siberia 2818) | added |
| fairyring | Fairy ring champignon, *Marasmius oreades* | all | sightings only (GBIF 1129) | lives there |
| flyagaric | Fly agaric, *Amanita muscaria* | all | sightings only (GBIF 11416) | lives there |
| ptarmigan | Willow ptarmigan, *Lagopus lagopus* | all | sightings only (GBIF Fennoscandia 151828, Western Siberia 236) | added |
| whiteptarmigan | Willow ptarmigan in winter, *Lagopus lagopus* | all | sightings only (GBIF Fennoscandia 151828, Western Siberia 236) | added |
| blackgrouse | Black grouse, *Lyrurus tetrix* | all | sightings only (GBIF Fennoscandia 260132, Western Siberia 1050) | added |
| fieldfare | Fieldfare, *Turdus pilaris* | all | sightings only (GBIF Fennoscandia 1368590, Western Siberia 15882) | added |
| waxwing | Bohemian waxwing, *Bombycilla garrulus* | all | sightings only (GBIF Fennoscandia 552476, Western Siberia 8040) | added |
| redpoll | Redpoll, *Acanthis flammea* | all | sightings only (GBIF Fennoscandia 1507712, Western Siberia 5083) | added |
| hoodedcrow | Hooded crow, *Corvus cornix* | all | sightings only (GBIF Fennoscandia 1530577, Western Siberia 17904) | added |
| commongull | Common gull, *Larus canus* | all | sightings only (GBIF Fennoscandia 1299898, Western Siberia 9700) | added |
| greenshank | Common greenshank, *Tringa nebularia* | all | sightings only (GBIF Fennoscandia 448837, Western Siberia 643) | added |
| europeangoldenplover | European golden plover, *Pluvialis apricaria* | fennoscandia | sightings only (GBIF Fennoscandia 280744, Western Siberia 98) | added |
| greenwinged | Eurasian teal, *Anas crecca* | all | sightings only (GBIF Fennoscandia 795846, Western Siberia 3498) | added |
| wigeon | Eurasian wigeon, *Mareca penelope* | all | sightings only (GBIF Fennoscandia 577959, Western Siberia 3996) | added |
| goosander | Goosander, *Mergus merganser* | all | sightings only (GBIF Fennoscandia 836325, Western Siberia 1288) | added |

## temperate

One land, the Atlantic side of Europe.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| oak | English oak, *Quercus robur* | there | WCVP; GBIF 799032 | lives there |
| beech | European beech, *Fagus sylvatica* | there | WCVP; GBIF 523633 | lives there |
| birch | Silver birch, *Betula pendula* | there | WCVP; GBIF 413215 | lives there |
| scotspine | Scots pine, *Pinus sylvestris* | there | sightings only (GBIF 289957) | lives there |
| hawthorn | Hawthorn, *Crataegus monogyna* | there | WCVP; GBIF 885432 | lives there |
| rowan | Rowan, *Sorbus aucuparia* | there | WCVP; GBIF 525349 | lives there |
| ash | European ash, *Fraxinus excelsior* | there | WCVP; GBIF 739739 | lives there |
| alder | Common alder, *Alnus glutinosa* | there | WCVP; GBIF 519215 | lives there |
| whitewillow | White willow, *Salix alba* | there | WCVP; GBIF 176909 | lives there |
| wildcherry | Wild cherry, *Prunus avium* | there | WCVP; GBIF 277990 | lives there |
| hornbeam | Hornbeam, *Carpinus betulus* | there | WCVP; GBIF 219251 | lives there |
| fieldmaple | Field maple, *Acer campestre* | there | WCVP; GBIF 355545 | lives there |
| lime | Small-leaved lime, *Tilia cordata* | there | WCVP; GBIF 45404 | lives there |
| crabapple | Crab apple, *Malus sylvestris* | there | WCVP; GBIF 121554 | lives there |
| holly | Holly, *Ilex aquifolium* | there | WCVP; GBIF 556934 | lives there |
| yew | Yew, *Taxus baccata* | there | sightings only (GBIF 160205) | lives there |
| gorse | Gorse, *Ulex europaeus* | there | WCVP; GBIF 355556 | lives there |
| juniper | Common juniper, *Juniperus communis* | there | WCVP; GBIF 125371 | lives there |
| blackthorn | Blackthorn, *Prunus spinosa* | there | WCVP; GBIF 592554 | lives there |
| dogrose | Dog rose, *Rosa canina* | there | WCVP; GBIF 148196 | lives there |
| elder | Elder, *Sambucus nigra* | there | WCVP; GBIF 718226 | lives there |
| scotchbroom | Common broom, *Cytisus scoparius* | there | WCVP; GBIF 334552 | lives there |
| grass | Meadow grass, *Poa pratensis* | there | WCVP; GBIF 455320 | lives there |
| yorkshirefog | Yorkshire fog, *Holcus lanatus* | there | WCVP; GBIF 1041504 | lives there |
| reed | Common reed, *Phragmites australis* | there | WCVP; GBIF 540039 | lives there |
| bulrush | Bulrush, *Typha latifolia* | there | WCVP; GBIF 268109 | lives there |
| heather | Heather, *Calluna vulgaris* | there | WCVP; GBIF 556532 | lives there |
| bluebell | Bluebell, *Hyacinthoides non-scripta* | there | WCVP; GBIF 344395 | lives there |
| poppy | Corn poppy, *Papaver rhoeas* | there | WCVP; GBIF 246812 | lives there |
| buttercup | Meadow buttercup, *Ranunculus acris* | there | WCVP; GBIF 758553 | lives there |
| oxeye | Oxeye daisy, *Leucanthemum vulgare* | there | WCVP; GBIF 402644 | lives there |
| foxglove | Foxglove, *Digitalis purpurea* | there | WCVP; GBIF 400692 | lives there |
| cowslip | Cowslip, *Primula veris* | there | WCVP; GBIF 238758 | lives there |
| cornflower | Cornflower, *Centaurea cyanus* | there | WCVP; GBIF 83607 | lives there |
| meadowcranesbill | Meadow cranesbill, *Geranium pratense* | there | WCVP; GBIF 101500 | lives there |
| thrift | Thrift, *Armeria maritima* | there | WCVP; GBIF 94743 | lives there |
| daffodil | Wild daffodil, *Narcissus pseudonarcissus* | there | WCVP; GBIF 38524 | lives there |
| woodanemone | Wood anemone, *Anemone nemorosa* | there | WCVP; GBIF 324174 | lives there |
| redclover | Red clover, *Trifolium pratense* | there | WCVP; GBIF 707596 | lives there |
| cuckooflower | Cuckooflower, *Cardamine pratensis* | there | WCVP; GBIF 605380 | lives there |
| yellowiris | Yellow iris, *Iris pseudacorus* | there | WCVP; GBIF 454289 | lives there |
| scabious | Field scabious, *Knautia arvensis* | there | WCVP; GBIF 183476 | lives there |
| haircap | Common haircap moss, *Polytrichum commune* | there | sightings only (GBIF 36429) | lives there |
| whiteclover | White clover, *Trifolium repens* | there | WCVP; GBIF 921211 | lives there |
| daisy | Common daisy, *Bellis perennis* | there | WCVP; GBIF 734176 | lives there |
| plantain | Ribwort plantain, *Plantago lanceolata* | there | WCVP; GBIF 1034936 | lives there |
| woodsorrel | Wood sorrel, *Oxalis acetosella* | there | WCVP; GBIF 252643 | lives there |
| silverweed | Silverweed, *Potentilla anserina* | there | WCVP; GBIF 437648 | lives there |
| strawberry | Wild strawberry, *Fragaria vesca* | there | sightings only (GBIF 234426) | lives there |
| reddeer | Red deer, *Cervus elaphus* | there | sightings only (GBIF 95156) | lives there |
| fallow | Fallow deer, *Dama dama* | there | sightings only (GBIF 79279) | lives there |
| pony | Exmoor pony, *Equus ferus caballus* | there | Wikipedia: free-living herds on Exmoor, on British reserves and in projects of the mainland | lives there, in herds that people have let out |
| muteswan | Mute swan, *Cygnus olor* | there | sightings only (GBIF 2322634) | lives there |
| heron | Grey heron, *Ardea cinerea* | there | sightings only (GBIF 3007151) | lives there |
| gull | Herring gull, *Larus argentatus* | there | sightings only (GBIF 2386870) | lives there |
| buzzard | Common buzzard, *Buteo buteo* | there | sightings only (GBIF 3459858) | lives there |
| greylag | Greylag goose, *Anser anser* | there | sightings only (GBIF 2193573) | lives there |
| mallard | Mallard, *Anas platyrhynchos* | there | sightings only (GBIF 3816312) | lives there |
| raven | Common raven, *Corvus corax* | there | sightings only (GBIF 491223) | lives there |
| roe | Roe deer, *Capreolus capreolus* | there | sightings only (GBIF 825689) | lives there |
| redfox | Red fox, *Vulpes vulpes* | there | sightings only (GBIF 344854) | lives there |
| brownhare | European hare, *Lepus europaeus* | there | sightings only (GBIF 617427) | lives there |
| boar | Wild boar, *Sus scrofa* | there | sightings only (GBIF 96694) | lives there |
| rook | Rook, *Corvus frugilegus* | there | sightings only (GBIF 930024) | lives there |
| starling | Common starling, *Sturnus vulgaris* | there | sightings only (GBIF 2984549) | lives there |
| lapwing | Northern lapwing, *Vanellus vanellus* | there | sightings only (GBIF 2192453) | lives there |
| swallow | Barn swallow, *Hirundo rustica* | there | sightings only (GBIF 1787186) | lives there |
| redkite | Red kite, *Milvus milvus* | there | sightings only (GBIF 599984) | lives there |
| grebe | Great crested grebe, *Podiceps cristatus* | there | sightings only (GBIF 1779002) | lives there |
| tuftedduck | Tufted duck, *Aythya fuligula* | there | sightings only (GBIF 2025893) | lives there |
| coot | Eurasian coot, *Fulica atra* | there | sightings only (GBIF 2655064) | lives there |
| oystercatcher | Eurasian oystercatcher, *Haematopus ostralegus* | there | sightings only (GBIF 1556846) | lives there |
| curlew | Eurasian curlew, *Numenius arquata* | there | sightings only (GBIF 1209833) | lives there |
| littleegret | Little egret, *Egretta garzetta* | there | sightings only (GBIF 1043530) | lives there |
| spoonbill | Eurasian spoonbill, *Platalea leucorodia* | there | sightings only (GBIF 841230) | lives there |
| gannet | Northern gannet, *Morus bassanus* | there | sightings only (GBIF 643382) | lives there |
| porpoise | Harbour porpoise, *Phocoena phocoena* | there | sightings only (GBIF 151516) | lives there |
| cormorant | Great cormorant, *Phalacrocorax carbo* | there | sightings only (GBIF 2481264) | lives there |
| barnowl | Western barn owl, *Tyto alba* | there | sightings only (GBIF 104715) | lives there |
| nightjar | European nightjar, *Caprimulgus europaeus* | there | sightings only (GBIF 17562) | lives there |
| pipistrelle | Common pipistrelle, *Pipistrellus pipistrellus* | there | sightings only (GBIF 160752) | lives there |
| shorecrab | Common shore crab, *Carcinus maenas* | there | sightings only (GBIF 139000) | lives there, spring to autumn (step 57) |
| sanderling | Sanderling, *Calidris alba* | there | sightings only (GBIF 275000) | lives there, not in summer (step 57) |
| craneflight | Common crane, *Grus grus* | there | Wikipedia; GBIF 387027 | passes over, spring and autumn (step 69) |
| hazel | Hazel, *Corylus avellana* | all | sightings only (GBIF 985859) | added |
| meadowsweet | Meadowsweet, *Filipendula ulmaria* | all | sightings only (GBIF 795439) | added |
| loosestrife | Purple loosestrife, *Lythrum salicaria* | all | sightings only (GBIF 508657) | added |
| yarrow | Yarrow, *Achillea millefolium* | all | sightings only (GBIF 1107519) | added |
| puffball | Giant puffball, *Calvatia gigantea* | there | sightings only (GBIF 11292) | lives there |
| fairyring | Fairy ring champignon, *Marasmius oreades* | there | sightings only (GBIF 24578) | lives there |
| flyagaric | Fly agaric, *Amanita muscaria* | there | sightings only (GBIF 200104) | lives there |
| partridge | Grey partridge, *Perdix perdix* | all | sightings only (GBIF 373710) | added |
| goldfinch | European goldfinch, *Carduelis carduelis* | all | sightings only (GBIF 3191062) | added |
| woodpigeon | Common wood pigeon, *Columba palumbus* | all | sightings only (GBIF 5837143) | added |
| jackdaw | Western jackdaw, *Coloeus monedula* | all | sightings only (GBIF 2839808) | added |
| fieldfare | Fieldfare, *Turdus pilaris* | all | sightings only (GBIF 704308) | added |
| blackheadedgull | Black-headed gull, *Chroicocephalus ridibundus* | all | sightings only (GBIF 3281700) | added |
| housemartin | Western house martin, *Delichon urbicum* | all | sightings only (GBIF 1039860) | added |
| commontern | Common tern, *Sterna hirundo* | all | sightings only (GBIF 746049) | added |
| kestrel | Common kestrel, *Falco tinnunculus* | all | sightings only (GBIF 2710872) | added |
| redshank | Common redshank, *Tringa totanus* | all | sightings only (GBIF 1339917) | added |
| greenwinged | Eurasian teal, *Anas crecca* | all | sightings only (GBIF 1596778) | added |
| wigeon | Eurasian wigeon, *Mareca penelope* | all | sightings only (GBIF 1120726) | added |
| shelduck | Common shelduck, *Tadorna tadorna* | all | sightings only (GBIF 1489397) | added |
| rabbit | European rabbit, *Oryctolagus cuniculus* | all | sightings only (GBIF 519767) | added |

## savanna

Parts: `sodalakes` the Rift Valley of East Africa; `plains` the plains of East Africa; `saadani` Saadani, on the coast of Tanzania.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| acacia | Umbrella thorn, *Vachellia tortilis* | all | sightings only (GBIF 753) | lives there |
| baobab | Baobab, *Adansonia digitata* | all | sightings only (GBIF 1149) | lives there |
| deserdate | Desert date, *Balanites aegyptiaca* | all | sightings only (GBIF 314) | lives there |
| fevertree | Fever tree, *Vachellia xanthophloea* | all | sightings only (GBIF 285) | lives there |
| sausagetree | Sausage tree, *Kigelia africana* | all | sightings only (GBIF 538) | lives there |
| marula | Marula, *Sclerocarya birrea* | all | sightings only (GBIF 112) | lives there |
| doumpalm | East African doum palm, *Hyphaene compressa* | all | sightings only (GBIF 99) | lives there |
| wilddate | Wild date palm, *Phoenix reclinata* | all | sightings only (GBIF 157) | lives there |
| sycamorefig | Sycamore fig, *Ficus sycomorus* | all | sightings only (GBIF 103) | lives there |
| candelabra | Candelabra tree, *Euphorbia candelabrum* | all | sightings only (GBIF 25) | lives there |
| whistlingthorn | Whistling thorn, *Vachellia drepanolobium* | all | sightings only (GBIF 498) | lives there |
| waitabit | Wait-a-bit thorn, *Senegalia mellifera* | all | sightings only (GBIF 576) | lives there |
| toothbrush | Toothbrush tree, *Salvadora persica* | all | sightings only (GBIF 245) | lives there |
| sodomapple | Sodom apple, *Calotropis procera* | all | sightings only (GBIF 944) | lives there |
| oatgrass | Red oat grass, *Themeda triandra* | all | sightings only (GBIF 318) | lives there |
| rhodesgrass | Rhodes grass, *Chloris gayana* | all | sightings only (GBIF 207) | lives there |
| elephantgrass | Elephant grass, *Cenchrus purpureus* | all | sightings only (GBIF 65) | open: on the shore of a soda lake? |
| flamelily | Flame lily, *Gloriosa superba* | all | sightings only (GBIF 265) | lives there |
| aloe | Aloe, *Aloe secundiflora* | all | WCVP; GBIF 37 | added; open: the months it flowers |
| lionsear | Lion's ear, *Leonotis nepetifolia* | all | sightings only (GBIF 431) | lives there |
| fireball | Fireball lily, *Scadoxus multiflorus* | all | sightings only (GBIF 263) | lives there |
| devilsthorn | Devil's thorn, *Tribulus terrestris* | all | sightings only (GBIF 71) | lives there |
| tissuepaper | Tissue paper flower, *Cycnium tubulosum* | all | sightings only (GBIF 208) | lives there |
| pyjamalily | Pyjama lily, *Crinum macowanii* | all | sightings only (GBIF 54) | lives there |
| elephant | African elephant, *Loxodonta africana* | all | sightings only (GBIF 7189) | lives there |
| zebra | Plains zebra, *Equus quagga* | all | sightings only (GBIF 8137) | lives there |
| wildebeest | Blue wildebeest, *Connochaetes taurinus* | all | Wikipedia and SafariBookings name it for Saadani; GBIF | lives there |
| gazelle | Thomson's gazelle, *Eudorcas thomsonii* | sodalakes, plains | Wikipedia; GBIF 3462 | in those parts only |
| lesserflamingo | Lesser flamingo, *Phoeniconaias minor* | sodalakes, saadani | Wikipedia (soda lakes of the Rift Valley); GBIF 17 at Saadani, by the mouth of the Wami | in those parts only |
| vulture | White-backed vulture, *Gyps africanus* | all | sightings only (GBIF 25647) | lives there |
| crownedcrane | Grey crowned crane, *Balearica regulorum* | all | sightings only (GBIF 27564) | lives there |
| flamingoflight | Lesser flamingo, *Phoeniconaias minor* | sodalakes | as the flock that stands: Wikipedia; GBIF 11864 | in that part only |
| lion | Lion, *Panthera leo* | all | sightings only (GBIF 6607) | lives there |
| impala | Impala, *Aepyceros melampus* | all | sightings only (GBIF 5371) | lives there |
| buffalo | African buffalo, *Syncerus caffer* | all | sightings only (GBIF 4748) | lives there |
| warthog | Common warthog, *Phacochoerus africanus* | all | sightings only (GBIF 3676) | lives there |
| hippo | Hippopotamus, *Hippopotamus amphibius* | all | sightings only (GBIF 3768) | lives there |
| cheetah | Cheetah, *Acinonyx jubatus* | sodalakes, plains | SafariBookings' list for Saadani: none; GBIF 2504 | in those parts only |
| hyena | Spotted hyena, *Crocuta crocuta* | all | sightings only (GBIF 3824) | lives there |
| baboon | Olive baboon, *Papio anubis* | all | sightings only (GBIF 4079) | lives there |
| eland | Common eland, *Taurotragus oryx* | all | sightings only (GBIF 2162) | lives there |
| jackal | Black-backed jackal, *Lupulella mesomelas* | all | sightings only (GBIF 222) | lives there |
| ostrich | Common ostrich, *Struthio camelus* | all | sightings only (GBIF 29816, none of them at Saadani) | open: is it at Saadani? |
| marabou | Marabou stork, *Leptoptilos crumenifer* | all | sightings only (GBIF 31597) | lives there |
| secretarybird | Secretarybird, *Sagittarius serpentarius* | all | Wikipedia (coastal plains to highlands); GBIF 20512, none of them at Saadani | open: is it at Saadani? |
| sacredibis | African sacred ibis, *Threskiornis aethiopicus* | all | sightings only (GBIF 38462) | lives there |
| quelea | Red-billed quelea, *Quelea quelea* | all | sightings only (GBIF 13569) | lives there |
| cattleegret | Western cattle egret, *Ardea ibis* | all | sightings only (GBIF 36112) | lives there |
| bateleur | Bateleur, *Terathopius ecaudatus* | all | sightings only (GBIF 21058) | lives there |
| fisheagle | African fish eagle, *Icthyophaga vocifer* | all | sightings only (GBIF 27654) | lives there |
| egyptiangoose | Egyptian goose, *Alopochen aegyptiaca* | all | sightings only (GBIF 51763) | lives there |
| whitepelican | Great white pelican, *Pelecanus onocrotalus* | all | sightings only (GBIF 13564) | lives there |
| barnowl | Western barn owl, *Tyto alba* | all | sightings only (GBIF 1151) | lives there |
| strawbat | Straw-coloured fruit bat, *Eidolon helvum* | all | sightings only (GBIF 107) | lives there |
| papyrus | Papyrus, *Cyperus papyrus* | plains, saadani | papyrus dies in salt water and the soda lakes are salt (a search's summary); GBIF 103 | in those parts only |
| pinkghost | Pink ghost crab, *Ocypode ryderi* | saadani | sightings only (GBIF 169) | in that part only (step 57) |
| sanderling | Sanderling, *Calidris alba* | saadani | sightings only (GBIF 2250) | in that part only (step 57) |
| dayflower | Tropical spiderwort, *Commelina benghalensis* | all | sightings only (GBIF 293) | added |
| bluepentanisia | Blue pentanisia, *Pentanisia ouranogyne* | all | sightings only (GBIF 236) | added |
| aspilia | Wild sunflower of Africa, *Aspilia mossambicensis* | all | sightings only (GBIF 298) | added |
| gutenbergia | Gutenbergia, *Gutenbergia cordifolia* | all | sightings only (GBIF 129) | added |
| couchgrass | Star grass, *Cynodon dactylon* | all | sightings only (GBIF 203) | added |
| guineafowl | Helmeted guineafowl, *Numida meleagris* | all | sightings only (GBIF 39223) | added |
| superbstarling | Superb starling, *Lamprotornis superbus* | sodalakes, plains | sightings only (GBIF 70269) | added |
| littleswift | Little swift, *Apus affinis* | all | sightings only (GBIF 31081) | added |
| whitefrontedbeeeater | White-fronted bee-eater, *Merops bullockoides* | sodalakes, plains | sightings only (GBIF 8717) | added |
| capedove | Ring-necked dove, *Streptopelia capicola* | all | sightings only (GBIF 56596) | added |
| yellowbilledstork | Yellow-billed stork, *Mycteria ibis* | all | sightings only (GBIF 26511) | added |
| africanspoonbill | African spoonbill, *Platalea alba* | all | sightings only (GBIF 16968) | added |
| smithlapwing | Blacksmith lapwing, *Vanellus armatus* | all | sightings only (GBIF 31874) | added |
| heron | Grey heron, *Ardea cinerea* | all | sightings only (GBIF 33632) | added |
| stilt | Black-winged stilt, *Himantopus himantopus* | all | sightings only (GBIF 17862) | added |
| glossyibis | Glossy ibis, *Plegadis falcinellus* | all | sightings only (GBIF 9862) | added |
| redbilledteal | Red-billed teal, *Anas erythrorhyncha* | all | sightings only (GBIF 9642) | added |
| dikdik | Kirk's dik-dik, *Madoqua kirkii* | sodalakes, plains | sightings only (GBIF 1714) | added |

## tropical

Parts: `caribbean` the Caribbean; `southseas` the Solomon Islands and Vanuatu.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| coconut | Coconut palm, *Cocos nucifera* | all | sightings only (GBIF, Solomon Islands and Vanuatu 141, Caribbean 8052) | lives there |
| royalpalm | Royal palm, *Roystonea regia* | caribbean | sightings only (GBIF, Caribbean 1043) | lives there |
| thatchpalm | Thatch palm, *Thrinax radiata* | caribbean | sightings only (GBIF, Caribbean 11837) | lives there |
| seagrape | Sea grape, *Coccoloba uvifera* | caribbean | sightings only (GBIF, Caribbean 18539) | lives there |
| gumbolimbo | Gumbo-limbo, *Bursera simaruba* | caribbean | sightings only (GBIF, Caribbean 11568) | lives there |
| geiger | Geiger tree, *Cordia sebestena* | caribbean | sightings only (GBIF, Caribbean 2843) | lives there |
| pinktrumpet | Pink trumpet tree, *Tabebuia heterophylla* | caribbean | sightings only (GBIF, Caribbean 1931) | lives there |
| lignumvitae | Lignum vitae, *Guaiacum officinale* | caribbean | sightings only (GBIF, Caribbean 1816) | lives there |
| redmangrove | Red mangrove, *Rhizophora mangle* | caribbean | WCVP; GBIF, Caribbean 17176 | lives there |
| hibiscus | Sea hibiscus, *Hibiscus tiliaceus* | all | sightings only (GBIF, Solomon Islands and Vanuatu 195, Caribbean 890) | lives there |
| frangipani | White frangipani, *Plumeria alba* | caribbean | sightings only (GBIF, Caribbean 794) | lives there |
| cocoplum | Coco plum, *Chrysobalanus icaco* | caribbean | sightings only (GBIF, Caribbean 7015) | lives there |
| beachgrass | Seashore paspalum, *Paspalum vaginatum* | all | sightings only (GBIF, Solomon Islands and Vanuatu 4, Caribbean 262) | lives there |
| giantswordfern | Giant sword fern, *Nephrolepis biserrata* | caribbean | WCVP; GBIF, Caribbean 117 | added |
| railroadvine | Railroad vine, *Ipomoea pes-caprae* | caribbean | sightings only (GBIF, Caribbean 4769) | lives there |
| beachspiderlily | Beach spider lily, *Hymenocallis latifolia* | caribbean | Wikipedia; WCVP; GBIF, Caribbean 255 | lives there |
| goldenrodsea | Seaside goldenrod, *Solidago sempervirens* | caribbean | sightings only (GBIF, Caribbean 70) | lives there |
| baybean | Bay bean, *Canavalia rosea* | caribbean | WCVP; GBIF, Caribbean 1645 | added |
| pelican | Brown pelican, *Pelecanus occidentalis* | caribbean | sightings only (GBIF, Caribbean 448677) | lives there |
| frigatebird | Magnificent frigatebird, *Fregata magnificens* | caribbean | sightings only (GBIF, Caribbean 444717) | lives there |
| amflamingo | American flamingo, *Phoenicopterus ruber* | caribbean | sightings only (GBIF, Caribbean 38710) | lives there |
| egret | Great egret, *Ardea alba* | caribbean | sightings only (GBIF, Caribbean 659587) | lives there |
| dolphin | Bottlenose dolphin, *Tursiops truncatus* | all | sightings only (GBIF, Solomon Islands and Vanuatu 3, Caribbean 8966) | open: not made sure |
| humpback | Humpback whale, *Megaptera novaeangliae* | all | Wikipedia; Dominican season; WCS Fiji whales; GBIF, Solomon Islands and Vanuatu 3, Caribbean 9080 | lives there; open: the world's one season spans more months than it stays |
| brownbooby | Brown booby, *Sula leucogaster* | caribbean | sightings only (GBIF, Caribbean 190842) | lives there |
| royaltern | Royal tern, *Thalasseus maximus* | caribbean | sightings only (GBIF, Caribbean 259715) | lives there |
| whitetailtropic | White-tailed tropicbird, *Phaethon lepturus* | caribbean | sightings only (GBIF, Caribbean 6001) | lives there |
| sootytern | Sooty tern, *Onychoprion fuscatus* | all | Wikipedia; GBIF, Solomon Islands and Vanuatu 254, Caribbean 10977 | lives there |
| noddy | Brown noddy, *Anous stolidus* | all | sightings only (GBIF, Solomon Islands and Vanuatu 253, Caribbean 11590) | lives there |
| roseate | Roseate spoonbill, *Platalea ajaja* | caribbean | sightings only (GBIF, Caribbean 117425) | lives there |
| tricolored | Tricolored heron, *Egretta tricolor* | caribbean | sightings only (GBIF, Caribbean 365012) | lives there |
| osprey | Osprey, *Pandion haliaetus* | caribbean | sightings only (GBIF, Caribbean 452907) | lives there |
| spinner | Spinner dolphin, *Stenella longirostris* | all | sightings only (GBIF, Solomon Islands and Vanuatu 35, Caribbean 204) | lives there |
| bulldogbat | Greater bulldog bat, *Noctilio leporinus* | caribbean | sightings only (GBIF, Caribbean 216) | lives there |
| elkhorn | Elkhorn coral, *Acropora palmata* | caribbean | sightings only (GBIF, Caribbean 11705) | lives there |
| caribstaghorn | Caribbean staghorn coral, *Acropora cervicornis* | caribbean | sightings only (GBIF, Caribbean 3842) | lives there |
| pillarcoral | Pillar coral, *Dendrogyra cylindrus* | caribbean | sightings only (GBIF, Caribbean 1156) | lives there |
| starcoral | Mountainous star coral, *Orbicella faveolata* | caribbean | sightings only (GBIF, Caribbean 31680) | lives there |
| groovedbrain | Grooved brain coral, *Diploria labyrinthiformis* | caribbean | sightings only (GBIF, Caribbean 9519) | lives there |
| fingercoral | Finger coral, *Porites porites* | caribbean | sightings only (GBIF, Caribbean 14138) | lives there |
| firecoral | Blade fire coral, *Millepora complanata* | caribbean | sightings only (GBIF, Caribbean 8739) | lives there |
| lettucecoral | Lettuce coral, *Agaricia agaricites* | caribbean | sightings only (GBIF, Caribbean 22447) | lives there |
| purplefan | Common sea fan, *Gorgonia ventalina* | caribbean | sightings only (GBIF, Caribbean 5843) | lives there |
| seaplume | Purple sea plume, *Antillogorgia bipinnata* | caribbean | sightings only (GBIF, Caribbean 206) | lives there |
| caribreefshark | Caribbean reef shark, *Carcharhinus perezii* | caribbean | sightings only (GBIF, Caribbean 1391) | lives there |
| greenturtle | Green sea turtle, *Chelonia mydas* | all | sightings only (GBIF, Solomon Islands and Vanuatu 85, Caribbean 30203) | lives there |
| whitespotted | Whitespotted eagle ray, *Aetobatus narinari* | caribbean | sightings only (GBIF, Caribbean 9471) | lives there |
| southernstingray | Southern stingray, *Hypanus americanus* | caribbean | sightings only (GBIF, Caribbean 7274) | lives there |
| greatbarracuda | Great barracuda, *Sphyraena barracuda* | caribbean | sightings only (GBIF, Caribbean 11929) | lives there |
| atlanticbluetang | Atlantic blue tang, *Acanthurus coeruleus* | caribbean | sightings only (GBIF, Caribbean 72035) | lives there |
| stoplight | Stoplight parrotfish, *Sparisoma viride* | caribbean | sightings only (GBIF, Caribbean 60414) | lives there |
| creolewrasse | Creole wrasse, *Bodianus parrae* | caribbean | sightings only (GBIF, Caribbean 13249) | lives there |
| bluechromis | Blue chromis, *Azurina cyanea* | caribbean | sightings only (GBIF, Caribbean 24585) | lives there |
| sergeantmajor | Sergeant major, *Abudefduf saxatilis* | caribbean | sightings only (GBIF, Caribbean 29497) | lives there |
| frenchgrunt | French grunt, *Haemulon flavolineatum* | caribbean | sightings only (GBIF, Caribbean 39172) | lives there |
| yellowtailsnapper | Yellowtail snapper, *Ocyurus chrysurus* | caribbean | sightings only (GBIF, Caribbean 72947) | lives there |
| midnightparrot | Midnight parrotfish, *Scarus coelestinus* | caribbean | sightings only (GBIF, Caribbean 3548) | lives there |
| brownchromis | Brown chromis, *Azurina multilineata* | caribbean | sightings only (GBIF, Caribbean 15677) | lives there |
| bluehead | Bluehead wrasse, *Thalassoma bifasciatum* | caribbean | sightings only (GBIF, Caribbean 119739) | lives there |
| bluegrunt | Bluestriped grunt, *Haemulon sciurus* | caribbean | sightings only (GBIF, Caribbean 30427) | lives there |
| schoolmaster | Schoolmaster snapper, *Lutjanus apodus* | caribbean | sightings only (GBIF, Caribbean 19710) | lives there |
| horseeye | Horse-eye jack, *Caranx latus* | caribbean | sightings only (GBIF, Caribbean 2096) | lives there |
| reefsquid | Caribbean reef squid, *Sepioteuthis sepioidea* | caribbean | sightings only (GBIF, Caribbean 1776) | lives there |
| queenangel | Queen angelfish, *Holacanthus ciliaris* | caribbean | sightings only (GBIF, Caribbean 12079) | lives there |
| frenchangel | French angelfish, *Pomacanthus paru* | caribbean | sightings only (GBIF, Caribbean 10662) | lives there |
| rockbeauty | Rock beauty, *Holacanthus tricolor* | caribbean | sightings only (GBIF, Caribbean 13206) | lives there |
| foureye | Foureye butterflyfish, *Chaetodon capistratus* | caribbean | sightings only (GBIF, Caribbean 26166) | lives there |
| spanishhogfish | Spanish hogfish, *Bodianus rufus* | caribbean | sightings only (GBIF, Caribbean 14564) | lives there |
| queentrigger | Queen triggerfish, *Balistes vetula* | caribbean | sightings only (GBIF, Caribbean 2389) | lives there |
| nassau | Nassau grouper, *Epinephelus striatus* | caribbean | sightings only (GBIF, Caribbean 2019) | lives there |
| hawksbill | Hawksbill turtle, *Eretmochelys imbricata* | all | sightings only (GBIF, Solomon Islands and Vanuatu 119, Caribbean 7394) | lives there |
| nurseshark | Nurse shark, *Ginglymostoma cirratum* | caribbean | sightings only (GBIF, Caribbean 3991) | lives there |
| blackbarsoldier | Blackbar soldierfish, *Myripristis jacobus* | caribbean | sightings only (GBIF, Caribbean 3861) | lives there |
| longspinesquirrel | Longspine squirrelfish, *Holocentrus rufus* | caribbean | sightings only (GBIF, Caribbean 7976) | lives there |
| searod | Black sea rod, *Plexaura homomalla* | caribbean | sightings only (GBIF, Caribbean 760) | lives there |
| knobbyrod | Knobby sea rod, *Eunicea mammosa* | caribbean | sightings only (GBIF, Caribbean 146) | lives there |
| stovepipe | Stove-pipe sponge, *Aplysina archeri* | caribbean | sightings only (GBIF, Caribbean 975) | lives there |
| yellowtube | Yellow tube sponge, *Aplysina fistularis* | caribbean | sightings only (GBIF, Caribbean 1964) | lives there |
| ropesponge | Purple rope sponge, *Aplysina cauliformis* | caribbean | sightings only (GBIF, Caribbean 1154) | lives there |
| vasesponge | Azure vase sponge, *Callyspongia plicifera* | caribbean | sightings only (GBIF, Caribbean 1784) | lives there |
| caribbarrel | Caribbean barrel sponge, *Xestospongia muta* | caribbean | sightings only (GBIF, Caribbean 3185) | lives there |
| condylactis | Giant Caribbean anemone, *Condylactis gigantea* | caribbean | sightings only (GBIF, Caribbean 3113) | lives there |
| corallinepink | Pink coralline alga, *Porolithon onkodes* | all | Maneveldt & Keats; GBIF, Solomon Islands and Vanuatu 136, Caribbean 35 | lives there; open: in the Caribbean under this name |
| halimeda | Halimeda, *Halimeda opuntia* | caribbean | sightings only (GBIF, Caribbean 1625) | lives there |
| diadema | Long-spined black urchin, *Diadema antillarum* | caribbean | sightings only (GBIF, Caribbean 5283) | lives there |
| cushionstar | Cushion sea star, *Oreaster reticulatus* | caribbean | sightings only (GBIF, Caribbean 3041) | lives there |
| caribturtlegrass | Turtle grass, *Thalassia testudinum* | caribbean | sightings only (GBIF, Caribbean 34707) | lives there |
| seaalmond | Sea almond, *Terminalia catappa* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 272) | lives there |
| breadfruit | Breadfruit, *Artocarpus altilis* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 148) | lives there |
| pandanus | Screw pine, *Pandanus tectorius* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 229) | lives there |
| casuarina | Beach she-oak, *Casuarina equisetifolia* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 204) | lives there |
| heliotrope | Tree heliotrope, *Heliotropium arboreum* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 30) | lives there |
| barringtonia | Fish poison tree, *Barringtonia asiatica* | southseas | WCVP; GBIF, Solomon Islands and Vanuatu 145 | lives there |
| portia | Portia tree, *Thespesia populnea* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 180) | lives there |
| pisonia | Pisonia, *Pisonia grandis* | southseas | WCVP; GBIF, Solomon Islands and Vanuatu 191 | lives there |
| mangrove | Spotted mangrove, *Rhizophora stylosa* | southseas | WCVP; GBIF, Solomon Islands and Vanuatu 123 | lives there |
| naupaka | Beach naupaka, *Scaevola taccada* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 295) | lives there |
| tiare | Tiare, *Gardenia taitensis* | southseas | WCVP; GBIF, Solomon Islands and Vanuatu 30 | lives there |
| tiplant | Ti plant, *Cordyline fruticosa* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 185) | lives there |
| swordfern | Sword fern, *Nephrolepis hirsutula* | southseas | WCVP; GBIF, Solomon Islands and Vanuatu 134 | lives there |
| morningglory | Beach morning glory, *Ipomoea pes-caprae* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 115) | lives there |
| beachdaisy | Beach daisy, *Wollastonia biflora* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 265) | lives there |
| beachpea | Beach pea, *Vigna marina* | southseas | WCVP; GBIF, Solomon Islands and Vanuatu 90 | lives there |
| beachlily | Giant crinum lily, *Crinum asiaticum* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 62) | lives there |
| greatfrigate | Great frigatebird, *Fregata minor* | southseas | Wikipedia; GBIF, Solomon Islands and Vanuatu 201 | added |
| whitetern | White tern, *Gygis alba* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 49) | lives there |
| booby | Red-footed booby, *Sula sula* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 283) | lives there |
| tropicbird | Red-tailed tropicbird, *Phaethon rubricauda* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 24) | lives there |
| reefheron | Pacific reef heron, *Egretta sacra* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 1229) | lives there |
| goldenplover | Pacific golden plover, *Pluvialis fulva* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 680) | lives there |
| pacificfox | Pacific flying fox, *Pteropus tonganus* | southseas | Wikipedia; GBIF, Solomon Islands and Vanuatu 21 | lives there |
| staghorn | Staghorn coral, *Acropora muricata* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 13) | lives there |
| tablecoral | Table coral, *Acropora hyacinthus* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 14) | lives there |
| braincoral | Brain coral, *Platygyra daedalea* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 5) | lives there |
| lobecoral | Lobe coral, *Porites lobata* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 4) | lives there |
| cauliflower | Cauliflower coral, *Pocillopora damicornis* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 10) | lives there |
| bluecoral | Blue coral, *Heliopora coerulea* | southseas | SeaLifeBase Heliopora; GBIF, Solomon Islands and Vanuatu 2 | lives there |
| organpipecoral | Organ pipe coral, *Tubipora musica* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 9) | lives there |
| leathercoral | Toadstool leather coral, *Sarcophyton trocheliophorum* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 4) | open: not made sure |
| scrollcoral | Yellow scroll coral, *Turbinaria reniformis* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 9) | lives there |
| blacktip | Blacktip reef shark, *Carcharhinus melanopterus* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 129) | lives there |
| eagleray | Spotted eagle ray, *Aetobatus ocellatus* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 9) | lives there |
| manta | Reef manta ray, *Mobula alfredi* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 16) | lives there |
| humphead | Humphead wrasse, *Cheilinus undulatus* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 88) | lives there |
| parrotfish | Spotted parrotfish, *Cetoscarus ocellatus* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 121) | lives there |
| bluetang | Blue tang, *Paracanthurus hepatus* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 24) | lives there |
| chromis | Blue-green chromis, *Chromis viridis* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 67) | lives there |
| anthias | Sea goldie, *Pseudanthias squamipinnis* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 12) | lives there |
| butterflyfish | Threadfin butterflyfish, *Chaetodon auriga* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 128) | lives there |
| moorishidol | Moorish idol, *Zanclus cornutus* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 587) | lives there |
| sergeant | Indo-Pacific sergeant, *Abudefduf vaigiensis* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 275) | lives there |
| snapper | Bluestripe snapper, *Lutjanus kasmira* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 62) | lives there |
| fusilier | Yellowtail fusilier, *Caesio cuning* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 1963) | lives there |
| bannerfish | Schooling bannerfish, *Heniochus diphreutes* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 6) | lives there |
| trevally | Bigeye trevally, *Caranx sexfasciatus* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 64) | lives there |
| barracuda | Blackfin barracuda, *Sphyraena qenie* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 29) | lives there |
| longnose | Longnose butterflyfish, *Forcipiger flavissimus* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 94) | lives there |
| emperor | Emperor angelfish, *Pomacanthus imperator* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 32) | lives there |
| clowntrigger | Clown triggerfish, *Balistoides conspicillum* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 57) | lives there |
| lionfish | Red lionfish, *Pterois volitans* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 134) | lives there |
| cuttlefish | Broadclub cuttlefish, *Ascarosepion latimanus* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 19) | lives there |
| batfish | Longfin batfish, *Platax teira* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 41) | lives there |
| soldierfish | Crimson soldierfish, *Myripristis murdjan* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 28) | lives there |
| sabresquirrel | Sabre squirrelfish, *Sargocentron spiniferum* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 102) | lives there |
| purpleacropora | Purple-tipped acropora, *Acropora tenuis* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 8) | lives there |
| hoodcoral | Hood coral, *Stylophora pistillata* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 15) | lives there |
| seafan | Giant sea fan, *Annella mollis* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 20) | lives there |
| knotfan | Knotted fan coral, *Melithaea ochracea* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 11) | lives there |
| barrelsponge | Giant barrel sponge, *Xestospongia testudinaria* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 12) | open: not made sure |
| seawhip | Sea whip, *Junceella fragilis* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 2) | open: not made sure |
| carnation | Carnation coral, *Dendronephthya mucronata* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 4) | open: not made sure |
| anemone | Magnificent sea anemone, *Radianthus magnifica* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 1) | lives there |
| bubbletip | Bubble-tip anemone, *Entacmaea quadricolor* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 55) | lives there |
| mushroomcoral | Mushroom coral, *Fungia fungites* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 26) | lives there |
| featherstar | Feather star, *Comaster schlegelii* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 12) | open: not made sure |
| bluestar | Blue sea star, *Linckia laevigata* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 906) | lives there |
| giantclam | Giant clam, *Tridacna gigas* | southseas | Wikipedia; FAO giant clams; GBIF, Solomon Islands and Vanuatu 33 | lives there |
| turtlegrass | Pacific turtle grass, *Thalassia hemprichii* | southseas | WCVP; Seagrasses of Fiji 2007; GBIF, Solomon Islands and Vanuatu 56 | lives there |
| clownfish | Orange clownfish, *Amphiprion percula* | southseas | Wikipedia; FishBase A. percula; GBIF, Solomon Islands and Vanuatu 121 | lives there |
| atlanticghost | Atlantic ghost crab, *Ocypode quadrata* | caribbean | sightings only (GBIF 2600) | in that part only (step 57) |
| caribbeanhermit | Caribbean hermit crab, *Coenobita clypeatus* | caribbean | sightings only (GBIF 5800) | in that part only (step 57) |
| sanderling | Sanderling, *Calidris alba* | caribbean | sightings only (GBIF 21600) | in that part only (step 57) |
| hornedghost | Horned ghost crab, *Ocypode ceratophthalmus* | southseas | sightings only (GBIF 164) | in that part only (step 57) |
| strawberryhermit | Strawberry hermit crab, *Coenobita perlatus* | southseas | sightings only (GBIF 365) | in that part only (step 57) |
| noni | Noni, *Morinda citrifolia* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 106) | added |
| beachcordia | Beach cordia, *Cordia subcordata* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 77) | added |
| pemphis | Small-leaved mangrove, *Pemphis acidula* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 71) | added |
| beachvitex | Arabian lilac, *Vitex trifolia* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 35) | added |
| silverbush | Silver bush, *Sophora tomentosa* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 25) | added |
| gloryberry | Beach glorybower, *Volkameria inermis* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 26) | added |
| groundorchid | Philippine ground orchid, *Spathoglottis plicata* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 54) | added |
| beachspurge | Beach spurge, *Euphorbia atoto* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 32) | added |
| batflower | Polynesian arrowroot, *Tacca leontopetaloides* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 38) | added |
| seapurslane | Sea purslane, *Sesuvium portulacastrum* | all | sightings only (GBIF, Solomon Islands and Vanuatu 23, Caribbean 2044) | added |
| crestedtern | Greater crested tern, *Thalasseus bergii* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 863) | added |
| blacknapedtern | Black-naped tern, *Sterna sumatrana* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 268) | added |
| pacificswallow | Pacific swallow, *Hirundo javanica* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 48) | added |
| pacificpigeon | Pacific imperial pigeon, *Ducula pacifica* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 1277) | added |
| lorikeet | Coconut lorikeet, *Trichoglossus haematodus* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 3402) | added |
| turnstone | Ruddy turnstone, *Arenaria interpres* | all | sightings only (GBIF, Solomon Islands and Vanuatu 291, Caribbean 40295) | added |
| tattler | Wandering tattler, *Tringa incana* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 308) | added |
| whimbrel | Whimbrel, *Numenius phaeopus* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 359) | added |
| swamphen | Australasian swamphen, *Porphyrio melanotus* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 313) | added |
| pacificduck | Pacific black duck, *Anas superciliosa* | southseas | sightings only (GBIF, Solomon Islands and Vanuatu 428) | added |
| buttonwood | Buttonwood, *Conocarpus erectus* | caribbean | sightings only (GBIF, Caribbean 2162) | added |
| mahogany | West Indian mahogany, *Swietenia mahagoni* | caribbean | sightings only (GBIF, Caribbean 618) | added |
| baycedar | Bay cedar, *Suriana maritima* | caribbean | sightings only (GBIF, Caribbean 955) | added |
| sealavender | Sea lavender, *Heliotropium gnaphalodes* | caribbean | sightings only (GBIF, Caribbean 814) | added |
| buttonsage | Button sage, *Lantana involucrata* | caribbean | sightings only (GBIF, Caribbean 1612) | added |
| seaoxeye | Sea oxeye daisy, *Borrichia arborescens* | caribbean | sightings only (GBIF, Caribbean 539) | added |
| wildheliconia | Wild plantain, *Heliconia bihai* | caribbean | sightings only (GBIF, Caribbean 424) | added |
| porterweed | Blue porterweed, *Stachytarpheta jamaicensis* | caribbean | sightings only (GBIF, Caribbean 1130) | added |
| creepingoxeye | Creeping oxeye, *Sphagneticola trilobata* | caribbean | sightings only (GBIF, Caribbean 1336) | added |
| laughinggull | Laughing gull, *Leucophaeus atricilla* | caribbean | sightings only (GBIF, Caribbean 55785) | added |
| sandwichtern | Sandwich tern, *Thalasseus sandvicensis* | caribbean | sightings only (GBIF, Caribbean 22251) | added |
| whitecrownedpigeon | White-crowned pigeon, *Patagioenas leucocephala* | caribbean | sightings only (GBIF, Caribbean 48692) | added |
| caribbeanmartin | Caribbean martin, *Progne dominicensis* | caribbean | sightings only (GBIF, Caribbean 27142) | added |
| whiteibis | American white ibis, *Eudocimus albus* | caribbean | sightings only (GBIF, Caribbean 11402) | added |
| blackneckedstilt | Black-necked stilt, *Himantopus mexicanus* | caribbean | sightings only (GBIF, Caribbean 68189) | added |
| willet | Willet, *Tringa semipalmata* | caribbean | sightings only (GBIF, Caribbean 15117) | added |
| greatblue | Great blue heron, *Ardea herodias* | caribbean | sightings only (GBIF, Caribbean 37348) | added |
| snowyegret | Snowy egret, *Egretta thula* | caribbean | sightings only (GBIF, Caribbean 73079) | added |
| yellowcrowned | Yellow-crowned night heron, *Nyctanassa violacea* | caribbean | sightings only (GBIF, Caribbean 36715) | added |
| bahamapintail | White-cheeked pintail, *Anas bahamensis* | caribbean | sightings only (GBIF, Caribbean 34842) | added |

## mediterranean

Parts: `west` the western Mediterranean; `camargue` the Camargue, where the Rhône meets the sea; `east` the eastern Mediterranean.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| cypress | Italian cypress, *Cupressus sempervirens* | all | sightings only (GBIF 11099) | lives there |
| stonepine | Stone pine, *Pinus pinea* | all | sightings only (GBIF 150401) | lives there |
| olive | Olive, *Olea europaea* | all | sightings only (GBIF 185411) | lives there |
| holmoak | Holm oak, *Quercus ilex* | all | sightings only (GBIF 130451) | lives there |
| almond | Almond, *Prunus dulcis* | all | sightings only (GBIF 12602) | lives there |
| aleppopine | Aleppo pine, *Pinus halepensis* | all | sightings only (GBIF 382939) | lives there |
| corkoak | Cork oak, *Quercus suber* | west, camargue | Wikipedia; WCVP; GBIF 329010 | in those parts only |
| carob | Carob, *Ceratonia siliqua* | all | sightings only (GBIF 57968) | lives there |
| fig | Fig, *Ficus carica* | all | sightings only (GBIF 56420) | lives there |
| arbutus | Strawberry tree, *Arbutus unedo* | all | sightings only (GBIF 111669) | lives there |
| judas | Judas tree, *Cercis siliquastrum* | all | sightings only (GBIF 12551) | lives there |
| plane | Oriental plane, *Platanus orientalis* | all | WCVP: native to Italy and Sicily too | lives there; planted farther west |
| pomegranate | Pomegranate, *Punica granatum* | all | sightings only (GBIF 25310) | lives there |
| broom | Spanish broom, *Spartium junceum* | all | sightings only (GBIF 41158) | lives there |
| oleander | Oleander, *Nerium oleander* | all | sightings only (GBIF 70015) | lives there |
| myrtle | Myrtle, *Myrtus communis* | all | sightings only (GBIF 38831) | lives there |
| rockrose | Pink rock rose, *Cistus creticus* | all | sightings only (GBIF 12609) | lives there |
| mastic | Mastic, *Pistacia lentiscus* | all | sightings only (GBIF 245220) | lives there |
| rosemary | Rosemary, *Salvia rosmarinus* | all | sightings only (GBIF 373222) | lives there |
| treespurge | Tree spurge, *Euphorbia dendroides* | all | sightings only (GBIF 9304) | lives there |
| thatchgrass | Thatching grass, *Hyparrhenia hirta* | all | WCVP; GBIF 16363 | added |
| wildoat | Wild oat, *Avena sterilis* | all | sightings only (GBIF 22417) | lives there |
| reed | Common reed, *Phragmites australis* | all | sightings only (GBIF 42881) | lives there |
| giantreed | Giant reed, *Arundo donax* | all | sightings only (GBIF 51782) | lives there |
| lavender | Lavender, *Lavandula angustifolia* | west, camargue | WCVP; GBIF 28222 | in those parts only |
| poppy | Corn poppy, *Papaver rhoeas* | all | sightings only (GBIF 59676) | lives there |
| wildfennel | Giant fennel, *Ferula communis* | all | sightings only (GBIF 9781) | lives there |
| oxeye | Oxeye daisy, *Leucanthemum vulgare* | all | sightings only (GBIF 21303) | lives there |
| crowndaisy | Crown daisy, *Glebionis coronaria* | all | sightings only (GBIF 12034) | lives there |
| asphodel | Branched asphodel, *Asphodelus ramosus* | all | sightings only (GBIF 19145) | lives there |
| seadaffodil | Sea daffodil, *Pancratium maritimum* | all | sightings only (GBIF 21087) | lives there |
| thyme | Conehead thyme, *Thymbra capitata* | all | sightings only (GBIF 49203) | lives there |
| crownanemone | Crown anemone, *Anemone coronaria* | all | sightings only (GBIF 11912) | lives there |
| ivycyclamen | Ivy-leaved cyclamen, *Cyclamen hederifolium* | all | WCVP | added |
| seasquill | Sea squill, *Drimia maritima* | all | sightings only (GBIF 8146) | lives there |
| borage | Borage, *Borago officinalis* | all | sightings only (GBIF 36668) | lives there |
| daisy | Common daisy, *Bellis perennis* | all | sightings only (GBIF 37102) | lives there |
| plantain | Ribwort plantain, *Plantago lanceolata* | all | sightings only (GBIF 99339) | lives there |
| flamingo | Greater flamingo, *Phoenicopterus roseus* | all | sightings only (GBIF 310516) | lives there |
| yellowgull | Yellow-legged gull, *Larus michahellis* | all | sightings only (GBIF 988279) | lives there |
| swift | Common swift, *Apus apus* | all | sightings only (GBIF 525865) | lives there |
| whitestork | White stork, *Ciconia ciconia* | all | sightings only (GBIF 363202) | lives there |
| kite | Black kite, *Milvus migrans* | all | sightings only (GBIF 425682) | lives there |
| dolphin | Bottlenose dolphin, *Tursiops truncatus* | all | sightings only (GBIF 16318) | lives there |
| fallow | Fallow deer, *Dama dama* | all | sightings only (GBIF 65046) | lives there |
| boar | Wild boar, *Sus scrofa* | all | sightings only (GBIF 608285) | lives there |
| mouflon | Mouflon, *Ovis gmelini* | west, east | Wikipedia; GBIF 294 | in those parts only |
| griffon | Griffon vulture, *Gyps fulvus* | all | sightings only (GBIF 1004871) | lives there |
| eleonora | Eleonora's falcon, *Falco eleonorae* | all | sightings only (GBIF 25907) | lives there |
| beeeater | European bee-eater, *Merops apiaster* | all | sightings only (GBIF 351950) | lives there |
| shearwater | Scopoli's shearwater, *Calonectris diomedea* | all | sightings only (GBIF 34430) | lives there |
| cormorant | Great cormorant, *Phalacrocorax carbo* | all | sightings only (GBIF 619288) | lives there |
| littleegret | Little egret, *Egretta garzetta* | all | sightings only (GBIF 617675) | lives there |
| stilt | Black-winged stilt, *Himantopus himantopus* | all | sightings only (GBIF 309870) | lives there |
| glossyibis | Glossy ibis, *Plegadis falcinellus* | all | sightings only (GBIF 159815) | lives there |
| finwhale | Fin whale, *Balaenoptera physalus* | all | Wikipedia and a search's summary: the west, the Ionian Sea and off Greece; GBIF | lives there, rare in the east |
| mallard | Mallard, *Anas platyrhynchos* | all | sightings only (GBIF 947373) | lives there |
| craneflight | Common crane, *Grus grus* | all | sightings only (GBIF 178548) | lives there |
| barnowl | Western barn owl, *Tyto alba* | all | sightings only (GBIF 59845) | lives there |
| nightjar | European nightjar, *Caprimulgus europaeus* | all | sightings only (GBIF 53266) | lives there |
| pipistrelle | Common pipistrelle, *Pipistrellus pipistrellus* | all | sightings only (GBIF 330614) | lives there |
| nightheron | Black-crowned night heron, *Nycticorax nycticorax* | all | sightings only (GBIF 109223) | lives there |
| goldenwrack | Rainbow wrack, *Ericaria selaginoides* | west, camargue | a search's summary (the Atlantic, southern Spain, Sicily, Morocco, Algeria, Tunisia); GBIF 743 west, 1 east | in those parts only |
| feathwrack | Bushy wrack, *Cystoseira foeniculacea* | all | sightings only (GBIF 782) | lives there |
| violetfan | Violescent sea fan, *Paramuricea clavata* | all | sightings only (GBIF 7064) | lives there |
| whitefan | White sea fan, *Eunicella singularis* | all | sightings only (GBIF 4938) | lives there |
| stonysponge | Stony sponge, *Petrosia ficiformis* | all | sightings only (GBIF 4476) | lives there |
| cushioncoral | Cushion coral, *Cladocora caespitosa* | all | sightings only (GBIF 3755) | lives there |
| loggerhead | Loggerhead sea turtle, *Caretta caretta* | all | sightings only (GBIF 35638) | lives there |
| eaglemed | Common eagle ray, *Myliobatis aquila* | all | sightings only (GBIF 1673) | lives there |
| grouper | Dusky grouper, *Epinephelus marginatus* | all | sightings only (GBIF 13748) | lives there |
| friedegg | Fried egg jellyfish, *Cotylorhiza tuberculata* | all | sightings only (GBIF 4385) | lives there |
| amberjack | Greater amberjack, *Seriola dumerili* | all | sightings only (GBIF 1387) | lives there |
| salema | Salema, *Sarpa salpa* | all | sightings only (GBIF 16836) | lives there |
| bogue | Bogue, *Boops boops* | all | sightings only (GBIF 9524) | lives there |
| damselmed | Mediterranean damselfish, *Chromis chromis* | all | sightings only (GBIF 18344) | lives there |
| saddled | Saddled bream, *Oblada melanura* | all | sightings only (GBIF 10159) | lives there |
| dentex | Common dentex, *Dentex dentex* | all | sightings only (GBIF 4317) | lives there |
| yellowmouth | Yellowmouth barracuda, *Sphyraena viridensis* | all | sightings only (GBIF 2756) | lives there |
| twobanded | Two-banded sea bream, *Diplodus vulgaris* | all | sightings only (GBIF 17541) | lives there |
| seaperch | Swallowtail sea perch, *Anthias anthias* | all | sightings only (GBIF 5108) | lives there |
| brownmeagre | Brown meagre, *Sciaena umbra* | all | sightings only (GBIF 4343) | lives there |
| redmullet | Striped red mullet, *Mullus surmuletus* | all | sightings only (GBIF 13595) | lives there |
| ornatewrasse | Ornate wrasse, *Thalassoma pavo* | all | sightings only (GBIF 14187) | lives there |
| rainbowwrasse | Mediterranean rainbow wrasse, *Coris julis* | all | sightings only (GBIF 19869) | lives there |
| peacockwrasse | East Atlantic peacock wrasse, *Symphodus tinca* | all | sightings only (GBIF 11166) | lives there |
| paintedcomber | Painted comber, *Serranus scriba* | all | sightings only (GBIF 16326) | lives there |
| whitebream | White sea bream, *Diplodus sargus* | all | sightings only (GBIF 14743) | lives there |
| gilthead | Gilthead sea bream, *Sparus aurata* | all | sightings only (GBIF 6310) | lives there |
| goldengrouper | Golden grouper, *Epinephelus costae* | all | sightings only (GBIF 1629) | lives there |
| medcuttle | Common cuttlefish, *Sepia officinalis* | all | sightings only (GBIF 8670) | lives there |
| seabass | European sea bass, *Dicentrarchus labrax* | all | sightings only (GBIF 4282) | lives there |
| stingraymed | Common stingray, *Dasyatis pastinaca* | all | sightings only (GBIF 1386) | lives there |
| posidonia | Neptune grass, *Posidonia oceanica* | all | sightings only (GBIF 30558) | lives there |
| corallinerock | Coralline rock, *Lithophyllum stictiforme* | all | sightings only (GBIF 3609) | lives there |
| yellowfan | Yellow sea fan, *Eunicella cavolini* | all | sightings only (GBIF 6871) | lives there |
| redcoral | Precious red coral, *Corallium rubrum* | all | sightings only (GBIF 5411) | lives there |
| antlersponge | Common antler sponge, *Axinella polypoides* | all | sightings only (GBIF 3155) | lives there |
| bathsponge | Bath sponge, *Spongia officinalis* | all | sightings only (GBIF 1467) | lives there |
| goldentube | Golden sponge, *Aplysina aerophoba* | all | sightings only (GBIF 4221) | lives there |
| snakelocks | Snakelocks anemone, *Anemonia viridis* | all | sightings only (GBIF 8649) | lives there |
| spiralworm | Spiral fan worm, *Sabella spallanzanii* | all | sightings only (GBIF 5997) | lives there |
| penshell | Rough pen shell, *Pinna rudis* | all | Wikipedia; GBIF 1017 | added, for the noble pen shell |
| peacockstail | Peacock's tail, *Padina pavonica* | all | sightings only (GBIF 7571) | lives there |
| redrockweed | Red encrusting alga, *Peyssonnelia squamaria* | all | sightings only (GBIF 6272) | lives there |
| yellowzoanthid | Yellow cluster anemone, *Parazoanthus axinellae* | all | sightings only (GBIF 7964) | lives there |
| purpleurchinmed | Purple stony urchin, *Paracentrotus lividus* | all | sightings only (GBIF 7832) | lives there |
| redseastar | Mediterranean red sea star, *Echinaster sepositus* | all | sightings only (GBIF 11311) | lives there |
| purplestar | Purple sea star, *Ophidiaster ophidianus* | all | sightings only (GBIF 1208) | lives there |
| longspine | Long-spined sea urchin, *Centrostephanus longispinus* | all | sightings only (GBIF 2005) | lives there |
| camargue | Camargue horse, *Equus ferus caballus* | camargue | Wikipedia; GBIF 1080 | in that part only |
| datepalm | Cretan date palm, *Phoenix theophrasti* | east | Wikipedia; WCVP; GBIF 250 | in that part only |
| cyclamen | Greek cyclamen, *Cyclamen graecum* | east | WCVP; GBIF 1205 | in that part only |
| krikri | Wild goat, *Capra aegagrus* | east | Wikipedia; GBIF 370 | in that part only |
| goldenjackal | Golden jackal, *Canis aureus* | east | Wikipedia; GBIF 12974 | in that part only |
| monkseal | Mediterranean monk seal, *Monachus monachus* | east | Wikipedia; GBIF 285 | in that part only |
| medshorecrab | Mediterranean shore crab, *Carcinus aestuarii* | all | sightings only (GBIF 1476) | lives there (step 57) |
| sanderling | Sanderling, *Calidris alba* | all | sightings only (GBIF 22800) | lives there, spring and autumn (step 57) |
| redleg | Red-legged partridge, *Alectoris rufa* | west, camargue | sightings only (GBIF west 99113, east 117) | added |
| chukar | Chukar, *Alectoris chukar* | east | sightings only (GBIF west 161, east 12710) | added |
| housemartin | Western house martin, *Delichon urbicum* | all | sightings only (GBIF west 194386, east 30734) | added |
| goldfinch | European goldfinch, *Carduelis carduelis* | all | sightings only (GBIF west 492523, east 47748) | added |
| jackdaw | Western jackdaw, *Coloeus monedula* | all | sightings only (GBIF west 181385, east 20214) | added |
| kestrel | Common kestrel, *Falco tinnunculus* | all | sightings only (GBIF west 337669, east 41940) | added |
| blackheadedgull | Black-headed gull, *Chroicocephalus ridibundus* | all | sightings only (GBIF west 284680, east 17622) | added |
| commontern | Common tern, *Sterna hirundo* | all | sightings only (GBIF west 63588, east 8276) | added |
| swallow | Barn swallow, *Hirundo rustica* | all | sightings only (GBIF west 657445, east 65519) | added |
| starling | Common starling, *Sturnus vulgaris* | all | sightings only (GBIF west 382917, east 16637) | added |
| redshank | Common redshank, *Tringa totanus* | all | sightings only (GBIF west 66920, east 8973) | added |
| piedavocet | Pied avocet, *Recurvirostra avosetta* | all | sightings only (GBIF west 77313, east 5784) | added |
| squacco | Squacco heron, *Ardeola ralloides* | all | sightings only (GBIF west 41499, east 12359) | added |
| purpleheron | Purple heron, *Ardea purpurea* | all | sightings only (GBIF west 63590, east 9420) | added |
| heron | Grey heron, *Ardea cinerea* | all | sightings only (GBIF west 335129, east 31171) | added |
| pochard | Red-crested pochard, *Netta rufina* | all | sightings only (GBIF west 58507, east 2066) | added |
| greenwinged | Eurasian teal, *Anas crecca* | all | sightings only (GBIF west 96761, east 9238) | added |
| coot | Eurasian coot, *Fulica atra* | all | sightings only (GBIF west 206181, east 21495) | added |
| grebe | Great crested grebe, *Podiceps cristatus* | all | sightings only (GBIF west 114832, east 9543) | added |
| rabbit | European rabbit, *Oryctolagus cuniculus* | west, camargue | sightings only (GBIF west 53301, east 57) | added |

## desert

Parts: `sonora` the Sonoran Desert; `baja` Baja California. Since 2026-12-22 `sonora` is inland and `baja` alone has the sea: what needs the sea is in `baja` only, whatever the column of parts says.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| saguaro | Saguaro, *Carnegiea gigantea* | sonora | Wikipedia; WCVP; GBIF 55767 | in that part only |
| organpipe | Organ pipe cactus, *Stenocereus thurberi* | all | sightings only (GBIF 10646) | lives there |
| ocotillo | Ocotillo, *Fouquieria splendens* | all | sightings only (GBIF 33095) | lives there |
| paloverde | Blue palo verde, *Parkinsonia florida* | all | sightings only (GBIF 6760) | lives there |
| mesquite | Velvet mesquite, *Prosopis velutina* | all | sightings only (GBIF 5975) | lives there |
| ironwood | Desert ironwood, *Olneya tesota* | all | sightings only (GBIF 9752) | lives there |
| cardon | CardÃ³n, *Pachycereus pringlei* | all | Wikipedia; GBIF 11404 | lives there |
| desertwillow | Desert willow, *Chilopsis linearis* | all | sightings only (GBIF 5103) | lives there |
| elephanttree | Elephant tree, *Bursera microphylla* | all | sightings only (GBIF 6716) | lives there |
| senita | Senita cactus, *Lophocereus schottii* | all | sightings only (GBIF 6981) | lives there |
| creosote | Creosote bush, *Larrea tridentata* | all | sightings only (GBIF 53546) | lives there |
| brittlebush | Brittlebush, *Encelia farinosa* | all | sightings only (GBIF 30489) | lives there |
| jojoba | Jojoba, *Simmondsia chinensis* | all | sightings only (GBIF 13427) | lives there |
| cholla | Teddy bear cholla, *Cylindropuntia bigelovii* | all | sightings only (GBIF 18401) | lives there |
| pricklypear | Engelmann's prickly pear, *Opuntia engelmannii* | all | sightings only (GBIF 4887) | lives there |
| chuparosa | Chuparosa, *Justicia californica* | all | sightings only (GBIF 8919) | lives there |
| fairyduster | Fairy duster, *Calliandra eriophylla* | all | sightings only (GBIF 5273) | lives there |
| barrelcactus | Fishhook barrel cactus, *Ferocactus wislizeni* | all | sightings only (GBIF 25670) | lives there |
| bunchgrass | Big galleta, *Hilaria rigida* | all | sightings only (GBIF 2751) | lives there |
| bushmuhly | Bush muhly, *Muhlenbergia porteri* | all | sightings only (GBIF 480) | lives there |
| marigold | Desert marigold, *Baileya multiradiata* | all | sightings only (GBIF 2986) | lives there |
| desertlupine | Coulter's lupine, *Lupinus sparsiflorus* | all | sightings only (GBIF 6033) | lives there |
| goldpoppy | Mexican gold poppy, *Eschscholzia californica* | all | sightings only (GBIF 8434) | lives there |
| sandverbena | Desert sand verbena, *Abronia villosa* | all | sightings only (GBIF 7959) | lives there |
| duneprimrose | Dune evening primrose, *Oenothera deltoides* | all | sightings only (GBIF 4087) | lives there |
| owlsclover | Owl's clover, *Castilleja exserta* | all | sightings only (GBIF 4364) | lives there |
| globemallow | Desert globemallow, *Sphaeralcea ambigua* | all | sightings only (GBIF 8984) | lives there |
| penstemon | Parry's penstemon, *Penstemon parryi* | sonora | WCVP; GBIF 2232 | in that part only |
| chicory | Desert chicory, *Rafinesquia neomexicana* | all | sightings only (GBIF 5000) | lives there |
| bighorn | Desert bighorn sheep, *Ovis canadensis nelsoni* | all | sightings only (GBIF 2151) | lives there |
| muledeer | Mule deer, *Odocoileus hemionus* | all | sightings only (GBIF 8192) | lives there |
| coyote | Coyote, *Canis latrans* | all | sightings only (GBIF 12328) | lives there |
| turkeyvulture | Turkey vulture, *Cathartes aura* | all | sightings only (GBIF 735540) | lives there |
| pelican | Brown pelican, *Pelecanus occidentalis* | all | sightings only (GBIF 90328) | lives there |
| finwhale | Fin whale, *Balaenoptera physalus* | all | Wikipedia (stays in the Gulf all year); GBIF 1613 | added, for the grey whale |
| hawk | Harris's hawk, *Parabuteo unicinctus* | all | sightings only (GBIF 59861) | lives there |
| egret | Great egret, *Ardea alba* | all | sightings only (GBIF 249117) | lives there |
| javelina | Collared peccary, *Dicotyles tajacu* | all | sightings only (GBIF 5496) | lives there |
| pronghorn | Pronghorn, *Antilocapra americana* | all | sightings only (GBIF 2039) | lives there |
| kitfox | Kit fox, *Vulpes macrotis* | all | sightings only (GBIF 590) | lives there |
| jackrabbit | Black-tailed jackrabbit, *Lepus californicus* | all | sightings only (GBIF 6387) | lives there |
| bobcat | Bobcat, *Lynx rufus* | all | sightings only (GBIF 6583) | lives there |
| roadrunner | Greater roadrunner, *Geococcyx californianus* | all | sightings only (GBIF 258104) | lives there |
| whitewingeddove | White-winged dove, *Zenaida asiatica* | all | sightings only (GBIF 867514) | lives there |
| redtail | Red-tailed hawk, *Buteo jamaicensis* | all | sightings only (GBIF 586368) | lives there |
| heermann | Heermann's gull, *Larus heermanni* | all | sightings only (GBIF 35882) | lives there |
| bluefooted | Blue-footed booby, *Sula nebouxii* | all | sightings only (GBIF 16580) | lives there |
| frigatebird | Magnificent frigatebird, *Fregata magnificens* | all | sightings only (GBIF 39796) | lives there |
| greatblue | Great blue heron, *Ardea herodias* | all | sightings only (GBIF 314193) | lives there |
| reddishegret | Reddish egret, *Egretta rufescens* | all | sightings only (GBIF 30810) | lives there |
| osprey | Osprey, *Pandion haliaetus* | all | sightings only (GBIF 114547) | lives there |
| dolphin | Bottlenose dolphin, *Tursiops truncatus* | all | sightings only (GBIF 4501) | lives there |
| ambarnowl | American barn owl, *Tyto furcata* | all | sightings only (GBIF 16570) | lives there |
| lessernighthawk | Lesser nighthawk, *Chordeiles acutipennis* | all | sightings only (GBIF 51079) | lives there |
| freetail | Mexican free-tailed bat, *Tadarida brasiliensis* | all | sightings only (GBIF 221) | lives there |
| gulfweed | Gulf sargassum, *Sargassum sinicola* | all | Sargassum sinicola, La Paz; GBIF 1144 | lives there; open: in summer little of it stands |
| elegantcoral | Elegant cauliflower coral, *Pocillopora elegans* | all | sightings only (GBIF 38) | lives there |
| panamicporites | Panamic lobe coral, *Porites panamensis* | all | sightings only (GBIF 532) | lives there |
| gardinercoral | Giant pavona coral, *Pavona gigantea* | all | sightings only (GBIF 146) | lives there |
| pacificfan | Panamic sea fan, *Pacifigorgia agassizii* | all | sightings only (GBIF 39) | lives there |
| whitegorgonian | White gorgonian, *Leptogorgia alba* | all | sightings only (GBIF 28) | lives there |
| browngorgonian | Yellow-polyp gorgonian, *Muricea austera* | all | sightings only (GBIF 15) | lives there |
| sealion | California sea lion, *Zalophus californianus* | all | sightings only (GBIF 3503) | lives there |
| greenturtle | Green sea turtle, *Chelonia mydas* | all | sightings only (GBIF 965) | lives there |
| oceanicmanta | Giant oceanic manta ray, *Mobula birostris* | all | sightings only (GBIF 65) | lives there |
| cownose | Golden cownose ray, *Rhinoptera steindachneri* | all | sightings only (GBIF 425) | lives there |
| goldengroup | Gulf grouper, *Mycteroperca jordani* | all | sightings only (GBIF 156) | lives there |
| yellowtailsurgeon | Yellowtail surgeonfish, *Prionurus punctatus* | all | sightings only (GBIF 91) | lives there |
| panamicsergeant | Panamic sergeant major, *Abudefduf troschelii* | all | sightings only (GBIF 1215) | lives there |
| trevally | Bigeye trevally, *Caranx sexfasciatus* | all | sightings only (GBIF 222) | lives there |
| scissortail | Scissortail chromis, *Azurina atrilobata* | all | sightings only (GBIF 409) | lives there |
| bumpparrot | Bumphead parrotfish, *Scarus perrico* | all | sightings only (GBIF 167) | lives there |
| moorishidol | Moorish idol, *Zanclus cornutus* | all | sightings only (GBIF 252) | lives there |
| panamicporkfish | Panamic porkfish, *Anisotremus taeniatus* | all | sightings only (GBIF 118) | lives there |
| cortezrainbow | Cortez rainbow wrasse, *Thalassoma lucasanum* | all | sightings only (GBIF 984) | lives there |
| yellowsnapper | Yellow snapper, *Lutjanus argentiventris* | all | sightings only (GBIF 803) | lives there |
| barberfish | Barberfish, *Johnrandallia nigrirostris* | all | sightings only (GBIF 398) | lives there |
| munkray | Munk's devil ray, *Mobula munkiana* | all | M. munkiana study; GBIF 177 | lives there |
| kingangel | King angelfish, *Holacanthus passer* | all | sightings only (GBIF 859) | lives there |
| cortezangel | Cortez angelfish, *Pomacanthus zonipectus* | all | sightings only (GBIF 388) | lives there |
| giantdamsel | Giant damselfish, *Microspathodon dorsalis* | all | sightings only (GBIF 494) | lives there |
| mexicanhogfish | Mexican hogfish, *Bodianus diplotaenia* | all | sightings only (GBIF 617) | lives there |
| leopardgrouper | Leopard grouper, *Mycteroperca rosacea* | all | sightings only (GBIF 833) | lives there |
| hawksbill | Hawksbill turtle, *Eretmochelys imbricata* | all | sightings only (GBIF 110) | lives there |
| roundstingray | Bullseye round stingray, *Urobatis concentricus* | all | sightings only (GBIF 178) | lives there |
| yellowblack | Galapagos black coral, *Antipathes galapagensis* | all | SeaLifeBase A. galapagensis; GBIF 36 | lives there |
| orangecup | Orange cup coral, *Tubastraea coccinea* | all | sightings only (GBIF 128) | lives there |
| tanstar | Tan sea star, *Phataria unifascialis* | all | sightings only (GBIF 594) | lives there |
| panamicstar | Panamic cushion star, *Pentaceraster cumingi* | all | sightings only (GBIF 560) | lives there |
| chocolatestar | Chocolate chip star, *Nidorellia armata* | all | sightings only (GBIF 242) | lives there |
| pencilurchin | Slate pencil urchin, *Eucidaris thouarsii* | all | sightings only (GBIF 576) | lives there |
| crownurchin | Crowned urchin, *Centrostephanus coronatus* | all | sightings only (GBIF 204) | lives there |
| rhodolith | Rhodolith, *Lithophyllum margaritae* | all | sightings only (GBIF 126) | lives there |
| boojum | Boojum tree, *Fouquieria columnaris* | baja | Wikipedia; WCVP; GBIF 2844 | in that part only |
| fanpalm | California fan palm, *Washingtonia filifera* | baja | Wikipedia; WCVP; GBIF 4773 | in that part only |
| mexicanfiddler | Mexican fiddler crab, *Leptuca crenulata* | all | sightings only (GBIF 153) | lives there (step 57) |
| sanderling | Sanderling, *Calidris alba* | all | sightings only (GBIF 3900) | lives there, spring (step 57) |
| bursage | White bursage, *Ambrosia dumosa* | all | sightings only (GBIF Sonora 639, Baja 215) | added |
| soaptree | Soaptree yucca, *Yucca elata* | sonora | sightings only (GBIF Sonora 6746, Baja 5) | added |
| datilillo | Datilillo, *Yucca valida* | baja | sightings only (GBIF Sonora 33, Baja 786) | added |
| summerpoppy | Summer poppy, *Kallstroemia grandiflora* | all | sightings only (GBIF Sonora 2376, Baja 352) | added |
| sacreddatura | Sacred datura, *Datura wrightii* | all | sightings only (GBIF Sonora 2432, Baja 136) | added |
| chinchweed | Chinchweed, *Pectis papposa* | all | sightings only (GBIF Sonora 1156, Baja 454) | added |
| desertzinnia | Desert zinnia, *Zinnia acerosa* | all | sightings only (GBIF Sonora 1385, Baja 27) | added |
| desertsenna | Desert senna, *Senna covesii* | all | sightings only (GBIF Sonora 3628, Baja 344) | added |
| gambelquail | Gambel's quail, *Callipepla gambelii* | sonora | sightings only (GBIF Sonora 410049, Baja 2765) | added |
| californiaquail | California quail, *Callipepla californica* | baja | sightings only (GBIF Sonora 19, Baja 10569) | added |
| whitethroated | White-throated swift, *Aeronautes saxatalis* | all | sightings only (GBIF Sonora 34398, Baja 776) | added |
| violetgreen | Violet-green swallow, *Tachycineta thalassina* | all | sightings only (GBIF Sonora 45775, Baja 5356) | added |
| mourningdove | Mourning dove, *Zenaida macroura* | all | sightings only (GBIF Sonora 842831, Baja 12782) | added |
| raven | Common raven, *Corvus corax* | all | sightings only (GBIF Sonora 380686, Baja 15265) | added |
| yellowfooted | Yellow-footed gull, *Larus livens* | baja | sightings only (GBIF Sonora 1980, Baja 18551) | added |
| eleganttern | Elegant tern, *Thalasseus elegans* | baja | sightings only (GBIF Sonora 1197, Baja 5131) | added |
| brownbooby | Brown booby, *Sula leucogaster* | baja | sightings only (GBIF Sonora 85, Baja 148) | added |
| snowyegret | Snowy egret, *Egretta thula* | baja | sightings only (GBIF Sonora 82122, Baja 20794) | added |
| willet | Willet, *Tringa semipalmata* | baja | sightings only (GBIF Sonora 6108, Baja 15722) | added |
| godwit | Marbled godwit, *Limosa fedoa* | baja | sightings only (GBIF Sonora 2993, Baja 11828) | added |
| longbilled | Long-billed curlew, *Numenius americanus* | baja | sightings only (GBIF Sonora 9650, Baja 10996) | added |
| americanoystercatcher | American oystercatcher, *Haematopus palliatus* | baja | sightings only (GBIF Sonora 1174, Baja 8216) | added |
| cottontail | Desert cottontail, *Sylvilagus audubonii* | all | sightings only (GBIF Sonora 7072, Baja 420) | added |

## tundra

Parts: `canada` Arctic Canada; `greenland` Greenland; `svalbard` Svalbard.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| dwarfbirch | Dwarf birch, *Betula nana* | all | WCVP; GBIF 1873 | lives there |
| arcticwillow | Arctic willow, *Salix arctica* | canada, greenland | WCVP; GBIF 3584 | in those parts only |
| crowberry | Crowberry, *Empetrum nigrum* | all | sightings only (GBIF 1612) | lives there |
| rosebay | Lapland rosebay, *Rhododendron lapponicum* | canada, greenland | WCVP; GBIF 807 | in those parts only |
| bellheather | Arctic bell-heather, *Cassiope tetragona* | all | sightings only (GBIF 4542) | lives there |
| bearberry | Alpine bearberry, *Arctous alpina* | canada, greenland | WCVP; GBIF 1252 | in those parts only |
| bogbilberry | Bog bilberry, *Vaccinium uliginosum* | all | WCVP; GBIF 2756 | lives there |
| sedge | Bigelow's sedge, *Carex bigelowii* | all | sightings only (GBIF 2573) | lives there |
| arcticgrass | Arctic bluegrass, *Poa arctica* | all | sightings only (GBIF 3266) | lives there |
| cottongrass | Cotton grass, *Eriophorum angustifolium* | canada, greenland | WCVP; GBIF 1846 | in those parts only |
| scheuchzer | Scheuchzer's cotton grass, *Eriophorum scheuchzeri* | all | WCVP; GBIF, Canada 107, Greenland 440, Svalbard 553 | added |
| saxifrage | Purple saxifrage, *Saxifraga oppositifolia* | all | sightings only (GBIF 5540) | lives there |
| arcticpoppy | Arctic poppy, *Papaver radicatum* | all | sightings only (GBIF 2730) | lives there |
| mosscampion | Moss campion, *Silene acaulis* | all | sightings only (GBIF 3123) | lives there |
| arcticavens | Entire-leaved avens, *Dryas integrifolia* | canada, greenland | Wikipedia; WCVP; GBIF, Canada 1413, Greenland 312 | added |
| arcticlupine | Arctic lupine, *Lupinus arcticus* | canada | WCVP; GBIF 587 | in that part only |
| lousewort | Woolly lousewort, *Pedicularis lanata* | canada, greenland | WCVP; GBIF 909 | in those parts only |
| riverbeauty | River beauty, *Chamaenerion latifolium* | canada, greenland | Wikipedia; GBIF 2260 | in those parts only |
| reindeerlichen | Reindeer lichen, *Cladonia rangiferina* | all | sightings only (GBIF 554) | lives there |
| bistort | Alpine bistort, *Bistorta vivipara* | all | sightings only (GBIF 3816) | lives there |
| fringemoss | Woolly fringe-moss, *Racomitrium lanuginosum* | all | sightings only (GBIF 1213) | lives there |
| dwarfwillow | Dwarf willow, *Salix herbacea* | all | WCVP; GBIF 923 | lives there |
| caribou | Caribou, *Rangifer tarandus* | canada, greenland | Wikipedia; GBIF 6053 | in those parts only |
| muskox | Muskox, *Ovibos moschatus* | canada, greenland | Wikipedia; GBIF 1279 | in those parts only |
| polarbear | Polar bear, *Ursus maritimus* | all | sightings only (GBIF 3805) | lives there |
| arcticfox | Arctic fox, *Vulpes lagopus* | all | sightings only (GBIF 3975) | lives there |
| snowgoose | Snow goose, *Anser caerulescens* | canada, greenland | Wikipedia; GBIF 10579 | in those parts only |
| tern | Arctic tern, *Sterna paradisaea* | all | sightings only (GBIF 36628) | lives there |
| beluga | Beluga, *Delphinapterus leucas* | all | sightings only (GBIF 5982) | lives there |
| bowhead | Bowhead whale, *Balaena mysticetus* | all | sightings only (GBIF 9591) | lives there |
| eider | Common eider, *Somateria mollissima* | all | sightings only (GBIF 40068) | lives there |
| raven | Common raven, *Corvus corax* | canada, greenland | Wikipedia; GBIF 20242 | in those parts only |
| arctichare | Arctic hare, *Lepus arcticus* | canada, greenland | Wikipedia; GBIF 501 | in those parts only |
| arcticwolf | Arctic wolf, *Canis lupus arctos* | canada, greenland | Wikipedia; GBIF 37 | in those parts only |
| snowyowl | Snowy owl, *Bubo scandiacus* | all | Wikipedia; GBIF 1993 | lives there; open: rare in Svalbard |
| gyrfalcon | Gyrfalcon, *Falco rusticolus* | all | Wikipedia; GBIF 674 | lives there; open: rare in Svalbard |
| tundraswan | Tundra swan, *Cygnus columbianus* | canada | Wikipedia; GBIF 46603 | in that part only |
| kingeider | King eider, *Somateria spectabilis* | all | sightings only (GBIF 37473) | lives there |
| longtail | Long-tailed duck, *Clangula hyemalis* | all | sightings only (GBIF 55860) | lives there |
| redthroated | Red-throated loon, *Gavia stellata* | all | sightings only (GBIF 22928) | lives there |
| sandhill | Sandhill crane, *Antigone canadensis* | canada | Wikipedia; GBIF 8508 | in that part only |
| jaeger | Long-tailed jaeger, *Stercorarius longicaudus* | all | Wikipedia; GBIF 15739 | lives there |
| snowbunting | Snow bunting, *Plectrophenax nivalis* | all | sightings only (GBIF 34636) | lives there |
| brant | Brant goose, *Branta bernicla* | all | sightings only (GBIF 18202) | lives there |
| narwhal | Narwhal, *Monodon monoceros* | all | Wikipedia; GBIF 319 | lives there |
| glaucous | Glaucous gull, *Larus hyperboreus* | all | sightings only (GBIF 73918) | lives there |
| dunlin | Dunlin, *Calidris alpina* | all | sightings only (GBIF 16782) | lives there |
| sandhillflight | Sandhill crane, *Antigone canadensis* | canada | Wikipedia; GBIF 8508 | in that part only |
| avens | Mountain avens, *Dryas octopetala* | greenland, svalbard | WCVP; GBIF 4058 | in those parts only |
| pinkfoot | Pink-footed goose, *Anser brachyrhynchus* | greenland, svalbard | Wikipedia; GBIF, Greenland 650, Svalbard 8933 | added |
| barnacle | Barnacle goose, *Branta leucopsis* | greenland, svalbard | Wikipedia; GBIF, Greenland 582, Svalbard 13527 | added |
| reindeer | Reindeer, *Rangifer tarandus* | svalbard | Wikipedia; GBIF, Svalbard 3568 | added |
| mountainsorrel | Mountain sorrel, *Oxyria digyna* | all | sightings only (GBIF Canada 726, Greenland 2081, Svalbard 1388) | added |
| tuftedsaxifrage | Tufted saxifrage, *Saxifraga caespitosa* | all | sightings only (GBIF Canada 5677, Greenland 7690, Svalbard 9588) | added |
| marshsaxifrage | Marsh saxifrage, *Saxifraga hirculus* | all | sightings only (GBIF Canada 456, Greenland 411, Svalbard 975) | added |
| alpinemouseear | Alpine mouse-ear, *Cerastium alpinum* | all | sightings only (GBIF Canada 216, Greenland 2007, Svalbard 74) | added |
| arcticarnica | Narrow-leaved arnica, *Arnica angustifolia* | all | sightings only (GBIF Canada 261, Greenland 361, Svalbard 124) | added |
| rockptarmigan | Rock ptarmigan, *Lagopus muta* | all | sightings only (GBIF Canada 2125, Greenland 8304, Svalbard 3565) | added |
| snowptarmigan | Rock ptarmigan in winter, *Lagopus muta* | all | sightings only (GBIF Canada 2125, Greenland 8304, Svalbard 3565) | added |
| longspur | Lapland longspur, *Calcarius lapponicus* | canada, greenland | sightings only (GBIF Canada 7466, Greenland 2462, Svalbard 112) | added |
| kittiwake | Black-legged kittiwake, *Rissa tridactyla* | all | sightings only (GBIF Canada 5334, Greenland 22894, Svalbard 13102) | added |
| fulmar | Northern fulmar, *Fulmarus glacialis* | all | sightings only (GBIF Canada 9038, Greenland 31788, Svalbard 10686) | added |
| littleauk | Little auk, *Alle alle* | all | sightings only (GBIF Canada 4855, Greenland 4329, Svalbard 7683) | added |
| brunnich | Thick-billed murre, *Uria lomvia* | all | sightings only (GBIF Canada 5401, Greenland 5408, Svalbard 8635) | added |
| blackguillemot | Black guillemot, *Cepphus grylle* | all | sightings only (GBIF Canada 2172, Greenland 14661, Svalbard 13739) | added |
| turnstone | Ruddy turnstone, *Arenaria interpres* | all | sightings only (GBIF Canada 1032, Greenland 10480, Svalbard 1249) | added |
| purplesandpiper | Purple sandpiper, *Calidris maritima* | all | sightings only (GBIF Canada 443, Greenland 7688, Svalbard 12909) | added |
| ringedplover | Common ringed plover, *Charadrius hiaticula* | all | sightings only (GBIF Canada 605, Greenland 11633, Svalbard 5128) | added |
| americangoldenplover | American golden plover, *Pluvialis dominica* | canada | sightings only (GBIF Canada 3545, Greenland 149, Svalbard 5) | added |
| redphalarope | Red phalarope, *Phalaropus fulicarius* | all | sightings only (GBIF Canada 1905, Greenland 633, Svalbard 4838) | added |

## japan

Parts: `hokkaido` Hokkaido, in the north of Japan; `honshu` Honshu, in Japan; `kyushu` Kyushu, in the south of Japan; `sado` Sado, the island of the crested ibis.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| maple | Japanese maple, *Acer palmatum* | all | WCVP; GBIF 2315 | lives there |
| katsura | Katsura, *Cercidiphyllum japonicum* | all | WCVP; GBIF 1148 | lives there |
| sargentcherry | Sargent's cherry, *Prunus sargentii* | hokkaido, honshu, sado | Wikipedia; WCVP; GBIF 2569 | added |
| kobus | Kobushi magnolia, *Magnolia kobus* | all | WCVP; GBIF 1686 | lives there |
| whitebirch | Japanese white birch, *Betula platyphylla* | hokkaido, honshu | WCVP; GBIF 1938 | in those parts only |
| jbeech | Japanese beech, *Fagus crenata* | all | WCVP; GBIF 15957 | lives there; open: on Sado |
| mizunara | Mizunara oak, *Quercus crispula* | all | Wikipedia; GBIF 13027 | added |
| ezomatsu | Jezo spruce, *Picea jezoensis* | hokkaido | Wikipedia; WCVP; GBIF 1558 | added |
| todomatsu | Sakhalin fir, *Abies sachalinensis* | hokkaido | Wikipedia; WCVP; GBIF 948 | added |
| azalea | Torch azalea, *Rhododendron kaempferi* | all | WCVP; Wikipedia; GBIF 1730 | added, for the garden azalea |
| kerria | Kerria, *Kerria japonica* | all | WCVP; GBIF 921 | lives there |
| bushclover | Bush clover, *Lespedeza bicolor* | all | WCVP; GBIF 629 | lives there |
| grass | Meadow grass, *Poa pratensis* | all | WCVP; GBIF 261 | lives there |
| sasa | Kuma bamboo grass, *Sasa veitchii* | all | WCVP; Hokkaido Univ. plant page (a search's summary); GBIF 112 | lives there |
| reed | Common reed, *Phragmites australis* | all | WCVP; GBIF 1628 | lives there |
| iris | Japanese iris, *Iris ensata* | all | WCVP; GBIF 361 | lives there |
| susuki | Japanese silver grass, *Miscanthus sinensis* | all | WCVP; GBIF 2452 | lives there |
| nanohana | Field mustard, *Brassica rapa* | all | WCVP; GBIF 62 | lives there |
| kikyo | Balloon flower, *Platycodon grandiflorus* | all | WCVP; GBIF 187 | lives there |
| katakuri | Katakuri, *Erythronium japonicum* | hokkaido, honshu, sado | WCVP; GBIF 336 | in those parts only |
| jprimrose | Japanese primrose, *Primula japonica* | hokkaido, honshu, sado | WCVP; GBIF 127 | in those parts only |
| ominaeshi | Golden lace, *Patrinia scabiosifolia* | all | WCVP; GBIF 133 | lives there |
| kisuge | Nikko daylily, *Hemerocallis esculenta* | hokkaido, honshu, sado | WCVP; GBIF 210 | in those parts only |
| mizubasho | Asian skunk cabbage, *Lysichiton camtschatcensis* | hokkaido, honshu, sado | WCVP; Hokkaido Univ. plant page (a search's summary); GBIF 484 | in those parts only |
| haircap | Common haircap moss, *Polytrichum commune* | all | sightings only (GBIF 8) | lives there |
| woodmoss | Glittering wood-moss, *Hylocomium splendens* | all | sightings only (GBIF 50) | lives there |
| woodsorrel | Wood sorrel, *Oxalis acetosella* | all | WCVP; GBIF 266 | lives there |
| redcrowned | Red-crowned crane, *Grus japonensis* | hokkaido | Japan Gov Online cranes / MLIT (a search's summary); GBIF 3633 | in that part only |
| sika | Sika deer, *Cervus nippon* | hokkaido, honshu, kyushu | Wikipedia; GBIF 4339 | in those parts only |
| whooper | Whooper swan, *Cygnus cygnus* | hokkaido, honshu, sado | sightings only (GBIF 12787) | in those parts only; open: a few come as far as Kyushu |
| mandarin | Mandarin duck, *Aix galericulata* | all | sightings only (GBIF 12471) | lives there |
| kite | Black kite, *Milvus migrans* | all | sightings only (GBIF 73049) | lives there |
| egret | Great egret, *Ardea alba* | all | sightings only (GBIF 61650) | lives there |
| heron | Grey heron, *Ardea cinerea* | all | sightings only (GBIF 103300) | lives there |
| redfox | Red fox, *Vulpes vulpes* | hokkaido, honshu, kyushu | for Sado a page for travellers (a search's summary): no foxes, bears, deer, boars or monkeys; GBIF 2831, none on Sado | in those parts only |
| tanuki | Raccoon dog, *Nyctereutes viverrinus* | all | sightings only (GBIF 7500) | lives there, in winter too; open: few records on Sado (4) |
| stellers | Steller's sea eagle, *Haliaeetus pelagicus* | hokkaido | Japan Gov Online cranes / MLIT (a search's summary); GBIF 4866 | in that part only |
| whitefront | Greater white-fronted goose, *Anser albifrons* | hokkaido, honshu, sado | Wikipedia; GBIF 3038 | in those parts only |
| blacktailedgull | Black-tailed gull, *Larus crassirostris* | all | sightings only (GBIF 22534) | lives there |
| jcrow | Large-billed crow, *Corvus macrorhynchos* | all | sightings only (GBIF 132154) | lives there |
| spotbill | Eastern spot-billed duck, *Anas zonorhyncha* | all | sightings only (GBIF 109565) | lives there |
| cormorant | Great cormorant, *Phalacrocorax carbo* | all | sightings only (GBIF 87754) | lives there |
| whitesided | Pacific white-sided dolphin, *Lagenorhynchus obliquidens* | all | sightings only (GBIF 179, all off Hokkaido) | open: off the other islands? |
| beangoose | Taiga bean goose, *Anser fabalis* | hokkaido, honshu, sado | WWT Wildfowl 63 (a search's summary); GBIF 1682 | in those parts only |
| nightheron | Black-crowned night heron, *Nycticorax nycticorax* | all | sightings only (GBIF 10656) | lives there |
| uralowl | Ural owl, *Strix uralensis* | hokkaido, honshu, kyushu | Wikipedia; GBIF 299 | in those parts only |
| jpipistrelle | Japanese pipistrelle, *Pipistrellus abramus* | all | sightings only (GBIF 471) | lives there |
| osprey | Osprey, *Pandion haliaetus* | all | Wikipedia; GBIF 18032 | added |
| brownbear | Brown bear, *Ursus arctos* | hokkaido | Wikipedia; GBIF 242 | added |
| mountainhare | Mountain hare, *Lepus timidus* | hokkaido | Wikipedia; GBIF 225 | added |
| eagle | White-tailed eagle, *Haliaeetus albicilla* | hokkaido | Wikipedia; GBIF 6257 | added |
| cherry | Japanese hill cherry, *Prunus jamasakura* | honshu, kyushu, sado | WCVP; Wikipedia; GBIF 1106 | added, for the Yoshino cherry |
| blackpine | Japanese black pine, *Pinus thunbergii* | honshu, kyushu, sado | WCVP; GBIF 533 | in those parts only |
| sugi | Japanese cedar, *Cryptomeria japonica* | honshu, kyushu, sado | WCVP; GBIF 2090 | in those parts only |
| bamboo | Moso bamboo, *Phyllostachys edulis* | honshu, kyushu, sado | WCVP; Iketani 2016 / NIES (a search's summary); GBIF 418 | in those parts only |
| hinoki | Hinoki cypress, *Chamaecyparis obtusa* | honshu, kyushu, sado | WCVP; GBIF 955 | in those parts only |
| redpine | Japanese red pine, *Pinus densiflora* | honshu, kyushu, sado | WCVP; GBIF 6464 | in those parts only |
| zelkova | Japanese zelkova, *Zelkova serrata* | honshu, kyushu, sado | WCVP; GBIF 1348 | in those parts only |
| camphor | Camphor tree, *Cinnamomum camphora* | honshu, kyushu | WCVP; GBIF 668 | in those parts only |
| kaki | Persimmon, *Diospyros kaki* | honshu, kyushu, sado | Wikipedia; WCVP; Iketani 2016 / NIES (a search's summary); GBIF 400 | brought in long ago: the tree of the villages |
| camellia | Camellia, *Camellia japonica* | honshu, kyushu, sado | WCVP; GBIF 3061 | in those parts only |
| hydrangea | Hydrangea, *Hydrangea macrophylla* | honshu, kyushu, sado | WCVP; GBIF 216 | open: where on Honshu it is wild |
| enkianthus | Dodan-tsutsuji, *Enkianthus perulatus* | honshu, kyushu | WCVP; Trees & Shrubs Online (a search's summary); GBIF 138 | in those parts only |
| spiderlily | Red spider lily, *Lycoris radiata* | honshu, kyushu, sado | WCVP; GBIF 836 | in those parts only |
| nogiku | Wild chrysanthemum, *Chrysanthemum indicum* | honshu, kyushu | WCVP; GBIF 52 | in those parts only |
| macaque | Japanese macaque, *Macaca fuscata* | honshu, kyushu | Min. Environment Japan wildlife (a search's summary); GBIF 2072 | in those parts only |
| serow | Japanese serow, *Capricornis crispus* | honshu | Min. Environment Japan wildlife (a search's summary); GBIF 366 | in that part only |
| moonbear | Asian black bear, *Ursus thibetanus* | honshu | Min. Environment Japan wildlife (a search's summary); GBIF 99 | in that part only |
| boar | Wild boar, *Sus scrofa* | honshu, kyushu | Wikipedia; GBIF 1294 | in those parts only |
| littleegret | Little egret, *Egretta garzetta* | honshu, kyushu, sado | sightings only (GBIF 59473) | added |
| nandina | Heavenly bamboo, *Nandina domestica* | kyushu | Wikipedia; WCVP; Flora of North America; GBIF 1100 | in that part only |
| whitenaped | White-naped crane, *Antigone vipio* | kyushu | Japan Gov Online cranes / MLIT (a search's summary); GBIF 1915 | in that part only |
| whitenapedflight | White-naped crane, *Antigone vipio* | kyushu | Japan Gov Online cranes / MLIT (a search's summary); GBIF 1915 | in that part only |
| toki | Crested ibis, *Nipponia nippon* | sado | nippon.com / The Star on crested ibis (a search's summary); GBIF 333 | in that part only; since 2026 also let out in Noto, on Honshu |
| stimpsonghost | Stimpson's ghost crab, *Ocypode stimpsoni* | honshu, kyushu, sado | sightings only (GBIF 133) | lives there, summer and autumn (step 57) |
| sanderling | Sanderling, *Calidris alba* | all | sightings only (GBIF 3765) | lives there, spring and autumn (step 57) |
| goldbandlily | Golden-rayed lily, *Lilium auratum* | honshu | sightings only (GBIF Hokkaido 1, Honshu 1083, Kyushu 0, Sado 4) | added |
| flyagaric | Fly agaric, *Amanita muscaria* | hokkaido, honshu | sightings only (GBIF 168; none in the boxes of Kyushu and Sado) | in those parts only |
| greenpheasant | Green pheasant, *Phasianus versicolor* | honshu, kyushu, sado | sightings only (GBIF Hokkaido 8, Honshu 12544, Kyushu 289, Sado 64) | added |
| greystarling | White-cheeked starling, *Spodiopsar cineraceus* | all | sightings only (GBIF Hokkaido 1529, Honshu 80939, Kyushu 3800, Sado 74) | added |
| azuremagpie | Azure-winged magpie, *Cyanopica cyanus* | honshu | sightings only (GBIF Hokkaido 1, Honshu 18769, Kyushu 2, Sado 0) | added |
| turtledove | Oriental turtle dove, *Streptopelia orientalis* | all | sightings only (GBIF Hokkaido 4848, Honshu 91549, Kyushu 5491, Sado 157) | added |
| brambling | Brambling, *Fringilla montifringilla* | all | sightings only (GBIF Hokkaido 694, Honshu 6067, Kyushu 782, Sado 32) | added |
| swallow | Barn swallow, *Hirundo rustica* | all | sightings only (GBIF Hokkaido 536, Honshu 51975, Kyushu 3233, Sado 180) | added |
| asianmartin | Asian house martin, *Delichon dasypus* | all | sightings only (GBIF Hokkaido 650, Honshu 10760, Kyushu 418, Sado 29) | added |
| carrioncrow | Carrion crow, *Corvus corone* | all | sightings only (GBIF Hokkaido 11909, Honshu 89628, Kyushu 6749, Sado 176) | added |
| kestrel | Common kestrel, *Falco tinnunculus* | all | sightings only (GBIF Hokkaido 174, Honshu 7990, Kyushu 936, Sado 13) | added |
| blackheadedgull | Black-headed gull, *Chroicocephalus ridibundus* | hokkaido, honshu, kyushu | sightings only (GBIF Hokkaido 1725, Honshu 15169, Kyushu 1009, Sado 3) | added |
| streaked | Streaked shearwater, *Calonectris leucomelas* | all | sightings only (GBIF Hokkaido 307, Honshu 2880, Kyushu 116, Sado 7) | added |
| turnstone | Ruddy turnstone, *Arenaria interpres* | hokkaido, honshu, kyushu | sightings only (GBIF Hokkaido 581, Honshu 3498, Kyushu 523, Sado 0) | added |
| dunlin | Dunlin, *Calidris alpina* | hokkaido, honshu, kyushu | sightings only (GBIF Hokkaido 1420, Honshu 6201, Kyushu 2429, Sado 1) | added |
| greenwinged | Eurasian teal, *Anas crecca* | all | sightings only (GBIF Hokkaido 2619, Honshu 59676, Kyushu 6631, Sado 96) | added |
| wigeon | Eurasian wigeon, *Mareca penelope* | all | sightings only (GBIF Hokkaido 3049, Honshu 42236, Kyushu 7294, Sado 68) | added |
| pintail | Northern pintail, *Anas acuta* | all | sightings only (GBIF Hokkaido 2284, Honshu 25359, Kyushu 2848, Sado 49) | added |
| tuftedduck | Tufted duck, *Aythya fuligula* | all | sightings only (GBIF Hokkaido 2479, Honshu 32044, Kyushu 1971, Sado 55) | added |
| mallard | Mallard, *Anas platyrhynchos* | all | sightings only (GBIF Hokkaido 7804, Honshu 64146, Kyushu 11155, Sado 97) | added |
| coot | Eurasian coot, *Fulica atra* | all | sightings only (GBIF Hokkaido 995, Honshu 49390, Kyushu 3943, Sado 16) | added |
| grebe | Great crested grebe, *Podiceps cristatus* | all | sightings only (GBIF Hokkaido 1166, Honshu 16785, Kyushu 1523, Sado 22) | added |

## prairie

Parts: `parkland` the aspen parkland of Canada; `shortgrass` the shortgrass plains of the west; `tallgrass` the tallgrass prairie of Kansas and Nebraska; `rockies` the foot of the Rocky Mountains.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| aspen | Quaking aspen, *Populus tremuloides* | all | WCVP; GBIF 4309 | lives there |
| cottonwood | Plains cottonwood, *Populus deltoides* | all | WCVP; GBIF 5010 | lives there |
| bluespruce | White spruce, *Picea glauca* | parkland, rockies | Wikipedia; WCVP; GBIF 661 | in those parts only |
| buroak | Bur oak, *Quercus macrocarpa* | parkland, shortgrass, tallgrass | WCVP; GBIF 4940 | in those parts only |
| boxelder | Box elder, *Acer negundo* | all | WCVP; GBIF 5531 | lives there |
| greenash | Green ash, *Fraxinus pennsylvanica* | parkland, shortgrass, tallgrass | WCVP; GBIF 1604 | in those parts only |
| paperbirch | Paper birch, *Betula papyrifera* | parkland, rockies | WCVP; GBIF 336 | in those parts only |
| chokecherry | Chokecherry, *Prunus virginiana* | all | WCVP; GBIF 6891 | lives there |
| saskatoon | Saskatoon, *Amelanchier alnifolia* | all | WCVP; GBIF 3899 | lives there |
| woodsrose | Woods' rose, *Rosa woodsii* | all | WCVP; GBIF 1250 | lives there |
| buffaloberry | Silver buffaloberry, *Shepherdia argentea* | all | WCVP; GBIF 2134 | lives there |
| rabbitbrush | Rubber rabbitbrush, *Ericameria nauseosa* | all | WCVP; GBIF 4572 | lives there |
| wolfwillow | Wolf willow, *Elaeagnus commutata* | parkland, rockies | Wikipedia; WCVP; GBIF 2701 | in those parts only |
| sumac | Smooth sumac, *Rhus glabra* | parkland, shortgrass, tallgrass | WCVP; GBIF 3394 | in those parts only |
| bluestem | Big bluestem, *Andropogon gerardi* | all | WCVP; GBIF 2868 | lives there |
| bluegrama | Blue grama, *Bouteloua gracilis* | all | WCVP; GBIF 3266 | lives there |
| reed | Common reed, *Phragmites australis* | all | WCVP; GBIF 1156 | lives there |
| bulrush | Bulrush, *Typha latifolia* | all | WCVP; GBIF 1214 | lives there |
| lupine | Silvery lupine, *Lupinus argenteus* | all | WCVP; GBIF 521 | lives there |
| paintbrush | Indian paintbrush, *Castilleja miniata* | parkland, rockies | Wikipedia; WCVP; GBIF 706 | in those parts only |
| sunflower | Prairie sunflower, *Helianthus petiolaris* | all | WCVP; GBIF 1295 | lives there |
| goldenrod | Goldenrod, *Solidago canadensis* | all | WCVP; GBIF 135 | lives there |
| coneflower | Narrow-leaved coneflower, *Echinacea angustifolia* | all | WCVP; GBIF 1851 | lives there |
| blazingstar | Dotted blazing star, *Liatris punctata* | all | WCVP; GBIF 8664 | lives there |
| prairiesmoke | Prairie smoke, *Geum triflorum* | all | WCVP; GBIF 3297 | lives there |
| blanketflower | Blanketflower, *Gaillardia aristata* | all | WCVP; GBIF 4241 | lives there |
| pasque | Prairie crocus, *Pulsatilla nuttalliana* | all | WCVP; GBIF 8147 | lives there |
| bergamot | Wild bergamot, *Monarda fistulosa* | all | WCVP; GBIF 4811 | lives there |
| smoothaster | Smooth blue aster, *Symphyotrichum laeve* | all | WCVP; GBIF 1627 | lives there |
| pussytoes | Field pussytoes, *Antennaria neglecta* | all | WCVP; GBIF 182 | lives there |
| silverweed | Silverweed, *Potentilla anserina* | all | WCVP | lives there |
| bison | American bison, *Bison bison* | all | ND Game and Fish / NPS (a search's summary); GBIF 6961 | lives there |
| pronghorn | Pronghorn, *Antilocapra americana* | parkland, shortgrass, rockies | ND Game and Fish / NPS (a search's summary); GBIF 7407 | in those parts only |
| elk | Elk, *Cervus canadensis* | parkland, shortgrass, rockies | ND Game and Fish / NPS (a search's summary); GBIF 6196 | in those parts only |
| baldeagle | Bald eagle, *Haliaeetus leucocephalus* | all | sightings only (GBIF 287781) | lives there |
| sandhill | Sandhill crane, *Antigone canadensis* | all | sightings only (GBIF 73246) | lives there |
| canadagoose | Canada goose, *Branta canadensis* | all | sightings only (GBIF 1101912) | lives there |
| trumpeter | Trumpeter swan, *Cygnus buccinator* | all | ND Game and Fish swift fox / USFWS Lacreek (a search's summary); GBIF 27113 | lives there |
| coyote | Coyote, *Canis latrans* | all | sightings only (GBIF 6120) | lives there |
| mallard | Mallard, *Anas platyrhynchos* | all | sightings only (GBIF 1064719) | lives there |
| whitetail | White-tailed deer, *Odocoileus virginianus* | all | sightings only (GBIF 14236) | lives there |
| muledeer | Mule deer, *Odocoileus hemionus* | parkland, shortgrass, rockies | Wikipedia; GBIF 13810 | in those parts only |
| wolf | Grey wolf, *Canis lupus* | parkland, rockies | ND Game and Fish wolf (a search's summary); GBIF 139 | in those parts only |
| moose | Moose, *Alces alces* | parkland, rockies | Wikipedia; GBIF 4032 | in those parts only |
| blackbear | American black bear, *Ursus americanus* | parkland, rockies | Wikipedia; GBIF 2158 | in those parts only |
| redtail | Red-tailed hawk, *Buteo jamaicensis* | all | sightings only (GBIF 696047) | lives there |
| swainson | Swainson's hawk, *Buteo swainsoni* | all | sightings only (GBIF 205973) | lives there |
| goldeneagle | Golden eagle, *Aquila chrysaetos* | parkland, shortgrass, rockies | Wikipedia; GBIF 45610 | in those parts only |
| ampelican | American white pelican, *Pelecanus erythrorhynchos* | all | sightings only (GBIF 307225) | lives there |
| greatblue | Great blue heron, *Ardea herodias* | all | sightings only (GBIF 500242) | lives there |
| avocet | American avocet, *Recurvirostra americana* | all | sightings only (GBIF 157556) | lives there |
| snowgoose | Snow goose, *Anser caerulescens* | all | sightings only (GBIF 112871) | lives there |
| whooping | Whooping crane, *Grus americana* | parkland, shortgrass, tallgrass | USGS whooping crane corridor (a search's summary); GBIF 3419 | in those parts only |
| redwing | Red-winged blackbird, *Agelaius phoeniceus* | all | sightings only (GBIF 1098468) | lives there |
| franklin | Franklin's gull, *Leucophaeus pipixcan* | all | sightings only (GBIF 200027) | lives there |
| teal | Blue-winged teal, *Spatula discors* | all | sightings only (GBIF 346281) | lives there |
| pintail | Northern pintail, *Anas acuta* | all | sightings only (GBIF 180972) | lives there |
| turkeyvulture | Turkey vulture, *Cathartes aura* | all | sightings only (GBIF 439784) | lives there |
| sandhillflight | Sandhill crane, *Antigone canadensis* | all | sightings only (GBIF 73246) | lives there |
| ambarnowl | American barn owl, *Tyto furcata* | all | sightings only (GBIF 20513) | lives there |
| nighthawk | Common nighthawk, *Chordeiles minor* | all | sightings only (GBIF 166576) | lives there |
| redfox | Red fox, *Vulpes vulpes* | all | Wikipedia; GBIF 5463 | added |
| ponderosa | Ponderosa pine, *Pinus ponderosa* | shortgrass, rockies | Wikipedia; WCVP; GBIF 4509 | in those parts only |
| rmjuniper | Rocky Mountain juniper, *Juniperus scopulorum* | shortgrass, rockies | Wikipedia; WCVP; GBIF 1928 | in those parts only |
| sagebrush | Big sagebrush, *Artemisia tridentata* | shortgrass, rockies | Wikipedia; WCVP; GBIF 430 | in those parts only |
| swiftfox | Swift fox, *Vulpes velox* | shortgrass | Wikipedia; ND Game and Fish swift fox / USFWS Lacreek (a search's summary); GBIF 299 | in that part only |
| jackrabbit | Black-tailed jackrabbit, *Lepus californicus* | shortgrass, tallgrass | Wikipedia; GBIF 2276 | added |
| bobcat | Bobcat, *Lynx rufus* | shortgrass, tallgrass, rockies | Wikipedia; GBIF 3725 | added |
| lodgepole | Lodgepole pine, *Pinus contorta* | rockies | Wikipedia; WCVP; GBIF 1062 | in that part only |
| blackeyedsusan | Black-eyed Susan, *Rudbeckia hirta* | all | sightings only (GBIF parkland 305, shortgrass 209, tallgrass 669, Rockies 56) | added |
| prairieclover | Purple prairie clover, *Dalea purpurea* | all | sightings only (GBIF parkland 918, shortgrass 572, tallgrass 754, Rockies 865) | added |
| milkweed | Common milkweed, *Asclepias syriaca* | tallgrass | sightings only (GBIF parkland 9, shortgrass 14, tallgrass 1526, Rockies 1) | added |
| woodlily | Wood lily, *Lilium philadelphicum* | parkland, shortgrass, rockies | sightings only (GBIF parkland 1208, shortgrass 32, tallgrass 3, Rockies 1570) | added |
| yarrow | Yarrow, *Achillea millefolium* | all | sightings only (GBIF parkland 1791, shortgrass 619, tallgrass 845, Rockies 3847) | added |
| puffball | Giant puffball, *Calvatia gigantea* | tallgrass | sightings only (GBIF 78; the parkland and the foot of the Rockies 5 each, the shortgrass 2) | in that part only |
| fairyring | Fairy ring champignon, *Marasmius oreades* | all | sightings only (GBIF 318) | lives there |
| flyagaric | Fly agaric, *Amanita muscaria* | parkland, rockies | sightings only (GBIF 382; its birches and spruces are not in the other two) | in those parts only |
| switchgrass | Switchgrass, *Panicum virgatum* | shortgrass, tallgrass | sightings only (GBIF parkland 5, shortgrass 455, tallgrass 649, Rockies 0) | added |
| littlebluestem | Little bluestem, *Schizachyrium scoparium* | all | sightings only (GBIF parkland 122, shortgrass 474, tallgrass 492, Rockies 87) | added |
| prairiechicken | Greater prairie chicken, *Tympanuchus cupido* | shortgrass, tallgrass | sightings only (GBIF parkland 57, shortgrass 2499, tallgrass 4161, Rockies 5) | added |
| sharptail | Sharp-tailed grouse, *Tympanuchus phasianellus* | parkland, rockies | sightings only (GBIF parkland 8977, shortgrass 1711, tallgrass 42, Rockies 2126) | added |
| hornedlark | Horned lark, *Eremophila alpestris* | all | sightings only (GBIF parkland 29243, shortgrass 101847, tallgrass 24284, Rockies 16874) | added |
| americancrow | American crow, *Corvus brachyrhynchos* | all | sightings only (GBIF parkland 218527, shortgrass 163632, tallgrass 136088, Rockies 232913) | added |
| raven | Common raven, *Corvus corax* | parkland, shortgrass, rockies | sightings only (GBIF parkland 171650, shortgrass 51145, tallgrass 7, Rockies 293502) | added |
| mourningdove | Mourning dove, *Zenaida macroura* | all | sightings only (GBIF parkland 63157, shortgrass 233453, tallgrass 205268, Rockies 46575) | added |
| swallow | Barn swallow, *Hirundo rustica* | all | sightings only (GBIF parkland 61118, shortgrass 117402, tallgrass 93232, Rockies 44433) | added |
| cliffswallow | American cliff swallow, *Petrochelidon pyrrhonota* | all | sightings only (GBIF parkland 13503, shortgrass 58882, tallgrass 33195, Rockies 28305) | added |
| blacktern | Black tern, *Chlidonias niger* | all | sightings only (GBIF parkland 31312, shortgrass 6612, tallgrass 9901, Rockies 13184) | added |
| americankestrel | American kestrel, *Falco sparverius* | all | sightings only (GBIF parkland 17896, shortgrass 105314, tallgrass 38575, Rockies 35950) | added |
| killdeer | Killdeer, *Charadrius vociferus* | all | sightings only (GBIF parkland 82252, shortgrass 139091, tallgrass 107364, Rockies 90536) | added |
| godwit | Marbled godwit, *Limosa fedoa* | parkland, rockies | sightings only (GBIF parkland 24722, shortgrass 4697, tallgrass 3218, Rockies 13526) | added |
| longbilled | Long-billed curlew, *Numenius americanus* | parkland, shortgrass, rockies | sightings only (GBIF parkland 4369, shortgrass 4927, tallgrass 535, Rockies 5752) | added |
| americancoot | American coot, *Fulica americana* | all | sightings only (GBIF parkland 100490, shortgrass 95215, tallgrass 46264, Rockies 94449) | added |
| canvasback | Canvasback, *Aythya valisineria* | all | sightings only (GBIF parkland 43064, shortgrass 16668, tallgrass 10477, Rockies 30019) | added |
| americanwigeon | American wigeon, *Mareca americana* | all | sightings only (GBIF parkland 73132, shortgrass 56103, tallgrass 22580, Rockies 97169) | added |
| prairiedog | Black-tailed prairie dog, *Cynomys ludovicianus* | shortgrass | sightings only (GBIF parkland 3, shortgrass 3171, tallgrass 207, Rockies 6) | added |

## alpine

Parts: `alps` the Alps; `trentino` the Alps of Trentino.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| spruce | Norway spruce, *Picea abies* | all | WCVP; GBIF 131108 | lives there |
| eularch | European larch, *Larix decidua* | all | WCVP; GBIF 32004 | lives there |
| arolla | Swiss stone pine, *Pinus cembra* | all | WCVP; GBIF 10217 | lives there |
| silverfir | Silver fir, *Abies alba* | all | WCVP; GBIF 57334 | lives there |
| beech | European beech, *Fagus sylvatica* | all | WCVP; GBIF 104095 | lives there |
| sycamore | Sycamore maple, *Acer pseudoplatanus* | all | WCVP; GBIF 90315 | lives there |
| rowan | Rowan, *Sorbus aucuparia* | all | WCVP; GBIF 71378 | lives there |
| birch | Silver birch, *Betula pendula* | all | WCVP; GBIF 29142 | lives there |
| greyalder | Grey alder, *Alnus incana* | all | WCVP; GBIF 27277 | lives there |
| mugo | Mountain pine, *Pinus mugo* | all | WCVP; GBIF 13490 | lives there |
| greenalder | Green alder, *Alnus alnobetula* | all | WCVP; GBIF 21534 | lives there |
| alpenrose | Alpenrose, *Rhododendron ferrugineum* | all | WCVP; GBIF 36688 | lives there |
| juniper | Common juniper, *Juniperus communis* | all | WCVP; GBIF 47285 | lives there |
| hazel | Hazel, *Corylus avellana* | all | EUNIS F3.173 (hazel thickets of the inner Alps and their edge) | added, low down only |
| alpinegrass | Alpine meadow-grass, *Poa alpina* | all | WCVP; GBIF 34490 | lives there |
| grass | Meadow grass, *Poa pratensis* | all | WCVP; GBIF 39940 | lives there |
| cottongrass | Cotton grass, *Eriophorum angustifolium* | all | WCVP; GBIF 29127 | lives there |
| heather | Heather, *Calluna vulgaris* | all | WCVP; GBIF 49405 | lives there |
| mosscampion | Moss campion, *Silene acaulis* | all | WCVP; GBIF 24656 | lives there |
| globeflower | Globeflower, *Trollius europaeus* | all | WCVP; GBIF 72723 | lives there |
| bilberry | Bilberry, *Vaccinium myrtillus* | all | WCVP; GBIF 88670 | lives there |
| gentian | Stemless gentian, *Gentiana acaulis* | all | WCVP; GBIF 26301 | lives there |
| alpinepasque | Alpine pasqueflower, *Pulsatilla alpina* | all | WCVP; GBIF 27640 | lives there |
| arnica | Arnica, *Arnica montana* | all | WCVP; GBIF 47112 | lives there |
| edelweiss | Edelweiss, *Leontopodium nivale* | all | WCVP; GBIF 15355 | lives there |
| alpineaster | Alpine aster, *Aster alpinus* | all | WCVP; GBIF 14682 | lives there |
| crocus | Spring crocus, *Crocus vernus* | all | WCVP; GBIF 23702 | lives there |
| forgetmenot | Alpine forget-me-not, *Myosotis alpestris* | all | WCVP; GBIF 13996 | lives there |
| yellowgentian | Great yellow gentian, *Gentiana lutea* | all | WCVP; GBIF 38607 | lives there |
| bellflower | Bearded bellflower, *Campanula barbata* | all | WCVP; GBIF 40586 | lives there |
| whiteclover | White clover, *Trifolium repens* | all | WCVP; GBIF 84195 | lives there |
| dwarfwillow | Dwarf willow, *Salix herbacea* | all | WCVP; GBIF 10053 | lives there |
| crowberry | Crowberry, *Empetrum nigrum* | all | WCVP; GBIF 4331 | lives there |
| strawberry | Wild strawberry, *Fragaria vesca* | all | sightings only (GBIF 69107) | lives there |
| woodmoss | Glittering wood-moss, *Hylocomium splendens* | all | sightings only (GBIF 6609) | lives there |
| ibex | Alpine ibex, *Capra ibex* | all | sightings only (GBIF 80239) | lives there |
| chamois | Chamois, *Rupicapra rupicapra* | all | sightings only (GBIF 263253) | lives there |
| reddeer | Red deer, *Cervus elaphus* | all | sightings only (GBIF 141304) | lives there |
| roe | Roe deer, *Capreolus capreolus* | all | sightings only (GBIF 841476) | lives there |
| marmot | Alpine marmot, *Marmota marmota* | all | sightings only (GBIF 95114) | lives there |
| wolf | Grey wolf, *Canis lupus* | all | Trentino large carnivore reports / WWF (a search's summary); GBIF 18735 | lives there |
| redfox | Red fox, *Vulpes vulpes* | all | sightings only (GBIF 529416) | lives there |
| mountainhare | Mountain hare, *Lepus timidus* | all | sightings only (GBIF 14053) | lives there |
| lynx | Eurasian lynx, *Lynx lynx* | all | Trentino large carnivore reports / WWF (a search's summary); GBIF 41838 | lives there |
| goldeneagle | Golden eagle, *Aquila chrysaetos* | all | sightings only (GBIF 24115) | lives there |
| lammergeier | Bearded vulture, *Gypaetus barbatus* | all | 4vultures.org (exact page not identified); GBIF 26827 | lives there |
| griffon | Griffon vulture, *Gyps fulvus* | all | 4vultures.org (exact page not identified); GBIF 7290 | lives there |
| chough | Alpine chough, *Pyrrhocorax graculus* | all | sightings only (GBIF 63064) | lives there |
| alpineswift | Alpine swift, *Tachymarptis melba* | all | sightings only (GBIF 16392) | lives there |
| raven | Common raven, *Corvus corax* | all | sightings only (GBIF 124897) | lives there |
| mallard | Mallard, *Anas platyrhynchos* | all | sightings only (GBIF 276478) | lives there |
| tuftedduck | Tufted duck, *Aythya fuligula* | all | sightings only (GBIF 51987) | lives there |
| muteswan | Mute swan, *Cygnus olor* | all | sightings only (GBIF 137195) | lives there |
| heron | Grey heron, *Ardea cinerea* | all | Wikipedia; GBIF 138329 | lives there, in winter too |
| tawnyowl | Tawny owl, *Strix aluco* | all | sightings only (GBIF 49211) | lives there |
| pipistrelle | Common pipistrelle, *Pipistrellus pipistrellus* | all | sightings only (GBIF 31137) | lives there |
| boar | Wild boar, *Sus scrofa* | all | sightings only (GBIF 98840) | added |
| brownbear | Brown bear, *Ursus arctos* | trentino | Trentino large carnivore reports / WWF (a search's summary); GBIF 2131 | in that part only |
| martagon | Martagon lily, *Lilium martagon* | all | sightings only (GBIF 39269) | added |
| alpineclover | Alpine clover, *Trifolium alpinum* | all | sightings only (GBIF 20726) | added |
| monkshood | Monkshood, *Aconitum napellus* | all | sightings only (GBIF 19826) | added |
| marshmarigold | Marsh marigold, *Caltha palustris* | all | sightings only (GBIF 65430) | added |
| fireweed | Fireweed, *Chamaenerion angustifolium* | all | sightings only (GBIF 48032) | added |
| yarrow | Yarrow, *Achillea millefolium* | all | sightings only (GBIF 76460) | added |
| puffball | Giant puffball, *Calvatia gigantea* | all | sightings only (GBIF 299) | lives there |
| fairyring | Fairy ring champignon, *Marasmius oreades* | all | sightings only (GBIF 2130) | lives there |
| flyagaric | Fly agaric, *Amanita muscaria* | all | sightings only (GBIF 10834) | lives there |
| rockptarmigan | Rock ptarmigan, *Lagopus muta* | all | sightings only (GBIF 20888) | added |
| snowptarmigan | Rock ptarmigan in winter, *Lagopus muta* | all | sightings only (GBIF 20888) | added |
| blackgrouse | Black grouse, *Lyrurus tetrix* | all | sightings only (GBIF 39006) | added |
| fieldfare | Fieldfare, *Turdus pilaris* | all | sightings only (GBIF 100878) | added |
| snowfinch | White-winged snowfinch, *Montifringilla nivalis* | all | sightings only (GBIF 24981) | added |
| goldfinch | European goldfinch, *Carduelis carduelis* | all | sightings only (GBIF 230509) | added |
| brambling | Brambling, *Fringilla montifringilla* | all | sightings only (GBIF 22506) | added |
| cragmartin | Eurasian crag martin, *Ptyonoprogne rupestris* | all | sightings only (GBIF 78372) | added |
| housemartin | Western house martin, *Delichon urbicum* | all | sightings only (GBIF 126415) | added |
| woodpigeon | Common wood pigeon, *Columba palumbus* | all | sightings only (GBIF 302567) | added |
| carrioncrow | Carrion crow, *Corvus corone* | all | sightings only (GBIF 369696) | added |
| kestrel | Common kestrel, *Falco tinnunculus* | all | sightings only (GBIF 198695) | added |
| goosander | Goosander, *Mergus merganser* | all | sightings only (GBIF 67544) | added |
| greenwinged | Eurasian teal, *Anas crecca* | all | sightings only (GBIF 26860) | added |
| coot | Eurasian coot, *Fulica atra* | all | sightings only (GBIF 239241) | added |
| grebe | Great crested grebe, *Podiceps cristatus* | all | sightings only (GBIF 159671) | added |

## mangrove

One land, the Sundarbans.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| sundari | Sundari, *Heritiera fomes* | there | sightings only (GBIF 24) | lives there |
| greymangrove | Indian mangrove, *Avicennia officinalis* | there | sightings only (GBIF 52) | lives there |
| looproot | Loop-root mangrove, *Rhizophora mucronata* | there | sightings only (GBIF 7) | lives there |
| gewa | Blinding tree, *Excoecaria agallocha* | there | sightings only (GBIF 66) | lives there |
| keora | Mangrove apple, *Sonneratia apetala* | there | sightings only (GBIF 29) | lives there |
| nipa | Nipa palm, *Nypa fruticans* | there | sightings only (GBIF 112) | lives there |
| kankra | Large-leafed orange mangrove, *Bruguiera gymnorhiza* | there | sightings only (GBIF 67) | lives there |
| hental | Mangrove date palm, *Phoenix paludosa* | there | sightings only (GBIF 56) | lives there |
| goran | Yellow mangrove, *Ceriops decandra* | there | sightings only (GBIF 36) | lives there |
| seaholly | Holy mangrove, *Acanthus ilicifolius* | there | sightings only (GBIF 71) | lives there |
| leatherfern | Golden leather fern, *Acrostichum aureum* | there | sightings only (GBIF 12) | lives there |
| hibiscus | Sea hibiscus, *Hibiscus tiliaceus* | there | sightings only (GBIF 33) | lives there |
| wildrice | Coastal wild rice, *Porteresia coarctata* | there | sightings only (GBIF 15) | lives there |
| karka | Tall reed, *Phragmites karka* | there | sightings only (GBIF 5) | lives there |
| seapurslane | Sea purslane, *Sesuvium portulacastrum* | there | sightings only (GBIF 7) | lives there |
| morningglory | Beach morning glory, *Ipomoea pes-caprae* | there | sightings only (GBIF 47) | lives there |
| beachdaisy | Beach daisy, *Wollastonia biflora* | there | sightings only (GBIF 2) | lives there |
| tiger | Bengal tiger, *Panthera tigris tigris* | there | sightings only (GBIF 370) | lives there |
| chital | Chital, *Axis axis* | there | sightings only (GBIF 376) | lives there |
| boar | Wild boar, *Sus scrofa* | there | sightings only (GBIF 146) | lives there |
| rhesus | Rhesus macaque, *Macaca mulatta* | there | sightings only (GBIF 320) | lives there |
| irrawaddy | Irrawaddy dolphin, *Orcaella brevirostris* | there | sightings only (GBIF 764) | lives there |
| adjutant | Lesser adjutant, *Leptoptilos javanicus* | there | sightings only (GBIF 3513) | lives there |
| egret | Great egret, *Ardea alba* | there | sightings only (GBIF 13861) | lives there |
| littleegret | Little egret, *Egretta garzetta* | there | sightings only (GBIF 26335) | lives there |
| blackheadedibis | Black-headed ibis, *Threskiornis melanocephalus* | there | sightings only (GBIF 4414) | lives there |
| openbill | Asian openbill, *Anastomus oscitans* | there | sightings only (GBIF 36365) | lives there |
| purpleheron | Purple heron, *Ardea purpurea* | there | sightings only (GBIF 9964) | lives there |
| brahminy | Brahminy kite, *Haliastur indus* | there | sightings only (GBIF 8330) | lives there |
| seaeagle | White-bellied sea eagle, *Icthyophaga leucogaster* | there | sightings only (GBIF 1713) | lives there |
| osprey | Osprey, *Pandion haliaetus* | there | sightings only (GBIF 2939) | lives there |
| whistlingduck | Lesser whistling duck, *Dendrocygna javanica* | there | sightings only (GBIF 20376) | lives there |
| littlecormorant | Little cormorant, *Microcarbo niger* | there | a checklist of the birds of the Sundarbans; Wikipedia; GBIF 17269 | added, for the spot-billed pelican |
| parakeet | Rose-ringed parakeet, *Psittacula krameri* | there | sightings only (GBIF 50833) | lives there |
| brownheadedgull | Brown-headed gull, *Chroicocephalus brunnicephalus* | there | sightings only (GBIF 2902) | lives there |
| largetailed | Large-tailed nightjar, *Caprimulgus macrurus* | there | sightings only (GBIF 906) | lives there |
| flyingfox | Indian flying fox, *Pteropus medius* | there | sightings only (GBIF 24) | lives there |
| nightheron | Black-crowned night heron, *Nycticorax nycticorax* | there | sightings only (GBIF 5936) | lives there |
| rosefiddler | Rose fiddler crab, *Tubuca rosea* | there | sightings only (GBIF 224) | lives there (step 57) |
| mudskipper | Blue-spotted mudskipper, *Boleophthalmus boddarti* | there | sightings only (GBIF 143) | lives there (step 57) |
| cannonball | Cannonball mangrove, *Xylocarpus granatum* | all | sightings only (GBIF 19) | added |
| rivermangrove | River mangrove, *Aegiceras corniculatum* | all | sightings only (GBIF 8) | added |
| gloryberry | Beach glorybower, *Volkameria inermis* | all | sightings only (GBIF 10) | added |
| commonderris | Common derris, *Derris trifoliata* | all | sightings only (GBIF 10) | added |
| junglefowl | Red junglefowl, *Gallus gallus* | all | sightings only (GBIF 1117) | added |
| junglemyna | Jungle myna, *Acridotheres fuscus* | all | sightings only (GBIF 5848) | added |
| greenbeeeater | Asian green bee-eater, *Merops orientalis* | all | sightings only (GBIF 6151) | added |
| spotteddove | Spotted dove, *Spilopelia chinensis* | all | sightings only (GBIF 20042) | added |
| whiskeredtern | Whiskered tern, *Chlidonias hybrida* | all | sightings only (GBIF 188) | added |
| cormorant | Great cormorant, *Phalacrocorax carbo* | all | sightings only (GBIF 1324) | added |
| whimbrel | Whimbrel, *Numenius phaeopus* | all | sightings only (GBIF 1724) | added |
| curlew | Eurasian curlew, *Numenius arquata* | all | sightings only (GBIF 1419) | added |
| redshank | Common redshank, *Tringa totanus* | all | sightings only (GBIF 1246) | added |
| pondheron | Indian pond heron, *Ardeola grayii* | all | sightings only (GBIF 11561) | added |
| redwattled | Red-wattled lapwing, *Vanellus indicus* | all | sightings only (GBIF 2162) | added |
| heron | Grey heron, *Ardea cinerea* | all | sightings only (GBIF 935) | added |

## reef

One land, the Great Barrier Reef.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| staghorn | Staghorn coral, *Acropora muricata* | there | sightings only (GBIF 1430) | lives there |
| tablecoral | Table coral, *Acropora hyacinthus* | there | sightings only (GBIF 1502) | lives there |
| braincoral | Brain coral, *Platygyra daedalea* | there | sightings only (GBIF 968) | lives there |
| lobecoral | Lobe coral, *Porites lobata* | there | sightings only (GBIF 246) | lives there |
| cauliflower | Cauliflower coral, *Pocillopora damicornis* | there | sightings only (GBIF 1637) | lives there |
| bluecoral | Blue coral, *Heliopora coerulea* | there | sightings only (GBIF 139) | lives there |
| organpipecoral | Organ pipe coral, *Tubipora musica* | there | sightings only (GBIF 152) | lives there |
| leathercoral | Toadstool leather coral, *Sarcophyton trocheliophorum* | there | sightings only (GBIF 51) | lives there |
| seafan | Giant sea fan, *Annella mollis* | there | sightings only (GBIF 114) | lives there |
| knotfan | Knotted fan coral, *Melithaea ochracea* | there | sightings only (GBIF 45) | lives there |
| barrelsponge | Giant barrel sponge, *Xestospongia testudinaria* | there | sightings only (GBIF 197) | lives there |
| seawhip | Sea whip, *Junceella fragilis* | there | sightings only (GBIF 95) | lives there |
| purpleacropora | Purple-tipped acropora, *Acropora tenuis* | there | sightings only (GBIF 1198) | lives there |
| scrollcoral | Yellow scroll coral, *Turbinaria reniformis* | there | sightings only (GBIF 621) | lives there |
| hoodcoral | Hood coral, *Stylophora pistillata* | there | sightings only (GBIF 1079) | lives there |
| lyrecoral | Lyre gorgonian, *Ctenocella pectinata* | there | sightings only (GBIF 104) | lives there |
| carnation | Carnation coral, *Dendronephthya mucronata* | there | sightings only (GBIF 17) | lives there |
| anemone | Magnificent sea anemone, *Radianthus magnifica* | there | sightings only (GBIF 122) | lives there |
| bubbletip | Bubble-tip anemone, *Entacmaea quadricolor* | there | sightings only (GBIF 197) | lives there |
| fingerleather | Flexible leather coral, *Sclerophytum flexibile* | there | sightings only (GBIF 737) | lives there |
| flowerpot | Flowerpot coral, *Goniopora lobata* | there | sightings only (GBIF 148) | lives there |
| paddleweed | Paddle weed, *Halophila ovalis* | there | Coles and others 2009, abstract: below 15 m all seagrass there is Halophila; WCVP; GBIF 19522 | added |
| fernseagrass | Fern seagrass, *Halophila spinulosa* | there | Coles and others 2009, abstract, as above; WCVP; GBIF 3854 | added |
| halimeda | Halimeda, *Halimeda opuntia* | there | sightings only (GBIF 439) | lives there |
| mushroomcoral | Mushroom coral, *Fungia fungites* | there | sightings only (GBIF 846) | lives there |
| corallinepink | Pink coralline alga, *Porolithon onkodes* | there | sightings only (GBIF 52) | lives there |
| giantclam | Giant clam, *Tridacna gigas* | there | sightings only (GBIF 951) | lives there |
| featherstar | Feather star, *Comaster schlegelii* | there | sightings only (GBIF 174) | lives there |
| bluestar | Blue sea star, *Linckia laevigata* | there | sightings only (GBIF 979) | lives there |
| fusilier | Yellowtail fusilier, *Caesio cuning* | there | sightings only (GBIF 1773) | lives there |
| chromis | Blue-green chromis, *Chromis viridis* | there | sightings only (GBIF 1034) | lives there |
| anthias | Sea goldie, *Pseudanthias squamipinnis* | there | sightings only (GBIF 222) | lives there |
| bluetang | Blue tang, *Paracanthurus hepatus* | there | sightings only (GBIF 164) | lives there |
| moorishidol | Moorish idol, *Zanclus cornutus* | there | sightings only (GBIF 3071) | lives there |
| bannerfish | Schooling bannerfish, *Heniochus diphreutes* | there | sightings only (GBIF 22) | lives there |
| butterflyfish | Threadfin butterflyfish, *Chaetodon auriga* | there | sightings only (GBIF 2055) | lives there |
| trevally | Bigeye trevally, *Caranx sexfasciatus* | there | sightings only (GBIF 290) | lives there |
| barracuda | Blackfin barracuda, *Sphyraena qenie* | there | sightings only (GBIF 148) | lives there |
| parrotfish | Spotted parrotfish, *Cetoscarus ocellatus* | there | sightings only (GBIF 1755) | lives there |
| batfish | Longfin batfish, *Platax teira* | there | sightings only (GBIF 564) | lives there |
| humphead | Humphead wrasse, *Cheilinus undulatus* | there | sightings only (GBIF 1152) | lives there |
| blacktip | Blacktip reef shark, *Carcharhinus melanopterus* | there | sightings only (GBIF 167468) | lives there |
| greenturtle | Green sea turtle, *Chelonia mydas* | there | sightings only (GBIF 35501) | lives there |
| manta | Reef manta ray, *Mobula alfredi* | there | sightings only (GBIF 5679) | lives there |
| eagleray | Spotted eagle ray, *Aetobatus ocellatus* | there | sightings only (GBIF 326) | lives there |
| moonjelly | Moon jellyfish, *Aurelia aurita* | there | sightings only (GBIF 8) | lives there |
| emperor | Emperor angelfish, *Pomacanthus imperator* | there | sightings only (GBIF 187) | lives there |
| lionfish | Red lionfish, *Pterois volitans* | there | sightings only (GBIF 374) | lives there |
| snapper | Bluestripe snapper, *Lutjanus kasmira* | there | sightings only (GBIF 283) | lives there |
| sergeant | Indo-Pacific sergeant, *Abudefduf vaigiensis* | there | sightings only (GBIF 505) | lives there |
| longnose | Longnose butterflyfish, *Forcipiger flavissimus* | there | sightings only (GBIF 1465) | lives there |
| cuttlefish | Broadclub cuttlefish, *Ascarosepion latimanus* | there | sightings only (GBIF 198) | lives there |
| potatocod | Potato cod, *Epinephelus tukula* | there | sightings only (GBIF 130) | lives there |
| coraltrout | Common coral trout, *Plectropomus leopardus* | there | sightings only (GBIF 45912) | lives there |
| tuskfish | Harlequin tuskfish, *Choerodon fasciatus* | there | sightings only (GBIF 3100) | lives there |
| sweetlips | Diagonal-banded sweetlips, *Plectorhinchus lineatus* | there | sightings only (GBIF 384) | lives there |
| scribbledangel | Scribbled angelfish, *Chaetodontoplus duboulayi* | there | sightings only (GBIF 408) | lives there |
| soldierfish | Crimson soldierfish, *Myripristis murdjan* | there | sightings only (GBIF 100) | lives there |
| sabresquirrel | Sabre squirrelfish, *Sargocentron spiniferum* | there | sightings only (GBIF 365) | lives there |
| barrieranemonefish | Barrier Reef anemonefish, *Amphiprion akindynos* | there | sightings only (GBIF 1523) | lives there |
| dugong | Dugong, *Dugong dugon* | there | sightings only (GBIF 6149) | lives there |

## kelp

Parts: `central` Monterey and Big Sur; `channel` the Channel Islands of California.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| giantkelp | Giant kelp, *Macrocystis pyrifera* | all | sightings only (iNaturalist 8356) | lives there |
| bullkelp | Bull kelp, *Nereocystis luetkeana* | central | Wikipedia; Frontiers bull kelp; iNaturalist 2014 | in that part only |
| featherboa | Feather boa kelp, *Egregia menziesii* | all | sightings only (iNaturalist 6869) | lives there |
| seapalm | Southern sea palm, *Eisenia arborea* | all | sightings only (iNaturalist 765) | lives there |
| hydrocoral | California hydrocoral, *Stylaster californicus* | all | sightings only (iNaturalist 66) | lives there |
| puffball | Orange puffball sponge, *Tethya californiana* | all | sightings only (iNaturalist 213) | lives there |
| walkingkelp | Stalked kelp, *Pterygophora californica* | all | Wikipedia; iNaturalist 531 | added |
| bladderchain | Bladder chain wrack, *Stephanocystis osmundacea* | all | sightings only (iNaturalist 1821) | lives there |
| greenanemone | Giant green anemone, *Anthopleura xanthogrammica* | all | sightings only (iNaturalist 5308) | lives there |
| surfgrass | Surfgrass, *Phyllospadix torreyi* | all | sightings only (iNaturalist 2094) | lives there |
| strawberryanemone | Strawberry anemone, *Corynactis californica* | all | sightings only (iNaturalist 1307) | lives there |
| calliarthron | Coralline alga, *Calliarthron tuberculosum* | all | sightings only (iNaturalist 426) | lives there |
| purpleurchin | Purple sea urchin, *Strongylocentrotus purpuratus* | all | sightings only (iNaturalist 8843) | lives there |
| redurchin | Red sea urchin, *Mesocentrotus franciscanus* | all | sightings only (iNaturalist 1216) | lives there |
| ochrestar | Ochre sea star, *Pisaster ochraceus* | all | sightings only (iNaturalist 19279) | lives there |
| batstar | Bat star, *Patiria miniata* | all | sightings only (iNaturalist 12283) | lives there |
| blacksmith | Blacksmith, *Chromis punctipinnis* | all | sightings only (iNaturalist 831) | lives there |
| senorita | SeÃ±orita, *Halichoeres californicus* | all | sightings only (iNaturalist 500) | lives there |
| kelpbass | Kelp bass, *Paralabrax clathratus* | all | sightings only (iNaturalist 2282) | lives there |
| sheephead | California sheephead, *Bodianus pulcher* | all | sightings only (iNaturalist 1325) | lives there |
| leopardshark | Leopard shark, *Triakis semifasciata* | all | sightings only (iNaturalist 1952) | lives there |
| sardine | Pacific sardine, *Sardinops sagax* | all | sightings only (iNaturalist 181) | lives there |
| harborseal | Harbour seal, *Phoca vitulina* | all | sightings only (iNaturalist 13107) | lives there |
| sealion | California sea lion, *Zalophus californianus* | all | sightings only (iNaturalist 20466) | lives there |
| opaleye | Opaleye, *Girella nigricans* | all | sightings only (iNaturalist 2572) | lives there |
| halfmoon | Halfmoon, *Medialuna californiensis* | all | sightings only (iNaturalist 436) | lives there |
| jackmackerel | Pacific jack mackerel, *Trachurus symmetricus* | all | sightings only (iNaturalist 252) | lives there |
| batray | Bat ray, *Myliobatis californica* | all | sightings only (iNaturalist 1144) | lives there |
| seanettle | Pacific sea nettle, *Chrysaora fuscescens* | all | sightings only (iNaturalist 839) | lives there |
| bluerockfish | Blue rockfish, *Sebastes mystinus* | all | sightings only (iNaturalist 575) | lives there |
| blackrockfish | Black rockfish, *Sebastes melanops* | central | Wikipedia | added |
| kelprockfish | Kelp rockfish, *Sebastes atrovirens* | all | sightings only (iNaturalist 535) | lives there |
| lingcod | Lingcod, *Ophiodon elongatus* | all | sightings only (iNaturalist 451) | lives there |
| topsmelt | Topsmelt, *Atherinops affinis* | all | Wikipedia; iNaturalist 1127 | added |
| copperrockfish | Copper rockfish, *Sebastes caurinus* | all | sightings only (iNaturalist 306) | lives there |
| treefish | Treefish, *Sebastes serriceps* | all | sightings only (iNaturalist 244) | lives there |
| stripedperch | Striped surfperch, *Embiotoca lateralis* | all | Wikipedia (Alaska to Baja California); iNaturalist 1 at the islands | lives there, few in the south |
| pileperch | Pile perch, *Phanerodon vacca* | all | sightings only (iNaturalist 231) | lives there |
| fisheater | Fish-eating anemone, *Urticina piscivora* | all | Wikipedia (Alaska to La Jolla); iNaturalist 2 at the islands | lives there, few in the south |
| plumose | Giant plumose anemone, *Metridium farcimen* | central | Wikipedia; iNaturalist 115 | in that part only |
| turkishtowel | Turkish towel, *Chondracanthus corymbiferus* | all | sightings only (iNaturalist 46) | lives there |
| splitkelp | Southern stiff kelp, *Laminaria setchellii* | all | sightings only (iNaturalist, none at the islands) | open: at the Channel Islands? |
| pinkrock | Pink coralline crust, *Crusticorallina muricata* | all | looked for and not found under this name | open: which name it goes by |
| sandcastle | Sandcastle worm, *Phragmatopoma californica* | all | sightings only (iNaturalist 2384) | lives there |
| redgorgonian | Red gorgonian, *Leptogorgia chilensis* | channel | ZooKeys 860 (2019), read as a search's summary: Anacapa Island and south; GBIF | in that part only |
| goldengorgonian | California golden gorgonian, *Muricea californica* | channel | ZooKeys 860 (2019), read as a search's summary: Point Conception and south; GBIF | in that part only |
| garibaldi | Garibaldi, *Hypsypops rubicundus* | channel | Wikipedia; Monterey Bay Aquarium garibaldi; iNaturalist 3317 | in that part only |
| giantseabass | Giant sea bass, *Stereolepis gigas* | channel | Wikipedia; iNaturalist 284 | in that part only |
| hornshark | Horn shark, *Heterodontus francisci* | channel | Wikipedia; iNaturalist 1158 | in that part only |

## kelpcoast

Parts: `central` Monterey and Big Sur; `channel` the Channel Islands of California.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| montereycypress | Monterey cypress, *Hesperocyparis macrocarpa* | central | Wikipedia; the park's plant list (planted on the islands) | in that part only |
| montereypine | Monterey pine, *Pinus radiata* | central | Wikipedia; the park's plant list; iNaturalist 916 | in that part only |
| liveoak | Coast live oak, *Quercus agrifolia* | all | WCVP; the park's plant list; iNaturalist 22821 | lives there |
| buckeye | California buckeye, *Aesculus californica* | central | Wikipedia; not on the park's plant list for the islands; iNaturalist | in that part only |
| bishoppine | Bishop pine, *Pinus muricata* | all | Wikipedia; WCVP; the park's plant list | added |
| ceanothus | Blueblossom, *Ceanothus thyrsiflorus* | central | Wikipedia; not on the park's plant list for the islands; iNaturalist | in that part only |
| toyon | Toyon, *Heteromeles arbutifolia* | all | the park's plant list; iNaturalist 24715 | lives there |
| coyotebrush | Coyote brush, *Baccharis pilularis* | all | the park's plant list; iNaturalist 19519 | lives there |
| californiasage | California sagebrush, *Artemisia californica* | all | the park's plant list; iNaturalist 20962 | lives there |
| bushlupine | Yellow bush lupine, *Lupinus arboreus* | all | Wikipedia; the park's plant list; iNaturalist 3402 | lives there |
| monkeyflower | Bush monkeyflower, *Diplacus aurantiacus* | central | Wikipedia; not on the park's plant list for the islands; iNaturalist | in that part only |
| giantcoreopsis | Giant coreopsis, *Leptosyne gigantea* | all | the park's plant list; Wikipedia (also the central coast) | lives there; open: how far north on the mainland |
| needlegrass | Purple needlegrass, *Stipa pulchra* | all | the park's plant list; iNaturalist 735 | lives there |
| californiapoppy | California poppy, *Eschscholzia californica* | all | the park's plant list; iNaturalist 22426 | lives there |
| skylupine | Sky lupine, *Lupinus nanus* | central | not on the park's plant list for the islands; iNaturalist | in that part only |
| goldfields | California goldfields, *Lasthenia californica* | all | the park's plant list; iNaturalist 294 | lives there |
| seasidedaisy | Seaside daisy, *Erigeron glaucus* | all | the park's plant list; iNaturalist 3624 | lives there |
| farewell | Ruby chalice clarkia, *Clarkia rubicunda* | central | Wikipedia; not on the park's plant list for the islands; iNaturalist | in that part only |
| beachstrawberry | Beach strawberry, *Fragaria chiloensis* | central | Wikipedia; not on the park's plant list for the islands; iNaturalist | in that part only |
| thrift | Thrift, *Armeria maritima* | all | the park's plant list; Wikipedia; iNaturalist 825 | added |
| pelican | Brown pelican, *Pelecanus occidentalis* | all | sightings only (iNaturalist 29809) | lives there |
| westerngull | Western gull, *Larus occidentalis* | all | sightings only (iNaturalist 40832) | lives there |
| heermann | Heermann's gull, *Larus heermanni* | all | sightings only (iNaturalist 13588) | lives there |
| brandt | Brandt's cormorant, *Urile penicillatus* | all | sightings only (iNaturalist 13006) | lives there |
| graywhale | Grey whale, *Eschrichtius robustus* | all | sightings only (iNaturalist 1140) | lives there |
| humpback | Humpback whale, *Megaptera novaeangliae* | all | sightings only (iNaturalist 5612) | lives there |
| whitesided | Pacific white-sided dolphin, *Lagenorhynchus obliquidens* | all | sightings only (GBIF 44 round the northern Channel Islands) | lives there |
| muledeer | Mule deer, *Odocoileus hemionus* | central | National Park Service (a search's summary): fox, skunk and mouse are the only native land mammals of the islands; iNaturalist | in that part only |
| elk | Elk, *Cervus canadensis* | central | National Park Service (a search's summary): fox, skunk and mouse are the only native land mammals of the islands; iNaturalist | in that part only |
| coyote | Coyote, *Canis latrans* | central | National Park Service (a search's summary): fox, skunk and mouse are the only native land mammals of the islands; iNaturalist | in that part only |
| bobcat | Bobcat, *Lynx rufus* | central | National Park Service (a search's summary): fox, skunk and mouse are the only native land mammals of the islands; iNaturalist | in that part only |
| redtail | Red-tailed hawk, *Buteo jamaicensis* | all | sightings only (iNaturalist 47409) | lives there |
| turkeyvulture | Turkey vulture, *Cathartes aura* | all | sightings only (iNaturalist 20720) | lives there |
| condor | California condor, *Gymnogyps californianus* | central | Wikipedia; iNaturalist 3007 | in that part only |
| osprey | Osprey, *Pandion haliaetus* | all | sightings only (iNaturalist 13192) | lives there |
| greatblue | Great blue heron, *Ardea herodias* | all | sightings only (iNaturalist 31423) | lives there |
| snowyegret | Snowy egret, *Egretta thula* | all | sightings only (iNaturalist 32326) | lives there |
| blackoyster | Black oystercatcher, *Haematopus bachmani* | all | sightings only (iNaturalist 6132) | lives there |
| longbilled | Long-billed curlew, *Numenius americanus* | all | sightings only (iNaturalist 9008) | lives there |
| baldeagle | Bald eagle, *Haliaeetus leucocephalus* | all | National Park Service (a search's summary): let out on the islands from 2002, and nesting; iNaturalist | added |
| seapalm | Southern sea palm, *Eisenia arborea* | all | sightings only (iNaturalist 765) | lives there |
| featherboa | Feather boa kelp, *Egregia menziesii* | all | sightings only (iNaturalist 6869) | lives there |
| bladderchain | Bladder chain wrack, *Stephanocystis osmundacea* | all | sightings only (iNaturalist 1821) | lives there |
| walkingkelp | Stalked kelp, *Pterygophora californica* | all | Wikipedia; iNaturalist 531 | lives there |
| splitkelp | Southern stiff kelp, *Laminaria setchellii* | all | sightings only (iNaturalist, none at the islands) | open: at the Channel Islands? |
| plumose | Giant plumose anemone, *Metridium farcimen* | central | Wikipedia; iNaturalist 115 | in that part only |
| hydrocoral | California hydrocoral, *Stylaster californicus* | all | sightings only (iNaturalist 66) | lives there |
| sealion | California sea lion, *Zalophus californianus* | all | sightings only (iNaturalist 20466) | lives there |
| harborseal | Harbour seal, *Phoca vitulina* | all | sightings only (iNaturalist 13107) | lives there |
| batray | Bat ray, *Myliobatis californica* | all | sightings only (iNaturalist 1144) | lives there |
| leopardshark | Leopard shark, *Triakis semifasciata* | all | sightings only (iNaturalist 1952) | lives there |
| senorita | SeÃ±orita, *Halichoeres californicus* | all | sightings only (iNaturalist 500) | lives there |
| opaleye | Opaleye, *Girella nigricans* | all | sightings only (iNaturalist 2572) | lives there |
| topsmelt | Topsmelt, *Atherinops affinis* | all | Wikipedia; iNaturalist 1127 | lives there |
| sardine | Pacific sardine, *Sardinops sagax* | all | sightings only (iNaturalist 181) | lives there |
| halfmoon | Halfmoon, *Medialuna californiensis* | all | sightings only (iNaturalist 436) | lives there |
| bluerockfish | Blue rockfish, *Sebastes mystinus* | all | sightings only (iNaturalist 575) | lives there |
| jackmackerel | Pacific jack mackerel, *Trachurus symmetricus* | all | sightings only (iNaturalist 252) | lives there |
| blacksmith | Blacksmith, *Chromis punctipinnis* | all | sightings only (iNaturalist 831) | lives there |
| blackrockfish | Black rockfish, *Sebastes melanops* | central | Wikipedia | added |
| kelprockfish | Kelp rockfish, *Sebastes atrovirens* | all | sightings only (iNaturalist 535) | lives there |
| kelpbass | Kelp bass, *Paralabrax clathratus* | all | sightings only (iNaturalist 2282) | lives there |
| sheephead | California sheephead, *Bodianus pulcher* | all | sightings only (iNaturalist 1325) | lives there |
| copperrockfish | Copper rockfish, *Sebastes caurinus* | all | sightings only (iNaturalist 306) | lives there |
| treefish | Treefish, *Sebastes serriceps* | all | sightings only (iNaturalist 244) | lives there |
| stripedperch | Striped surfperch, *Embiotoca lateralis* | all | Wikipedia (Alaska to Baja California); iNaturalist 1 at the islands | lives there, few in the south |
| pileperch | Pile perch, *Phanerodon vacca* | all | sightings only (iNaturalist 231) | lives there |
| lingcod | Lingcod, *Ophiodon elongatus* | all | sightings only (iNaturalist 451) | lives there |
| pinkrock | Pink coralline crust, *Crusticorallina muricata* | all | looked for and not found under this name | open: which name it goes by |
| sandcastle | Sandcastle worm, *Phragmatopoma californica* | all | sightings only (iNaturalist 2384) | lives there |
| turkishtowel | Turkish towel, *Chondracanthus corymbiferus* | all | sightings only (iNaturalist 46) | lives there |
| puffball | Orange puffball sponge, *Tethya californiana* | all | sightings only (iNaturalist 213) | lives there |
| greenanemone | Giant green anemone, *Anthopleura xanthogrammica* | all | sightings only (iNaturalist 5308) | lives there |
| fisheater | Fish-eating anemone, *Urticina piscivora* | all | Wikipedia (Alaska to La Jolla); iNaturalist 2 at the islands | lives there, few in the south |
| strawberryanemone | Strawberry anemone, *Corynactis californica* | all | sightings only (iNaturalist 1307) | lives there |
| calliarthron | Coralline alga, *Calliarthron tuberculosum* | all | sightings only (iNaturalist 426) | lives there |
| purpleurchin | Purple sea urchin, *Strongylocentrotus purpuratus* | all | sightings only (iNaturalist 8843) | lives there |
| redurchin | Red sea urchin, *Mesocentrotus franciscanus* | all | sightings only (iNaturalist 1216) | lives there |
| batstar | Bat star, *Patiria miniata* | all | sightings only (iNaturalist 12283) | lives there |
| giantstar | Giant spined star, *Pisaster giganteus* | all | sightings only (iNaturalist 1281) | lives there |
| ochrestar | Ochre sea star, *Pisaster ochraceus* | all | sightings only (iNaturalist 19279) | lives there |
| giantkelp | Giant kelp, *Macrocystis pyrifera* | all | sightings only (iNaturalist 8356) | lives there |
| bullkelp | Bull kelp, *Nereocystis luetkeana* | central | Wikipedia; Frontiers bull kelp; iNaturalist 2014 | in that part only |
| surfgrass | Surfgrass, *Phyllospadix torreyi* | all | the park's plant list; iNaturalist 2094 | lives there |
| torreypine | Torrey pine, *Pinus torreyana* | channel | Wikipedia; the park's plant list; Torrey pine; iNaturalist 3299 | in that part only |
| islandironwood | Island ironwood, *Lyonothamnus floribundus* | channel | Wikipedia; WCVP; the park's plant list | added |
| redsandverbena | Red sand verbena, *Abronia maritima* | channel | Wikipedia; the park's plant list; iNaturalist 1610 | in that part only |
| islandfox | Island fox, *Urocyon littoralis* | channel | Wikipedia; National Park Service (a search's summary) | added |
| redgorgonian | Red gorgonian, *Leptogorgia chilensis* | channel | ZooKeys 860 (2019), read as a search's summary: Anacapa Island and south; GBIF | in that part only |
| goldengorgonian | California golden gorgonian, *Muricea californica* | channel | ZooKeys 860 (2019), read as a search's summary: Point Conception and south; GBIF | in that part only |
| giantseabass | Giant sea bass, *Stereolepis gigas* | channel | Wikipedia; iNaturalist 284 | in that part only |
| garibaldi | Garibaldi, *Hypsypops rubicundus* | channel | Wikipedia; Monterey Bay Aquarium garibaldi; iNaturalist 3317 | in that part only |
| hornshark | Horn shark, *Heterodontus francisci* | channel | Wikipedia; iNaturalist 1158 | in that part only |
| dunebuckwheat | Seacliff buckwheat, *Eriogonum parvifolium* | all | sightings only (GBIF Monterey 1983, Channel Islands 706) | added |
| lemonadeberry | Lemonade berry, *Rhus integrifolia* | channel | sightings only (GBIF Monterey 44, Channel Islands 4215) | added |
| douglasiris | Douglas iris, *Iris douglasiana* | central | sightings only (GBIF Monterey 1659, Channel Islands 1) | added |
| tidytips | Tidy tips, *Layia platyglossa* | all | sightings only (GBIF Monterey 676, Channel Islands 386) | added |
| coastpaintbrush | Coast paintbrush, *Castilleja affinis* | all | sightings only (GBIF Monterey 1106, Channel Islands 1013) | added |
| bluedicks | Blue dicks, *Dipterostemon capitatus* | all | sightings only (GBIF Monterey 2508, Channel Islands 2415) | added |
| blueeyedgrass | Blue-eyed grass, *Sisyrinchium bellum* | all | sightings only (GBIF Monterey 2777, Channel Islands 1129) | added |
| checkerbloom | Checkerbloom, *Sidalcea malviflora* | all | sightings only (GBIF Monterey 1795, Channel Islands 241) | added |
| yarrow | Yarrow, *Achillea millefolium* | all | sightings only (GBIF Monterey 3024, Channel Islands 962) | added |
| californiaquail | California quail, *Callipepla californica* | central | sightings only (GBIF Monterey 84467, Channel Islands 17489) | added |
| violetgreen | Violet-green swallow, *Tachycineta thalassina* | all | sightings only (GBIF Monterey 54323, Channel Islands 3707) | added |
| cliffswallow | American cliff swallow, *Petrochelidon pyrrhonota* | all | sightings only (GBIF Monterey 37018, Channel Islands 21962) | added |
| whitethroated | White-throated swift, *Aeronautes saxatalis* | all | sightings only (GBIF Monterey 10171, Channel Islands 20468) | added |
| mourningdove | Mourning dove, *Zenaida macroura* | all | sightings only (GBIF Monterey 125203, Channel Islands 148886) | added |
| redwing | Red-winged blackbird, *Agelaius phoeniceus* | central | sightings only (GBIF Monterey 83048, Channel Islands 48839) | added |
| raven | Common raven, *Corvus corax* | all | sightings only (GBIF Monterey 97929, Channel Islands 107105) | added |
| commonmurre | Common murre, *Uria aalge* | all | sightings only (GBIF Monterey 33697, Channel Islands 2932) | added |
| eleganttern | Elegant tern, *Thalasseus elegans* | all | sightings only (GBIF Monterey 21993, Channel Islands 14062) | added |
| sooty | Sooty shearwater, *Ardenna grisea* | all | sightings only (GBIF Monterey 17334, Channel Islands 7836) | added |
| westerngrebe | Western grebe, *Aechmophorus occidentalis* | all | sightings only (GBIF Monterey 36491, Channel Islands 25565) | added |
| surfscoter | Surf scoter, *Melanitta perspicillata* | all | sightings only (GBIF Monterey 52804, Channel Islands 17816) | added |
| willet | Willet, *Tringa semipalmata* | all | sightings only (GBIF Monterey 31273, Channel Islands 33221) | added |
| godwit | Marbled godwit, *Limosa fedoa* | all | sightings only (GBIF Monterey 36106, Channel Islands 19954) | added |
| blackturnstone | Black turnstone, *Arenaria melanocephala* | all | sightings only (GBIF Monterey 33872, Channel Islands 7852) | added |
| egret | Great egret, *Ardea alba* | all | sightings only (GBIF Monterey 81394, Channel Islands 51265) | added |
| brushrabbit | Brush rabbit, *Sylvilagus bachmani* | central | sightings only (GBIF Monterey 2477, Channel Islands 318) | added |

## antarctic

One land, the west coast of the Antarctic Peninsula in its summer (November to February). GBIF: the box 62 to 68° S, 55 to 70° W (2026-12-23).

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| hairgrass | Antarctic hair grass, *Deschampsia antarctica* | there | sightings only (GBIF 578) | added |
| pearlwort | Antarctic pearlwort, *Colobanthus quitensis* | there | sightings only (GBIF 427) | added |
| hookmoss | Sickle-leaved hook-moss, *Sanionia uncinata* | there | sightings only (GBIF 1431) | added |
| bankmoss | Strict haircap, *Polytrichum strictum* | there | sightings only (GBIF 231) | added |
| beardlichen | Antarctic beard lichen, *Usnea antarctica* | there | sightings only (GBIF 749) | added |
| sunburstlichen | Elegant sunburst lichen, *Rusavskia elegans* | there | sightings only (GBIF 527) | added |
| prasiola | Crisped prasiola, *Prasiola crispa* | there | sightings only (GBIF 177) | added |
| gentoo | Gentoo penguin, *Pygoscelis papua* | there | sightings only (GBIF 16148) | added |
| adelie | Adélie penguin, *Pygoscelis adeliae* | there | sightings only (GBIF 14311) | added |
| chinstrap | Chinstrap penguin, *Pygoscelis antarcticus* | there | sightings only (GBIF 10351) | added |
| weddellseal | Weddell seal, *Leptonychotes weddellii* | there | sightings only (GBIF 47751) | added |
| crabeater | Crabeater seal, *Lobodon carcinophaga* | there | sightings only (GBIF 56955) | added |
| humpback | Humpback whale, *Megaptera novaeangliae* | there | sightings only (GBIF 43431) | added |
| antarcticminke | Antarctic minke whale, *Balaenoptera bonaerensis* | there | sightings only (GBIF 181) | added |
| orca | Killer whale, *Orcinus orca* | there | sightings only (GBIF 2407) | added |
| giantpetrel | Southern giant petrel, *Macronectes giganteus* | there | sightings only (GBIF 8632) | added |
| brownskua | Brown skua, *Stercorarius antarcticus* | there | sightings only (GBIF 6508) | added |
| snowpetrel | Snow petrel, *Pagodroma nivea* | there | sightings only (GBIF 3557) | added |
| capepetrel | Cape petrel, *Daption capense* | there | sightings only (GBIF 5651) | added |
| kelpgull | Kelp gull, *Larus dominicanus* | there | sightings only (GBIF 10161) | added |
| antarctictern | Antarctic tern, *Sterna vittata* | there | sightings only (GBIF 9638) | added |
| antarcticshag | Antarctic shag, *Leucocarbo bransfieldensis* | there | sightings only (GBIF 953) | added |
| stormpetrel | Wilson's storm petrel, *Oceanites oceanicus* | there | sightings only (GBIF 11061) | added |
| sheathbill | Snowy sheathbill, *Chionis albus* | there | sightings only (GBIF 6107) | added |
| strapweed | Giant strap weed, *Himantothallus grandifolius* | there | sightings only (GBIF 1200) | added |
| menziesii | Menzies' sour weed, *Desmarestia menziesii* | there | sightings only (GBIF 158) | added |
| iridaea | Antarctic rainbow weed, *Iridaea cordata* | there | sightings only (GBIF 1288) | added |
| palmaria | Antarctic dulse, *Palmaria decipiens* | there | sightings only (GBIF 802) | added |
| icecrust | Antarctic coralline crust, *Clathromorphum obtectulum* | there | sightings only (GBIF 19) | added |
| dendrilla | Antarctic yellow sponge, *Dendrilla antarctica* | there | sightings only (GBIF 867) | added |
| mycale | Antarctic volcano sponge, *Mycale acerata* | there | sightings only (GBIF 864) | added |
| cactussponge | Cactus sponge, *Isodictya erinacea* | there | sightings only (GBIF 82) | added |
| icesoftcoral | Antarctic soft coral, *Alcyonium antarcticum* | there | sightings only (GBIF 16) | added |
| seasquirt | Warty sea squirt, *Cnemidocarpa verrucosa* | there | sightings only (GBIF 1153) | added |
| iceanemone | Antarctic anemone, *Urticinopsis antarctica* | there | sightings only (GBIF 12) | added |
| odontaster | Antarctic red star, *Odontaster validus* | there | sightings only (GBIF 2061) | added |
| brucestar | Antarctic brooding star, *Diplasterias brucei* | there | sightings only (GBIF 836) | added |
| sunstar | Antarctic sun star, *Labidiaster annulatus* | there | sightings only (GBIF 1022) | added |
| iceurchin | Antarctic sea urchin, *Sterechinus neumayeri* | there | sightings only (GBIF 1972) | added |
| icefeatherstar | Antarctic feather star, *Promachocrinus kerguelensis* | there | sightings only (GBIF 426) | added |
| leopardseal | Leopard seal, *Hydrurga leptonyx* | there | sightings only (GBIF 6668) | added |
| weddellunder | Weddell seal, *Leptonychotes weddellii* | there | sightings only (GBIF 47751) | added |
| blackrockcod | Black rockcod, *Notothenia coriiceps* | there | sightings only (GBIF 269) | added |
| emeraldrockcod | Emerald rockcod, *Trematomus bernacchii* | there | sightings only (GBIF 120) | added |
| mackerelicefish | Mackerel icefish, *Champsocephalus gunnari* | there | sightings only (GBIF 212) | added |
| silverfish | Antarctic silverfish, *Pleuragramma antarctica* | there | sightings only (GBIF 202) | added |
| krill | Antarctic krill, *Euphausia superba* | there | sightings only (GBIF 129182) | added |
| antarcticjelly | Antarctic jellyfish, *Diplulmaris antarctica* | there | sightings only (GBIF 6) | added |
| giantjelly | Giant Antarctic jellyfish, *Desmonema glaciale* | there | sightings only (GBIF 19) | added |

## redcentre

One land, the ranges and the plains round Alice Springs and Uluru, in the dry and after rain. GBIF: the box 21 to 26.5° S, 129.5 to 136.5° E (2026-12-24). Left out for want of sightings there: the brolga (49), the golden billy buttons (*Senecio gregorii*, 0).

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| ghostgum | Ghost gum, *Corymbia aparrerinja* | there | sightings only (GBIF 968) | added |
| desertoak | Desert oak, *Allocasuarina decaisneana* | there | sightings only (GBIF 650) | added |
| mulga | Mulga, *Acacia aneura* | there | sightings only (GBIF 1957) | added |
| riverredgum | River red gum, *Eucalyptus camaldulensis* | there | sightings only (GBIF 940) | added |
| bloodwood | Desert bloodwood, *Corymbia opaca* | there | sightings only (GBIF 142) | added |
| centralironwood | Southern ironwood, *Acacia estrophiolata* | there | sightings only (GBIF 1379) | added |
| corkwood | Long-leaf corkwood, *Hakea lorea* | there | sightings only (GBIF 1384) | added |
| oldspinifex | Giant grey spinifex, *Triodia longiceps* | there | sightings only (GBIF 332) | added |
| silversenna | Silver senna, *Senna artemisioides* | there | sightings only (GBIF 7932) | added |
| turkeybush | Crimson turkey bush, *Eremophila latrobei* | there | sightings only (GBIF 2892) | added |
| witchettybush | Witchetty bush, *Acacia kempeana* | there | sightings only (GBIF 2719) | added |
| umbrellabush | Umbrella bush, *Acacia ligulata* | there | sightings only (GBIF 1098) | added |
| spinifex | Hard spinifex, *Triodia basedowii* | there | sightings only (GBIF 951) | added |
| softspinifex | Soft spinifex, *Triodia pungens* | there | sightings only (GBIF 746) | added |
| whitesunray | Common white sunray, *Rhodanthe floribunda* | there | sightings only (GBIF 1070) | added |
| goldensunray | Charles's golden sunray, *Rhodanthe charsleyae* | there | sightings only (GBIF 476) | added |
| pinkeverlasting | Pink everlasting, *Schoenia cassiniana* | there | sightings only (GBIF 364) | added |
| parakeelya | Broad-leaved parakeelya, *Calandrinia balonensis* | there | sightings only (GBIF 553) | added |
| desertpea | Sturt's desert pea, *Swainsona formosa* | there | sightings only (GBIF 99) | added |
| poachedegg | Poached egg daisy, *Polycalymma stuartii* | there | sightings only (GBIF 516) | added |
| mullamulla | Pink mulla mulla, *Ptilotus exaltatus* | there | sightings only (GBIF 765) | added |
| silvertails | Silver tails, *Ptilotus obovatus* | there | sightings only (GBIF 2051) | added |
| camelbush | Camel bush, *Trichodesma zeylanicum* | there | sightings only (GBIF 1132) | added |
| bluepincushion | Blue pincushion, *Brunonia australis* | there | sightings only (GBIF 521) | added |
| redkangaroo | Red kangaroo, *Osphranter rufus* | there | sightings only (GBIF 3561) | added |
| euro | Common wallaroo, *Osphranter robustus* | there | sightings only (GBIF 6235) | added |
| dingo | Dingo, *Canis lupus dingo* | there | sightings only (GBIF 19 under this name, 2493 as *Canis familiaris*) | added |
| emu | Emu, *Dromaius novaehollandiae* | there | sightings only (GBIF 989) | added |
| ausbustard | Australian bustard, *Ardeotis australis* | there | sightings only (GBIF 1199) | added |
| crestedpigeon | Crested pigeon, *Ocyphaps lophotes* | there | sightings only (GBIF 25427) | added |
| spinifexpigeon | Spinifex pigeon, *Geophaps plumifera* | there | sightings only (GBIF 4175) | added |
| whitefacedheron | White-faced heron, *Egretta novaehollandiae* | there | sightings only (GBIF 6497) | added |
| whiteheadedstilt | Pied stilt, *Himantopus leucocephalus* | there | sightings only (GBIF 5875) | added |
| auspelican | Australian pelican, *Pelecanus conspicillatus* | there | sightings only (GBIF 603) | added |
| greyteal | Grey teal, *Anas gracilis* | there | sightings only (GBIF 9200) | added |
| blackduck | Pacific black duck, *Anas superciliosa* | there | sightings only (GBIF 6866) | added |
| budgerigar | Budgerigar, *Melopsittacus undulatus* | there | sightings only (GBIF 19378) | added |
| galah | Galah, *Eolophus roseicapilla* | there | sightings only (GBIF 17123) | added |
| corella | Little corella, *Cacatua sanguinea* | there | sightings only (GBIF 3867) | added |
| blackcockatoo | Red-tailed black cockatoo, *Calyptorhynchus banksii* | there | sightings only (GBIF 3981) | added |
| cockatiel | Cockatiel, *Nymphicus hollandicus* | there | sightings only (GBIF 5540) | added |
| zebrafinch | Zebra finch, *Taeniopygia castanotis* | there | sightings only (GBIF 33993) | added |
| fairymartin | Fairy martin, *Petrochelidon ariel* | there | sightings only (GBIF 5186) | added |
| rainbowbeeeater | Rainbow bee-eater, *Merops ornatus* | there | sightings only (GBIF 8259) | added |
| wedgetail | Wedge-tailed eagle, *Aquila audax* | there | sightings only (GBIF 5583) | added |
| whistlingkite | Whistling kite, *Haliastur sphenurus* | there | sightings only (GBIF 10202) | added |
| spottednightjar | Spotted nightjar, *Eurostopodus argus* | there | sightings only (GBIF 807) | added |
| kite | Black kite, *Milvus migrans* | there | sightings only (GBIF 12730) | added |

## madagascar

One land, the dry west and south-west of Madagascar, from Morondava down to the spiny forest, in the dry and in the rains. GBIF: the box 19 to 25.7° S, 43 to 46° E (2026-12-24). The ring-tailed lemur has its northern limit just south of Morondava (Kirindy Mitea), so it stands in both halves; Grandidier's baobab is left out of the spiny forest, the octopus trees out of the north. Left out for want of sightings there: papyrus (1), the sacred ibis of the island (*Threskiornis bernieri*, 2), the fiddler crabs (10 at most).

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| grandidier | Grandidier's baobab, *Adansonia grandidieri* | there | sightings only (GBIF 351) | added |
| fony | Fony baobab, *Adansonia rubrostipa* | there | sightings only (GBIF 728) | added |
| bismarck | Bismarck palm, *Bismarckia nobilis* | there | sightings only (GBIF 111) | added |
| tamarind | Tamarind, *Tamarindus indica* | there | sightings only (GBIF 102) | added |
| ilala | Ilala palm, *Hyphaene coriacea* | there | sightings only (GBIF 84) | added |
| marula | Marula, *Sclerocarya birrea* | there | sightings only (GBIF 116) | added |
| colvillea | Colville's glory, *Colvillea racemosa* | there | sightings only (GBIF 30) | added |
| octopustree | Octopus tree, *Didierea madagascariensis* | there | sightings only (GBIF 385) | added |
| fantsilotse | Madagascar ocotillo, *Alluaudia procera* | there | sightings only (GBIF 103) | added |
| pachypodium | Geay's pachypodium, *Pachypodium geayi* | there | sightings only (GBIF 198) | added |
| whitemangrove | White mangrove, *Avicennia marina* | there | sightings only (GBIF 44) | added |
| mangroveapple | White-flowered apple mangrove, *Sonneratia alba* | there | sightings only (GBIF 47) | added |
| looproot | Loop-root mangrove, *Rhizophora mucronata* | there | sightings only (GBIF 45) | added |
| elephantsfoot | Elephant's foot, *Pachypodium rosulatum* | there | sightings only (GBIF 230) | added |
| silverthicket | Silver thicket, *Euphorbia stenoclada* | there | sightings only (GBIF 315) | added |
| crownofthorns | Crown of thorns, *Euphorbia milii* | there | sightings only (GBIF 41) | added |
| uncarina | Succulent sesame, *Uncarina grandidieri* | there | sightings only (GBIF 48) | added |
| feltbush | Felt bush, *Kalanchoe beharensis* | there | sightings only (GBIF 35) | added |
| mustardtree | Narrow-leaved mustard tree, *Salvadora angustifolia* | there | sightings only (GBIF 135) | added |
| tanglehead | Tanglehead, *Heteropogon contortus* | there | sightings only (GBIF 70) | added |
| threeawn | Reddish three-awn, *Aristida rufescens* | there | sightings only (GBIF 23) | added |
| couchgrass | Star grass, *Cynodon dactylon* | there | sightings only (GBIF 78) | added |
| mauritiusreed | Mauritius reed, *Phragmites mauritianus* | there | sightings only (GBIF 46) | added |
| bluewaterlily | Blue water lily, *Nymphaea nouchali* | there | sightings only (GBIF 45) | added |
| periwinkle | Madagascar periwinkle, *Catharanthus roseus* | there | sightings only (GBIF 100) | added |
| rattlepod | Rattlepod, *Crotalaria retusa* | there | sightings only (GBIF 60) | added |
| chandelierplant | Chandelier plant, *Kalanchoe delagoensis* | there | sightings only (GBIF 23) | added |
| treealoe | Malagasy tree aloe, *Aloe divaricata* | there | sightings only (GBIF 169) | added |
| malagasybindweed | Dwarf morning glory, *Evolvulus alsinoides* | there | sightings only (GBIF 113) | added |
| dayflower | Tropical spiderwort, *Commelina benghalensis* | there | sightings only (GBIF 6) | added |
| flamelily | Flame lily, *Gloriosa superba* | there | sightings only (GBIF 84) | added |
| devilsthorn | Devil's thorn, *Tribulus terrestris* | there | sightings only (GBIF 50) | added |
| morningglory | Beach morning glory, *Ipomoea pes-caprae* | there | sightings only (GBIF 44) | added |
| ringtail | Ring-tailed lemur, *Lemur catta* | there | sightings only (GBIF 308) | added |
| sifaka | Verreaux's sifaka, *Propithecus verreauxi* | there | sightings only (GBIF 642) | added |
| egret | Great egret, *Ardea alba* | there | sightings only (GBIF 788) | added |
| cattleegret | Western cattle egret, *Ardea ibis* | there | sightings only (GBIF 1083) | added |
| dimorphicegret | Dimorphic egret, *Egretta dimorpha* | there | sightings only (GBIF 1483 as *Egretta garzetta*) | added |
| humblotheron | Humblot's heron, *Ardea humbloti* | there | sightings only (GBIF 533) | added |
| blackheron | Black heron, *Egretta ardesiaca* | there | sightings only (GBIF 112) | added |
| malagasyfisheagle | Madagascar fish eagle, *Icthyophaga vociferoides* | there | sightings only (GBIF 42) | added |
| harrierhawk | Madagascar harrier-hawk, *Polyboroides radiatus* | there | sightings only (GBIF 1184) | added |
| yellowbilledkite | Yellow-billed kite, *Milvus aegyptius* | there | sightings only (GBIF 92) | added |
| sicklebill | Sickle-billed vanga, *Falculea palliata* | there | sightings only (GBIF 1171) | added |
| vasaparrot | Greater vasa parrot, *Coracopsis vasa* | there | sightings only (GBIF 1581) | added |
| whitefacedduck | White-faced whistling duck, *Dendrocygna viduata* | there | sightings only (GBIF 483) | added |
| giantcoua | Giant coua, *Coua gigas* | there | sightings only (GBIF 1376) | added |
| piedcrow | Pied crow, *Corvus albus* | there | sightings only (GBIF 4608) | added |
| malagasyflyingfox | Madagascan flying fox, *Pteropus rufus* | there | sightings only (GBIF 27) | added |
| barnowl | Western barn owl, *Tyto alba* | there | sightings only (GBIF 70) | added |
| crabplover | Crab-plover, *Dromas ardeola* | there | sightings only (GBIF 480) | added |
| olivebeeeater | Olive bee-eater, *Merops superciliosus* | there | sightings only (GBIF 4042) | added |
| lovebird | Grey-headed lovebird, *Agapornis canus* | there | sightings only (GBIF 2086) | added |
| fody | Red fody, *Foudia madagascariensis* | there | sightings only (GBIF 2961) | added |
| malagasyhoopoe | Madagascar hoopoe, *Upupa marginata* | there | sightings only (GBIF 2699) | added |
| cresteddrongo | Crested drongo, *Dicrurus forficatus* | there | sightings only (GBIF 4684) | added |
| mascarenemartin | Mascarene martin, *Phedina borbonica* | there | sightings only (GBIF 700) | added |
| guineafowl | Helmeted guineafowl, *Numida meleagris* | there | sightings only (GBIF 469) | added |
| malagasypondheron | Malagasy pond heron, *Ardeola idae* | there | sightings only (GBIF 214) | added |
| squacco | Squacco heron, *Ardeola ralloides* | there | sightings only (GBIF 266) | added |
| redbilledteal | Red-billed teal, *Anas erythrorhyncha* | there | sightings only (GBIF 437) | added |
| stilt | Black-winged stilt, *Himantopus himantopus* | there | sightings only (GBIF 1455) | added |
| glossyibis | Glossy ibis, *Plegadis falcinellus* | there | sightings only (GBIF 45) | added |
| whimbrel | Whimbrel, *Numenius phaeopus* | there | sightings only (GBIF 1644) | added |
| crestedtern | Greater crested tern, *Thalasseus bergii* | there | sightings only (GBIF 460) | added |

## altiplano

One land, the high plain where Bolivia, Chile and Argentina meet, in the dry and in the rains; and its salt flat (Uyuni). GBIF: the box 18.5 to 24° S, 66 to 69.3° W (2026-12-24). Left out for want of sightings there: the mountain caracara (*Phalcoboenus megalopterus*, 8). *Nototriche turritella* was not looked up by itself, only its genus. Baird's sandpiper and Wilson's phalarope are there in the rains alone: they breed in North America.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| quenoa | Queñoa, *Polylepis tarapacana* | there | sightings only (GBIF 70) | added |
| pasacana | Cardón grande, *Leucostele atacamensis* | there | sightings only (GBIF 479) | added |
| yareta | Yareta, *Azorella compacta* | there | sightings only (GBIF 285) | added |
| tola | Tola, *Parastrephia quadrangularis* | there | sightings only (GBIF 90) | added |
| leatola | Broom tola, *Baccharis tola* | there | sightings only (GBIF 81) | added |
| anaguaya | Añagua, *Adesmia spinosissima* | there | sightings only (GBIF 23) | added |
| chuquiraga | Chuquiraga, *Chuquiraga atacamensis* | there | sightings only (GBIF 48) | added |
| ichu | Ichu, *Jarava ichu* | there | sightings only (GBIF 37) | added |
| pajabrava | Paja brava, *Festuca orthophylla* | there | sightings only (GBIF 139) | added |
| distichia | Distichia, *Distichia muscoides* | there | sightings only (GBIF 10) | added |
| oxychloe | Oxychloe, *Oxychloe andina* | there | sightings only (GBIF 77) | added |
| werneria | Bog werneria, *Werneria pygmaea* | there | sightings only (GBIF 27) | added |
| andeangentian | Andean gentian, *Gentiana sedifolia* | there | sightings only (GBIF 9) | added |
| pycnophyllum | Pycnophyllum, *Pycnophyllum molle* | there | sightings only (GBIF 15) | added |
| puskayo | Puskayo, *Cumulopuntia boliviana* | there | sightings only (GBIF 119) | added |
| nototriche | Nototriche, *Nototriche turritella* | there | sightings only (GBIF 56 for the genus) | added |
| calandrinia | Cushion purslane, *Calandrinia compacta* | there | sightings only (GBIF 5) | added |
| vicuna | Vicuña, *Vicugna vicugna* | there | sightings only (GBIF 1197) | added |
| culpeo | Culpeo, *Lycalopex culpaeus* | there | sightings only (GBIF 425) | added |
| viscacha | Southern viscacha, *Lagidium viscacia* | there | sightings only (GBIF 1428) | added |
| jamesflamingo | James's flamingo, *Phoenicoparrus jamesi* | there | sightings only (GBIF 3112) | added |
| andeanflamingo | Andean flamingo, *Phoenicoparrus andinus* | there | sightings only (GBIF 3993) | added |
| chileanflamingo | Chilean flamingo, *Phoenicopterus chilensis* | there | sightings only (GBIF 3709) | added |
| punarhea | Puna rhea, *Rhea tarapacensis* | there | sightings only (GBIF 101 under this name, 1523 as *Rhea pennata*) | added |
| andeangoose | Andean goose, *Chloephaga melanoptera* | there | sightings only (GBIF 3851 as *Oressochen melanopterus*) | added |
| punaibis | Puna ibis, *Plegadis ridgwayi* | there | sightings only (GBIF 791) | added |
| andeanavocet | Andean avocet, *Recurvirostra andina* | there | sightings only (GBIF 2452) | added |
| andeanlapwing | Andean lapwing, *Vanellus resplendens* | there | sightings only (GBIF 769) | added |
| bairds | Baird's sandpiper, *Calidris bairdii* | there | sightings only (GBIF 3095) | added |
| punatinamou | Puna tinamou, *Tinamotis pentlandii* | there | sightings only (GBIF 721) | added |
| giantcoot | Giant coot, *Fulica gigantea* | there | sightings only (GBIF 1815) | added |
| punateal | Puna teal, *Spatula puna* | there | sightings only (GBIF 2182) | added |
| crestedduck | Crested duck, *Lophonetta specularioides* | there | sightings only (GBIF 4030) | added |
| wilsonsphalarope | Wilson's phalarope, *Phalaropus tricolor* | there | sightings only (GBIF 914) | added |
| andeangull | Andean gull, *Chroicocephalus serranus* | there | sightings only (GBIF 4350) | added |
| blacksiskin | Black siskin, *Spinus atratus* | there | sightings only (GBIF 1053) | added |
| andeanswallow | Andean swallow, *Orochelidon andecola* | there | sightings only (GBIF 264) | added |
| andeancondor | Andean condor, *Vultur gryphus* | there | sightings only (GBIF 206) | added |
| variablehawk | Variable hawk, *Geranoaetus polyosoma* | there | sightings only (GBIF 1593) | added |
| andeannightjar | Band-winged nightjar, *Systellura longirostris* | there | sightings only (GBIF 31) | added |

## namib

One land, the Namib of Namibia between the Kuiseb and the Orange with the foot of the escarpment. GBIF: the box 22 to 27° S, 14 to 17° E (2026-12-24). The sand sea, the gravel plains and the stony hills are its three shapes; a kind that keeps to some of them has them named.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| camelthorn | Camelthorn, *Vachellia erioloba* | the sand sea, the plains | sightings only (GBIF 708) | added |
| quivertree | Quiver tree, *Aloidendron dichotomum* | the hills | sightings only (GBIF 334) | added |
| shepherdstree | Shepherd's tree, *Boscia albitrunca* | all | sightings only (GBIF 144) | added |
| deadthorn | Dead camelthorn, *Vachellia erioloba* | the white pans | sightings only (GBIF 708) | added |
| nara | !Nara, *Acanthosicyos horridus* | the sand sea | sightings only (GBIF 480) | added |
| dollarbush | Dollar bush, *Tetraena stapffii* | the sand sea, the plains | sightings only (GBIF 444) | added |
| waitabit | Wait-a-bit thorn, *Senegalia mellifera* | the hills | sightings only (GBIF 80) | lives there |
| pencilbush | Pencil bush, *Arthraerua leubnitziae* | the plains | sightings only (GBIF 282) | added |
| trumpetthorn | Three-thorn, *Rhigozum trichotomum* | the plains, the hills | sightings only (GBIF 73) | added |
| damaraspurge | Damara milkbush, *Euphorbia damarana* | the plains, the hills | sightings only (GBIF 33) | added |
| welwitschia | Welwitschia, *Welwitschia mirabilis* | the plains | sightings only (GBIF 509) | added |
| bushmangrass | Tall bushman grass, *Stipagrostis ciliata* | all | sightings only (GBIF 177) | added |
| silkygrass | Silky bushman grass, *Stipagrostis uniplumis* | all | sightings only (GBIF 76) | added |
| dubbeltjie | Zeyher's devil's thorn, *Tribulus zeyheri* | all | sightings only (GBIF 84) | added |
| goldencleome | Yellow mouse-whiskers, *Cleome foliosa* | all | sightings only (GBIF 59) | added |
| desertsesame | Desert sesame, *Sesamum capense* | all | sightings only (GBIF 41) | added |
| desertrose | Desert rose, *Hermannia stricta* | all | sightings only (GBIF 33) | added |
| duikerroot | Duiker's root, *Grielum sinuatum* | all | sightings only (GBIF 47) | added |
| whitegazania | White gazania, *Gazania jurineifolia* | all | sightings only (GBIF 80) | added |
| vermeerbos | Vermeerbos, *Geigeria ornativa* | all | sightings only (GBIF 152) | added |
| duneparsley | Dune succulent, *Trianthema hereroensis* | the sand sea | sightings only (GBIF 19) | added |
| iceplant | Giant ice plant, *Mesembryanthemum guerichianum* | all | sightings only (GBIF 134) | added |
| krantzaloe | Sand aloe, *Aloe asperifolia* | the plains | sightings only (GBIF 144) | added |
| hereroaloe | Herero aloe, *Aloe hereroensis* | the plains, the hills | sightings only (GBIF 101) | added |
| gemsbok | Gemsbok, *Oryx gazella* | all | sightings only (GBIF 1152) | added |
| springbok | Springbok, *Antidorcas marsupialis* | all | sightings only (GBIF 656) | added |
| mountainzebra | Hartmann's mountain zebra, *Equus zebra* | the plains, the hills | sightings only (GBIF 16) | added |
| ostrich | Common ostrich, *Struthio camelus* | all | sightings only (GBIF 3714) | lives there |
| jackal | Black-backed jackal, *Lupulella mesomelas* | all | sightings only (GBIF 504) | lives there |
| batearedfox | Bat-eared fox, *Otocyon megalotis* | the sand sea, the plains | sightings only (GBIF 111) | added |
| ludwigsbustard | Ludwig's bustard, *Neotis ludwigii* | the plains | sightings only (GBIF 1216) | added |
| secretarybird | Secretarybird, *Sagittarius serpentarius* | all | sightings only (GBIF 317) | lives there |
| lappetvulture | Lappet-faced vulture, *Torgos tracheliotos* | all | sightings only (GBIF 752) | added |
| chantinggoshawk | Pale chanting goshawk, *Melierax canorus* | all | sightings only (GBIF 3944) | added |
| vulture | White-backed vulture, *Gyps africanus* | all | sightings only (GBIF 969) | lives there |
| egyptianfreetail | Egyptian free-tailed bat, *Tadarida aegyptiaca* | all | sightings only (GBIF 15) | added |
| sociableweaver | Sociable weaver, *Philetairus socius* | the sand sea, the plains | sightings only (GBIF 5059) | added |
| sandgrouse | Namaqua sandgrouse, *Pterocles namaqua* | all | sightings only (GBIF 3466) | added |
| piedcrow | Pied crow, *Corvus albus* | all | sightings only (GBIF 3906) | added |
| palewinged | Pale-winged starling, *Onychognathus nabouroup* | the hills | sightings only (GBIF 4165) | added |
| rockmartin | Rock martin, *Ptyonoprogne fuligula* | the plains, the hills | sightings only (GBIF 4268) | added |
| capedove | Ring-necked dove, *Streptopelia capicola* | all | sightings only (GBIF 4341) | lives there |
| littleswift | Little swift, *Apus affinis* | all | sightings only (GBIF 1346) | lives there |
| guineafowl | Helmeted guineafowl, *Numida meleagris* | all | sightings only (GBIF 2469) | lives there |

## tibet

One land, the Tibetan plateau with the Changtang and its lakes, 4,300 to 5,000 m. GBIF: the box 29.5 to 36° N, 80 to 96° E (2026-12-24). The box takes in the edge of the Himalaya and much of the lower south, so a kind was also looked for in the middle of the plateau (30 to 33° N, 86 to 93° E); each has records there but the saker, which few people go to see. Of the wild yak there are none in that middle: it lives in the empty north-west of the box.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| tibetcaragana | Tibetan peashrub, *Caragana versicolor* | all | sightings only (GBIF 18) | added |
| shrubbycinquefoil | Small-leaved cinquefoil, *Dasiphora parvifolia* | all | sightings only (GBIF 94) | added |
| tibetseabuckthorn | Tibetan sea buckthorn, *Hippophae tibetana* | the rivers, the slopes | sightings only (GBIF 57) | added |
| creepingtamarisk | Creeping false tamarisk, *Myricaria prostrata* | the rivers | sightings only (GBIF 95) | added |
| pingiijuniper | Ping juniper, *Juniperus pingii* | all | sightings only (GBIF 45) | added |
| kobresia | Tibetan turf sedge, *Carex parvula* | all | sightings only (GBIF 178) | added |
| featherstipa | Purple feather grass, *Stipa purpurea* | all | sightings only (GBIF 257) | added |
| moorcroftsedge | Moorcroft's sedge, *Carex moorcroftii* | all | sightings only (GBIF 126) | added |
| cushionjasmine | Cushion rock jasmine, *Androsace tapete* | all | sightings only (GBIF 162) | added |
| mosssandwort | Moss sandwort, *Arenaria bryophylla* | all | sightings only (GBIF 171) | added |
| bluepoppy | Prickly blue poppy, *Meconopsis horridula* | all | sightings only (GBIF 126) | added |
| veitchgentian | Veitch's gentian, *Gentiana veitchiorum* | all | sightings only (GBIF 52) | added |
| tibetedelweiss | Dwarf edelweiss, *Leontopodium pusillum* | all | sightings only (GBIF 195) | added |
| yellowlousewort | Long-tubed lousewort, *Pedicularis longiflora* | all | sightings only (GBIF 111) | added |
| incarvillea | Tibetan trumpet flower, *Incarvillea younghusbandii* | all | sightings only (GBIF 61) | added |
| flaccidaster | Tibetan aster, *Aster flaccidus* | all | sightings only (GBIF 126) | added |
| tibetdelphinium | Tibetan larkspur, *Delphinium caeruleum* | all | sightings only (GBIF 121) | added |
| smalllocoweed | Small-leaved locoweed, *Oxytropis microphylla* | all | sightings only (GBIF 86) | added |
| silverweed | Silverweed, *Potentilla anserina* | all | sightings only (GBIF 77) | lives there |
| wildyak | Wild yak, *Bos mutus* | all | sightings only (GBIF 25) | added |
| kiang | Kiang, *Equus kiang* | all | sightings only (GBIF 128) | added |
| chiru | Chiru, *Pantholops hodgsonii* | all | sightings only (GBIF 110) | added |
| tibetgazelle | Tibetan gazelle, *Procapra picticaudata* | all | sightings only (GBIF 77) | added |
| tibetfox | Tibetan fox, *Vulpes ferrilata* | all | sightings only (GBIF 39) | added |
| wolf | Grey wolf, *Canis lupus* | all | sightings only (GBIF 48) | lives there |
| blackneckedcrane | Black-necked crane, *Grus nigricollis* | the lakes, the rivers, the wet meadows | sightings only (GBIF 141) | added |
| barheadedgoose | Bar-headed goose, *Anser indicus* | all | sightings only (GBIF 308) | added |
| ruddyshelduck | Ruddy shelduck, *Tadorna ferruginea* | the lakes, the rivers, the wet meadows | sightings only (GBIF 551) | added |
| brownheadedgull | Brown-headed gull, *Chroicocephalus brunnicephalus* | the lakes, the rivers, the wet meadows | sightings only (GBIF 372) | lives there |
| grebe | Great crested grebe, *Podiceps cristatus* | the lakes | sightings only (GBIF 183) | lives there |
| himalayangriffon | Himalayan griffon, *Gyps himalayensis* | all | sightings only (GBIF 2221) | added |
| lammergeier | Bearded vulture, *Gypaetus barbatus* | all | sightings only (GBIF 1120) | lives there |
| uplandbuzzard | Upland buzzard, *Buteo hemilasius* | all | sightings only (GBIF 347) | added |
| saker | Saker falcon, *Falco cherrug* | all | sightings only (GBIF 38) | added |
| himalayanmarmot | Himalayan marmot, *Marmota himalayana* | all | sightings only (GBIF 72) | added |
| plateaupika | Plateau pika, *Ochotona curzoniae* | all | sightings only (GBIF 83) | added |
| woollyhare | Woolly hare, *Lepus oiostolus* | all | sightings only (GBIF 22) | added |
| tibetsnowcock | Tibetan snowcock, *Tetraogallus tibetanus* | all | sightings only (GBIF 96) | added |
| tibetpartridge | Tibetan partridge, *Perdix hodgsoniae* | all | sightings only (GBIF 143) | added |
| redbilledchough | Red-billed chough, *Pyrrhocorax pyrrhocorax* | all | sightings only (GBIF 772) | added |
| tibetsnowfinch | Tibetan snowfinch, *Montifringilla henrici* | all | sightings only (GBIF 54) | added |
| hornedlark | Horned lark, *Eremophila alpestris* | all | sightings only (GBIF 306) | lives there |
| redshank | Common redshank, *Tringa totanus* | the lakes, the rivers, the wet meadows | sightings only (GBIF 99) | lives there |
| goosander | Goosander, *Mergus merganser* | the lakes, the rivers | sightings only (GBIF 376) | lives there |
| raven | Common raven, *Corvus corax* | all | sightings only (GBIF 345) | lives there |

## pantanal

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| pinkipe | Pink ipê, *Handroanthus heptaphyllus* | there | sightings only (GBIF 102) | added; the name *H. impetiginosus* has no sighting in this box |
| paratudo | Yellow ipê, *Tabebuia aurea* | there | sightings only (GBIF 131) | added |
| caranda | Caranda palm, *Copernicia alba* | there | sightings only (GBIF 182) | added |
| acuri | Acuri palm, *Attalea phalerata* | there | sightings only (GBIF 268) | added |
| cambara | Cambara, *Vochysia divergens* | there | sightings only (GBIF 195) | added |
| figueira | Fig tree, *Ficus insipida* | there | sightings only (GBIF 16) | added |
| inga | Riverside inga, *Inga vera* | there | sightings only (GBIF 124) | added |
| anttree | Ant tree, *Triplaris gardneriana* | there | sightings only (GBIF 124) | added |
| lixeira | Sandpaper tree, *Curatella americana* | there | sightings only (GBIF 127) | added |
| bushmorningglory | Bush morning glory, *Ipomoea carnea* | there | sightings only (GBIF 212) | added |
| redcombretum | Pantanal combretum, *Combretum lanceolatum* | there | sightings only (GBIF 112) | added |
| canjiqueira | Canjiqueira, *Byrsonima cydoniifolia* | there | sightings only (GBIF 150) | added |
| candlebush | Candle bush, *Senna alata* | there | sightings only (GBIF 84) | added |
| mimosograss | Mimoso grass, *Axonopus purpusii* | there | sightings only (GBIF 39) | added |
| foxtailgrass | West Indian foxtail grass, *Andropogon bicornis* | there | sightings only (GBIF 61) | added |
| pantanalrice | Broad-leaved wild rice, *Oryza latifolia* | there | sightings only (GBIF 84) | added |
| piri | Giant sedge, *Cyperus giganteus* | there | sightings only (GBIF 68) | added |
| taboa | Southern cattail, *Typha domingensis* | there | sightings only (GBIF 21) | added |
| thalia | Alligator flag, *Thalia geniculata* | there | sightings only (GBIF 107) | added |
| burhead | Burhead, *Echinodorus paniculatus* | there | sightings only (GBIF 163) | added |
| primrosewillow | Primrose-willow, *Ludwigia leptocarpa* | there | sightings only (GBIF 105) | added |
| melochia | Pink melochia, *Melochia simplex* | there | sightings only (GBIF 71) | added |
| marshmallow | Marsh hibiscus, *Hibiscus furcellatus* | there | sightings only (GBIF 21) | added |
| milkwort | Pantanal milkwort, *Polygala molluginifolia* | there | sightings only (GBIF 39) | added |
| indianheliotrope | Indian heliotrope, *Heliotropium indicum* | there | sightings only (GBIF 37) | added |
| parrotheliconia | Parrot heliconia, *Heliconia psittacorum* | there | sightings only (GBIF 37) | added |
| waterprimrose | Creeping water primrose, *Ludwigia peploides* | there | sightings only (GBIF 28) | added |
| victoria | Santa Cruz water lily, *Victoria cruziana* | there | sightings only (GBIF 18) | added |
| aguape | Water hyacinth, *Pontederia crassipes* | there | sightings only (GBIF 254) | added |
| camalote | Anchored water hyacinth, *Pontederia azurea* | there | sightings only (GBIF 328) | added |
| waterpoppy | Water poppy, *Hydrocleys nymphoides* | there | sightings only (GBIF 64) | added |
| waterlettuce | Water lettuce, *Pistia stratiotes* | there | sightings only (GBIF 137) | added |
| capybara | Capybara, *Hydrochoerus hydrochaeris* | there | sightings only (GBIF 1767) | added |
| marshdeer | Marsh deer, *Blastocerus dichotomus* | there | sightings only (GBIF 732) | added |
| yacare | Yacare caiman, *Caiman yacare* | there | sightings only (GBIF 3034) | added, new |
| jabiru | Jabiru, *Jabiru mycteria* | there | sightings only (GBIF 16281) | added; away at high water |
| woodstork | Wood stork, *Mycteria americana* | there | sightings only (GBIF 11362) | added |
| cocoi | Cocoi heron, *Ardea cocoi* | there | sightings only (GBIF 17293) | added |
| roseate | Roseate spoonbill, *Platalea ajaja* | there | sightings only (GBIF 7781) | added |
| egret | Great egret, *Ardea alba* | there | sightings only (GBIF 15986) | added |
| hyacinthmacaw | Hyacinth macaw, *Anodorhynchus hyacinthinus* | there | sightings only (GBIF 12702) | added |
| toucan | Toco toucan, *Ramphastos toco* | there | sightings only (GBIF 13244) | added |
| rhea | Greater rhea, *Rhea americana* | there | sightings only (GBIF 8665) | added |
| screamer | Southern screamer, *Chauna torquata* | there | sightings only (GBIF 9682) | added |
| snailkite | Snail kite, *Rostrhamus sociabilis* | there | sightings only (GBIF 9963) | added |
| yellowheadedvulture | Lesser yellow-headed vulture, *Cathartes burrovianus* | there | sightings only (GBIF 11008) | added |
| blackskimmer | Black skimmer, *Rynchops niger* | there | sightings only (GBIF 5408) | added; hardly there from January to April: away at high water |
| whitefacedduck | White-faced whistling duck, *Dendrocygna viduata* | there | sightings only (GBIF 2650) | added |
| neotropiccormorant | Neotropic cormorant, *Nannopterum brasilianum* | there | sightings only (GBIF 12710) | added |
| bulldogbat | Greater bulldog bat, *Noctilio leporinus* | there | sightings only (GBIF 18) | added |
| jacana | Wattled jacana, *Jacana jacana* | there | sightings only (GBIF 15425) | added |
| snowyegret | Snowy egret, *Egretta thula* | there | sightings only (GBIF 11594) | added |
| buffneckedibis | Buff-necked ibis, *Theristicus caudatus* | there | sightings only (GBIF 12980) | added |
| monkparakeet | Monk parakeet, *Myiopsitta monachus* | there | sightings only (GBIF 11720) | added |
| whitewingedswallow | White-winged swallow, *Tachycineta albiventer* | there | sightings only (GBIF 7553) | added |
| largebilledtern | Large-billed tern, *Phaetusa simplex* | there | sightings only (GBIF 7938) | added |
| cattleegret | Western cattle egret, *Ardea ibis* | there | sightings only (GBIF 7016) | added |

## borneo

The lowlands of the north-east (Sabah), checked against the sightings GBIF has of the whole island, the Malaysian and the Indonesian side.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| tualang | Tualang, *Koompassia excelsa* | there | sightings only (GBIF 113) | added |
| redmeranti | Light red meranti, *Shorea leprosula* | there | sightings only (GBIF 322) | added |
| seraya | Seraya, *Shorea parvifolia* | there | sightings only (GBIF 640) | added |
| kapur | Bornean camphor, *Dryobalanops lanceolata* | there | sightings only (GBIF 169) | added |
| keruing | Keruing, *Dipterocarpus grandiflorus* | there | sightings only (GBIF 66) | added |
| belian | Bornean ironwood, *Eusideroxylon zwageri* | there | sightings only (GBIF 203) | added |
| simpoh | Tree simpoh, *Dillenia excelsa* | there | sightings only (GBIF 356) | added |
| mahang | Giant macaranga, *Macaranga gigantea* | there | sightings only (GBIF 137) | added |
| riverfig | Cluster fig, *Ficus racemosa* | there | sightings only (GBIF 71) | added |
| redsaraca | Red saraca, *Saraca declinata* | there | sightings only (GBIF 352) | added |
| bungur | Bungur, *Lagerstroemia speciosa* | there | sightings only (GBIF 67) | added; planted as well |
| pedada | Crabapple mangrove, *Sonneratia caseolaris* | there | sightings only (GBIF 76) | added |
| bakau | Tall-stilt mangrove, *Rhizophora apiculata* | there | sightings only (GBIF 776) | added |
| nipa | Nipa palm, *Nypa fruticans* | there | sightings only (GBIF 227) | used here too |
| nibong | Nibong, *Oncosperma tigillarium* | there | sightings only (GBIF 77) | added |
| fishtail | Clustering fishtail palm, *Caryota mitis* | there | sightings only (GBIF 71) | added |
| treefern | Lowland tree fern, *Alsophila latebrosa* | there | sightings only (GBIF 127) | added |
| rasau | Rasau, *Pandanus helicopus* | there | sightings only (GBIF 18) | added |
| casuarina | Beach she-oak, *Casuarina equisetifolia* | there | sightings only (GBIF 72) | used here too |
| seaalmond | Sea almond, *Terminalia catappa* | there | sightings only (GBIF 66) | used here too |
| leea | Bandicoot berry, *Leea indica* | there | sightings only (GBIF 261) | added |
| wildbanana | Bornean wild banana, *Musa borneensis* | there | sightings only (GBIF 74) | added; found on Borneo alone |
| giantalocasia | Giant alocasia, *Alocasia robusta* | there | sightings only (GBIF 69) | added |
| torchginger | Torch ginger, *Etlingera elatior* | there | sightings only (GBIF 139) | added |
| yellowsimpoh | Shrubby simpoh, *Dillenia suffruticosa* | there | sightings only (GBIF 392) | added |
| senduduk | Straits rhododendron, *Melastoma malabathricum* | there | sightings only (GBIF 409) | added |
| kockiana | Climbing bauhinia, *Bauhinia kockiana* | there | sightings only (GBIF 325) | added |
| pagodaflower | Pagoda flower, *Clerodendrum paniculatum* | there | sightings only (GBIF 62) | added |
| hibiscus | Sea hibiscus, *Hibiscus tiliaceus* | there | sightings only (GBIF 204) | used here too |
| leatherfern | Golden leather fern, *Acrostichum aureum* | there | sightings only (GBIF 59) | used here too |
| naupaka | Beach naupaka, *Scaevola taccada* | there | sightings only (GBIF 90) | used here too |
| kunai | Cogon grass, *Imperata cylindrica* | there | sightings only (GBIF 38) | added |
| carpetgrass | Broadleaf carpetgrass, *Axonopus compressus* | there | sightings only (GBIF 22) | added |
| giantswordfern | Giant sword fern, *Nephrolepis biserrata* | there | sightings only (GBIF 129) | used here too |
| bakung | Bakung, *Hanguana malayana* | there | sightings only (GBIF 90) | added |
| crepeginger | Crepe ginger, *Cheilocostus speciosus* | there | sightings only (GBIF 250) | added |
| bambooorchid | Bamboo orchid, *Arundina graminifolia* | there | sightings only (GBIF 332) | added |
| javaixora | Javanese ixora, *Ixora javanica* | there | sightings only (GBIF 25) | added |
| beachlily | Giant crinum lily, *Crinum asiaticum* | there | sightings only (GBIF 31) | used here too |
| morningglory | Beach morning glory, *Ipomoea pes-caprae* | there | sightings only (GBIF 172) | used here too |
| proboscismonkey | Proboscis monkey, *Nasalis larvatus* | there | sightings only (GBIF 2718) | added; found on Borneo alone, in the forest along rivers and the shore |
| longtailedmacaque | Long-tailed macaque, *Macaca fascicularis* | there | sightings only (GBIF 2736) | added |
| pygmyelephant | Bornean elephant, *Elephas maximus* | there | sightings only (GBIF 717) | added; the race of the north-east of the island, along the Kinabatangan and the Segama |
| beardedpig | Bearded pig, *Sus barbatus* | there | sightings only (GBIF 717) | added |
| sambar | Sambar, *Rusa unicolor* | there | sightings only (GBIF 415) | added |
| stormsstork | Storm's stork, *Ciconia stormi* | there | sightings only (GBIF 4612) | added; rare, along quiet forest rivers |
| adjutant | Lesser adjutant, *Leptoptilos javanicus* | there | sightings only (GBIF 3026) | used here too |
| egret | Great egret, *Ardea alba* | there | sightings only (GBIF 10894) | used here too |
| purpleheron | Purple heron, *Ardea purpurea* | there | sightings only (GBIF 7148) | used here too |
| rhinoceroshornbill | Rhinoceros hornbill, *Buceros rhinoceros* | there | sightings only (GBIF 11615) | added |
| piedhornbill | Oriental pied hornbill, *Anthracoceros albirostris* | there | sightings only (GBIF 11578) | added |
| imperialpigeon | Green imperial pigeon, *Ducula aenea* | there | sightings only (GBIF 12378) | added |
| brahminy | Brahminy kite, *Haliastur indus* | there | sightings only (GBIF 8793) | used here too |
| serpenteagle | Crested serpent eagle, *Spilornis cheela* | there | sightings only (GBIF 10140) | added |
| largeflyingfox | Large flying fox, *Pteropus vampyrus* | there | sightings only (GBIF 179) | added |
| littleegret | Little egret, *Egretta garzetta* | there | sightings only (GBIF 8363) | used here too |
| bluethroatedbeeeater | Blue-throated bee-eater, *Merops viridis* | there | sightings only (GBIF 10973) | added |
| ediblenestswiftlet | Edible-nest swiftlet, *Aerodramus fuciphagus* | there | sightings only (GBIF 4481) | added |
| spotteddove | Spotted dove, *Spilopelia chinensis* | there | sightings only (GBIF 10834) | used here too |
| pacificswallow | Pacific swallow, *Hirundo javanica* | there | sightings only (GBIF 107) | used here too |
| nightheron | Black-crowned night heron, *Nycticorax nycticorax* | there | sightings only (GBIF 2529) | used here too |

## galapagos

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| treeopuntia | Giant prickly pear, *Opuntia echios* | there | sightings only (GBIF 130) | added |
| palosanto | Palo santo, *Bursera graveolens* | there | sightings only (GBIF 741) | added |
| candelabracactus | Candelabra cactus, *Jasminocereus thouarsii* | there | sightings only (GBIF 2620) | added |
| manzanillo | Manchineel, *Hippomane mancinella* | there | sightings only (GBIF 559) | added |
| buttonwood | Buttonwood, *Conocarpus erectus* | there | sightings only (GBIF 672) | added |
| treescalesia | Tree scalesia, *Scalesia pedunculata* | there | sightings only (GBIF 403) | added |
| lavacactus | Lava cactus, *Brachycereus nesioticus* | there | sightings only (GBIF 965) | added |
| yellowcordia | Muyuyo, *Cordia lutea* | there | sightings only (GBIF 1329) | added |
| galapagoscotton | Galápagos cotton, *Gossypium darwinii* | there | sightings only (GBIF 1344) | added |
| saltbush | Galápagos saltbush, *Cryptocarpus pyriformis* | there | sightings only (GBIF 785) | added |
| galapagosnolana | Galápagos nolana, *Nolana galapagensis* | there | sightings only (GBIF 244) | added |
| redmangrove | Red mangrove, *Rhizophora mangle* | there | sightings only (GBIF 632) | added |
| galapagosmiconia | Galápagos miconia, *Miconia robinsoniana* | there | sightings only (GBIF 390) | added |
| galapagosguava | Galápagos guava, *Psidium galapageium* | there | sightings only (GBIF 40) | added |
| galapagospurslane | Galápagos carpetweed, *Sesuvium edmonstonei* | there | sightings only (GBIF 280) | added |
| seapurslane | Sea purslane, *Sesuvium portulacastrum* | there | sightings only (GBIF 334) | added |
| railroadvine | Railroad vine, *Ipomoea pes-caprae* | there | sightings only (GBIF 487) | added |
| habeliana | Lava morning glory, *Ipomoea habeliana* | there | sightings only (GBIF 90) | added |
| thinawn | Galápagos grama, *Bouteloua disticha* | there | sightings only (GBIF 88) | added |
| beachdropseed | Seashore dropseed, *Sporobolus virginicus* | there | sightings only (GBIF 90) | added |
| galapagospaspalum | Galápagos paspalum, *Paspalum galapageium* | there | sightings only (GBIF 96) | added |
| anderssonsedge | Andersson's sedge, *Cyperus anderssonii* | there | sightings only (GBIF 170) | added |
| tiquilia | Galápagos tiquilia, *Tiquilia nesiotica* | there | sightings only (GBIF 39) | added |
| howellpurslane | Howell's portulaca, *Portulaca howellii* | there | sightings only (GBIF 77) | added |
| burrnut | Jamaican feverplant, *Tribulus cistoides* | there | sightings only (GBIF 158) | added |
| needleleafdaisy | Pinnate lecocarpus, *Lecocarpus pinnatifidus* | there | sightings only (GBIF 144) | added |
| galapagoslantana | Galápagos lantana, *Lantana peduncularis* | there | sightings only (GBIF 334) | added |
| arachnoidbracken | Southern bracken, *Pteridium arachnoideum* | there | sightings only (GBIF 175) | added |
| whitebeggarticks | White beggarticks, *Bidens pilosa* | there | sightings only (GBIF 132) | added |
| bluefooted | Blue-footed booby, *Sula nebouxii* | there | sightings only (GBIF 32485) | added |
| nazcabooby | Nazca booby, *Sula granti* | there | sightings only (GBIF 16836) | added |
| greatfrigate | Great frigatebird, *Fregata minor* | there | sightings only (GBIF 11942) | added |
| pelican | Brown pelican, *Pelecanus occidentalis* | there | sightings only (GBIF 30251) | added |
| noddy | Brown noddy, *Anous stolidus* | there | sightings only (GBIF 17864) | added |
| redbilledtropicbird | Red-billed tropicbird, *Phaethon aethereus* | there | sightings only (GBIF 9216) | added |
| wavedalbatross | Waved albatross, *Phoebastria irrorata* | there | sightings only (GBIF 4652) | added |
| swallowtailedgull | Swallow-tailed gull, *Creagrus furcatus* | there | sightings only (GBIF 13557) | added |
| galapagoshawk | Galápagos hawk, *Buteo galapagoensis* | there | sightings only (GBIF 8781) | added |
| amflamingo | American flamingo, *Phoenicopterus ruber* | there | sightings only (GBIF 8089) | added |
| blackneckedstilt | Black-necked stilt, *Himantopus mexicanus* | there | sightings only (GBIF 5790) | added |
| americanoystercatcher | American oystercatcher, *Haematopus palliatus* | there | sightings only (GBIF 7826) | added |
| brydeswhale | Bryde's whale, *Balaenoptera edeni* | there | sightings only (GBIF 93) | added |
| humpback | Humpback whale, *Megaptera novaeangliae* | there | sightings only (GBIF 65) | added |
| dolphin | Bottlenose dolphin, *Tursiops truncatus* | there | sightings only (GBIF 443) | added |
| cattleegret | Western cattle egret, *Ardea ibis* | there | sightings only (GBIF 8617) | added |
| bahamapintail | White-cheeked pintail, *Anas bahamensis* | there | sightings only (GBIF 10013) | added |
| turnstone | Ruddy turnstone, *Arenaria interpres* | there | sightings only (GBIF 10264) | added |
| tattler | Wandering tattler, *Tringa incana* | there | sightings only (GBIF 7548) | added |
| lavaheron | Lava heron, *Butorides sundevalli* | there | sightings only (GBIF 16199) | added |
| lavagull | Lava gull, *Leucophaeus fuliginosus* | there | sightings only (GBIF 12586) | added |
| wedgerumped | Wedge-rumped storm petrel, *Hydrobates tethys* | there | sightings only (GBIF 5295) | added |
| galapagosdove | Galápagos dove, *Zenaida galapagoensis* | there | sightings only (GBIF 12853) | added |
| groundfinch | Small ground finch, *Geospiza fuliginosa* | there | sightings only (GBIF 24314) | added |
| yellowwarbler | Yellow warbler, *Setophaga petechia* | there | sightings only (GBIF 28734) | added |
| marineiguana | Marine iguana, *Amblyrhynchus cristatus* | there | sightings only (GBIF 9375) | added |
| galapagossealion | Galápagos sea lion, *Zalophus wollebaeki* | there | sightings only (GBIF 8452) | added |
| bluefootedstanding | Blue-footed booby, *Sula nebouxii* | there | sightings only (GBIF 32485) | added |
| flightlesscormorant | Flightless cormorant, *Nannopterum harrisi* | there | sightings only (GBIF 4988) | added |
| galapagospenguin | Galápagos penguin, *Spheniscus mendiculus* | there, on the lava by the water | sightings only (GBIF 9834) | added, new |
| frigatedisplay | Magnificent frigatebird, *Fregata magnificens* | there | sightings only (GBIF 26307) | added |
| nazcastanding | Nazca booby, *Sula granti* | there | sightings only (GBIF 16836) | added |
| landiguana | Galápagos land iguana, *Conolophus subcristatus* | there | sightings only (GBIF 3119) | added |
| gianttortoise | Galápagos giant tortoise, *Chelonoidis niger* | there | sightings only (GBIF 1925) | added |
| sallylightfoot | Sally Lightfoot crab, *Grapsus grapsus* | there | sightings only (GBIF 4048) | added |

## aotearoa

The west coast: 40.8 to 43.6 south, 169.6 to 172.4 east. The high country: 43.3 to 45.3 south, 168.8 to 171.4 east.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| mamaku | Mamaku, *Cyathea medullaris* | west coast | sightings only (GBIF 374) | added |
| silverfern | Silver fern, *Cyathea dealbata* | west coast | sightings only (GBIF 73) | added |
| wheki | Whekī, *Dicksonia squarrosa* | west coast | sightings only (GBIF 5634) | added |
| nikau | Nīkau palm, *Rhopalostylis sapida* | west coast | sightings only (GBIF 760) | added |
| rimu | Rimu, *Dacrydium cupressinum* | west coast | sightings only (GBIF 668) | added |
| kahikatea | Kahikatea, *Dacrycarpus dacrydioides* | west coast | sightings only (GBIF 2808) | added |
| kamahi | Kāmahi, *Pterophylla racemosa* | west coast | sightings only (GBIF 14266) | added |
| southernrata | Southern rātā, *Metrosideros umbellata* | west coast | sightings only (GBIF 8456) | added |
| cabbagetree | Cabbage tree, *Cordyline australis* | west coast | sightings only (GBIF 646) | added |
| mountainbeech | Mountain beech, *Fuscospora cliffortioides* | high country | sightings only (GBIF 825) | added |
| kowhai | Kōwhai, *Sophora microphylla* | west coast, high country | sightings only (GBIF 567, 429) | added |
| flax | New Zealand flax, *Phormium tenax* | west coast, high country | sightings only (GBIF 1005, 558) | added |
| matagouri | Matagouri, *Discaria toumatou* | high country | sightings only (GBIF 2381) | added |
| manuka | Mānuka, *Leptospermum scoparium* | west coast, high country | sightings only (GBIF 1963, 1049) | added |
| koromiko | Koromiko, *Veronica salicifolia* | west coast | sightings only (GBIF 2290) | added |
| snowtotara | Snow tōtara, *Podocarpus nivalis* | high country | sightings only (GBIF 796) | added |
| mingimingi | Mingimingi, *Coprosma propinqua* | west coast, high country | sightings only (GBIF 3075, 2000) | added |
| snowtussock | Snow tussock, *Chionochloa rigida* | high country | sightings only (GBIF 1869) | added |
| hardtussock | Hard tussock, *Festuca novae-zelandiae* | high country | sightings only (GBIF 2384) | added |
| silvertussock | Silver tussock, *Poa cita* | high country | sightings only (GBIF 965) | added |
| kiokio | Kiokio, *Parablechnum novae-zelandiae* | west coast | sightings only (GBIF 6219) | added |
| crownfern | Crown fern, *Lomaria discolor* | west coast | sightings only (GBIF 8102) | added |
| raupo | Raupō, *Typha orientalis* | west coast | sightings only (GBIF 104) | added |
| toetoe | Toetoe, *Austroderia richardii* | west coast, high country | sightings only (GBIF 503, 267) | added |
| russelllupin | Russell lupin, *Lupinus polyphyllus* | high country | sightings only (GBIF 812); a garden plant from North America, run wild there | added |
| mountcooklily | Mount Cook lily, *Ranunculus lyallii* | high country | sightings only (GBIF 654) | added |
| speargrass | Golden speargrass, *Aciphylla aurea* | high country | sightings only (GBIF 2292) | added |
| maorionion | Māori onion, *Bulbinella angustifolia* | high country | sightings only (GBIF 822) | added |
| mountaindaisy | Mountain daisy, *Celmisia semicordata* | high country | sightings only (GBIF 515) | added |
| snowgentian | Snow gentian, *Gentianella corymbifera* | high country | sightings only (GBIF 681) | added |
| matdaisy | Mat daisy, *Raoulia australis* | high country | sightings only (GBIF 1556) | added |
| southedelweiss | South Island edelweiss, *Leucogenes grandiceps* | high country | sightings only (GBIF 406) | added |
| pingao | Pīngao, *Ficinia spiralis* | west coast | sightings only (GBIF 208) | added |
| horokaka | Horokaka, *Disphyma australe* | west coast | sightings only (GBIF 138) | added |
| mikoikoi | Mīkoikoi, *Libertia ixioides* | west coast | sightings only (GBIF 253) | added |
| kea | Kea, *Nestor notabilis* | west coast, high country | sightings only (GBIF 5900, 2861) | added |
| takahe | South Island takahē, *Porphyrio hochstetteri* | high country | sightings only (GBIF 1); its own home is the tussock of the Murchison Mountains, just west of the box; released birds in it | added |
| swampharrier | Swamp harrier, *Circus approximans* | west coast, high country | sightings only (GBIF 4976, 9608) | added |
| paradiseshelduck | Paradise shelduck, *Tadorna variegata* | west coast, high country | sightings only (GBIF 7640, 12007) | added |
| grebe | Great crested grebe, *Podiceps cristatus* | high country | sightings only (GBIF 3991) | taken over |
| blackswan | Black swan, *Cygnus atratus* | west coast, high country | sightings only (GBIF 2147, 3741) | added |
| southoystercatcher | South Island oystercatcher, *Haematopus finschi* | west coast, high country | sightings only (GBIF 2694, 4621) | added |
| blackstilt | Black stilt, *Himantopus novaezelandiae* | high country | sightings only (GBIF 2054) | added |
| egret | Great egret, *Ardea alba* | west coast | sightings only (GBIF 1617) | taken over |
| royalspoonbill | Royal spoonbill, *Platalea regia* | west coast | sightings only (GBIF 696) | added |
| kereru | Kererū, *Hemiphaga novaeseelandiae* | west coast | sightings only (GBIF 5620) | added |
| kaka | Kākā, *Nestor meridionalis* | west coast | sightings only (GBIF 1950) | added |
| kelpgull | Kelp gull, *Larus dominicanus* | west coast, high country | sightings only (GBIF 8345, 10116) | taken over |
| blueduck | Blue duck, *Hymenolaimus malacorhynchos* | west coast | sightings only (GBIF 706) | added |
| spottedkiwi | Great spotted kiwi, *Apteryx maxima* | west coast | sightings only (GBIF 20) | added |
| spottedshag | Spotted shag, *Phalacrocorax punctatus* | west coast | sightings only (GBIF 786) | added |
| hectorsdolphin | Hector's dolphin, *Cephalorhynchus hectori* | west coast | sightings only (GBIF 64) | added |
| newzealandfurseal | New Zealand fur seal, *Arctocephalus forsteri* | west coast | sightings only (GBIF 755) | added |
| tawaki | Fiordland penguin, *Eudyptes pachyrhynchus* | the west coast, winter and spring | sightings only (GBIF 3596 in the south and west of the South Island) | added, new |
| wrybill | Wrybill, *Anarhynchus frontalis* | high country | sightings only (GBIF 753) | added |
| doublebanded | Double-banded plover, *Anarhynchus bicinctus* | west coast, high country | sightings only (GBIF 15, 30) | added |
| nzscaup | New Zealand scaup, *Aythya novaeseelandiae* | west coast, high country | sightings only (GBIF 2188, 6221) | added |
| pacificduck | Pacific black duck, *Anas superciliosa* | west coast, high country | sightings only (GBIF 1264, 1049) | taken over |
| blackbilledgull | Black-billed gull, *Chroicocephalus bulleri* | west coast, high country | sightings only (GBIF 1304, 4514) | added |
| blackfrontedtern | Black-fronted tern, *Chlidonias albostriatus* | high country | sightings only (GBIF 3898) | added |
| whitefrontedtern | White-fronted tern, *Sterna striata* | west coast | sightings only (GBIF 2246) | added |
| whiteheadedstilt | Pied stilt, *Himantopus leucocephalus* | west coast, high country | sightings only (GBIF 1605, 3234) | taken over |
| whitefacedheron | White-faced heron, *Egretta novaehollandiae* | west coast, high country | sightings only (GBIF 2286, 3665) | taken over |
| swamphen | Australasian swamphen, *Porphyrio melanotus* | west coast | sightings only (GBIF 4169) | taken over |
| weka | Weka, *Gallirallus australis* | west coast | sightings only (GBIF 9124) | added |
| tui | Tūī, *Prosthemadera novaeseelandiae* | west coast | sightings only (GBIF 8152) | added |
| bellbird | Bellbird, *Anthornis melanura* | west coast, high country | sightings only (GBIF 18391, 10592) | added |
| fantail | New Zealand fantail, *Rhipidura fuliginosa* | west coast, high country | sightings only (GBIF 14417, 10612) | added |
| welcomeswallow | Welcome swallow, *Hirundo neoxena* | west coast, high country | sightings only (GBIF 6487, 8225) | added |

## steppe

One land, the steppe of northern and central Kazakhstan with its salt lakes and low granite hills. GBIF: the box 46.5 to 53° N, 58 to 76° E (2026-12-24). Left out for want of sightings there: the great bustard (4).

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| birch | Silver birch, *Betula pendula* | there | sightings only (GBIF 454) | kept |
| euaspen | European aspen, *Populus tremula* | there | sightings only (GBIF 311) | kept |
| scotspine | Scots pine, *Pinus sylvestris* | there | sightings only (GBIF 608) | kept |
| oleaster | Russian olive, *Elaeagnus angustifolia* | there | sightings only (GBIF 423) | added |
| dwarfalmond | Dwarf Russian almond, *Prunus tenella* | there | sightings only (GBIF 157) | added |
| steppespirea | Steppe spirea, *Spiraea hypericifolia* | there | sightings only (GBIF 462) | added |
| peashrub | Steppe peashrub, *Caragana frutex* | there | sightings only (GBIF 262) | added |
| saltcedar | Saltcedar, *Tamarix ramosissima* | there | sightings only (GBIF 68) | added |
| tatarhoneysuckle | Tatarian honeysuckle, *Lonicera tatarica* | there | sightings only (GBIF 527) | added |
| feathergrass | European feather grass, *Stipa pennata* | there | sightings only (GBIF 51) | added |
| lessingfeather | Lessing's feather grass, *Stipa lessingiana* | there | sightings only (GBIF 62) | added |
| tyrsa | Tyrsa, *Stipa capillata* | there | sightings only (GBIF 87) | added |
| valaisfescue | Valais fescue, *Festuca valesiaca* | there | sightings only (GBIF 94) | added |
| reed | Common reed, *Phragmites australis* | there | sightings only (GBIF 385) | kept |
| wormwood | Austrian wormwood, *Artemisia austriaca* | there | sightings only (GBIF 114) | added |
| saltwormwood | Salt wormwood, *Artemisia nitrosa* | there | sightings only (GBIF 51) | added |
| glasswort | Glasswort, *Salicornia perennans* | there | sightings only (GBIF 57) | added |
| schrenktulip | Schrenck's tulip, *Tulipa suaveolens* | there | sightings only (GBIF 58) | added |
| whitetulip | White steppe tulip, *Tulipa patens* | there | sightings only (GBIF 469) | added |
| scariousiris | Scarious iris, *Iris scariosa* | there | sightings only (GBIF 42) | added |
| volgaadonis | Volga adonis, *Adonis volgensis* | there | sightings only (GBIF 244) | added |
| steppepasque | Eastern pasqueflower, *Pulsatilla patens* | there | sightings only (GBIF 407) | added |
| steppesage | Steppe sage, *Salvia stepposa* | there | sightings only (GBIF 159) | added |
| tuberoussage | Tuberous Jerusalem sage, *Phlomoides tuberosa* | there | sightings only (GBIF 813) | added |
| ladysbedstraw | Lady's bedstraw, *Galium verum* | there | sightings only (GBIF 418) | added |
| tatargoniolimon | Showy statice, *Goniolimon speciosum* | there | sightings only (GBIF 99) | added |
| tatariandaisy | Tatarian aster, *Galatella tatarica* | there | sightings only (GBIF 31) | added |
| saiga | Saiga antelope, *Saiga tatarica* | there | sightings only (GBIF 123) | added |
| takhi | Przewalski's horse, *Equus ferus przewalskii* | there | sightings only (GBIF 0) | added; brought back to the Altyn Dala reserve in 2024 (from general knowledge, not looked up) |
| wolf | Grey wolf, *Canis lupus* | there | sightings only (GBIF 3) | kept |
| corsac | Corsac fox, *Vulpes corsac* | there | sightings only (GBIF 41) | added |
| demoiselle | Demoiselle crane, *Grus virgo* | there | sightings only (GBIF 838) | added |
| steppeeagle | Steppe eagle, *Aquila nipalensis* | there | sightings only (GBIF 2902) | added |
| pallidharrier | Pallid harrier, *Circus macrourus* | there | sightings only (GBIF 1107) | added |
| flamingo | Greater flamingo, *Phoenicopterus roseus* | there | sightings only (GBIF 294) | kept |
| dalmatianpelican | Dalmatian pelican, *Pelecanus crispus* | there | sightings only (GBIF 457) | added |
| whooper | Whooper swan, *Cygnus cygnus* | there | sightings only (GBIF 964) | kept |
| greylag | Greylag goose, *Anser anser* | there | sightings only (GBIF 516) | kept |
| snowyowl | Snowy owl, *Bubo scandiacus* | there | sightings only (GBIF 13) | kept |
| bobak | Bobak marmot, *Marmota bobak* | there | sightings only (GBIF 333) | added |
| littlebustard | Little bustard, *Tetrax tetrax* | there | sightings only (GBIF 195) | added |
| sociablelapwing | Sociable lapwing, *Vanellus gregarius* | there | sightings only (GBIF 310) | added |
| rosystarling | Rosy starling, *Pastor roseus* | there | sightings only (GBIF 123) | added |
| blacklark | Black lark, *Melanocorypha yeltoniensis* | there | sightings only (GBIF 1394) | added |
| whitewingedlark | White-winged lark, *Alauda leucoptera* | there | sightings only (GBIF 885) | added |
| lesserkestrel | Lesser kestrel, *Falco naumanni* | there | sightings only (GBIF 223) | added |
| redfootedfalcon | Red-footed falcon, *Falco vespertinus* | there | sightings only (GBIF 645) | added |
| stilt | Black-winged stilt, *Himantopus himantopus* | there | sightings only (GBIF 663) | kept |
| piedavocet | Pied avocet, *Recurvirostra avosetta* | there | sightings only (GBIF 405) | kept |
| ruddyshelduck | Ruddy shelduck, *Tadorna ferruginea* | there | sightings only (GBIF 397) | kept (of tibet) |
| whiteheadedduck | White-headed duck, *Oxyura leucocephala* | there | sightings only (GBIF 269) | added |
| pallasgull | Pallas's gull, *Ichthyaetus ichthyaetus* | there | sightings only (GBIF 796) | added |
| snowbunting | Snow bunting, *Plectrophenax nivalis* | there | sightings only (GBIF 30) | kept |
| hornedlark | Horned lark, *Eremophila alpestris* | there | sightings only (GBIF 86) | kept |

## sahara

Two lands: the lakes of Ounianga (Chad) and Ubari (Libya), and the sandstone of the Tassili n'Ajjer (Algeria) and the Ennedi (Chad). GBIF, sightings in the boxes below (2026-12-24): Borkou 17.5 to 20.5° N, 17 to 22.5° E; Fezzan 24.5 to 28.5° N, 10 to 16° E; Ennedi 16 to 18° N, 20.5 to 24° E; Tassili 22 to 27° N, 3 to 11.5° E; the Sahara 17 to 30° N, 12° W to 30° E. The desert is little visited: a low number says little.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| datepalmtrue | Date palm, *Phoenix dactylifera* | there | sightings only (GBIF Borkou 4, Fezzan 4, Ennedi 0, Tassili 25, Sahara 164) | added |
| thebaicdoum | Doum palm, *Hyphaene thebaica* | there | sightings only (GBIF Borkou 5, Fezzan 0, Ennedi 1, Tassili 0, Sahara 48) | added |
| raddiana | Saharan acacia, *Vachellia tortilis raddiana* | there | sightings only (GBIF Borkou 17, Fezzan 29, Ennedi 2, Tassili 139, Sahara 737) | added |
| saharancypress | Saharan cypress, *Cupressus dupreziana* | there | sightings only (GBIF Borkou 0, Fezzan 0, Ennedi 0, Tassili 30, Sahara 32) | added; the Tassili only |
| athel | Athel tamarisk, *Tamarix aphylla* | there | sightings only (GBIF Borkou 2, Fezzan 1, Ennedi 0, Tassili 38, Sahara 83) | added |
| oleander | Oleander, *Nerium oleander* | there | sightings only (GBIF Borkou 0, Fezzan 3, Ennedi 0, Tassili 22, Sahara 78) | kept |
| saharanmyrtle | Saharan myrtle, *Myrtus nivellei* | there | sightings only (GBIF Borkou 0, Fezzan 0, Ennedi 0, Tassili 13, Sahara 14) | added; the Tassili only |
| zilla | Zilla, *Zilla spinosa* | there | sightings only (GBIF Borkou 0, Fezzan 33, Ennedi 0, Tassili 137, Sahara 196) | added |
| sodomapple | Sodom apple, *Calotropis procera* | there | sightings only (GBIF Borkou 6, Fezzan 13, Ennedi 3, Tassili 112, Sahara 486) | kept |
| toothbrush | Toothbrush tree, *Salvadora persica* | there | sightings only (GBIF Borkou 5, Fezzan 0, Ennedi 0, Tassili 27, Sahara 144) | kept |
| drinn | Drinn, *Stipagrostis pungens* | there | sightings only (GBIF Borkou 0, Fezzan 0, Ennedi 0, Tassili 4, Sahara 12) | added |
| turgidum | Desert millet, *Panicum turgidum* | there | sightings only (GBIF Borkou 39, Fezzan 3, Ennedi 0, Tassili 109, Sahara 800) | added |
| halfa | Halfa grass, *Desmostachya bipinnata* | there | sightings only (GBIF Borkou 6, Fezzan 6, Ennedi 0, Tassili 11, Sahara 45) | added |
| reed | Common reed, *Phragmites australis* | there | sightings only (GBIF Borkou 25, Fezzan 14, Ennedi 0, Tassili 11, Sahara 92) | kept |
| arabianrush | Arabian rush, *Juncus rigidus* | there | sightings only (GBIF Borkou 30, Fezzan 6, Ennedi 0, Tassili 3, Sahara 91) | added |
| schouwia | Schouwia, *Schouwia purpurea* | there | sightings only (GBIF Borkou 6, Fezzan 8, Ennedi 1, Tassili 14, Sahara 225) | added |
| moricandia | Violet cabbage, *Moricandia arvensis* | there | sightings only (GBIF Borkou 0, Fezzan 0, Ennedi 0, Tassili 14, Sahara 37) | added |
| yellowgroundsel | Desert groundsel, *Senecio flavus* | there | sightings only (GBIF Borkou 0, Fezzan 1, Ennedi 0, Tassili 5, Sahara 44) | added |
| onionweed | Onion weed, *Asphodelus tenuifolius* | there | sightings only (GBIF Borkou 0, Fezzan 7, Ennedi 0, Tassili 15, Sahara 79) | added |
| tribulus | Desert caltrop, *Tribulus terrestris* | there | sightings only (GBIF Borkou 3, Fezzan 3, Ennedi 0, Tassili 7, Sahara 198) | added |
| colocynth | Colocynth, *Citrullus colocynthis* | there | sightings only (GBIF Borkou 0, Fezzan 0, Ennedi 4, Tassili 21, Sahara 132) | added |
| cistanche | Desert broomrape, *Cistanche phelypaea* | there | sightings only (GBIF Borkou 0, Fezzan 0, Ennedi 0, Tassili 2, Sahara 46) | added |
| dromedary | Dromedary, *Camelus dromedarius* | there | sightings only (GBIF Borkou 0, Fezzan 0, Ennedi 0, Tassili 25, Sahara 142) | added; all of them owned (from general knowledge) |
| dorcas | Dorcas gazelle, *Gazella dorcas* | there | sightings only (GBIF Borkou 3, Fezzan 0, Ennedi 10, Tassili 30, Sahara 92) | added |
| scimitaroryx | Scimitar-horned oryx, *Oryx dammah* | there | sightings only (GBIF Borkou 0, Fezzan 0, Ennedi 0, Tassili 0, Sahara 3) | added; set free in the Ouadi Rimé reserve in Chad since 2016, west of the Ennedi (from general knowledge) |
| ostrich | Common ostrich, *Struthio camelus* | there | sightings only (GBIF Borkou 0, Fezzan 0, Ennedi 7, Tassili 0, Sahara 48) | kept; the Ennedi only |
| aoudad | Barbary sheep, *Ammotragus lervia* | there | sightings only (GBIF Borkou 1, Fezzan 0, Ennedi 8, Tassili 22, Sahara 59) | added |
| fennec | Fennec fox, *Vulpes zerda* | there | sightings only (GBIF Borkou 1, Fezzan 0, Ennedi 6, Tassili 0, Sahara 57) | added |
| goldenwolf | African golden wolf, *Canis lupaster* | there | sightings only (GBIF Borkou 0, Fezzan 1, Ennedi 1, Tassili 11, Sahara 73) | added |
| flamingo | Greater flamingo, *Phoenicopterus roseus* | there | sightings only (GBIF Borkou 0, Fezzan 0, Ennedi 0, Tassili 0, Sahara 251) | kept; on passage |
| whitestork | White stork, *Ciconia ciconia* | there | sightings only (GBIF Borkou 1, Fezzan 0, Ennedi 21, Tassili 17, Sahara 234) | kept; on passage |
| littleegret | Little egret, *Egretta garzetta* | there | sightings only (GBIF Borkou 0, Fezzan 0, Ennedi 1, Tassili 10, Sahara 519) | kept |
| coot | Eurasian coot, *Fulica atra* | there | sightings only (GBIF Borkou 1, Fezzan 0, Ennedi 1, Tassili 2, Sahara 209) | kept |
| greenwinged | Eurasian teal, *Anas crecca* | there | sightings only (GBIF Borkou 0, Fezzan 0, Ennedi 0, Tassili 1, Sahara 51) | kept |
| garganey | Garganey, *Spatula querquedula* | there | sightings only (GBIF Borkou 0, Fezzan 0, Ennedi 1, Tassili 1, Sahara 11) | added; on passage |
| lappetvulture | Lappet-faced vulture, *Torgos tracheliotos* | there | sightings only (GBIF Borkou 0, Fezzan 0, Ennedi 0, Tassili 0, Sahara 18) | kept |
| egyptianvulture | Egyptian vulture, *Neophron percnopterus* | there | sightings only (GBIF Borkou 2, Fezzan 1, Ennedi 4, Tassili 74, Sahara 133) | added |
| brownraven | Brown-necked raven, *Corvus ruficollis* | there | sightings only (GBIF Borkou 3, Fezzan 6, Ennedi 24, Tassili 258, Sahara 971) | added |
| spinytail | Spiny-tailed lizard, *Uromastyx acanthinura* | there | sightings only (GBIF Borkou 1, Fezzan 0, Ennedi 0, Tassili 1, Sahara 25) | added; the Tassili only |
| stilt | Black-winged stilt, *Himantopus himantopus* | there | sightings only (GBIF Borkou 2, Fezzan 0, Ennedi 3, Tassili 0, Sahara 243) | kept |
| crownedsandgrouse | Crowned sandgrouse, *Pterocles coronatus* | there | sightings only (GBIF Borkou 1, Fezzan 4, Ennedi 7, Tassili 38, Sahara 188) | added |
| laughingdove | Laughing dove, *Spilopelia senegalensis* | there | sightings only (GBIF Borkou 6, Fezzan 1, Ennedi 21, Tassili 235, Sahara 1533) | added |
| desertsparrow | Desert sparrow, *Passer simplex* | there | sightings only (GBIF Borkou 0, Fezzan 14, Ennedi 11, Tassili 63, Sahara 565) | added |
| wheatear | White-crowned wheatear, *Oenanthe leucopyga* | there | sightings only (GBIF Borkou 3, Fezzan 11, Ennedi 43, Tassili 430, Sahara 2418) | added |
| eurasianhoopoe | Eurasian hoopoe, *Upupa epops* | there | sightings only (GBIF Borkou 0, Fezzan 1, Ennedi 19, Tassili 87, Sahara 572) | added |
| palemartin | Pale crag martin, *Ptyonoprogne obsoleta* | there | sightings only (GBIF Borkou 1, Fezzan 1, Ennedi 27, Tassili 130, Sahara 286) | added |
| swallow | Barn swallow, *Hirundo rustica* | there | sightings only (GBIF Borkou 1, Fezzan 1, Ennedi 8, Tassili 33, Sahara 1199) | kept; on passage |
| beeeater | European bee-eater, *Merops apiaster* | there | sightings only (GBIF Borkou 1, Fezzan 0, Ennedi 0, Tassili 24, Sahara 365) | kept; on passage |

## cypress

Two boxes: the swamps from Louisiana to Georgia (29.5 to 33.5 N, 92.5 to 79.5 W) and the south of Florida (25.2 to 26.9 N, 81.8 to 80.3 W).

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| baldcypress | Bald cypress, *Taxodium distichum* | the swamps | sightings only (GBIF 5483 in the swamps, 1081 in the glades) | added, new |
| pondcypress | Pond cypress, *Taxodium ascendens* | the glades | sightings only (GBIF 913 in the swamps, 655 in the glades) | added, new |
| watertupelo | Water tupelo, *Nyssa aquatica* | the swamps | sightings only (GBIF 385 in the swamps, 1 in the glades) | added, new |
| redmaple | Red maple, *Acer rubrum* | both | sightings only (GBIF 4790 in the swamps, 482 in the glades) | added |
| southernliveoak | Southern live oak, *Quercus virginiana* | both | sightings only (GBIF 3594 in the swamps, 516 in the glades) | added, new |
| cabbagepalm | Cabbage palm, *Sabal palmetto* | both | sightings only (GBIF 4368 in the swamps, 1618 in the glades) | added, new |
| slashpine | Slash pine, *Pinus elliottii* | the glades | sightings only (GBIF 1134 in the swamps, 1756 in the glades) | added, new |
| royalpalm | Royal palm, *Roystonea regia* | the glades | sightings only (GBIF 0 in the swamps, 597 in the glades) | added |
| sweetbay | Sweetbay magnolia, *Magnolia virginiana* | both | sightings only (GBIF 2544 in the swamps, 309 in the glades) | added, new |
| gumbolimbo | Gumbo-limbo, *Bursera simaruba* | the glades | sightings only (GBIF 3 in the swamps, 1176 in the glades) | added |
| sawpalmetto | Saw palmetto, *Serenoa repens* | the glades | sightings only (GBIF 4338 in the swamps, 1110 in the glades) | added, new |
| dwarfpalmetto | Dwarf palmetto, *Sabal minor* | the swamps | sightings only (GBIF 3668 in the swamps, 3 in the glades) | added, new |
| buttonbush | Buttonbush, *Cephalanthus occidentalis* | both | sightings only (GBIF 4036 in the swamps, 1035 in the glades) | added, new |
| waxmyrtle | Wax myrtle, *Morella cerifera* | both | sightings only (GBIF 5026 in the swamps, 828 in the glades) | added, new |
| sweetspire | Virginia sweetspire, *Itea virginica* | the swamps | sightings only (GBIF 1950 in the swamps, 150 in the glades) | added, new |
| carolinawillow | Coastal plain willow, *Salix caroliniana* | both | sightings only (GBIF 497 in the swamps, 977 in the glades) | added, new |
| pondapple | Pond apple, *Annona glabra* | the glades | sightings only (GBIF 4 in the swamps, 1650 in the glades) | added, new |
| cocoplum | Coco plum, *Chrysobalanus icaco* | the glades | sightings only (GBIF 1 in the swamps, 1924 in the glades) | added |
| sawgrass | Sawgrass, *Cladium jamaicense* | the glades | sightings only (GBIF 242 in the swamps, 436 in the glades) | added, new |
| muhly | Gulf muhly, *Muhlenbergia capillaris* | the glades | sightings only (GBIF 341 in the swamps, 81 in the glades) | added, new |
| maidencane | Maidencane, *Panicum hemitomon* | both | sightings only (GBIF 197 in the swamps, 45 in the glades) | added, new |
| bulrush | Bulrush, *Typha latifolia* | the swamps | sightings only (GBIF 515 in the swamps, not asked in the glades) | added; the swamp alone |
| taboa | Southern cattail, *Typha domingensis* | the glades | sightings only (GBIF 127 in the swamps, 235 in the glades) | added |
| pickerelweed | Pickerelweed, *Pontederia cordata* | both | sightings only (GBIF 3897 in the swamps, 1684 in the glades) | added, new |
| arrowhead | Bulltongue arrowhead, *Sagittaria lancifolia* | both | sightings only (GBIF 1542 in the swamps, 1725 in the glades) | added, new |
| swamplily | Southern swamp lily, *Crinum americanum* | both | sightings only (GBIF 593 in the swamps, 1550 in the glades) | added, new |
| prairieiris | Prairie iris, *Iris savannarum* | the glades | sightings only (GBIF 164 in the swamps, 247 in the glades) | added, new; the south alone |
| cardinalflower | Cardinal flower, *Lobelia cardinalis* | the swamps | sightings only (GBIF 1745 in the swamps, 0 in the glades) | added, new |
| swamphibiscus | Scarlet rosemallow, *Hibiscus coccineus* | the swamps | sightings only (GBIF 565 in the swamps, 240 in the glades) | added, new |
| tickseed | Leavenworth's tickseed, *Coreopsis leavenworthii* | the glades | sightings only (GBIF 146 in the swamps, 661 in the glades) | added, new |
| whitetop | Starrush whitetop, *Rhynchospora colorata* | the glades | sightings only (GBIF 1147 in the swamps, 1154 in the glades) | added, new |
| burmarigold | Bur marigold, *Bidens laevis* | both | sightings only (GBIF 533 in the swamps, 17 in the glades) | added, new |
| lizardtail | Lizard's tail, *Saururus cernuus* | the swamps | sightings only (GBIF 3689 in the swamps, 146 in the glades) | added, new |
| thalia | Alligator flag, *Thalia geniculata* | the glades | sightings only (GBIF 429 in the swamps, 817 in the glades) | added |
| fragrantwaterlily | Fragrant water lily, *Nymphaea odorata* | both | sightings only (GBIF 2749 in the swamps, 249 in the glades) | added, new |
| waterlettuce | Water lettuce, *Pistia stratiotes* | the swamps | sightings only (GBIF 1280 in the swamps, 458 in the glades) | added |
| alligator | American alligator, *Alligator mississippiensis* | both | sightings only (GBIF 23062 in the swamps, 12588 in the glades) | added, new |
| anhinga | Anhinga, *Anhinga anhinga* | both | sightings only (GBIF 281749 in the swamps, 132604 in the glades) | added, new |
| egret | Great egret, *Ardea alba* | both | sightings only (GBIF 686620 in the swamps, 158791 in the glades) | added |
| greatblue | Great blue heron, *Ardea herodias* | both | sightings only (GBIF 600009 in the swamps, 116180 in the glades) | added |
| roseate | Roseate spoonbill, *Platalea ajaja* | both | sightings only (GBIF 68932 in the swamps, 27202 in the glades) | added |
| woodstork | Wood stork, *Mycteria americana* | both | sightings only (GBIF 153081 in the swamps, 64946 in the glades) | added |
| littleblue | Little blue heron, *Egretta caerulea* | both | sightings only (GBIF 325383 in the swamps, 110172 in the glades) | added, new |
| limpkin | Limpkin, *Aramus guarauna* | both | sightings only (GBIF 46422 in the swamps, 40955 in the glades) | added, new |
| sandhill | Sandhill crane, *Antigone canadensis* | both | sightings only (GBIF 53677 in the swamps, 21833 in the glades) | added |
| whitetail | White-tailed deer, *Odocoileus virginianus* | both | sightings only (GBIF 10434 in the swamps, 1196 in the glades) | added |
| woodduck | Wood duck, *Aix sponsa* | the swamps | sightings only (GBIF 143541 in the swamps, 3964 in the glades) | added, new |
| teal | Blue-winged teal, *Spatula discors* | both | sightings only (GBIF 101349 in the swamps, 24071 in the glades) | added; not in summer (GBIF July 731, January 51398) |
| swallowtailedkite | Swallow-tailed kite, *Elanoides forficatus* | both | sightings only (GBIF 61140 in the swamps, 34214 in the glades) | added, new; spring and summer (GBIF April 50111, January 14) |
| redshouldered | Red-shouldered hawk, *Buteo lineatus* | both | sightings only (GBIF 432034 in the swamps, 115068 in the glades) | added, new |
| snailkite | Snail kite, *Rostrhamus sociabilis* | the glades | sightings only (GBIF 12859 in the swamps, 13694 in the glades) | added |
| osprey | Osprey, *Pandion haliaetus* | both | sightings only (GBIF 390329 in the swamps, 96293 in the glades) | added |
| baldeagle | Bald eagle, *Haliaeetus leucocephalus* | both | sightings only (GBIF 227293 in the swamps, 25476 in the glades) | added |
| turkeyvulture | Turkey vulture, *Cathartes aura* | both | sightings only (GBIF 670867 in the swamps, 156549 in the glades) | added |
| barredowl | Barred owl, *Strix varia* | the swamps | sightings only (GBIF 108068 in the swamps, 20652 in the glades) | added, new |
| whiteibis | American white ibis, *Eudocimus albus* | both | sightings only (GBIF 313907 in the swamps, 156122 in the glades) | added |
| snowyegret | Snowy egret, *Egretta thula* | both | sightings only (GBIF 401483 in the swamps, 79519 in the glades) | added |
| tricolored | Tricolored heron, *Egretta tricolor* | both | sightings only (GBIF 223139 in the swamps, 96425 in the glades) | added |
| yellowcrowned | Yellow-crowned night heron, *Nyctanassa violacea* | both | sightings only (GBIF 60309 in the swamps, 17923 in the glades) | added |
| nightheron | Black-crowned night heron, *Nycticorax nycticorax* | both | sightings only (GBIF 84233 in the swamps, 34310 in the glades) | added |
| redwing | Red-winged blackbird, *Agelaius phoeniceus* | both | sightings only (GBIF 637120 in the swamps, 80652 in the glades) | added |
| americancoot | American coot, *Fulica americana* | both | sightings only (GBIF 147496 in the swamps, 37911 in the glades) | added; not in summer (GBIF July 3807, January 81287) |
| blackneckedstilt | Black-necked stilt, *Himantopus mexicanus* | both | sightings only (GBIF 43958 in the swamps, 17302 in the glades) | added |
| purplegallinule | Purple gallinule, *Porphyrio martinica* | both | sightings only (GBIF 30369 in the swamps, 22003 in the glades) | added, new; spring and summer; most leave the north for the winter |
| treeswallow | Tree swallow, *Tachycineta bicolor* | both | sightings only (GBIF 164190 in the swamps, 37001 in the glades) | added, new; autumn and winter (GBIF January 74618, July 1362) |
| nighthawk | Common nighthawk, *Chordeiles minor* | both | sightings only (GBIF 30872 in the swamps, 14430 in the glades) | added; not in winter (GBIF April 14471, January 33) |
| freetail | Mexican free-tailed bat, *Tadarida brasiliensis* | both | sightings only (GBIF 2206 in the swamps, 254 in the glades) | added |

## kamchatka

One box: the peninsula (51 to 60 N, 155.5 to 163 E). The sockeye of the rivers (salmonrun.js): *Oncorhynchus nerka*, GBIF 99, 97 of them from July to September.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| stonebirch | Stone birch, *Betula ermanii* | the slopes | sightings only (GBIF 673) | added, new |
| whitebirch | Japanese white birch, *Betula platyphylla* | the whole of it | sightings only (GBIF 253) | added |
| sweetpoplar | Sweet-scented poplar, *Populus suaveolens* | the rivers | sightings only (GBIF 508) | added, new |
| hairyalder | Hairy alder, *Alnus hirsuta* | the rivers | sightings only (GBIF 415) | added, new |
| sachalinwillow | Sakhalin willow, *Salix udensis* | the rivers | sightings only (GBIF 765) | added, new |
| dwarfpine | Siberian dwarf pine, *Pinus pumila* | the slopes and the tundra | sightings only (GBIF 588) | added, new |
| greenalder | Green alder, *Alnus alnobetula* | the slopes | sightings only (GBIF 543) | added |
| elderrowan | Siberian mountain ash, *Sorbus sambucifolia* | the whole of it | sightings only (GBIF 428) | added, new |
| goldenrhododendron | Golden rhododendron, *Rhododendron aureum* | the whole of it | sightings only (GBIF 395) | added, new |
| kamchatkaspirea | Beauverd's spirea, *Spiraea beauverdiana* | the whole of it | sightings only (GBIF 408) | added, new |
| kamchatkarose | Kamchatka rose, *Rosa amblyotis* | the whole of it | sightings only (GBIF 523) | added, new |
| dwarfbirch | Dwarf birch, *Betula nana* | the whole of it | sightings only (GBIF 50) | added |
| bogbilberry | Bog bilberry, *Vaccinium uliginosum* | the whole of it | sightings only (GBIF 372) | added |
| bearberry | Alpine bearberry, *Arctous alpina* | the whole of it | sightings only (GBIF 240) | added |
| crowberry | Crowberry, *Empetrum nigrum* | the whole of it | sightings only (GBIF 364) | added |
| reedgrass | Purple reed-grass, *Calamagrostis purpurea* | the whole of it | sightings only (GBIF 314) | added, new |
| sedge | Bigelow's sedge, *Carex bigelowii* | the whole of it | sightings only (GBIF 15) | added; as the sedge of the tundra |
| shelomaynik | Kamchatka meadowsweet, *Filipendula camtschatica* | the whole of it | sightings only (GBIF 580) | added, new |
| hempragwort | Hemp-leaved ragwort, *Jacobaea cannabifolia* | the whole of it | sightings only (GBIF 683) | added, new |
| cowparsnip | Cow parsnip, *Heracleum maximum* | the whole of it | sightings only (GBIF 867) | added, new; *Heracleum lanatum* of the floras there |
| fireweed | Fireweed, *Chamaenerion angustifolium* | the whole of it | sightings only (GBIF 730) | added |
| greatmonkshood | Kamchatka monkshood, *Aconitum maximum* | the whole of it | sightings only (GBIF 99) | added, new; flowers in summer and autumn (GBIF August 48, September 6) |
| chocolatelily | Chocolate lily, *Fritillaria camschatcensis* | the whole of it | sightings only (GBIF 615) | added, new |
| avalanchelily | Kamchatka lily, *Lilium debile* | the whole of it | sightings only (GBIF 445) | added, new |
| setosairis | Beachhead iris, *Iris setosa* | the whole of it | sightings only (GBIF 585) | added, new |
| riederglobe | Rieder's globeflower, *Trollius riederianus* | the whole of it | sightings only (GBIF 134) | added, new |
| woollygeranium | Woolly geranium, *Geranium erianthum* | the whole of it | sightings only (GBIF 857) | added, new |
| kamchatkarhododendron | Kamchatka rhododendron, *Rhododendron camtschaticum* | the whole of it | sightings only (GBIF 406) | added, new |
| mountainheath | Blue heath, *Phyllodoce caerulea* | the whole of it | sightings only (GBIF 258) | added, new |
| cottongrass | Cotton grass, *Eriophorum angustifolium* | the whole of it | sightings only (GBIF 154) | added |
| cloudberry | Cloudberry, *Rubus chamaemorus* | the whole of it | sightings only (GBIF 109) | added |
| riverbeauty | River beauty, *Chamaenerion latifolium* | the whole of it | sightings only (GBIF 142) | added |
| lingonberry | Lingonberry, *Vaccinium vitis-idaea* | the whole of it | sightings only (GBIF 323) | added |
| fringemoss | Woolly fringe-moss, *Racomitrium lanuginosum* | the whole of it | sightings only (GBIF 22) | added |
| brownbear | Brown bear, *Ursus arctos* | the whole of it | sightings only (GBIF 368) | added; not in winter: asleep |
| reindeer | Reindeer, *Rangifer tarandus* | the whole of it | sightings only (GBIF 3) | added; the wild herds are few and seldom reported |
| snowsheep | Snow sheep, *Ovis nivicola* | the mountains | sightings only (GBIF 6) | added, new; seldom reported: it lives where few people come |
| redfox | Red fox, *Vulpes vulpes* | the whole of it | sightings only (GBIF 108) | added |
| mountainhare | Mountain hare, *Lepus timidus* | the whole of it | sightings only (GBIF 48) | added |
| blackcappedmarmot | Black-capped marmot, *Marmota camtschatica* | the tundra | sightings only (GBIF 74) | added, new; not in winter: asleep |
| whooper | Whooper swan, *Cygnus cygnus* | the whole of it | sightings only (GBIF 119) | added; few stay to breed (GBIF January to March 91, June to August 4) |
| harlequin | Harlequin duck, *Histrionicus histrionicus* | the clear water | sightings only (GBIF 183) | added, new |
| kamchatkastellers | Steller's sea eagle, *Haliaeetus pelagicus* | the water | sightings only (GBIF 444) | added, new; all year (GBIF June 103, January to March 120) |
| perchedstellers | Steller's sea eagle, *Haliaeetus pelagicus* | the water | sightings only (GBIF 444) | added, new; all year; the same bird on a dead trunk |
| icestellers | Steller's sea eagle, *Haliaeetus pelagicus* | the frozen lakes | sightings only (GBIF 444) | added, new; winter; the same bird on the ice |
| eagle | White-tailed eagle, *Haliaeetus albicilla* | the whole of it | sightings only (GBIF 53) | added |
| goldeneagle | Golden eagle, *Aquila chrysaetos* | the whole of it | sightings only (GBIF 17) | added; few |
| raven | Common raven, *Corvus corax* | the whole of it | sightings only (GBIF 356) | added |
| slatygull | Slaty-backed gull, *Larus schistisagus* | the whole of it | sightings only (GBIF 834) | added, new |
| redthroated | Red-throated loon, *Gavia stellata* | the whole of it | sightings only (GBIF 151) | added; not in winter |
| goldeneye | Common goldeneye, *Bucephala clangula* | the whole of it | sightings only (GBIF 106) | added |
| tuftedduck | Tufted duck, *Aythya fuligula* | the whole of it | sightings only (GBIF 90) | added; not in winter |
| goosander | Goosander, *Mergus merganser* | the whole of it | sightings only (GBIF 109) | added |
| greenwinged | Eurasian teal, *Anas crecca* | the whole of it | sightings only (GBIF 362) | added; not in winter |
| wigeon | Eurasian wigeon, *Mareca penelope* | the whole of it | sightings only (GBIF 151) | added; not in winter |
| commontern | Common tern, *Sterna hirundo* | the whole of it | sightings only (GBIF 380) | added; summer (GBIF May to September 380) |
| ptarmigan | Willow ptarmigan, *Lagopus lagopus* | the whole of it | sightings only (GBIF 164) | added |
| whiteptarmigan | Willow ptarmigan in winter, *Lagopus lagopus* | the whole of it | sightings only (GBIF 164) | added |
| nutcracker | Spotted nutcracker, *Nucifraga caryocatactes* | the whole of it | sightings only (GBIF 124) | added, new |
| jaeger | Long-tailed jaeger, *Stercorarius longicaudus* | the whole of it | sightings only (GBIF 36) | added; summer (GBIF May to August 36) |
| gyrfalcon | Gyrfalcon, *Falco rusticolus* | the whole of it | sightings only (GBIF 6) | added; rare |
| osprey | Osprey, *Pandion haliaetus* | the whole of it | sightings only (GBIF 60) | added; not in winter (GBIF May to August 60) |
| brambling | Brambling, *Fringilla montifringilla* | the whole of it | sightings only (GBIF 174) | added; autumn; not in winter |
| whimbrel | Whimbrel, *Numenius phaeopus* | the whole of it | sightings only (GBIF 82) | added; on passage in July and August |

## patagonia

The far south of the Andes, from the ice field to the dry steppe east of it. GBIF: the box 49 to 52.2° S, 71 to 73.8° W (2026-12-24). The puma (GBIF 860) and the South American grey fox (332) are there too; they are left out because their frames did not make them well.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| lenga | Lenga beech, *Nothofagus pumilio* | there | sightings only (GBIF 466) | added |
| nirre | Ñirre, *Nothofagus antarctica* | there | sightings only (GBIF 287) | added |
| coihue | Magellan beech, *Nothofagus betuloides* | there | sightings only (GBIF 158) | added |
| notro | Chilean firebush, *Embothrium coccineum* | there | sightings only (GBIF 770) | added |
| canelo | Winter's bark, *Drimys winteri* | there | sightings only (GBIF 47) | added |
| maiten | Magellan mayten, *Maytenus magellanica* | there | sightings only (GBIF 82) | added |
| neneo | Neneo, *Mulinum spinosum* | there | sightings only (GBIF 411) | added |
| scarletgorse | Scarlet gorse, *Anarthrophyllum desideratum* | there | sightings only (GBIF 230) | added |
| calafate | Calafate, *Berberis microphylla* | there | sightings only (GBIF 530) | added |
| matabarrosa | Mata barrosa, *Mulguraea tridens* | there | sightings only (GBIF 116) | added |
| romerillo | Magellan daisy bush, *Chiliotrichum diffusum* | there | sightings only (GBIF 294) | added |
| chaura | Chaura, *Gaultheria mucronata* | there | sightings only (GBIF 419) | added |
| paramela | Paramela, *Adesmia boronioides* | there | sightings only (GBIF 278) | added |
| coiron | Coirón, *Festuca gracillima* | there | sightings only (GBIF 36) | added |
| coironamargo | Coirón amargo, *Pappostipa speciosa* | there | sightings only (GBIF 18) | added |
| coironblanco | White coirón, *Festuca pallescens* | there | sightings only (GBIF 19) | added |
| californiabulrush | California bulrush, *Schoenoplectus californicus* | there | sightings only (GBIF 11) | added |
| llareta | Balsam bog, *Bolax gummifera* | there | sightings only (GBIF 33) | added |
| slipper | Darwin's slipper, *Calceolaria uniflora* | there | sightings only (GBIF 417) | added |
| patagonianoxalis | Patagonian oxalis, *Oxalis laciniata* | there | sightings only (GBIF 81) | added |
| bluepearly | Blue perezia, *Perezia recurvata* | there | sightings only (GBIF 113) | added |
| redcrowberry | Red crowberry, *Empetrum rubrum* | there | sightings only (GBIF 323) | added |
| devilsstrawberry | Magellan gunnera, *Gunnera magellanica* | there | sightings only (GBIF 154) | added |
| campanilla | Grass-of-the-snow, *Olsynium biflorum* | there | sightings only (GBIF 167) | added |
| yellowviolet | Patagonian violet, *Viola maculata* | there | sightings only (GBIF 48) | added |
| patagoniananemone | Cut-leaved anemone, *Anemone multifida* | there | sightings only (GBIF 337) | added |
| porcelainorchid | Porcelain orchid, *Chloraea magellanica* | there | sightings only (GBIF 362) | added |
| patagonianlily | Patagonian lily of the Incas, *Alstroemeria patagonica* | there | sightings only (GBIF 88) | added |
| patagoniansenecio | Patagonian groundsel, *Senecio patagonicus* | there | sightings only (GBIF 61) | added |
| palomita | Dove orchid, *Codonorchis lessonii* | there | sightings only (GBIF 305) | added |
| guanaco | Guanaco, *Lama guanicoe* | there | sightings only (GBIF 7468) | added |
| huemul | Huemul, *Hippocamelus bisulcus* | there | sightings only (GBIF 119) | added |
| culpeo | Culpeo, *Lycalopex culpaeus* | there | sightings only (GBIF 289) | kept (of altiplano) |
| lesserrhea | Darwin's rhea, *Rhea pennata* | there | sightings only (GBIF 3802) | added |
| uplandgoose | Upland goose, *Chloephaga picta* | there | sightings only (GBIF 14584) | added |
| blackneckedswan | Black-necked swan, *Cygnus melancoryphus* | there | sightings only (GBIF 7337) | added |
| chileanflamingo | Chilean flamingo, *Phoenicopterus chilensis* | there | sightings only (GBIF 5602) | kept (of altiplano) |
| andeancondor | Andean condor, *Vultur gryphus* | there | sightings only (GBIF 9464) | kept (of altiplano) |
| blackchestedbuzzard | Black-chested buzzard-eagle, *Geranoaetus melanoleucus* | there | sightings only (GBIF 4793) | added |
| blackfacedibis | Black-faced ibis, *Theristicus melanopis* | there | sightings only (GBIF 6876) | added |
| ashyheadedgoose | Ashy-headed goose, *Chloephaga poliocephala* | there | sightings only (GBIF 2441) | added |
| southernlapwing | Southern lapwing, *Vanellus chilensis* | there | sightings only (GBIF 9845) | added |
| steamerduck | Flying steamer duck, *Tachyeres patachonicus* | there | sightings only (GBIF 2054) | added |
| crestedduck | Crested duck, *Lophonetta specularioides* | there | sightings only (GBIF 6836) | kept (of altiplano) |
| chiloewigeon | Chiloé wigeon, *Mareca sibilatrix* | there | sightings only (GBIF 6364) | added |
| crestedcaracara | Crested caracara, *Caracara plancus* | there | sightings only (GBIF 10060) | added |
| australparakeet | Austral parakeet, *Enicognathus ferrugineus* | there | sightings only (GBIF 4058) | added |
| chileanswallow | Chilean swallow, *Tachycineta leucopyga* | there | sightings only (GBIF 7148) | added |
| longtailedmeadowlark | Long-tailed meadowlark, *Leistes loyca* | there | sightings only (GBIF 7636) | added |
| brownhoodedgull | Brown-hooded gull, *Chroicocephalus maculipennis* | there | sightings only (GBIF 4571) | added |

## iceland

The whole island and the sea along it. GBIF: the box 63.2 to 66.7° N, 13.3 to 24.7° W (2026-12-24). The Arctic skua (GBIF 17970) is there too and is left out: the great skua stands for both. The long-tailed skua (103) only passes by.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| dwarfbirch | Dwarf birch, *Betula nana* | there | sightings only (GBIF 2554) | kept |
| arcticwillow | Arctic willow, *Salix arctica* | there | sightings only (GBIF 3092) | kept |
| tealeafwillow | Tea-leaved willow, *Salix phylicifolia* | there | sightings only (GBIF 2005) | kept |
| crowberry | Crowberry, *Empetrum nigrum* | there | sightings only (GBIF 6148) | kept |
| bogbilberry | Bog bilberry, *Vaccinium uliginosum* | there | sightings only (GBIF 4310) | kept |
| mountainbirch | Mountain birch, *Betula pubescens* | there | sightings only (GBIF 2746) | added |
| woollywillow | Woolly willow, *Salix lanata* | there | sightings only (GBIF 4115) | added |
| sedge | Bigelow's sedge, *Carex bigelowii* | there | sightings only (GBIF 3556) | kept |
| cottongrass | Cotton grass, *Eriophorum angustifolium* | there | sightings only (GBIF 3203) | kept |
| scheuchzer | Scheuchzer's cotton grass, *Eriophorum scheuchzeri* | there | sightings only (GBIF 2094) | kept |
| heather | Heather, *Calluna vulgaris* | there | sightings only (GBIF 2435) | kept |
| buttercup | Meadow buttercup, *Ranunculus acris* | there | sightings only (GBIF 3000) | kept |
| saxifrage | Purple saxifrage, *Saxifraga oppositifolia* | there | sightings only (GBIF 2744) | kept |
| mosscampion | Moss campion, *Silene acaulis* | there | sightings only (GBIF 5474) | kept |
| cranesbill | Wood cranesbill, *Geranium sylvaticum* | there | sightings only (GBIF 3592) | kept |
| marshmarigold | Marsh marigold, *Caltha palustris* | there | sightings only (GBIF 1473) | kept |
| thrift | Thrift, *Armeria maritima* | there | sightings only (GBIF 5955) | kept |
| avens | Mountain avens, *Dryas octopetala* | there | sightings only (GBIF 5606) | kept |
| riverbeauty | River beauty, *Chamaenerion latifolium* | there | sightings only (GBIF 1201) | kept |
| fringemoss | Woolly fringe-moss, *Racomitrium lanuginosum* | there | sightings only (GBIF 977) | kept |
| bistort | Alpine bistort, *Bistorta vivipara* | there | sightings only (GBIF 4691) | kept |
| nootkalupin | Nootka lupin, *Lupinus nootkatensis* | there, brought from Alaska in 1945 | sightings only (GBIF 3094) | added |
| gardenangelica | Garden angelica, *Angelica archangelica* | there | sightings only (GBIF 2512) | added |
| lymegrass | Lyme grass, *Leymus arenarius* | there | sightings only (GBIF 1059) | added |
| redfescue | Red fescue, *Festuca rubra* | there | sightings only (GBIF 4161) | added |
| arcticthyme | Arctic thyme, *Thymus praecox* | there | sightings only (GBIF 5979) | added |
| grassofparnassus | Grass of Parnassus, *Parnassia palustris* | there | sightings only (GBIF 2879) | added |
| reindeer | Reindeer, *Rangifer tarandus* | the east only | sightings only (GBIF 1001) | kept |
| tern | Arctic tern, *Sterna paradisaea* | there | sightings only (GBIF 47211) | kept |
| greylag | Greylag goose, *Anser anser* | there | sightings only (GBIF 46578) | kept |
| eagle | White-tailed eagle, *Haliaeetus albicilla* | there | sightings only (GBIF 2094) | kept |
| raven | Common raven, *Corvus corax* | there | sightings only (GBIF 42175) | kept |
| whooper | Whooper swan, *Cygnus cygnus* | there | sightings only (GBIF 43803) | kept |
| eider | Common eider, *Somateria mollissima* | there | sightings only (GBIF 64064) | kept |
| humpback | Humpback whale, *Megaptera novaeangliae* | there | sightings only (GBIF 17820) | kept |
| gannet | Northern gannet, *Morus bassanus* | there | sightings only (GBIF 11046) | kept |
| snowbunting | Snow bunting, *Plectrophenax nivalis* | there | sightings only (GBIF 16534) | kept |
| pinkfoot | Pink-footed goose, *Anser brachyrhynchus* | there | sightings only (GBIF 9510) | kept |
| gyrfalcon | Gyrfalcon, *Falco rusticolus* | there | sightings only (GBIF 426) | kept |
| oystercatcher | Eurasian oystercatcher, *Haematopus ostralegus* | there | sightings only (GBIF 38901) | kept |
| dunlin | Dunlin, *Calidris alpina* | there | sightings only (GBIF 16084) | kept |
| longtail | Long-tailed duck, *Clangula hyemalis* | there | sightings only (GBIF 24238) | kept |
| redthroated | Red-throated loon, *Gavia stellata* | there | sightings only (GBIF 16534) | kept |
| minke | Common minke whale, *Balaenoptera acutorostrata* | there | sightings only (GBIF 925) | kept |
| rockptarmigan | Rock ptarmigan, *Lagopus muta* | there | sightings only (GBIF 18990) | kept |
| snowptarmigan | Rock ptarmigan in winter, *Lagopus muta* | there | sightings only (GBIF 18990) | kept |
| redshank | Common redshank, *Tringa totanus* | there | sightings only (GBIF 46872) | kept |
| europeangoldenplover | European golden plover, *Pluvialis apricaria* | there | sightings only (GBIF 33604) | kept |
| ringedplover | Common ringed plover, *Charadrius hiaticula* | there | sightings only (GBIF 18431) | kept |
| purplesandpiper | Purple sandpiper, *Calidris maritima* | there | sightings only (GBIF 12194) | kept |
| whimbrel | Whimbrel, *Numenius phaeopus* | there | sightings only (GBIF 26513) | kept |
| kittiwake | Black-legged kittiwake, *Rissa tridactyla* | there | sightings only (GBIF 24870) | kept |
| fulmar | Northern fulmar, *Fulmarus glacialis* | there | sightings only (GBIF 44234) | kept |
| commonmurre | Common murre, *Uria aalge* | there | sightings only (GBIF 9143) | kept |
| harlequin | Harlequin duck, *Histrionicus histrionicus* | there | sightings only (GBIF 15035) | kept |
| icelandichorse | Icelandic horse, *Equus caballus* | there, kept by people | sightings only (GBIF 107) | added |
| bluefox | Arctic fox, *Vulpes lagopus* | there | sightings only (GBIF 639) | added |
| puffinstanding | Atlantic puffin, *Fratercula arctica* | there | sightings only (GBIF 19130) | added |
| puffinafloat | Atlantic puffin, *Fratercula arctica* | there | sightings only (GBIF 19130) | added |
| puffin | Atlantic puffin, *Fratercula arctica* | there | sightings only (GBIF 19130) | added |
| greatskua | Great skua, *Stercorarius skua* | there | sightings only (GBIF 8132) | added |
| greyseal | Grey seal, *Halichoerus grypus* | there | sightings only (GBIF 417) | added |
| harbourseal | Harbour seal, *Phoca vitulina* | there | sightings only (GBIF 1925) | added |
| barrowsgoldeneye | Barrow's goldeneye, *Bucephala islandica* | Mývatn and the north | sightings only (GBIF 6718) | added |
| redneckedphalarope | Red-necked phalarope, *Phalaropus lobatus* | there | sightings only (GBIF 18394) | added |
| blacktailedgodwit | Black-tailed godwit, *Limosa limosa* | there | sightings only (GBIF 23563) | added |
| icelandicredwing | Redwing, *Turdus iliacus* | there | sightings only (GBIF 72840) | added |

## openocean

Two seas without a shore. GBIF (2026-12-24): the trade part is the box 15 to 35° N, 25 to 68° W, which also takes in islands (Bermuda, the Lesser Antilles), so its counts of birds that nest there are high; the southern part is the box 44 to 60° S, 20 to 110° E, with Marion, the Crozets, Kerguelen and Heard in it. Four counts: December to February, March to May, June to August, September to November.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| gulfweed | Common gulfweed, *Sargassum natans* | the trade winds | sightings only (GBIF 672) | added |
| broadgulfweed | Broad-toothed gulfweed, *Sargassum fluitans* | the trade winds | sightings only (GBIF 254) | added |
| atlanticflyingfish | Atlantic flyingfish, *Cheilopogon melanurus* | the trade winds | sightings only (GBIF 36) | added |
| commondolphinafloat | Common dolphin, *Delphinus delphis* | the trade winds | sightings only (GBIF 55) | added |
| spinner | Spinner dolphin, *Stenella longirostris* | the trade winds | sightings only (GBIF 57) | kept (of the catalogue) |
| spermwhaleafloat | Sperm whale, *Physeter macrocephalus* | the trade winds | sightings only (GBIF 6398) | added |
| finwhale | Fin whale, *Balaenoptera physalus* | the trade winds | sightings only (GBIF 11) | kept (of the catalogue) |
| humpback | Humpback whale, *Megaptera novaeangliae* | both | sightings only (GBIF 2451; by season 539, 1788, 5, 9; southern part 347: 244, 20, 13, 55) | winter and spring only |
| redbilledtropicbird | Red-billed tropicbird, *Phaethon aethereus* | the trade winds | sightings only (GBIF 24841) | kept (of galapagos) |
| whitetailtropic | White-tailed tropicbird, *Phaethon lepturus* | the trade winds | sightings only (GBIF 10309; by season 1275, 5126, 3256, 615) | kept (of caribbean) |
| corysshearwater | Cory's shearwater, *Calonectris borealis* | the trade winds | sightings only (GBIF 346; by season 9, 151, 121, 63) | added; not in winter |
| greatshearwater | Great shearwater, *Ardenna gravis* | the trade winds | sightings only (GBIF 1688; by season 29, 288, 1177, 176) | added; not in winter |
| sootytern | Sooty tern, *Onychoprion fuscatus* | the trade winds | sightings only (GBIF 1813; by season 58, 734, 973, 34) | not in winter |
| loggerheadafloat | Loggerhead sea turtle, *Caretta caretta* | the trade winds | sightings only (GBIF 708) | added |
| manowar | Portuguese man o' war, *Physalia physalis* | the trade winds | sightings only (GBIF 610) | added |
| sunfishafloat | Ocean sunfish, *Mola mola* | the trade winds | sightings only (GBIF 17) | added |
| stormpetrel | Wilson's storm petrel, *Oceanites oceanicus* | both | sightings only (GBIF 659; by season 3, 529, 118, 3; southern part 2750: 2437, 168, 1, 136) | spring and summer here |
| sargassoshearwater | Sargasso shearwater, *Puffinus lherminieri* | the trade winds | sightings only (GBIF 1018; by season 147, 582, 247, 27) | added |
| bulwerspetrel | Bulwer's petrel, *Bulweria bulwerii* | the trade winds | sightings only (GBIF 68; by season 2, 24, 34, 5) | added; not in winter |
| bullkelpraft | Southern bull kelp, *Durvillaea antarctica* | the Southern Ocean | sightings only (GBIF 27) | added |
| wanderingalbatross | Wandering albatross, *Diomedea exulans* | the Southern Ocean | sightings only (GBIF 49537) | added |
| blackbrowedalbatross | Black-browed albatross, *Thalassarche melanophris* | the Southern Ocean | sightings only (GBIF 67893) | added |
| lightmantledalbatross | Light-mantled albatross, *Phoebetria palpebrata* | the Southern Ocean | sightings only (GBIF 12394) | added; not in winter |
| giantpetrel | Southern giant petrel, *Macronectes giganteus* | the Southern Ocean | sightings only (GBIF 9219) | kept (of antarctic) |
| capepetrel | Cape petrel, *Daption capense* | the Southern Ocean | sightings only (GBIF 3862) | kept (of antarctic) |
| whitechinnedpetrel | White-chinned petrel, *Procellaria aequinoctialis* | the Southern Ocean | sightings only (GBIF 19283) | added |
| hourglassdolphin | Hourglass dolphin, *Lagenorhynchus cruciger* | the Southern Ocean | sightings only (GBIF 300) | added |
| orca | Killer whale, *Orcinus orca* | the Southern Ocean | sightings only (GBIF 1664) | kept (of antarctic) |
| antarcticminke | Antarctic minke whale, *Balaenoptera bonaerensis* | the Southern Ocean | sightings only (GBIF 98) | not in winter |
| antarcticprion | Antarctic prion, *Pachyptila desolata* | the Southern Ocean | sightings only (GBIF 1858) | added |
| spermwhale | Sperm whale, *Physeter macrocephalus* | both, under water | sightings only (GBIF 6398; southern part 7981) | kept (of the catalogue) |
| finwhaledeep | Fin whale, *Balaenoptera physalus* | the trade winds, under water | sightings only (GBIF 11) | kept (of the catalogue) |
| whaleshark | Whale shark, *Rhincodon typus* | the trade winds, under water | sightings only (GBIF 8) | kept (of the catalogue) |
| bluefin | Atlantic bluefin tuna, *Thunnus thynnus* | the trade winds, under water | sightings only (GBIF 189) | kept (of the catalogue) |
| commondolphin | Common dolphin, *Delphinus delphis* | the trade winds, under water | sightings only (GBIF 55) | kept (of the catalogue) |
| blueshark | Blue shark, *Prionace glauca* | the trade winds, under water | sightings only (GBIF 56) | kept (of the catalogue) |
| sunfish | Ocean sunfish, *Mola mola* | the trade winds, under water | sightings only (GBIF 17) | kept (of the catalogue) |
| devilray | Sicklefin devil ray, *Mobula tarapacana* | the trade winds, under water | sightings only (GBIF 1: hardly recorded, but it is known from the open Atlantic round the Azores) | kept (of the catalogue) |
| loggerhead | Loggerhead sea turtle, *Caretta caretta* | the trade winds, under water | sightings only (GBIF 708) | kept (of the catalogue) |
| youngloggerhead | Loggerhead sea turtle, young, *Caretta caretta* | the trade winds, under water | sightings only (GBIF 708) | kept (of the catalogue) |
| mauvestinger | Mauve stinger, *Pelagia noctiluca* | the trade winds, under water | sightings only (GBIF 46) | kept (of the catalogue) |
| krill | Antarctic krill, *Euphausia superba* | the Southern Ocean, under water | sightings only (GBIF 10378) | kept (of antarctic) |
| antarcticfurseal | Antarctic fur seal, *Arctocephalus gazella* | the Southern Ocean, under water | sightings only (GBIF 110297) | added |

## fynbos

The Cape. GBIF (2026-12-24): the box 32.5 to 34.9° S, 17.7 to 20.9° E, by season of the south: spring, summer, autumn, winter. The orange Namaqualand daisy is commoner north of the box. The bontebok, the baboon and the hyrax live here too and are not painted.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| silvertree | Silver tree, *Leucadendron argenteum* | the mountains | sightings only (GBIF 1992; by season 529, 376, 670, 396) | added |
| milkwood | White milkwood, *Sideroxylon inerme* | both | sightings only (GBIF 1179; by season 293, 218, 540, 125) | added |
| capeolive | Wild olive, *Olea europaea* | both | sightings only (GBIF 1831; by season 338, 205, 928, 350) | added |
| kingprotea | King protea, *Protea cynaroides* | the mountains | sightings only (GBIF 6825; by season 1895, 1254, 2653, 1011) | added |
| sugarbush | Common sugarbush, *Protea repens* | the mountains | sightings only (GBIF 7972; by season 1757, 783, 3579, 1833) | added |
| botriverprotea | Bot River protea, *Protea compacta* | the mountains | sightings only (GBIF 1410; by season 482, 107, 443, 372) | added |
| pincushion | Pincushion, *Leucospermum cordifolium* | the mountains | sightings only (GBIF 1592; by season 961, 314, 133, 172) | added |
| kreupelhout | Tree pincushion, *Leucospermum conocarpodendron* | the mountains | sightings only (GBIF 4643; by season 2006, 717, 1051, 846) | added |
| yellowbush | Golden conebush, *Leucadendron laureolum* | the mountains | sightings only (GBIF 3750; by season 929, 426, 1333, 1052) | added |
| tolbos | Common sunshine conebush, *Leucadendron salignum* | the mountains | sightings only (GBIF 7829; by season 2134, 884, 2547, 2220) | added |
| pagodabush | Common pagoda, *Mimetes cucullatus* | the mountains | sightings only (GBIF 4658; by season 2092, 762, 1086, 678) | added |
| hangertjie | Hangertjie heath, *Erica plukenetii* | the mountains | sightings only (GBIF 5800; by season 1772, 809, 1755, 1426) | added |
| capethatch | Thatching reed, *Thamnochortus insignis* | both | sightings only (GBIF 272; by season 44, 48, 107, 71) | added |
| bietou | Bietou, *Osteospermum moniliferum* | both | sightings only (GBIF 6781; by season 1932, 452, 3113, 1277) | added |
| kapokbos | Wild rosemary, *Eriocephalus africanus* | both | sightings only (GBIF 2095; by season 401, 47, 858, 770) | added |
| blombos | Blombos, *Metalasia muricata* | both | sightings only (GBIF 1290; by season 254, 100, 709, 220) | added |
| melkbos | Yellow milk bush, *Euphorbia mauritanica* | the West Coast | sightings only (GBIF 1147; by season 428, 76, 163, 477) | added |
| aristerestio | Mountain spike-reed, *Hypodiscus aristatus* | the mountains | sightings only (GBIF 740; by season 159, 58, 240, 262) | added |
| goldenrestio | Golden restio, *Elegia filacea* | both | sightings only (GBIF 494; by season 167, 147, 125, 40) | added |
| dunegrass | Dune ehrharta, *Ehrharta villosa* | the West Coast | sightings only (GBIF 201; by season 101, 35, 40, 19) | added |
| pinkheath | Pink heath, *Erica hirtiflora* | the mountains | sightings only (GBIF 1231; by season 317, 278, 271, 351) | added |
| fireheath | Fire heath, *Erica cerinthoides* | the mountains | sightings only (GBIF 3975; by season 1106, 980, 1203, 665) | added |
| rainday | Rain daisy, *Dimorphotheca pluvialis* | the West Coast | sightings only (GBIF 1139; by season 634, 10, 27, 455) | added |
| namaquadaisy | Namaqualand daisy, *Dimorphotheca sinuata* | the West Coast | sightings only (GBIF 66; by season 36, 1, 1, 27) | added |
| magriet | Marigold ursinia, *Ursinia anthemoides* | the West Coast | sightings only (GBIF 739; by season 663, 5, 7, 51) | added |
| sporrie | Blue flax, *Heliophila coronopifolia* | both | sightings only (GBIF 606; by season 368, 8, 0, 219) | added |
| goosedaisy | Goose daisy, *Cotula turbinata* | both | sightings only (GBIF 2327; by season 889, 17, 204, 1199) | added |
| arumlily | Arum lily, *Zantedeschia aethiopica* | both | sightings only (GBIF 4785; by season 2018, 184, 1171, 1409) | added |
| watsonia | Pink watsonia, *Watsonia borbonica* | the mountains | sightings only (GBIF 1555; by season 1069, 384, 29, 63) | added |
| sparaxis | Harlequin flower, *Sparaxis bulbifera* | both | sightings only (GBIF 1052; by season 997, 3, 2, 37) | added |
| wildcineraria | Wild cineraria, *Senecio elegans* | both | sightings only (GBIF 815; by season 547, 93, 103, 60) | added |
| bloukwas | Blue sceptre, *Aristea capitata* | the mountains | sightings only (GBIF 1446; by season 1016, 181, 194, 44) | added |
| capeagapanthus | Cape agapanthus, *Agapanthus africanus* | the mountains | sightings only (GBIF 596; by season 86, 420, 67, 20) | added |
| paintedlady | Painted lady, *Gladiolus carneus* | the mountains | sightings only (GBIF 2476; by season 2054, 378, 1, 12) | added |
| aprilfool | April fool, *Haemanthus coccineus* | both | sightings only (GBIF 2408; by season 248, 193, 1533, 421) | added |
| sorrel | Bermuda buttercup, *Oxalis pes-caprae* | both | sightings only (GBIF 4347; by season 976, 5, 1032, 2323) | added |
| sourfig | Sour fig, *Carpobrotus acinaciformis* | both | sightings only (GBIF 660; by season 411, 46, 137, 61) | added |
| dewflower | Pale dewplant, *Drosanthemum floribundum* | both | sightings only (GBIF 92; by season 59, 9, 7, 11) | added |
| capesugarbird | Cape sugarbird, *Promerops cafer* | the mountains | sightings only (GBIF 37913; by season 10037, 10403, 8441, 9025) | added |
| malachitesunbird | Malachite sunbird, *Nectarinia famosa* | both | sightings only (GBIF 49051; by season 16678, 10293, 9392, 12672) | added |
| orangesunbird | Orange-breasted sunbird, *Anthobaphes violacea* | the mountains | sightings only (GBIF 27313; by season 6884, 6090, 7551, 6776) | added |
| capezebra | Cape mountain zebra, *Equus zebra zebra* | both | sightings only (GBIF 693; by season 251, 126, 145, 170) | added |
| eland | Common eland, *Taurotragus oryx* | both | sightings only (GBIF 1585; by season 461, 254, 487, 369) | kept (of another land) |
| capeostrich | South African ostrich, *Struthio camelus australis* | both | sightings only (GBIF 18908; by season 6468, 4436, 3982, 4018) | kept (a line of its own: it stands with its neck up) |
| bluecrane | Blue crane, *Grus paradisea* | both | sightings only (GBIF 26744; by season 9601, 7595, 4523, 5025) | added |
| southernrightwhale | Southern right whale, *Eubalaena australis* | both | sightings only (GBIF 977; by season 600, 23, 36, 315) | added |
| africanpenguin | African penguin, *Spheniscus demersus* | both | sightings only (GBIF 14086; by season 4407, 3407, 3016, 3242) | added |
| capefurseal | Cape fur seal, *Arctocephalus pusillus* | both | sightings only (GBIF 4528; by season 1747, 1116, 973, 663) | added |
| capecormorant | Cape cormorant, *Phalacrocorax capensis* | both | sightings only (GBIF 37941; by season 12894, 9380, 7227, 8429) | added |
| capegannet | Cape gannet, *Morus capensis* | both | sightings only (GBIF 37044; by season 12217, 20494, 2052, 2279) | added |
| verreauxseagle | Verreaux's eagle, *Aquila verreauxii* | the mountains | sightings only (GBIF 6086; by season 1778, 1226, 1558, 1521) | added |
| jackalbuzzard | Jackal buzzard, *Buteo rufofuscus* | both | sightings only (GBIF 38801; by season 11341, 9711, 8503, 9231) | added |
| africanoystercatcher | African oystercatcher, *Haematopus moquini* | both | sightings only (GBIF 36394; by season 10250, 11483, 7449, 7210) | added |
| flamingo | Greater flamingo, *Phoenicopterus roseus* | the West Coast | sightings only (GBIF 13904; by season 4942, 4036, 2249, 2676) | kept (of another land) |
| angulatetortoise | Angulate tortoise, *Chersina angulata* | both | sightings only (GBIF 6572; by season 2776, 1390, 1234, 1164) | added |
| kelpgull | Kelp gull, *Larus dominicanus* | both | sightings only (GBIF 77425; by season 22921, 21497, 15356, 17641) | kept (of another land) |
| hartlaubsgull | Hartlaub's gull, *Chroicocephalus hartlaubii* | both | sightings only (GBIF 72736; by season 22453, 20553, 14009, 15714) | added |
| swifttern | Greater crested tern, *Thalasseus bergii* | both | sightings only (GBIF 46179; by season 12911, 18934, 7586, 6744) | added |
| capeweaver | Cape weaver, *Ploceus capensis* | both | sightings only (GBIF 110095; by season 32820, 23910, 22723, 30635) | added |
| redbishop | Southern red bishop, *Euplectes orix* | both | sightings only (GBIF 52152; by season 15917, 10433, 13478, 12302) | added |
| stripedswallow | Greater striped swallow, *Cecropis cucullata* | both | sightings only (GBIF 33956; by season 15268, 12034, 5161, 1493) | added |
| blackharrier | Black harrier, *Circus maurus* | both | sightings only (GBIF 10590; by season 4085, 2308, 1561, 2365) | added |
| egyptiangoose | Egyptian goose, *Alopochen aegyptiaca* | both | sightings only (GBIF 98829; by season 31133, 23086, 19978, 24629) | kept (of another land) |
| sacredibis | African sacred ibis, *Threskiornis aethiopicus* | both | sightings only (GBIF 75184; by season 22202, 21087, 15254, 16638) | kept (of another land) |
| smithlapwing | Blacksmith lapwing, *Vanellus armatus* | both | sightings only (GBIF 67842; by season 19679, 16816, 14630, 16714) | kept (of another land) |

## amazon

The great rivers above Manaus, in two parts: the Rio Negro and the Solimões. GBIF: two boxes that overlap, the Rio Negro 3.2° S to 0.5° N, 60 to 65° W, and the Solimões 1.5 to 4.8° S, 56.5 to 67.5° W (2026-12-24); the first number is of the Rio Negro. Left out for want of a record in either box: *Thalia geniculata*, *Heliconia marginata* and *Hymenocallis tubiflora*. The jaguar lives there and is left out: one hardly sees it.

| key | kind | where in it | checked against | verdict |
| --- | --- | --- | --- | --- |
| kapok | Kapok, *Ceiba pentandra* | both | sightings only (GBIF 13 and 36) | added, new |
| cecropia | Cecropia, *Cecropia latiloba* | both | sightings only (GBIF 46 and 85) | added, new |
| munguba | Munguba, *Pseudobombax munguba* | the Solimões | sightings only (GBIF 25 and 95) | added, new |
| macacarecuia | Macacarecuia, *Eschweilera tenuifolia* | the Rio Negro | sightings only (GBIF 532 and 569) | added, new |
| arapari | Arapari, *Macrolobium acaciifolium* | both | sightings only (GBIF 211 and 290) | added, new |
| aldina | Macucu, *Aldina latifolia* | the Rio Negro | sightings only (GBIF 59 and 55) | added, new |
| jacareuba | Jacareúba, *Calophyllum brasiliense* | both | sightings only (GBIF 56 and 104) | added, new |
| rubbertree | Swamp rubber tree, *Hevea spruceana* | both | sightings only (GBIF 75 and 95) | added, new |
| capitari | Capitari, *Handroanthus barbatus* | the Rio Negro | sightings only (GBIF 73 and 84) | added, new |
| acai | Açaí, *Euterpe precatoria* | both | sightings only (GBIF 16 and 90) | added, new |
| buriti | Buriti, *Mauritia flexuosa* | both | sightings only (GBIF 49 and 87) | added, new |
| jauari | Jauari palm, *Astrocaryum jauari* | both | sightings only (GBIF 24 and 28) | added, new |
| camucamu | Camu-camu, *Myrciaria dubia* | both | sightings only (GBIF 28 and 28) | added, new |
| carauacu | Carauaçu, *Symmeria paniculata* | the Rio Negro | sightings only (GBIF 31 and 55) | added, new |
| aninga | Aninga, *Montrichardia arborescens* | the Solimões | sightings only (GBIF 35 and 37) | added, new |
| catclaw | Giant sensitive plant, *Mimosa pigra* | the Solimões | sightings only (GBIF 8 and 43) | added, new |
| canarana | Canarana, *Echinochloa polystachya* | the Solimões | sightings only (GBIF 0 and 25) | added, new |
| murigrass | Water paspalum, *Paspalum repens* | both | sightings only (GBIF 5 and 58) | added, new |
| amazonrice | Amazonian wild rice, *Oryza grandiglumis* | both | sightings only (GBIF 19 and 68) | added, new |
| spiralginger | Spiral ginger, *Costus scaber* | both | sightings only (GBIF 16 and 32) | added, new |
| whitespiralginger | White spiral ginger, *Costus arabicus* | the Solimões | sightings only (GBIF 19 and 33) | added, new |
| parrotheliconia | Parrot heliconia, *Heliconia psittacorum* | both | sightings only (GBIF 45 and 105) | added |
| primrosewillow | Primrose-willow, *Ludwigia leptocarpa* | the Solimões | sightings only (GBIF 3 and 32) | added |
| indianheliotrope | Indian heliotrope, *Heliotropium indicum* | both | sightings only (GBIF 4 and 33) | added; at low water alone |
| victoriaamazonica | Giant water lily, *Victoria amazonica* | the Solimões | sightings only (GBIF 37 and 233) | added, new |
| aguape | Water hyacinth, *Pontederia crassipes* | the Solimões | sightings only (GBIF 14 and 91) | added |
| waterlettuce | Water lettuce, *Pistia stratiotes* | the Solimões | sightings only (GBIF 5 and 47) | added |
| boto | Pink river dolphin, *Inia geoffrensis* | both | sightings only (GBIF 249 and 326) | added, new |
| redhowler | Juruá red howler, *Alouatta juara* | both | sightings only (GBIF 27 and 59) | added, new |
| hoatzin | Hoatzin, *Opisthocomus hoazin* | both | sightings only (GBIF 648 and 1325) | added, new |
| scarletmacaw | Scarlet macaw, *Ara macao* | both | sightings only (GBIF 1295 and 2519) | added, new |
| blueyellowmacaw | Blue-and-yellow macaw, *Ara ararauna* | both | sightings only (GBIF 1651 and 2042) | added, new |
| tucuxi | Tucuxi, *Sotalia fluviatilis* | both | sightings only (GBIF 74 and 149) | added, new |
| egret | Great egret, *Ardea alba* | both | sightings only (GBIF 1038 and 2780) | added |
| cocoi | Cocoi heron, *Ardea cocoi* | both | sightings only (GBIF 981 and 2083) | added |
| whitethroatedtoucan | White-throated toucan, *Ramphastos tucanus* | both | sightings only (GBIF 4241 and 7058) | added, new |
| anhinga | Anhinga, *Anhinga anhinga* | both | sightings only (GBIF 698 and 1293) | added |
| blackcaiman | Black caiman, *Melanosuchus niger* | both | sightings only (GBIF 104 and 224) | added, new |
| capybara | Capybara, *Hydrochoerus hydrochaeris* | the Solimões | sightings only (GBIF 4 and 5) | added |
| hornedscreamer | Horned screamer, *Anhima cornuta* | the Solimões | sightings only (GBIF 267 and 786) | added, new |
| muscovyduck | Muscovy duck, *Cairina moschata* | both | sightings only (GBIF 913 and 1392) | added, new |
| blackskimmer | Black skimmer, *Rynchops niger* | both | sightings only (GBIF 299 and 789) | added; at low water alone |
| neotropiccormorant | Neotropic cormorant, *Nannopterum brasilianum* | both | sightings only (GBIF 1135 and 2569) | added |
| blackcollaredhawk | Black-collared hawk, *Busarellus nigricollis* | both | sightings only (GBIF 636 and 1792) | added, new |
| osprey | Osprey, *Pandion haliaetus* | both | sightings only (GBIF 693 and 1670) | added |
| yellowheadedvulture | Lesser yellow-headed vulture, *Cathartes burrovianus* | both | sightings only (GBIF 449 and 1668) | added |
| bulldogbat | Greater bulldog bat, *Noctilio leporinus* | both | sightings only (GBIF 2 and 50) | added |
| largebilledtern | Large-billed tern, *Phaetusa simplex* | both | sightings only (GBIF 1688 and 3646) | added; at low water alone |
| whitewingedswallow | White-winged swallow, *Tachycineta albiventer* | both | sightings only (GBIF 1654 and 2747) | added |
| jacana | Wattled jacana, *Jacana jacana* | both | sightings only (GBIF 641 and 2530) | added |
| snowyegret | Snowy egret, *Egretta thula* | both | sightings only (GBIF 390 and 1667) | added |
| festiveamazon | Festive amazon, *Amazona festiva* | both | sightings only (GBIF 1820 and 2453) | added, new |
| whitewingedparakeet | White-winged parakeet, *Brotogeris versicolurus* | both | sightings only (GBIF 997 and 2675) | added, new |
| yellowrumpedcacique | Yellow-rumped cacique, *Cacicus cela* | both | sightings only (GBIF 3141 and 5584) | added, new |
| piedlapwing | Pied lapwing, *Hoploxypterus cayanus* | both | sightings only (GBIF 104 and 169) | added, new; at low water alone |
| nightheron | Black-crowned night heron, *Nycticorax nycticorax* | both | sightings only (GBIF 44 and 266) | added |
| laddertailednightjar | Ladder-tailed nightjar, *Hydropsalis climacocerca* | both | sightings only (GBIF 302 and 556) | added, new |
