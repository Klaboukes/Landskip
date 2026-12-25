// The eye's own loop and nothing else (the check skill, "Eye"): one whole loop at ten steps a second, closer looks off, animals not moved, nothing painted.
//   node --import ./tools/headless.mjs tools/loop.mjs 44 47 6 23 1-20 14:biome=alpine/layout=valley [secs=800] [fps=10]
// A line for each world: the worst speed, acceleration and its change from one step to the next, pan and tilt (degrees a second), the two together (the turn; the lens is 1 on the loop),
// for how many seconds pan and tilt were over 2, and the change of the pan (degrees a second, each second); behind each the second it was at. What they may be at most: the check skill.
// Then the least height over land and over water (under water: over the floor, and under the surface), how long it dived under a reef's sea and how deep, the steps it was under the ground,
// and the steps it was inside a tree, a kelp or a coral, reckoned as sight.js does (a post: a crown as wide all the way up as it is at its widest), with the first six of them:
// [the second, the kind, how far from its stem, how far under its top, half the width of its crown, for how long]. Both must be 0, but under water, where a kelp is still met now and then.
// A world takes some 15 seconds. PWROOT (headless.mjs): the same of another checkout, to compare two versions.
const ROOT=process.env.PWROOT||new URL('../',import.meta.url).href;
const {groundAt,SEA}=await import(ROOT+'src/world/world.js'),{around}=await import(ROOT+'src/eye/sight.js');
const PW=globalThis.PW,c=PW.cam,E=PW.eye,D=180/Math.PI,arg={},seeds=[],wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
for(const a of process.argv.slice(2)){const range=/^(\d+)-(\d+)$/.exec(a);
 if(/^[a-z]+=/.test(a))arg[a.slice(0,a.indexOf('='))]=a.slice(a.indexOf('=')+1);else if(range)for(let s=+range[1];s<=+range[2];s++)seeds.push(String(s));else seeds.push(a)}
const fps=+(arg.fps||10),secs=+(arg.secs||800);
let dice=3;Math.random=()=>{dice=dice*16807%2147483647;return dice/2147483647};
PW.run(1.3,10);
for(const s of seeds){const [seed,options]=s.split(':');
 PW.near.off=true;PW.another(+seed,options?Object.fromEntries(options.split('/').map(k=>k.split('='))):null);PW.run(1.2,10);PW.near.off=true;PW.free();E.pause=false;
 const W=PW.W,m={v:0,a:0,j:0,pan:0,tilt:0,turn:0,dpan:0,deep:0,land:1e9,water:1e9,floor:1e9,top:1e9},at={},posts=[];
 let p=null,v=null,a0=null,pan0=null,panOver=0,tiltOver=0,dived=0,through=0,inPost=0,noNumber=0;
 const most=(k,x,t)=>{if(x>m[k]){m[k]=x;at[k]=t.toFixed(0)}},least=(k,x)=>{if(x<m[k])m[k]=x};
 for(let i=0;i<secs*fps;i++){PW.drift(1/fps,fps);const t=i/fps,n=[c.x,c.y,c.z];
  if(![c.x,c.y,c.z,c.yaw,c.pitch].every(Number.isFinite)){noNumber++;continue}
  const ground=groundAt(W,c.x,c.z);
  if(W.under){least('floor',c.y-ground);least('top',W.surf-c.y)}else if(c.y<SEA){dived++;most('deep',SEA-c.y,t)}else least(ground>SEA?'land':'water',c.y-Math.max(ground,SEA));
  if(c.y<ground+.3)through++;
  /* a post of sight.js: [x, z, its foot, its height, half the width of its crown, where the crown begins, half the width of its stem, the plant] */
  for(const q of around(c.x,c.z,14)){const d=Math.hypot(q[0]-c.x,q[1]-c.z);if(c.y<q[2]-.2||c.y>q[2]+q[3]||d>(c.y<q[5]?q[6]:q[4]))continue;inPost++;
   let e=posts.find(e=>e.plant===q[7]);if(!e&&posts.length<6)posts.push(e={plant:q[7],t,name:W.flora[q[7].species].def.name,d,under:q[2]+q[3]-c.y,r:q[4],steps:0});
   if(e){e.steps++;if(d<e.d){e.d=d;e.under=q[2]+q[3]-c.y}}}
  if(p){const v1=n.map((k,j)=>(k-p[j])*fps),pan=wrap(c.yaw-p[3])*fps*D,tilt=(c.pitch-p[4])*fps*D;
   most('v',Math.hypot(...v1),t);most('pan',Math.abs(pan),t);most('tilt',Math.abs(tilt),t);most('turn',Math.hypot(pan*Math.cos(c.pitch),tilt)*(E.zoom||1),t);
   if(Math.abs(pan)>2)panOver++;if(Math.abs(tilt)>2)tiltOver++;
   if(v){const a1=v1.map((k,j)=>(k-v[j])*fps);most('a',Math.hypot(...a1),t);if(a0)most('j',Math.hypot(...a1.map((k,j)=>k-a0[j])),t);a0=a1}
   if(pan0!==null)most('dpan',Math.abs(pan-pan0)*fps,t);v=v1;pan0=pan}
  p=[...n,c.yaw,c.pitch]}
 const f=(x,n=2)=>x>=1e9?'-':x.toFixed(n),w=k=>f(m[k])+(at[k]?' ('+at[k]+')':'');
 console.log([s,W.biome,W.layout,W.season,W.part?W.part.key:'',W.under?'under water':W.creek?'creek':W.eye.dip?'dips':'','| speed',w('v'),'acceleration',w('a'),'its step',f(m.j),
  '| pan',w('pan'),'tilt',w('tilt'),'turn',w('turn'),'over 2 for',(panOver/fps).toFixed(1)+' and '+(tiltOver/fps).toFixed(1)+' s','change of pan',f(m.dpan),
  '| least over land',f(m.land,1),'water',f(m.water,1),W.under?'floor '+f(m.floor,1)+' under the surface '+f(m.top,1):'dived '+(dived/fps).toFixed(0)+' s to '+f(m.deep,1),
  '| not a number',noNumber,'under the ground',through,'in a post',inPost,posts.map(e=>'['+[e.t.toFixed(0),e.name,e.d.toFixed(1),e.under.toFixed(1),e.r.toFixed(1),(e.steps/fps).toFixed(1)+' s'].join(', ')+']').join(' ')].join(' '))}
process.exit(0);
