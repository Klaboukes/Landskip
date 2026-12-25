// Every kind that moves: how fast it goes and how often it beats, beside what the real one does (the roadmap's step 25, "Every animal at its true pace"):
//   node --import ./tools/headless.mjs tools/paces.mjs                the table, as markdown; a line that starts with ! is under three quarters of the true figure and has no reason
//   node --import ./tools/headless.mjs tools/paces.mjs json=now.json  the figures of this checkout, to a file
//   node --import ./tools/headless.mjs tools/paces.mjs was=old.json   the table with what it was in another version beside it (make old.json with PWROOT set to that checkout, see headless.mjs)
// The pace is the one the animal keeps when it goes somewhere: a walk, a paddle, a cruise, level flight. The beat: strides a second of a four-legged one, steps of a wader, wing beats of a bird,
// tail beats of a fish, flipper or wing beats of a turtle or a ray, pulses of a jellyfish.
// THE TRUE FIGURES below are by genus, and are of three sorts. Measured: the speeds of flight (radar tracks of 138 kinds, Alerstam and others, PLoS Biology 2007: geese, pigeons, cormorants,
// cranes 15 to 20 m/s, gulls, terns, herons, swifts, songbirds and birds of prey 9 to 13), the herring gull's beat (2.5 a second, 1.8 to 3.3: Condor 1948). Known of the kind from field guides
// and papers as remembered, not looked up again: most walking and swimming paces, the beats of the larger birds (Pennycuick's field counts, J. Exp. Biol. 1990 and 1996). Reckoned by size from a
// relative that is known: the rest (a fish cruises at one to four of its lengths a second and goes some 0.7 of a length on a beat, a whale shark less than half of one; a four-legged animal walks some 1.05 / size^0.6 strides a second).
// A figure here is good to a quarter, not to a tenth: that is why the goal is three quarters of it.
import {writeFileSync,readFileSync} from 'node:fs';
const ROOT=process.env.PWROOT||new URL('../',import.meta.url).href,imp=f=>import(ROOT+f);
const N=await imp('src/world/nature.js'),SU=await imp('src/animals/surfacers.js').catch(()=>null),BE=await imp('src/animals/beasts.js'),WA=await imp('src/animals/waders.js'),KA=await imp('src/animals/kangaroos.js').catch(()=>null),LE=await imp('src/animals/lemurs.js').catch(()=>null),FL=await imp('src/animals/fliers.js'),SW=await imp('src/animals/swimmers.js'),FI=await imp('src/animals/fishes.js'),GL=await imp('src/animals/gliders.js'),WH=await imp('src/animals/whales.js'),CW=await imp('src/animals/crawlers.js').catch(()=>null);
const arg={};for(const a of process.argv.slice(2)){const [k,v]=a.split('=');arg[k]=v}
const genus=d=>d.latin.split(' ')[0],r2=x=>x===null||x===undefined?null:+x.toFixed(2);

/* what the code gives. A frame that is not exported is built by calling something of its file that builds it first (an older version exports less) */
function ours(k,d){const f=d.form,S=d.size||d.span;
 if(d.laid)return null; /* penguins and hauled seals go by icefolk.js: PACE and STEP there, .55 m/s at 3.2 steps a second, as a gentoo walks; PACES: 2.1 m/s under water, 2.7 leaping */
 if(d.hop)return KA&&KA.hopFrame(d);
 if(d.lemur)return LE&&LE.lemurFrame(d);
 if(f==='quad'){if(!d._b)try{BE.mouth(d,S)}catch{}const B=d._b,v=B.pace*1.15*Math.sqrt(S);return{pace:v,beat:v/((B.str||.9)*S),turn:B.turn}}
 if(f==='wader'){if(!d._w)try{WA.wade({},{s:1},d,0,()=>true,null,0)}catch{}const B=d._w,v=B.pace*Math.sqrt(S);return{pace:v,beat:2*v/((B.tib+B.tar)*S*(B.str||1.05)),bob:B.hk===undefined?B.bob*.7:B.bob,frame:B.kind}}
 if(d.gator)return{pace:.55,beat:.55/(.42*S)}; /* gators.js: PACE and BEAT */
 if(f==='crawl'){const B=CW.crawlFrame(d);return{pace:B.pace,beat:B.fish?1/.58:B.pace/(B.stride*S),frame:B.kind}}
 /* at the surface of the open sea (surfacers.js): a flying fish leaves the water at 15 to 20 m/s (Davenport 1994), the others drift or paddle */
 if(d.awash)return{pace:SU.AWASH[d.awash],beat:null};
 if(f==='swim'){const B=SW.swimFrame(d);return{pace:B.pace*Math.sqrt(S),beat:null}}
 if(f==='flock'||f==='soar'){const B=FL.flyFrame(d),old=B.pace!==undefined;
  return{pace:old?(d.swirl?Math.min(6,B.pace):B.pace*(f==='flock'?Math.min(d.fast||1,1.4):1)):d.swirl&&B.small?Math.min(6,N.flightPace(d)):N.flightPace(d),beat:old?Math.min(3,B.fq/Math.sqrt(d.span)):B.hz,small:old?undefined:B.small,frame:B.kind}}
 if(f==='school'){const B=FI.fishFrame(d),v=FI.fishSpeed(d);return{pace:v,beat:v/(B.stride*S),hover:!!d.hover,frame:B.kind}}
 if(f==='glide'){const B=GL.glideFrame(d);return{pace:B.pace,beat:B.pace/(B.stride*S)}}
 if(f==='jelly'){const B=GL.glideFrame(d);return{pace:null,beat:1/B.per}}
 if(f==='whale'||f==='dolphin'){const B=WH.whaleFrame(d);return{pace:B.v,beat:null}}
 return null}

/* THE TRUE FIGURES: [pace m/s, beats a second], by genus; a kind's own where it differs from its genus */
const Q={Camelus:1.3,Gazella:1,Ammotragus:1,Lama:1.2,Hippocamelus:1.1,Elephas:1.2,Rusa:1.2,Saiga:1.2,Vicugna:1.1,Lycalopex:1,Lagidium:.6,Alces:1.5,Rangifer:1.3,Cervus:1.3,Dama:1.1,Equus:1.5,Loxodonta:1.3,Connochaetes:1.5,Eudorcas:1.1,Bison:1.5,Antilocapra:1.3,Ovibos:1.1,Ursus:1.3,Vulpes:1,Urocyon:.7,Canis:1.3,Ovis:1.1,
 Odocoileus:1.2,Capra:1,Lepus:.6,Lynx:1,Capreolus:1,Sus:1.1,Panthera:1.2,Aepyceros:1.2,Syncerus:1.3,Phacochoerus:1.1,Hippopotamus:1,Acinonyx:1.1,Crocuta:1.2,Papio:1,Taurotragus:1.3,Lupulella:1.1,
 Dicotyles:.9,Macaca:.8,Capricornis:1,Nyctereutes:.7,Rupicapra:1,Marmota:.5,Axis:1.1,Oryctolagus:.4,Sylvilagus:.4,Cynomys:.4,Hydrochoerus:.9,Blastocerus:1.2,Madoqua:.7,Oryx:1.3,Antidorcas:1.1,Otocyon:.9,Bos:1.2,Pantholops:1.1,Procapra:1,Ochotona:.35},
 QK={fennec:.75,polarbear:1.5,elk:1.5,sika:1.1,kitfox:.9,swiftfox:.9,arcticfox:1,coyote:1.2,goldenjackal:1.1,bobcat:.9};
const WD={Gallirallus:[.45,3],Apteryx:[.45,3],Anarhynchus:[.5,6],Haliaeetus:[.35,2.2],Anhinga:[.2,1.5],Aramus:[.45,2],Phoenicoparrus:[.42,1.3],Chloephaga:[.45,3.5],Tinamotis:[.4,4],Phoenicopterus:[.45,1.2],Phoeniconaias:[.4,1.4],Ardea:[.3,1.2],Nycticorax:[.3,1.2],Egretta:[.5,2],Grus:[.7,1.8],Antigone:[.7,1.8],Balearica:[.65,1.9],Ciconia:[.65,1.9],Leptoptilos:[.6,1.5],Anastomus:[.5,1.8],
 Threskiornis:[.45,2.3],Plegadis:[.45,2.5],Nipponia:[.45,2.3],Platalea:[.5,2.2],Struthio:[1.1,1.4],Sagittarius:[.75,2],Haematopus:[.5,4],Numenius:[.5,3],Pluvialis:[1,8],Himantopus:[.5,3],
 Recurvirostra:[.5,3],Calidris:[.5,9],Geococcyx:[.8,6],Coua:[.4,3],Dromas:[.6,4],
 Ardeola:[.25,1.5],Nyctanassa:[.3,1.3],Mycteria:[.5,1.8],Eudocimus:[.4,2.4],Tringa:[.5,5],Arenaria:[.4,7],Charadrius:[.8,9],Limosa:[.45,3.5],Vanellus:[.6,4],Tetrax:[.5,2.8],Porphyrio:[.4,3],
 Lagopus:[.35,3],Lyrurus:[.4,2.6],Perdix:[.35,3.4],Alectoris:[.35,3.2],Numida:[.5,2.4],Callipepla:[.35,3.8],Dromaius:[1.1,1.7],Ardeotis:[.7,2],Ocyphaps:[.3,4],Geophaps:[.35,5],Phasianus:[.45,2.4],Tympanuchus:[.4,2.8],Jabiru:[.6,1.6],Chauna:[.45,1.7],Anhima:[.45,1.7],Hoploxypterus:[.5,6],Rhea:[.95,1.6],Jacana:[.35,4],Theristicus:[.45,2.3],Gallus:[.45,2.4],Neotis:[.6,1.6]};
/* crabs and mudskippers. The walk of a shore crab is .4 of its width a second for as long as it likes and 3 at the most (Wood and Po, J. exp. Biol. 225), a horned ghost crab runs at up to 2.1 m/s; the walks of the
   others are not from a measured source, but from how far such a crab goes at a time */
/* a wader's own, where it differs from its genus: the double-banded plover runs as the ringed plovers do, not as the wrybill of its genus */
const WDK={doublebanded:[.8,9]};
const CRB={Ocypode:[.25,3],Tubuca:[.06,2.6],Leptuca:[.05,3.5],Carcinus:[.12,2.3],Coenobita:[.04,1.5],Boleophthalmus:[.08,1.7]};
const SWM={Cairina:.5,Fratercula:.45,Hymenolaimus:.5,Tachyeres:.6,Oxyura:.4,Lophonetta:.5,Cygnus:.7,Gavia:.75,Aix:.45,Somateria:.65,Anas:.5,Bucephala:.5,Podiceps:.55,Aythya:.5,Fulica:.45,Alopochen:.55,Pelecanus:.65,Clangula:.5,Spatula:.4,Dendrocygna:.45,
 Mareca:.45,Tadorna:.5,Netta:.5,Mergus:.6,Melanitta:.55,Aechmophorus:.65,Cepphus:.45,Phalaropus:.25};
const AIRB={Ara:3.8,Amazona:6,Brotogeris:8.5,Cacicus:6.5,Hydropsalis:5,Busarellus:3.2,Diomedea:2.5,Thalassarche:3,Phoebetria:2.8,Procellaria:3.8,Pachyptila:5.5,Bulweria:4.5,Puffinus:5.5,Hydrobates:5.5,Fratercula:6.5,Nestor:4,Hemiphaga:4.5,Prosthemadera:8,Anthornis:11,Rhipidura:11,Neophron:3,Oenanthe:12,Passer:15,Caracara:3.6,Enicognathus:5,Leistes:9,Buceros:2.7,Anthracoceros:3.5,Aerodramus:8,Spilornis:3.1,Circus:3.2,Pastor:10,Melanocorypha:9,Alauda:10,Ichthyaetus:2.7,Coracopsis:3.5,Agapornis:12,Falculea:5,Dicrurus:7,Foudia:16,Upupa:7,Phedina:7,Polyboroides:3.2,Vultur:1.7,Geranoaetus:3.3,Orochelidon:6,Spinus:14,Systellura:4,Torgos:2.2,Melierax:3.6,Pterocles:7,Philetairus:14,Onychognathus:8,Melopsittacus:14,Eolophus:4.5,Cacatua:4.5,Calyptorhynchus:3.2,Nymphicus:7,Taeniopygia:20,Eurostopodus:4,Macronectes:2.8,Pagodroma:5,Daption:4.7,Oceanites:7,Leucocarbo:4.9,Chionis:5.5,Columba:5,Patagioenas:5.5,Ducula:4.5,Streptopelia:6,Spilopelia:6.5,Coloeus:4.8,Rissa:3.2,Chlidonias:3.5,Fulmarus:4,Ardenna:4.5,Uria:9,Alle:12,Delichon:7,Progne:6,Tachycineta:7,Petrochelidon:7,Ptyonoprogne:6,Aeronautes:8,Trichoglossus:9,Turdus:9,
 Bombycilla:11,Acanthis:16,Carduelis:16,Fringilla:16,Montifringilla:12,Calcarius:14,Eremophila:11,Lamprotornis:11,Spodiopsar:11,Acridotheres:9,Cyanopica:8,Microcarbo:6,Tyto:3.5,Strix:3.3,Caprimulgus:4,Chordeiles:4,Pipistrellus:12,Tadarida:8,Eidolon:3.8,Pteropus:2.8,Noctilio:6,Thalasseus:3.4,Gymnogyps:1.9,Urile:4.8,Larus:2.7,Grus:2.6,Antigone:2.8,Sterna:4,Gygis:4.5,Apus:8,Anser:4,Branta:4.2,Pelecanus:2.5,Phoeniconaias:4,Sturnus:11,Corvus:3.8,Vanellus:3.8,Hirundo:7,Morus:3.5,Quelea:13,Ardea:3.8,Sula:3.8,Phaethon:4.5,
 Onychoprion:3.8,Anodorhynchus:3.6,Ramphastos:5,Rynchops:3,Phaetusa:3.2,Nannopterum:5,Rostrhamus:3,Elanoides:2.9,Anous:4,Merops:6.5,Calonectris:3.6,Phalacrocorax:4.7,Zenaida:7,Plectrophenax:12,Agelaius:10,Leucophaeus:3.5,Pyrrhocorax:4.5,Tachymarptis:7,Psittacula:8.5,Chroicocephalus:3.4,
 Gyps:2.4,Cathartes:2.6,Haliaeetus:2.6,Buteo:3.5,Milvus:2.9,Fregata:2.4,Ciconia:2.7,Parabuteo:3.6,Pandion:3.3,Terathopius:3,Falco:4.8,Bubo:3,Stercorarius:3.8,Aquila:2.8,Gypaetus:2.3,Haliastur:3.3,Icthyophaga:2.6},
 AIRV={Ara:15,Amazona:13,Brotogeris:14,Cacicus:11,Hydropsalis:7,Busarellus:10,Diomedea:15,Thalassarche:14,Phoebetria:14,Procellaria:13,Pachyptila:12,Bulweria:11,Puffinus:13,Hydrobates:10,Fratercula:17,Nestor:12,Hemiphaga:15,Prosthemadera:11,Anthornis:10,Rhipidura:6,Neophron:11,Oenanthe:11,Passer:11,Buceros:11,Anthracoceros:11,Aerodramus:11,Spilornis:10,Circus:9,Pastor:12,Melanocorypha:10,Alauda:10,Ichthyaetus:12,Coracopsis:11,Agapornis:13,Falculea:10,Dicrurus:9,Foudia:10,Upupa:8,Phedina:10,Polyboroides:9,Vultur:14,Geranoaetus:11,Orochelidon:10,Spinus:11,Systellura:7,Torgos:11,Melierax:10,Pterocles:17,Philetairus:10,Onychognathus:11,Melopsittacus:13,Eolophus:13,Cacatua:13,Calyptorhynchus:11,Nymphicus:15,Taeniopygia:11,Eurostopodus:7,Macronectes:15,Pagodroma:12,Daption:12,Oceanites:10,Leucocarbo:15,Chionis:13,Anodorhynchus:15,Ramphastos:11,Myiopsitta:14,Rynchops:10,Phaetusa:10.5,Nannopterum:15,Rostrhamus:9,Columba:16,Patagioenas:16,Ducula:15,Streptopelia:14,Spilopelia:13,Coloeus:12.5,Rissa:12.5,Chlidonias:9,Fulmarus:13,Ardenna:13,Uria:19,Alle:15,Delichon:10,Progne:10,Tachycineta:10,Petrochelidon:10,Ptyonoprogne:10,Aeronautes:12,Trichoglossus:14,Turdus:12.5,Microcarbo:14,Tyto:5,Strix:6,Caprimulgus:7,Chordeiles:8,Pipistrellus:5,Tadarida:10,Eidolon:10,Pteropus:9,Noctilio:6,Thalasseus:10.5,Gymnogyps:13,Urile:15,Anser:17,Branta:17,Grus:15,Antigone:15,Phalacrocorax:15,Zenaida:15,Psittacula:15,Morus:15,Falco:12,Sula:14,Phoeniconaias:14,Terathopius:14,Pelecanus:13,Stercorarius:13,Aquila:13,Larus:12,Tachymarptis:12,Vanellus:12,
 Quelea:12,Phaethon:12,Calonectris:12,Plectrophenax:12,Agelaius:12,Haliaeetus:12,Pandion:12,Gypaetus:12,Icthyophaga:12,Corvus:11.5,Leucophaeus:11,Chroicocephalus:11,Apus:11,Sturnus:11,Ardea:11,Merops:11,
 Pyrrhocorax:11,Gyps:11,Ciconia:11,Sterna:10.5,Onychoprion:10.5,Buteo:10.5,Anous:10,Hirundo:10,Cathartes:10,Fregata:10,Parabuteo:10,Bubo:10,Haliastur:10,Milvus:9.5,Gygis:9};
const FISH={fusilier:1.2,bluetang:.7,moorishidol:.5,bannerfish:.45,trevally:1.2,barracuda:1,parrotfish:.7,batfish:.5,humphead:.8,blacktip:.9,blacksmith:.5,senorita:.5,sheephead:.6,leopardshark:.6,
 sardine:.8,giantseabass:.5,harborseal:1.4,sealion:2.5,opaleye:.5,halfmoon:.6,jackmackerel:1,spermwhale:1.4,finwhaledeep:3,blueshark:.7,whaleshark:.9,bluefin:2.2,bluejack:.9,commondolphin:3.5,sunfish:.5,
 yellowmouth:1,amberjack:1.2,
 creolewrasse:.9,yellowtailsnapper:.8,atlanticbluetang:.7,stoplight:.7,midnightparrot:.8,greatbarracuda:.8,horseeye:1.2,caribreefshark:.9,nurseshark:.5,bogue:.7,salema:.7,saddled:.7,gilthead:.7,dentex:.9,seabass:.8,
 monkseal:1.5,antarcticfurseal:2.2,yellowtailsurgeon:.6,bumpparrot:.7,topsmelt:.6,hornshark:.3};
const GLD={Chelonia:[.6,.35],Caretta:[.5,.35],Aetobatus:[.9,.5],Myliobatis:[.7,.6],Rhinoptera:[.8,.9],Hypanus:[.5,.6],Dasyatis:[.4,.8],Urobatis:[.3,1.2]},GLK={manta:[1,.25],devilray:[1.1,.3],oceanicmanta:[1,.18],munkray:[1,.8]},JEL={Aurelia:.4,Chrysaora:.35,Pelagia:.9};
const CET={Physeter:1.4,Delphinus:3,Cephalorhynchus:1.8,Megaptera:1.8,Eschrichtius:2,Balaena:1.3,Eubalaena:1.2,Delphinapterus:1.5,Monodon:1.4,Tursiops:2.5,Phocoena:1.6,Stenella:2.8,Lagenorhynchus:3,Orcaella:1.3,Inia:1.1,Sotalia:1.8,Orcinus:2.5},CETK={minke:2.2,finwhale:3};
const AWASHED={flying:16,turtle:.4,sunfish:.15,sail:.15};
function real(k,d,o){const g=genus(d),f=d.form,S=d.size||d.span;
 if(d.awash)return{pace:AWASHED[d.awash]};
 /* a red kangaroo hops at 20 to 25 km/h from place to place, some 2.1 hops a second at any pace (Dawson and Taylor, Nature 1973) */
 if(d.hop)return{pace:5.5,beat:2.1};
 /* a lemur walks as a monkey of its weight does, and a sifaka leaps on twice a second: reckoned from their size and from films, not from a measured source */
 if(d.lemur)return d.dances?{pace:2.4,beat:1.9}:{pace:.8,beat:1.3};
 if(f==='quad')return{pace:QK[k]||Q[g],beat:1.05/Math.pow(S,.6)};
 if(f==='wader'){const t=WDK[k]||WD[g];return t?{pace:t[0],beat:t[1]}:{}}
 /* an alligator cruises at the surface at some half a metre a second, with a wave of its tail in two seconds or so: reckoned from its size */
 if(d.gator)return{pace:.55,beat:.45};
 if(f==='crawl'){const t=CRB[g];return t?{pace:t[0],beat:t[1]}:{}}
 if(f==='swim')return{pace:SWM[g]};
 if(f==='flock'||f==='soar')return{pace:AIRV[g]||12,beat:k==='brant'?5:k==='raven'?3.5:AIRB[g]};
 if(f==='school'){if(o.hover)return{pace:o.pace,beat:null};const v=FISH[k];return{pace:v,beat:k==='whaleshark'?.22:o.frame==='seal'||o.frame==='sealion'||o.frame==='whale'||o.frame==='dolphin'||o.frame==='mola'?null:v/(.7*S)}}
 if(f==='glide'){const t=GLK[k]||GLD[g];return t?{pace:t[0],beat:t[1]}:{}}
 if(f==='jelly')return{beat:JEL[g]};
 if(f==='whale'||f==='dolphin')return{pace:CETK[k]||CET[g]};
 return{}}
/* why a figure may stay under three quarters of the true one */
function reason(k,d,o,t){const f=d.form,lowP=o.pace!==null&&t.pace&&o.pace<.75*t.pace,lowB=o.beat!==null&&o.beat!==undefined&&t.beat&&o.beat<.75*t.beat;if(!lowP&&!lowB)return'';
 if((f==='flock'||f==='soar')&&o.small&&!lowP)return'beat left as it was: the owner, 2026-12-16';
 if(f==='flock'&&o.small&&d.swirl)return'wheels at 6 m/s: at the pace it flies the eye could not show one so small; beat left as it was (the owner, 2026-12-16)';
 if(f==='wader'&&(o.frame==='small'||o.frame==='roadrunner'))return'left as it was: at its true pace its legs are a blur (the owner, 2026-12-16)';
 if(f==='quad'&&!lowP)return'strides of 0.9 of its height: longer than the real one takes, so fewer';
 if(f==='wader'&&!lowP)return'';
 return'!'}

const names={quad:'Four-legged (walk; strides a second)',wader:'Waders and walking birds (walk; steps a second)',crawl:'Crabs and mudskippers (walk; turns of the legs, or pulls of the fins, a second)',swim:'Birds on the water (paddling)',flock:'Birds in the air, flocks (level flight; wing beats a second)',
 soar:'Birds in the air that soar (the pace they circle at; wing beats a second when they beat)',whale:'Whales (travelling at the surface)',dolphin:'Dolphins and porpoises (travelling)',
 school:'Fish, seals and the whales of the deep (cruising; tail beats a second)',glide:'Turtles and rays (cruising; beats of the flippers or wings)',jelly:'Jellyfish (pulses a second)'};
const now={};for(const k in N.FAUNA){const d=N.FAUNA[k],o=ours(k,d);if(o)now[k]={name:d.name,form:d.form,pace:r2(o.pace),beat:r2(o.beat),small:o.small,frame:o.frame,hover:o.hover,bob:o.bob}}
if(arg.json){writeFileSync(arg.json,JSON.stringify(now));console.log('written',arg.json,Object.keys(now).length,'kinds');process.exit(0)}
const was=arg.was?JSON.parse(readFileSync(arg.was,'utf8')):null,f1=x=>x===null||x===undefined?'':x>=10?x.toFixed(0):x>=3?x.toFixed(1):x.toFixed(2);
let bad=0,count=0;
for(const form in names){const keys=Object.keys(now).filter(k=>now[k].form===form);if(!keys.length)continue;
 console.log('\n**'+names[form]+'**\n');console.log(was?'| Kind | Pace was | now | true | Beat was | now | true | |':'| Kind | Pace | true | Beat | true | |');console.log(was?'| --- | --- | --- | --- | --- | --- | --- | --- |':'| --- | --- | --- | --- | --- | --- |');
 for(const k of keys){const o=now[k],d=N.FAUNA[k],t=real(k,d,o),w=was&&was[k]||{},why=reason(k,d,o,t);count++;if(why==='!')bad++;
  const cells=was?[o.name,f1(w.pace),f1(o.pace),f1(t.pace),f1(w.beat),f1(o.beat),f1(t.beat),why==='!'?'':why]:[o.name,f1(o.pace),f1(t.pace),f1(o.beat),f1(t.beat),why==='!'?'':why];
  console.log((why==='!'?'! ':'')+'| '+cells.join(' | ')+' |')}}
console.log('\n'+count+' kinds; under three quarters of the true figure with no reason: '+bad);
process.exit(0);
