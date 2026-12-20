// The wind: one field that the brush, the weather and the animals all read, so that they cannot disagree.
// A world's wind blows one way, fixed by its seed, as hard as its sky says. Through it travel gusts: bands of stronger
// wind that lie across it and go with it, each with a front that bends, some strong and some hardly there. The brush
// has the same sum (gustGLSL below, written from the same numbers): what leans, what is ruffled and what stands facing
// it all ask here. Nothing in this file changes the world.
const TAU=Math.PI*2,smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};

/* THE GUSTS, in metres on the map. k1: from one band to the next along the wind (330 m: at 9 m/s one passes every 37 seconds, and blows for a third
   of that); k2: the slower wave that makes one gust strong and the next weak; a1, q1 and a2, q2, s2: how far and how often a front bends,
   seen across the wind; q3: how the strength differs across it */
export const GUST={k1:TAU/330,k2:TAU/1190,a1:30,q1:.021,a2:14,q2:.047,s2:.011,q3:.008};

/* a world's wind, from one throw of its own dice and the strength its sky left it (W.light.wind, some .25 to 1.5): az the bearing it blows toward,
   (x, z) that as a step on the map; k the strength; v how fast it blows and its gusts travel, in metres a second; gust: how much of it comes in
   gusts (none in a light wind: a still day stays still; all of it from a strength of 1.1). Under water there is no wind: what sways there is the swell, as it did */
export function windOf(dice,strength,under){const az=dice*TAU,k=strength||0;
 return{az,x:Math.cos(az),z:Math.sin(az),k,v:under?0:3+6*k,gust:under?0:smooth(.4,1.1,k),under:!!under}}

/* how much of a gust blows at (x, z) at a time: 0 in a lull, up to w.gust in the middle of a strong one. It comes on and goes as a slow wave */
export function gustAt(w,x,z,t){if(!w.gust)return 0;
 const s=x*w.x+z*w.z-w.v*t,q=z*w.x-x*w.z,f=s+GUST.a1*Math.sin(q*GUST.q1+1.3)+GUST.a2*Math.sin(q*GUST.q2+s*GUST.s2+4.1),
  b=.5+.5*Math.sin(f*GUST.k1),m=.5+.5*Math.sin(f*GUST.k2+q*GUST.q3+2);
 return b*b*b*(.3+.7*m)*w.gust}

/* the bearing a bird turns to when it stands or lies facing the wind */
export const upwind=w=>w.az+Math.PI;

/* the same sum for the brush. uGale: the way it blows (x, z), how far it has blown since time 0 (v times the time), how much of it comes in gusts */
const f=x=>x.toFixed(6);
export const gustGLSL=/* glsl */`
float gustAt(vec2 p){float s=dot(p,uGale.xy)-uGale.z,q=dot(p,vec2(-uGale.y,uGale.x)),f=s+${f(GUST.a1)}*sin(q*${f(GUST.q1)}+1.3)+${f(GUST.a2)}*sin(q*${f(GUST.q2)}+s*${f(GUST.s2)}+4.1),
 b=.5+.5*sin(f*${f(GUST.k1)}),m=.5+.5*sin(f*${f(GUST.k2)}+q*${f(GUST.q3)}+2.);return b*b*b*(.3+.7*m)*uGale.w;}
`;
