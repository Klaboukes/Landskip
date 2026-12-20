// A crowd that moves as one: tens of thousands of small things, a stroke each, as one cloud that folds, stretches and pours. The first is a murmuration of starlings over
// its roost (world.js: SCENES, roost); the spectacles that follow (docs/ROADMAP-SPECTACLES.md) can go the same way.
// THE WAY OF IT. No bird is moved here. A flock has one track through the air (track): in from far off, a long wander over the bed, and lower and closer in over it at the last.
// Every bird flies a copy of that track at its kind's pace, each a stretch of its own behind the head of the cloud and at its own place beside the track: as starlings do, which
// all turn on the same radius, so that none on the outside of a turn has to fly faster. So the cloud is a ribbon laid along its own track: where the track bends the ribbon
// bends, where it loops back the cloud folds over itself. The ribbon is a flat sheet, twisted along its length (here it lies flat, there it stands on edge, and that changes
// slowly); it swells and thins in lobes that travel along it, and each bird banks into the turns of the track and rolls with waves that run through the cloud: a bird that shows
// the eye its wings is a broad dark mark, one seen from the side a thin one, and that is what makes a murmuration darken and pale in bands.
// A flock has a round (SW): it comes in from far off as a ribbon, wheels over the bed for some minutes, draws in low over it, and pours down into the reeds, each bird to a
// place of its own; then the sky is empty for a while, and the next flock comes in, from another side and by another track. Now and then, while one wheels, a peregrine comes
// down through it: the cloud opens round the falcon and a wave of rolling birds runs out from it.
// The tracks are laid out once for a world, by distance, and given to the brush as a texture; the brush puts every bird in its place in every frame (SWARM in brush.js: swTr,
// swAt) from that and a handful of numbers set here: what time it is, how long and how wide the cloud is, where the falcon is. tr() and at() below are the same sums, for the
// falcon, which must find the cloud, and for measuring: change one and the other must follow. Where a bird is follows from the time alone.
import * as THREE from 'three';
import {TAU,lerp,smooth,mkRng} from '../world/world.js';
import {layer,STROKE_SIZE as NF,strokeMesh,strokeMat} from '../paint/brush.js';
import {COMMON,hang,lit,SUN} from '../paint/paint.js';
import {FAUNA,flightPace} from '../world/nature.js';
import {flyFrame} from './fliers.js';

/* A ROUND, in seconds and metres. ARR: how long a bird takes to come in from far off (FAR); REST: how long the sky is empty between two flocks; FALL: how long one bird takes to
   come down, SPREAD: over how long they do, one after the other; LOW: how high over the reeds the cloud wheels before it comes down; BED: how wide the bed is that they come
   down into; SPAN: a starling from wing tip to wing tip; MAX: the most birds a cloud can have; HUNT: how long the falcon's dive through the cloud takes, there and out again;
   NT: how many places a track is laid out in, NR: how many tracks a world has, one flock after the other */
export const SW={ARR:56,REST:30,FALL:14,SPREAD:34,LOW:24,BED:34,FAR:340,SPAN:.39,MAX:100000,HUNT:12,NT:4096,NR:4};
const fl=v=>v.toFixed(2),NT=SW.NT,NR=SW.NR;
/* a bird far off is a dash along its flight (brush.js, SWARM): DASH how many frames of flight long, at 30 a second; SOFT how small its mark may get on the picture, in pixels (half
   its length). A dot that is elsewhere each frame makes the cloud a grain that jumps; with these it is a tone that flows (the check skill, "Flicker", has the count) */
const SOFT=2.2,DASH=4;
/* the tracks, a row each: where the middle of the ribbon is (across the view, up, along it; metres from the bed) and how far it banks there, at even steps of the way */
const TR=new Float32Array(NT*NR*4),TEX=new THREE.DataTexture(TR,NT,NR,THREE.RGBAFormat,THREE.FloatType);
const UN={uSwW:{value:TEX},uSwA:{value:new THREE.Vector4()},uSwR:{value:new THREE.Vector2(1,0)},uSwT:{value:new THREE.Vector4()},uSwS:{value:new THREE.Vector4()},uSwF:{value:new THREE.Vector4(0,1e4,0,0)},
 uSwK:{value:new THREE.Vector4(300,200,NR,270)},uSwC:{value:new THREE.Vector3()},uSwD:{value:new THREE.Vector3()}};
const L=layer(SW.MAX),M=hang(strokeMesh(L,strokeMat(COMMON,['SWARM','SWARR '+fl(SW.ARR),'SWFALL '+fl(SW.FALL),'SWSPREAD '+fl(SW.SPREAD),'SWBED '+fl(SW.BED),'SWSPAN '+fl(SW.SPAN),'SWNT '+fl(NT),'SWSOFT '+fl(SOFT),'SWDASH '+fl(DASH/12)],
 {blend:true,minPx:1.8,uniforms:UN}),2),7.3);
M.visible=false;

/* the cloud of the world on the easel: SC its scene (null: none), V a bird's pace, TF when in a round the first birds come down, UE when the last is down (a track is laid out up to then),
   SPS how many places of a track a second, OPEN how far into its round the flock is when the world opens, FA the side each flock comes from */
let SC=null,V=11,TF=0,UE=1,SPS=1,OPEN=16,NOW=0;
const sin=Math.sin,cos=Math.cos,FA=[0,0,0,0];
/* half how wide the sheet of the cloud is, and half how thick: with some ninety thousand birds they fly under a metre apart, closer than starlings do (a metre and more), so that the cloud is as dark as a far larger one; and how dark a bird
   is against the evening sky, of what the light gives it: the eye is set to the bright sky, and a bird before it is all but a silhouette */
const WIDE=17,THICK=9,DARK=.42;
const HAWK={d:FAUNA.peregrine,a:{x:0,y:1e4,z:0,h:0,pt:0,ro:0,cl:0,am:1,sd:.37,s:1,ph:1,v:0,w:0},k:0};
/* how far the cloud has drawn in over the bed, at a second of its round; how long the cloud is at a time: it stretches and gathers slowly */
const drawn=u=>smooth(TF-45,TF+12,u),long=t=>SC.len*(1+.3*sin(.041*t+SC.far));

/* a new world: the birds of its cloud, each with its place in it (more of them where the cloud is thick, and toward its middle) and the numbers of its own that the brush asks for
   (brush.js, SWARM: a0 its place along the cloud and in the flat of its sheet, its size; a1 three numbers of its own, and its seed; a2 where in the bed it comes down, where in
   its beat its wings are, its place through the sheet); and the tracks of its flocks */
export function swarmWorld(w){SC=w.scene&&w.scene.kind==='murmuration'?w.scene:null;M.visible=!!SC;HAWK.k=0;HAWK.a.y=1e4;if(!SC){L.n=0;M.sync(0,0);return}
 const R=mkRng(w.seed*911+7),a=L.a,n=Math.min(SC.n,SW.MAX);L.n=n;
 for(let i=0;i<n;i++){const o=i*NF;let s;do{s=R()}while(R()>Math.pow(4*s*(1-s),.8));const an=R()*TAU,rr=Math.pow(R(),.62);
  a.fill(0,o,o+NF);a[o]=s;a[o+1]=cos(an)*rr;a[o+2]=sin(an)*rr;a[o+3]=lerp(.9,1.1,R());
  a[o+4]=R();a[o+5]=R();a[o+6]=R();a[o+7]=R();a[o+8]=R()*TAU;a[o+9]=R();a[o+10]=(R()*2-1)*Math.sqrt(1-rr*rr);a[o+11]=-1e3;a[o+15]=2;a[o+19]=.15;a[o+23]=1}
 M.sync();
 V=flightPace(FAUNA.starling);TF=SC.cy-SW.REST-SW.FALL-SW.SPREAD;UE=SC.cy-SW.REST;SPS=(NT-1)/UE;
 const f0=R();for(let r=0;r<NR;r++){FA[r]=(f0+r*.618)%1;track(r)}TEX.needsUpdate=true;
 UN.uSwA.value.set(SC.x,SC.y,SC.z,SPS);UN.uSwR.value.set(SC.ux,SC.uz);UN.uSwK.value.set(SC.cy,TF,NR,UE);
 /* a starling against the sky is dark, by the light it has: the side toward the sun and the side away from it */
 const alb=FAUNA.starling.col,c=lit(alb,[SUN[0],SUN[1],SUN[2]],1,SC.y+50),d=lit(alb,[-SUN[0],.1,-SUN[2]],1,SC.y+50);UN.uSwC.value.set(c[0]*DARK,c[1]*DARK,c[2]*DARK);UN.uSwD.value.set(d[0]*DARK,d[1]*DARK,d[2]*DARK);
 NOW=0}

/* THE TRACK of flock r. lay: where the wander over the bed is at th, in the round's second u: a slow swing of two beats each way (SC.way: 0-3 how far across the view and along it,
   4-6 how high and how far up and down, 7-11 where each beat stands), drawn in and lowered at the last, and before that the way in from far off. track: that wander gone along at a
   bird's pace, second by second (how far th must go on for a bird to have flown its stretch); its corners rounded, since a bird cannot turn on the spot; and then set out at even
   steps of the way, so that a bird flying it goes neither faster nor slower anywhere. With each place, how far a bird banks there: by how sharply the track turns */
const P0=[0,0,0],P1=[0,0,0];
function lay(th,u,r,o){const w=SC.way,p=r*1.7,con=drawn(u),sc=1-.68*con,x=Math.min(1,u/SW.ARR),arr=x*(1.5-.5*x*x),fa=1.5708+(FA[r]-.5)*2.2;
 const y0=w[4]+w[5]*sin(.83*th+w[10]+3*p)+w[6]*sin(2.9*th+w[11]+p);
 o[0]=lerp(cos(fa)*SW.FAR,(w[0]*sin(th)+w[1]*sin(2.31*th+w[7]+p))*sc,arr);o[1]=lerp(18,lerp(y0,SW.LOW+.25*(y0-w[4]),con),arr);
 o[2]=lerp(sin(fa)*SW.FAR,(w[2]*sin(1.37*th+w[8]+2*p)+w[3]*sin(3.17*th+w[9]+p))*sc,arr)}
function track(r){const n=NT*2,du=UE/n,X=new Float64Array((n+1)*3),Y=new Float64Array((n+1)*3),S=new Float64Array(n+1),hw=Math.round(.5/du);let vel=V;
 for(let pass=0;pass<2;pass++){let th=SC.way[7]*3+r*1.9;lay(th,0,r,P0);X.set(P0,0);
  for(let j=1;j<=n;j++){const u=j*du,want=vel*du;let lo=0,hi=.03;
   for(let b=0;b<11;b++){const m=(lo+hi)/2;lay(th+m,u,r,P1);if(Math.hypot(P1[0]-P0[0],P1[1]-P0[1],P1[2]-P0[2])<want)lo=m;else hi=m}
   th+=(lo+hi)/2;lay(th,u,r,P0);X.set(P0,j*3)}
  for(let k=0;k<2;k++){const A=k?Y:X,B=k?X:Y;for(let j=0;j<=n;j++){const h=Math.min(hw,j,n-j);let x=0,y=0,z=0;for(let q=j-h;q<=j+h;q++){x+=A[q*3];y+=A[q*3+1];z+=A[q*3+2]}const c=1/(2*h+1);B[j*3]=x*c;B[j*3+1]=y*c;B[j*3+2]=z*c}}
  S[0]=0;for(let j=1;j<=n;j++)S[j]=S[j-1]+Math.hypot(X[j*3]-X[j*3-3],X[j*3+1]-X[j*3-2],X[j*3+2]-X[j*3-1]);
  vel*=V*UE/S[n]}
 const o=r*NT*4;let j=0;
 for(let i=0;i<NT;i++){const want=S[n]*i/(NT-1);while(j<n-1&&S[j+1]<want)j++;const f=Math.min(1,Math.max(0,(want-S[j])/Math.max(S[j+1]-S[j],1e-9)));
  for(let q=0;q<3;q++)TR[o+i*4+q]=lerp(X[j*3+q],X[j*3+3+q],f)}
 const m=Math.max(2,Math.round(.4*SPS)),dt=m/SPS;
 for(let i=0;i<NT;i++){const a=o+Math.max(0,i-m)*4,b=o+i*4,c=o+Math.min(NT-1,i+m)*4,tx=TR[c]-TR[a],tz=TR[c+2]-TR[a+2],tl=Math.hypot(tx,tz)||1;
  const ax=(TR[c]-2*TR[b]+TR[a])/(dt*dt),az=(TR[c+2]-2*TR[b+2]+TR[a+2])/(dt*dt);TR[b+3]=i<m||i>=NT-m?0:Math.max(-1.1,Math.min(1.1,Math.atan((ax*tz-az*tx)/tl/9.8)))}}
/* the track of flock r at the round's second u: into o */
const C0=[0,0,0,0];
function tr(u,r,o){const f=Math.min(Math.max(u,0),UE)*SPS,i=Math.min(Math.floor(f),NT-2),w=f-i,b=(r*NT+i)*4;for(let q=0;q<4;q++)o[q]=TR[b+q]+(TR[b+4+q]-TR[b+q])*w;return o}

/* WHERE A BIRD IS at a time: the same sum as swAt in brush.js. lag: how many seconds the tail of the cloud is behind its head by now; s the bird's place along the cloud, qx, qz in the flat
   of its sheet, qy through it; o1, o2, o3 its own numbers; ang where in the bed it comes down. Into o: x, y, z, how much of it shows, how it rolls. hawk: [x, y, z, how near its dive is] or null */
function at(t,lag,s,qx,qz,qy,o1,o2,o3,ang,width,thick,hawk,o){const CY=SC.cy,tau=t+OPEN-(s-.5)*lag,k=Math.floor(tau/CY),u=tau-k*CY,r=((k%NR)+NR)%NR;
 const arr=smooth(0,SW.ARR,u),fall=smooth(0,SW.FALL,u-TF-o2*SW.SPREAD);tr(u,r,C0);
 let cx=C0[0],cy=C0[1],cz=C0[2];
 const tp=Math.pow(Math.max(4*s*(1-s),1e-4),.4),wv=1+.4*sin(7.1*s-.13*t)+.25*sin(15.3*s+.21*t),kk=tp*(2-arr),q0=qx*width*wv*kk,q1=qy*thick*(1.25-.25*wv)*kk,q2=qz*width*wv*kk;
 const ph=1.15*sin(5.2*s+.045*t+SC.far),ps=2.4*s+.03*t+2*SC.far,cp=cos(ph),sp=sin(ph),ax=cos(ps),az=sin(ps),d=(ax*q0+az*q2)*(1-cp);
 cx+=q0*cp-az*q1*sp+ax*d+6*sin(s*8.3-.3*t)+sin(t*.9+o1*40)*1.3;cy+=q1*cp+(az*q0-ax*q2)*sp+4*sin(s*5.9+.37*t)+sin(t*.7+o1*23)*1.3;cz+=q2*cp+ax*q1*sp+az*d+6*cos(s*7.1+.25*t)+cos(t*.8+o1*31)*1.3;
 let roll=C0[3]+.5*sin(s*11-1.9*t)+.3*sin(qx*5+t*1.3);
 const gr=SW.BED*Math.sqrt(o3);cx=lerp(cx,cos(ang)*gr,fall);cy=lerp(cy,0,fall);cz=lerp(cz,sin(ang)*gr,fall);
 let x=SC.x-SC.uz*cx+SC.ux*cz,y=SC.y+cy,z=SC.z+SC.ux*cx+SC.uz*cz;
 if(hawk&&hawk[3]>0){const dx=x-hawk[0],dy=y-hawk[1],dz=z-hawk[2],rr=Math.hypot(dx,dy,dz),p=hawk[3]*14*Math.exp(-rr*rr/1400)/Math.max(rr,.5);x+=dx*p;y+=dy*p;z+=dz*p;roll+=hawk[3]*1.1*sin(rr*.22-t*7)*Math.exp(-rr/70)}
 o[0]=x;o[1]=y;o[2]=z;o[3]=smooth(0,.1,arr)*(1-smooth(.92,1,fall));o[4]=roll;return o}
/* the middle of the cloud at a time, and how far into its round that is */
const into=t=>{const tau=t+OPEN;return tau-Math.floor(tau/SC.cy)*SC.cy};
function mid(t,o){return at(t,long(t)/V,.5,0,0,0,.5,.5,.5,0,0,0,null,o)}

/* THE FALCON. It goes its round high and wide over the marsh. Twice while a flock wheels (SC.hunts: how far into the wheeling) it comes down: over HUNT seconds from its round into the
   cloud, through the middle of it and out the far side, and up to its round again. Into o: where it is; gives how near the dive is, 0 to 1 */
const bell=x=>x<=0||x>=1?0:smooth(0,.5,x)*(1-smooth(.5,1,x)),HP=[0,0,0,0,0];
function hawkAt(t,o){const R=150,an=SC.far+2+t*flightPace(HAWK.d)/R,ox=cos(an)*R,oz=sin(an)*R*.8,oy=92+12*sin(t*.11);
 let x=SC.x-SC.uz*ox+SC.ux*oz,y=SC.y+oy,z=SC.z+SC.ux*ox+SC.uz*oz,b=0,q=0;const u=into(t),h0=SW.ARR+8,h1=TF-45-SW.HUNT;
 for(const f of SC.hunts){const h=lerp(h0,h1,f);if(u>h&&u<h+SW.HUNT){q=(u-h)/SW.HUNT;b=bell(q)}}
 if(b>0){mid(t,HP);const dx=SC.x-x,dz=SC.z-z,dl=Math.hypot(dx,dz)||1,go=(q-.5)*200;x=lerp(x,HP[0]+dx/dl*go,b);y=lerp(y,HP[1]-(q-.5)*50,b);z=lerp(z,HP[2]+dz/dl*go,b)}
 o[0]=x;o[1]=y;o[2]=z;return b}

/* each frame: the numbers the brush asks for (uSwT: the time, how many seconds the tail is behind the head, where the twist of the sheet stands; uSwS: half how wide and how thick the cloud is, how far into its round the
   world opened, how far the animals have come onto the picture), and the falcon where it is, which way it heads and how it holds its wings (fauna.js paints it, as any bird:
   fliers.js). t: seconds since the world opened; op: how far the animals have come onto the picture. Gives the falcon, or null where no cloud is */
const F0=[0,0,0],F1=[0,0,0],F2=[0,0,0],EPS=.1;
export function swarmStep(t,op){if(!SC)return null;NOW=t;const len=long(t),k=Math.sqrt(SC.len/len);
 UN.uSwT.value.set(t,len/V,SC.far,0);UN.uSwS.value.set(WIDE*k,THICK*k,OPEN,op);
 hawkAt(t-EPS,F0);hawkAt(t+EPS,F2);const b=hawkAt(t,F1),a=HAWK.a,vx=(F2[0]-F0[0])/(2*EPS),vy=(F2[1]-F0[1])/(2*EPS),vz=(F2[2]-F0[2])/(2*EPS),vh=Math.hypot(vx,vz)||1e-3;
 const ax=(F2[0]-2*F1[0]+F0[0])/(EPS*EPS),az=(F2[2]-2*F1[2]+F0[2])/(EPS*EPS);
 a.x=F1[0];a.y=F1[1];a.z=F1[2];a.h=Math.atan2(vz,vx);a.v=Math.hypot(vx,vy,vz);a.pt=Math.max(-1.1,Math.min(.8,Math.atan2(vy,vh)));a.w=(vx*az-vz*ax)/(vh*vh);
 a.ro=Math.max(-.9,Math.min(.9,Math.atan(vh*a.w/9.8)));a.cl=t*flyFrame(HAWK.d).hz+a.ph;a.am=1-.92*b;   /* in its dive the wings are held */
 HAWK.k=b*b;UN.uSwF.value.set(a.x,a.y,a.z,HAWK.k);return HAWK}

/* FOR MEASURING (PW.census.swarm). state: where the cloud is in its round; pace(n): of n birds taken evenly from the cloud, how fast they fly now (the least, the middle one, the most; metres a
   second) and how many of them show; middle(t): the middle of the cloud at a time */
export const swarm={get on(){return!!SC},get hawk(){return HAWK},SW,
 state(){if(!SC)return null;const u=into(NOW);return{t:NOW,round:u,of:SC.cy,what:u<SW.ARR?'comes in':u<TF-45?'wheels':u<TF?'draws in':u<UE?'comes down':'down',long:long(NOW),n:L.n,hunt:HAWK.k}},
 middle(t=NOW){return mid(t,[0,0,0,0,0]).slice(0,3)},
 pace(n=600,dt=.2){if(!SC)return null;const a=L.a,v=[],A=[0,0,0,0,0],B=[0,0,0,0,0],k=Math.sqrt(SC.len/long(NOW)),hk=HAWK.k>0?[HAWK.a.x,HAWK.a.y,HAWK.a.z,HAWK.k]:null;let seen=0;
  for(let i=0;i<n;i++){const o=Math.floor(i*L.n/n)*NF;at(NOW,long(NOW)/V,a[o],a[o+1],a[o+2],a[o+10],a[o+4],a[o+5],a[o+6],a[o+8],WIDE*k,THICK*k,hk,A);at(NOW+dt,long(NOW+dt)/V,a[o],a[o+1],a[o+2],a[o+10],a[o+4],a[o+5],a[o+6],a[o+8],WIDE*k,THICK*k,hk,B);
   if(A[3]>.5&&B[3]>.5){seen++;v.push(Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2])/dt)}}
  v.sort((p,q)=>p-q);return{seen,of:n,least:v[0],middle:v[v.length>>1],most:v[v.length-1],tenth:v[Math.floor(v.length*.1)],ninetieth:v[Math.floor(v.length*.9)]}}};
