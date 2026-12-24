// WHO IS ABOUT, by the hour and the weather. Each kind has a habit (HABITS); nature.js writes it on the kind (def.habit)
// from the lists here, and a kind that no list names has that of its family (FAMILY). doing(def, when) is the one place
// that says what a kind does at an hour in a weather: the world asks it as it lays its animals (world.js), the checks ask
// it of every group (tools/checks.mjs), and a painter may ask it again at any moment, for an hour that is not the world's
// own (a day that passes: step 59). It keeps nothing and throws no dice.
//
// An hour is 'day', 'low' (the sun at the skyline: dusk or dawn) or 'night'. What a kind does then:
//   about  it goes about what it lives by
//   rest   it is there and sleeps or lies up: a deer lies down, a duck tucks in its bill, a goose stands in the shallows
//   gone   it is where nobody sees it: in its den, in a tree, in the reef, on a roost elsewhere
export const HABITS = {
  /*            by day, with a low sun, by night */
  both: ['about', 'about', 'about'],
  day: ['about', 'about', 'rest'],
  dayhid: ['about', 'about', 'gone'],
  night: ['rest', 'about', 'about'],
  nighthid: ['gone', 'about', 'about'],
  dark: ['gone', 'gone', 'about'] /* out only once the sun is down */
};
const HOURS = {day: 0, low: 1, night: 2};

/* what a family does, unless a list below says otherwise */
export const FAMILY = {
  quad: 'day', flock: 'dayhid', soar: 'dayhid', wader: 'day', swim: 'day', whale: 'both', dolphin: 'both', school: 'day',
  glide: 'both', jelly: 'both', crawl: 'both'
};

/* THE EXCEPTIONS, by habit. Under water: the small fish of the open water over a reef sleep in it, out of sight, and so
   do the wrasses (in the sand) and the angels and triggers (in its holes); the parrotfish, the butterflies, the breams
   sleep where they can be seen; the grunts and snappers, that hang about in schools by day, feed then */
export const KEEPS = {
  both: [
    /* that graze or browse by day and by night, most at dusk and at dawn; hunters that go when they are hungry */
    'moose', 'reindeer', 'caribou', 'reddeer', 'fallow', 'sika', 'roe', 'elk', 'saiga', 'takhi',
    'muledeer', 'whitetail', 'chital', 'serow',
    'capybara', 'marshdeer', 'krikri', 'mouflon', 'pronghorn', 'pony', 'camargue', 'elephant', 'buffalo', 'eland', 'wildebeest', 'zebra', 'muskox',
    'boar', 'javelina', 'polarbear', 'brownbear', 'blackbear', 'wolf', 'arcticwolf', 'coyote', 'jackal', 'goldenjackal',
    'redfox', 'arcticfox', 'corsac', 'islandfox', 'arctichare', 'lynx', 'bobcat', 'tiger', 'goldenwolf', 'batearedfox',
    'redkangaroo', 'euro', 'dingo', 'culpeo', 'humblotheron', 'crabplover',
    /* birds that feed by the tide, or by touch, whatever the hour; ducks, that feed at night as much as by day; and
       two that stay on the wing over the sea */
    'flamingo', 'lesserflamingo', 'amflamingo', 'heron', 'greatblue', 'reefheron', 'spoonbill', 'roseate', 'oystercatcher',
    'blackoyster', 'curlew', 'longbilled', 'dunlin', 'goldenplover', 'stilt', 'avocet', 'mallard', 'spotbill', 'teal', 'pintail',
    'tuftedduck', 'mandarin', 'snowyowl', 'sootytern', 'shearwater', 'sanderling', 'greenwinged', 'wigeon', 'americanwigeon', 'redbilledteal',
    'pacificduck', 'bahamapintail', 'pochard', 'shelduck', 'canvasback', 'redshank', 'greenshank', 'willet', 'godwit', 'whimbrel',
    'purplesandpiper', 'piedavocet', 'blackneckedstilt', 'europeangoldenplover', 'americangoldenplover', 'ringedplover', 'killdeer',
    'americanoystercatcher', 'yellowcrowned', 'smithlapwing', 'redwattled', 'whiteheadedstilt', 'greyteal', 'blackduck', 'whitefacedheron',
    'southoystercatcher', 'blackstilt', 'wrybill', 'doublebanded', 'royalspoonbill', 'paradiseshelduck', 'blackswan',
    'nzscaup', 'blueduck',
    'whiteheadedduck', 'sociablelapwing',
    'andeanflamingo', 'jamesflamingo', 'chileanflamingo', 'andeanavocet', 'bairds', 'punateal', 'crestedduck', 'wilsonsphalarope',
    /* a colony of penguins is never still: in its summer the night is hardly dark, and one of each pair is always at sea */
    'gentoo', 'adelie', 'chinstrap',
    /* rabbits and a small antelope, about most in the dusk */
    'rabbit', 'cottontail', 'brushrabbit', 'dikdik',
    /* under water */
    'snapper', 'schoolmaster', 'yellowsnapper', 'frenchgrunt', 'bluegrunt', 'sweetlips', 'panamicporkfish', 'brownmeagre',
    'trevally', 'horseeye', 'barracuda', 'yellowmouth', 'greatbarracuda', 'amberjack', 'jackmackerel', 'bluejack',
    'bluefin', 'sardine', 'topsmelt', 'bogue', 'seabass', 'dentex', 'gilthead', 'kelpbass', 'copperrockfish', 'kelprockfish',
    'lingcod', 'leopardgrouper', 'lionfish', 'cuttlefish', 'medcuttle', 'reefsquid', 'blacktip', 'caribreefshark', 'leopardshark',
    'blueshark', 'whaleshark', 'sunfish', 'harborseal', 'sealion', 'monkseal', 'dugong', 'spermwhale', 'finwhaledeep', 'commondolphin'
  ],
  day: ['hawksbill', 'greenturtle', 'loggerhead', 'youngloggerhead'],
  dayhid: [
    /* to a burrow, a tree or a cliff for the night */
    'warthog', 'marmot', 'blackcappedmarmot', 'bobak', 'himalayanmarmot', 'plateaupika', 'viscacha', 'baboon', 'macaque', 'rhesus', 'prairiedog',
    'ringtail', 'sifaka',
    /* birds of the proteas, that sleep deep in a bush */
    'capesugarbird', 'malachitesunbird', 'orangesunbird',
    /* game birds that go up into a tree, or under a bush */
    'guineafowl', 'junglefowl', 'greenpheasant', 'gambelquail', 'californiaquail', 'blackgrouse',
    /* birds of the ground and the water that go up into a tree or a reed bed to sleep */
    'egret', 'littleegret', 'snowyegret', 'reddishegret', 'tricolored', 'purpleheron', 'whitestork', 'marabou', 'adjutant',
    'openbill', 'sacredibis', 'glossyibis', 'blackheadedibis', 'toki', 'secretarybird', 'roadrunner', 'crownedcrane',
    'squacco', 'pondheron', 'yellowbilledstork', 'whiteibis', 'giantcoua', 'dimorphicegret', 'blackheron', 'malagasypondheron',
    /* that eat by the light of the ebb, and shut themselves in their burrows for the night */
    'rosefiddler', 'mexicanfiddler', 'mudskipper',
    /* it rests in the bays by day, and goes far out to feed at night */
    'spinner',
    'fusilier', 'chromis', 'anthias', 'sergeant', 'bluechromis', 'creolewrasse', 'brownchromis', 'sergeantmajor', 'bluehead',
    'blacksmith', 'senorita', 'damselmed', 'seaperch', 'scissortail', 'panamicsergeant', 'giantdamsel', 'rainbowwrasse',
    'ornatewrasse', 'peacockwrasse', 'cortezrainbow', 'spanishhogfish', 'mexicanhogfish', 'sheephead', 'humphead', 'tuskfish',
    'emperor', 'scribbledangel', 'queenangel', 'frenchangel', 'rockbeauty', 'kingangel', 'cortezangel', 'clowntrigger',
    'queentrigger', 'yellowtailsnapper'
  ],
  night: [
    'lion', 'hyena', 'hippo', 'mountainhare', 'brownhare', 'jackrabbit', 'whistlingduck', 'whitefacedduck', 'nurseshark', 'hornshark', 'treefish',
    /* by day it keeps to the door of its burrow, or draws itself into its shell */
    'atlanticghost', 'hornedghost', 'pinkghost', 'stimpsonghost', 'caribbeanhermit'
  ],
  nighthid: [
    'kitfox', 'swiftfox', 'fennec', 'tanuki', 'nightheron', 'barnowl', 'ambarnowl', 'tawnyowl', 'barredowl', 'uralowl', 'soldierfish', 'sabresquirrel',
    'blackbarsoldier', 'longspinesquirrel'
  ],
  dark: [
    'spottedkiwi', 'nightjar', 'spottednightjar', 'andeannightjar', 'nighthawk', 'lessernighthawk', 'largetailed',
      'pipistrelle', 'jpipistrelle', 'freetail', 'egyptianfreetail', 'strawbat', 'flyingfox',
    'pacificfox', 'bulldogbat', 'malagasyflyingfox',
    /* a gull that feeds on squid far out, by night alone */
    'swallowtailedgull'
  ]
};
/* FLOCKS THAT ROOST ON THE WATER'S EDGE. A flock of these on the wing by day stands in the shallows at night (roosting
   in nature.js): habit day, and what rests is painted as birds that stand */
KEEPS.day.push(
  'greylag', 'beangoose', 'canadagoose', 'snowgoose', 'brant', 'whitefront', 'pinkfoot', 'barnacle', 'craneflight', 'sandhillflight',
  'whitenapedflight'
);

/* those of the rain forest of Borneo (borneo.js) */
KEEPS.both.push('pygmyelephant', 'beardedpig', 'sambar');
KEEPS.dayhid.push('longtailedmacaque', 'stormsstork');
KEEPS.dark.push('largeflyingfox');

/* and one of the Amazon (amazon.js) */
KEEPS.dark.push('laddertailednightjar');

/* THE WEATHER, for the birds of the air alone. sun: it sails on air the sun has warmed, or hunts the insects that air
   lifts; there is none under a closed sky, in rain or snow, or before a storm. low: a hunter of insects that comes down
   low with them under a grey sky, but not in rain. A kind that no list names flies in any weather */
const CLOSED = {grey: 1, rain: 1, storm: 1, snow: 1},
  WET = {rain: 1, storm: 1, snow: 1};
export const SKY = {
  sun: ['swift', 'alpineswift', 'beeeater', 'littleswift', 'whitethroated', 'whitefrontedbeeeater', 'greenbeeeater', 'olivebeeeater'],
  low: [
    'swallow', 'housemartin', 'asianmartin', 'cragmartin', 'cliffswallow', 'violetgreen', 'pacificswallow', 'caribbeanmartin', 'snowyowl', 'mascarenemartin',
    ...KEEPS.dark, 'barnowl', 'ambarnowl', 'tawnyowl', 'uralowl', 'barredowl'
  ]
};
SKY.sun.push('bluethroatedbeeeater');
SKY.low.push('ediblenestswiftlet');
const FAMILY_SKY = {soar: 'sun'};

/* the kinds as nature.js has them get their habit, and what weather they want */
export function setHabits(fauna) {
  for (const [key, def] of Object.entries(fauna)) {
    def.habit = FAMILY[def.form];
    if (FAMILY_SKY[def.form]) def.weather = FAMILY_SKY[def.form];
  }
  for (const [habit, keys] of Object.entries(KEEPS)) for (const key of keys) if (fauna[key]) fauna[key].habit = habit;
  for (const [weather, keys] of Object.entries(SKY)) for (const key of keys) if (fauna[key]) fauna[key].weather = weather;
}

/* the hour and the weather of a sky by its name (SKIES in world.js) */
export const whenOf = sky => ({
  hour: sky === 'night' ? 'night' : sky === 'before' || sky === 'behind' || sky === 'low' ? 'low' : 'day',
  weather: CLOSED[sky] || sky === 'mist' ? sky : 'fair'
});
/* what this kind does at that hour, in that weather: 'about', 'rest' or 'gone' */
export function doing(def, when) {
  if ((def.weather === 'sun' && CLOSED[when.weather]) || (def.weather === 'low' && WET[when.weather])) return 'gone';
  return HABITS[def.habit || FAMILY[def.form]][HOURS[when.hour]];
}
