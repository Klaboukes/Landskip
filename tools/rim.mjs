// How soon a steered eye answers, and how it goes along the rim of what it may visit (the check skill, "Steered"):  node --import ./tools/headless.mjs tools/rim.mjs 8
// answers: for a key held six seconds and let go: its top speed, seconds until half and nine tenths of it, seconds until a tenth is left, and how far it still goes. tap: how far a key of a tenth of a second moves it.
// rim: W held from the loop in eight directions, thirty seconds straight on and fifteen turning about: how many came to the rim, how many of those stood still before they turned (stops: must be 0),
// the slowest and the fastest, how far past the rim, the worst acceleration, the turn of the head as it glides, and the seconds under one unit a second while turning about. A world takes some 20 seconds.
const PW=globalThis.PW,E=PW.eye,key=(on,k)=>fire(on?'keydown':'keyup',{code:k,key:'x'});PW.run(1.3,10);
for(const s of process.argv.slice(2)){PW.another(+s);PW.near.off=true;PW.run(1.2,10);key(1,'KeyW');PW.drift(.2,20);key(0,'KeyW');PW.drift(4,20);
 const W=PW.W,R=Math.max(W.reach,W.ring*1.36),x0=E.x,z0=E.z,y0=E.y;
 const put=(x,z,y,yaw)=>{E.px.d=E.px.c=x;E.pz.d=E.pz.c=z;E.px.v=E.pz.v=0;E.y=E.yc=y;E.vy=0;E.gy.d=E.gy.c=yaw;E.gy.v=0;E.gp.d=E.gp.c=0;E.gp.v=0;E.run=0};
 const answers=(name,k,get)=>{put(W.mid[0],W.mid[1],22,0);const f=60,a=[],b=[];key(1,k);for(let i=0;i<6*f;i++){PW.drift(1/f,f);a.push(Math.abs(get()))}key(0,k);for(let i=0;i<4*f;i++){PW.drift(1/f,f);b.push(Math.abs(get()))}
  const top=Math.max(...a),at=(l,t)=>(l.findIndex(t)/f).toFixed(2);put(W.mid[0],W.mid[1],22,0);PW.drift(1,f);const from=[E.x,E.y,E.z,E.yaw];key(1,k);PW.drift(.1,f);key(0,k);PW.drift(2,f);
  const tap=k.startsWith('Arrow')?(E.yaw-from[3])*57.3:Math.hypot(E.x-from[0],E.y-from[1],E.z-from[2]);
  return `${name} ${top.toFixed(1)} in ${at(a,v=>v>top*.5)}/${at(a,v=>v>top*.9)} gone in ${at(b,v=>v<top*.1)} on ${(b.reduce((p,q)=>p+q,0)/f).toFixed(1)} tap ${tap.toFixed(2)}`};
 console.log(s,W.biome,W.layout,'| '+[answers('W','KeyW',()=>Math.hypot(E.px.v,E.pz.v)),answers('D','KeyD',()=>Math.hypot(E.px.v,E.pz.v)),answers('E','KeyE',()=>E.vy),answers('turn','ArrowRight',()=>E.gy.v*57.3)].join(' | '));
 const m={slow:1e9,fast:0,out:-1e9,a:0,yaw:0,still:0,rim:0,stops:0},f=20;
 for(let d=0;d<8;d++){put(x0,z0,y0,d*Math.PI/4+.1);key(1,'KeyW');let p,v,py=E.yaw,low=1e9,rim=false;
  for(let t=0;t<45;t+=1/f){if(rim&&t>30)E.gy.c+=.3/f;PW.drift(1/f,f);const n=[E.x,E.y,E.z],r=Math.hypot(E.x-W.mid[0],E.z-W.mid[1]);rim=rim||r>R-20;
   if(p){const w=n.map((q,i)=>(q-p[i])*f),g=Math.hypot(w[0],w[2]);if(v)m.a=Math.max(m.a,Math.hypot(...w.map((q,i)=>(q-v[i])*f)));v=w;m.fast=Math.max(m.fast,g);
    if(t>2&&t<30){low=Math.min(low,g);if(rim)m.yaw=Math.max(m.yaw,Math.abs(E.yaw-py)*f*57.3)}else if(t>30&&g<1)m.still+=1/f}
   p=n;py=E.yaw;m.out=Math.max(m.out,r-R)}
  key(0,'KeyW');PW.drift(2,20);if(rim)m.rim++;if(low<1)m.stops++;m.slow=Math.min(m.slow,low)}
 console.log('   rim',m.rim,'of 8 stops',m.stops,'slowest',m.slow.toFixed(1),'fastest',m.fast.toFixed(1),'past it',m.out.toFixed(1),'a',m.a.toFixed(1),'head',m.yaw.toFixed(1)+' deg/s','turning about: under 1 for',m.still.toFixed(1)+' s')}
process.exit(0);
