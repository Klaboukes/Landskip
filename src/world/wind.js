// The wind: one field that the brush, the weather and the animals all read, so that they cannot disagree.
// A world's wind blows one way, fixed by its seed, as hard as its sky says. Through it travel gusts: bands of stronger
// wind that lie across it and go with it, each with a front that bends, some strong and some hardly there; and between
// and inside them puffs, the small waves that make a field wave and a tree rock. The brush
// has the same sums (gustGLSL below, written from the same numbers): what leans, what is ruffled and what stands facing
// it all ask here. Nothing in this file changes the world.
const TAU=Math.PI*2,smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};

/* THE GUSTS, in metres on the map. k1: from one band to the next along the wind (330 m: at 9 m/s one passes every 37 seconds, and blows for a third
   of that); k2: the slower wave that makes one gust strong and the next weak; a1, q1 and a2, q2, s2: how far and how often a front bends,
   seen across the wind; q3: how the strength differs across it */
export const GUST={k1:TAU/330,k2:TAU/1190,a1:30,q1:.021,a2:14,q2:.047,s2:.011,q3:.008};

/* THE PUFFS: the small waves of wind that run through a field of grass, rock a tree and lie on the water as cat's paws, between the gusts and
   inside them. They travel with the wind as the gusts do. k1: from one to the next along the wind (46 m: at 9 m/s one passes every five seconds);
   b1, q1, s1: how far and how often its front bends; k2, t2: a finer wave (29 m) whose fronts lie a little askew, so that the puffs come in
   patches and not as rulers; b2, q2, s2: how its fronts bend */
export const PUFF={k1:TAU/46,b1:1.9,q1:.031,s1:.007,k2:TAU/29,t2:.052,b2:1.4,q2:.019,s2:.011};

/* a world's wind, from one throw of its own dice and the strength its sky left it (W.light.wind, some .25 to 1.5): az the bearing it blows toward,
   (x, z) that as a step on the map; k the strength; v how fast it blows and its gusts travel, in metres a second; gust: how much of it comes in
   gusts (none in a light wind: a still day stays still; all of it from a strength of 1.1); puff: how much the puffs do (little in a light wind, all from a strength of .9).
   Under water there is no wind: what sways there is the swell, as it did */
export function windOf(dice,strength,under){const az=dice*TAU,k=strength||0;
 return{az,x:Math.cos(az),z:Math.sin(az),k,v:under?0:3+6*k,gust:under?0:smooth(.4,1.1,k),puff:under?0:smooth(.2,.9,k),under:!!under}}

/* how much of a gust blows at (x, z) at a time: 0 in a lull, up to w.gust in the middle of a strong one. It comes on and goes as a slow wave */
export function gustAt(w,x,z,t){if(!w.gust)return 0;
 const s=x*w.x+z*w.z-w.v*t,q=z*w.x-x*w.z,f=s+GUST.a1*Math.sin(q*GUST.q1+1.3)+GUST.a2*Math.sin(q*GUST.q2+s*GUST.s2+4.1),
  b=.5+.5*Math.sin(f*GUST.k1),m=.5+.5*Math.sin(f*GUST.k2+q*GUST.q3+2);
 return b*b*b*(.3+.7*m)*w.gust}

/* how much of a puff blows at (x, z) at a time: 0 between two, up to w.puff in the middle of one. fine: how much the finer wave breaks it up (0 to 1) */
export function puffAt(w,x,z,t,fine=.6){if(!w.puff)return 0;
 const s=x*w.x+z*w.z-w.v*t,q=z*w.x-x*w.z,a=.5+.5*Math.sin(s*PUFF.k1+PUFF.b1*Math.sin(q*PUFF.q1+s*PUFF.s1+.7)),
  b=.5+.5*Math.sin(s*PUFF.k2+q*PUFF.t2+PUFF.b2*Math.sin(q*PUFF.q2-s*PUFF.s2+2.9));
 return a*a*(1-fine+fine*b)*w.puff}

/* the bearing a bird turns to when it stands or lies facing the wind */
export const upwind=w=>w.az+Math.PI;

/* the same sums for the brush (lee: the band right behind a puff, where what it bent over lies in its own shade). uGale: the way it blows (x, z), how far it has blown since time 0 (v times the time), how much of it comes in gusts; uPuff: how much the puffs do */
const f=x=>x.toFixed(6);
export const gustGLSL=/* glsl */`
float gustAt(vec2 p){float s=dot(p,uGale.xy)-uGale.z,q=dot(p,vec2(-uGale.y,uGale.x)),f=s+${f(GUST.a1)}*sin(q*${f(GUST.q1)}+1.3)+${f(GUST.a2)}*sin(q*${f(GUST.q2)}+s*${f(GUST.s2)}+4.1),
 b=.5+.5*sin(f*${f(GUST.k1)}),m=.5+.5*sin(f*${f(GUST.k2)}+q*${f(GUST.q3)}+2.);return b*b*b*(.3+.7*m)*uGale.w;}
float puffAt(vec2 p,float fine,out float lee){float s=dot(p,uGale.xy)-uGale.z,q=dot(p,vec2(-uGale.y,uGale.x)),h=s*${f(PUFF.k1)}+${f(PUFF.b1)}*sin(q*${f(PUFF.q1)}+s*${f(PUFF.s1)}+.7),a=.5+.5*sin(h),
 b=.5+.5*sin(s*${f(PUFF.k2)}+q*${f(PUFF.t2)}+${f(PUFF.b2)}*sin(q*${f(PUFF.q2)}-s*${f(PUFF.s2)}+2.9)),l=.5+.5*sin(h+1.5);lee=l*l*(1.-fine+fine*b)*uPuff;return a*a*(1.-fine+fine*b)*uPuff;}
float puffAt(vec2 p,float fine){float l;return puffAt(p,fine,l);}
`;
