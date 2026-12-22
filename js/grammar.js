// Reads a drawing's geometry: what is in it, not which picture it matches. Pure, runs in node.
import {CFG,MASTERS} from './config.js';
import {dist,plen,resample,rdp,segDist,segHit,area,centroid,mean,ang,wrapA} from './util.js';

const STEP=.01,MINX=.35;              // sample spacing; crossings shallower than 20 degrees are retraces
const cache=new WeakMap();            // preview() runs on every pointer move; finished strokes are read once
const clampI=(p,i)=>p[Math.max(0,Math.min(p.length-1,i))];

function prep(s){
 let o=cache.get(s);if(o&&o.n===s.length)return o;
 const raw=resample(s,STEP),p=raw.map((q,i)=>{const k=Math.min(2,i,raw.length-1-i);return k?mean(raw.slice(i-k,i+k+1)):q});
 const L=plen(p),gap=dist(p[0],p[p.length-1]);
 let dev=0;for(const q of p)dev=Math.max(dev,segDist(q,p[0],p[p.length-1]));
 // coarse copy for crossing tests, with the distance travelled at each vertex
 const ix=rdp(p,.005),Q=ix.map(i=>p[i]),S=[0];for(let i=1;i<Q.length;i++)S.push(S[i-1]+dist(Q[i-1],Q[i]));
 const arc=[0];for(let i=1;i<p.length;i++)arc.push(arc[i-1]+dist(p[i-1],p[i]));
 o={n:s.length,src:s,p,L,gap,arc,Q,S,len:S[S.length-1],chord:gap,
  closed:L>=.2&&gap<=.25*L,straight:gap>=.87*L&&dev<=.11*gap+.012};
 o.turns=corners(p);Object.assign(o,selfHits(o));cache.set(s,o);return o}

/* A corner turns hard in one spot. A curve spreads the same turn along its length, and a shaky
   hand bends the line but rarely by much over two real legs. */
// how far a leg bulges out of its chord, the way a circle does
function bow(p,a,b,sg){
 if(b-a<6)return 0;const A=p[a],dx=p[b][0]-A[0],dy=p[b][1]-A[1];let s=0;for(let j=a+1;j<b;j++)s+=dx*(p[j][1]-A[1])-dy*(p[j][0]-A[0]);
 return-sg*s/(b-a-1)/(dx*dx+dy*dy||1)}
// a closed stroke that keeps much the same distance from its middle is a circle, however shaky
function isRound(p){const m=mean(p),r=p.map(q=>dist(q,m)),a=r.reduce((s,v)=>s+v,0)/r.length;return Math.sqrt(r.reduce((s,v)=>s+(v-a)**2,0)/r.length)<.085*a}
function corners(p){
 const n=p.length;if(n<15)return[];
 const V=rdp(p,.028),J=[V[0]];
 // a rounded corner splits into two vertices close together: join them
 for(let k=1;k<V.length-1;k++){const last=J[J.length-1];if(J.length>1&&V[k]-last<6)J[J.length-1]=(last+V[k])>>1;else J.push(V[k])}
 J.push(V[V.length-1]);
 const ring=dist(p[0],p[n-1])<.06;       // a closed shape has no ends: look round the join
 if(ring&&isRound(p))return[];
 const at=i=>ring?p[(i+n-1)%(n-1)]:p[i],has=i=>ring||i>=0&&i<n,out=[];
 for(let k=1;k<J.length-1;k++){
  let best=null;const a=p[J[k-1]],b=p[J[k+1]];
  if(dist(a,p[J[k]])<.07||dist(p[J[k]],b)<.07)continue;
  for(let i=J[k]-3;i<=J[k]+3;i++){       // the sharpest spot near the vertex
   if(i<7||i>n-8)continue;
   const before=ang(at(i-7),at(i-2)),after=ang(at(i+2),at(i+7)),local=wrapA(after-before);
   let pre=has(i-12)?wrapA(before-ang(at(i-12),at(i-7))):null,post=has(i+12)?wrapA(ang(at(i+7),at(i+12))-after):null;
   pre??=post??0;post??=pre;              // one side off the end of the line: assume it matches the other
   const flank=(pre+post)*Math.sign(local);
   const sg=Math.sign(local),round=Math.min(bow(p,Math.max(J[k-1],i-16),i,sg),bow(p,i,Math.min(J[k+1],i+16),sg))>.025; // both legs curve: an arc
   if(!round&&Math.abs(local)>=.95&&flank<.4*Math.abs(local)&&(!best||Math.abs(local)>Math.abs(best.turn)))best={i,turn:local}}
  if(best&&Math.abs(wrapA(ang(p[J[k]],b)-ang(a,p[J[k]])))>=.93)out.push({at:p[J[k]],i:best.i,turn:best.turn})}
 return out}

// angle between two segments, 0..pi/2
const bend=(a,b,c,d)=>{const x=Math.abs(wrapA(ang(a,b)-ang(c,d)));return x>1.5708?3.14159-x:x};

// where a stroke crosses or touches itself
function selfHits({Q,S,p,arc,L}){
 const xs=[],splits=[],seam=(a,b)=>a<.22*L&&b>.78*L; // overshooting the start of a circle is not a crossing
 for(let i=0;i<Q.length-1;i++)for(let j=i+2;j<Q.length-1;j++){
  const h=segHit(Q[i],Q[i+1],Q[j],Q[j+1]);if(!h)continue;
  const s1=S[i]+h[0]*(S[i+1]-S[i]),s2=S[j]+h[1]*(S[j+1]-S[j]);
  if(s2-s1<.12||seam(s1,s2)||bend(Q[i],Q[i+1],Q[j],Q[j+1])<MINX)continue;
  xs.push([Q[i][0]+h[0]*(Q[i+1][0]-Q[i][0]),Q[i][1]+h[0]*(Q[i+1][1]-Q[i][1])]);splits.push([s1,s2])}
 // an end that lands on its own line closes a loop too (a lasso, a figure 6)
 for(const e of[0,p.length-1]){let best=.04,at=-1;for(let k=0;k<p.length;k+=2){if(Math.abs(arc[k]-arc[e])<.22)continue;const d=dist(p[k],p[e]);if(d<best){best=d;at=k}}
  if(at>=0){const s1=Math.min(arc[at],arc[e]),s2=Math.max(arc[at],arc[e]);if(!seam(s1,s2))splits.push([s1,s2])}}
 return{xs,splits}}

const size=(poly)=>{const L=plen(poly)+dist(poly[0],poly[poly.length-1]),A=Math.abs(area(poly));return{ok:A>=.0055&&A/(L*L)>=.022,A,L}};
const loopOf=(poly,A,by)=>({c:centroid(poly),r:Math.sqrt(A/Math.PI),poly:poly.filter((_,i)=>!(i%2)),by});

function loopsIn(o,id){
 const{p,arc,L}=o,out=[];
 const cands=[];for(const[s1,s2]of o.splits){
  const a=arc.findIndex(v=>v>=s1),b=arc.findIndex(v=>v>=s2),mid=p.slice(a,b<0?undefined:b+1);cands.push(mid);
  if(o.closed)cands.push([...p.slice(b<0?p.length-1:b),...p.slice(0,a+1)])}
 cands.sort((a,b)=>a.length-b.length);
 for(const poly of cands){if(poly.length<8)continue;const q=size(poly);if(!q.ok)continue;const l=loopOf(poly,q.A,[id]);
  if(!out.some(m=>dist(m.c,l.c)<.8*Math.min(m.r,l.r)))out.push(l)}
 if(!out.length&&o.closed){const q=size(p);if(q.ok)out.push(loopOf(p,q.A,[id]))}
 return out}

// strokes that meet end to end and go all the way round
function chains(S,used){
 const out=[],free=i=>!used.has(i)&&S[i].L>=.1;
 for(let a=0;a<S.length;a++){
  if(!free(a))continue;
  const ids=[a];let path=S[a].p.slice();
  for(;;){
   const end=path[path.length-1];let best=.08,bi=-1,rev=false;
   for(let b=0;b<S.length;b++){if(!free(b)||ids.includes(b))continue;const p=S[b].p,d0=dist(end,p[0]),d1=dist(end,p[p.length-1]);
    if(Math.min(d0,d1)<best){best=Math.min(d0,d1);bi=b;rev=d1<d0}}
   if(bi<0)break;
   ids.push(bi);path=path.concat(rev?S[bi].p.slice().reverse():S[bi].p);
   if(dist(path[0],path[path.length-1])<=.09&&(ids.length>2||ids.some(i=>!S[i].straight))){
    const q=size(path);if(q.ok&&q.A/(q.L*q.L)>=.033){out.push(loopOf(path,q.A,ids));for(const i of ids)used.add(i)}break}}}
 return out}

function crossings(S){
 const pts=[];for(const o of S)pts.push(...o.xs);
 for(let a=0;a<S.length;a++)for(let b=a+1;b<S.length;b++){
  const A=S[a],B=S[b];
  for(let i=0;i<A.Q.length-1;i++)for(let j=0;j<B.Q.length-1;j++){
   const h=segHit(A.Q[i],A.Q[i+1],B.Q[j],B.Q[j+1]);if(!h)continue;
   const s=A.S[i]+h[0]*(A.S[i+1]-A.S[i]),t=B.S[j]+h[1]*(B.S[j+1]-B.S[j]);
   // both lines must carry on through: corners that merely meet, and crossed dabs, are not a boom
   if(s<.045||A.len-s<.045||t<.045||B.len-t<.045||bend(A.Q[i],A.Q[i+1],B.Q[j],B.Q[j+1])<MINX)continue;
   pts.push([A.Q[i][0]+h[0]*(A.Q[i+1][0]-A.Q[i][0]),A.Q[i][1]+h[0]*(A.Q[i+1][1]-A.Q[i][1])])}}
 const out=[];for(const p of pts)if(!out.some(q=>dist(p,q)<.05))out.push(p);return out}

const axis=o=>{const a=o.p[0],b=o.p[o.p.length-1],l=dist(a,b)||1;return{u:[(b[0]-a[0])/l,(b[1]-a[1])/l],m:[(a[0]+b[0])/2,(a[1]+b[1])/2]}};
// the line through m along u, cut at the page edges
function across(m,u){let lo=-9,hi=9;for(const k of[0,1]){if(Math.abs(u[k])<1e-6)continue;const a=-m[k]/u[k],b=(1-m[k])/u[k];lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))}
 return{a:[m[0]+u[0]*lo,m[1]+u[1]*lo],b:[m[0]+u[0]*hi,m[1]+u[1]*hi]}}

function twins(S){
 const c=S.map(o=>o.straight&&o.L>=.2?axis(o):null),pairs=[];
 for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){
  const A=c[i],B=c[j];if(!A||!B)continue;
  const dot=A.u[0]*B.u[0]+A.u[1]*B.u[1];if(Math.abs(dot)<.956)continue;                  // within 17 degrees
  const la=S[i].chord,lb=S[j].chord;if(Math.min(la,lb)<.62*Math.max(la,lb))continue;
  const sg=Math.sign(dot),ux=A.u[0]+sg*B.u[0],uy=A.u[1]+sg*B.u[1],n=Math.hypot(ux,uy),u=[ux/n,uy/n];
  const dx=B.m[0]-A.m[0],dy=B.m[1]-A.m[1],along=Math.abs(dx*u[0]+dy*u[1]),side=Math.abs(dx*u[1]-dy*u[0]);
  if(side>=.035&&side<=.42&&along<=.55*(la+lb)/2)pairs.push({i,j,side,u,m:[A.m[0]+dx/2,A.m[1]+dy/2]})}
 const used=new Set(),out=[];
 for(const q of pairs.sort((a,b)=>a.side-b.side)){if(used.has(q.i)||used.has(q.j))continue;used.add(q.i).add(q.j);out.push({...across(q.m,q.u),w:q.side})}
 return out}

/* ---- masterpieces: each is a couple of loose facts about the drawing ---- */
function isSun(S,loops){
 return loops.some(l=>{
  const angles=[];
  S.forEach((o,i)=>{if(l.by.includes(i)||o.L>Math.max(.16,2.4*l.r))return;const m=mean(o.p),d=dist(m,l.c);if(d>1.15*l.r&&d<3.6*l.r)angles.push(Math.atan2(m[1]-l.c[1],m[0]-l.c[0]))});
  if(angles.length<3)return false;
  angles.sort((a,b)=>a-b);return Math.max(...angles.map((a,i)=>((angles[i+1]??angles[0]+6.2832)-a)))<3.8})}
function isHash(S){
 const T=S.filter(o=>o.L>=.18&&o.gap>=.83*o.L).map(o=>({o,a:axis(o)}));if(T.length<4)return false;
 const par=(x,y)=>Math.abs(x.a.u[0]*y.a.u[0]+x.a.u[1]*y.a.u[1]);
 const meet=(x,y)=>{for(let i=0;i<x.o.Q.length-1;i++)for(let j=0;j<y.o.Q.length-1;j++)if(segHit(x.o.Q[i],x.o.Q[i+1],y.o.Q[j],y.o.Q[j+1]))return true;return false};
 for(let a=0;a<T.length;a++)for(let b=a+1;b<T.length;b++){
  if(par(T[a],T[b])<.82||meet(T[a],T[b]))continue;
  const rest=T.filter((t,i)=>i!=a&&i!=b&&par(t,T[a])<.62&&meet(t,T[a])&&meet(t,T[b]));
  for(let c=0;c<rest.length;c++)for(let d=c+1;d<rest.length;d++)if(par(rest[c],rest[d])>=.82)return true}
 return false}
function bbox(p){let a=9,b=9,c=-9,d=-9;for(const[x,y]of p){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return[(a+c)/2,(b+d)/2,Math.max(c-a,d-b)]}
function isSpiral(o){
 if(o.L<.55)return false;
 const[cx,cy]=bbox(o.p),P=o.p,n=P.length;let turn=0,all=0,prev=null;
 for(const[x,y]of P){if(Math.hypot(x-cx,y-cy)<.018)continue;const a=Math.atan2(y-cy,x-cx);if(prev!=null){const d=wrapA(a-prev);turn+=d;all+=Math.abs(d)}prev=a}
 if(Math.abs(turn)<9.6||Math.abs(turn)<.6*all)return false;
 const rad=a=>a.reduce((s,q)=>s+Math.hypot(q[0]-cx,q[1]-cy),0)/a.length,k=Math.ceil(n*.2),r0=rad(P.slice(0,k)),r1=rad(P.slice(-k));
 return Math.max(r0,r1)>1.6*Math.min(r0,r1)}
// five far points with deep dips between them
function isStar(o){
 if(o.L<.6||o.gap>.2*o.L)return false;
 const m=mean(o.p),r=o.p.map(q=>dist(q,m)),top=[...r].sort((a,b)=>a-b)[Math.floor(r.length*.96)];
 let high=null,peaks=0,first=null;
 for(const v of r){const h=v>.72*top?true:v<.6*top?false:null;if(h===null)continue;first??=h;if(h&&high===false)peaks++;high=h}
 if(first&&high===false)peaks++;                      // the path is a ring: count the wrap-round
 return peaks===5}
// two lobes of about the same size, turning opposite ways
function isEight(o){
 if(o.L<.45||o.gap>.25*o.L)return false;
 const{p,arc,L}=o;let best=.075,a=0,b=0;
 for(let i=0;i<p.length;i+=2)for(let j=i+2;j<p.length;j+=2){const f=(arc[j]-arc[i])/L;if(f<.32||f>.68)continue;const d=dist(p[i],p[j]);if(d<best){best=d;a=i;b=j}}
 if(!b)return false;
 const one=p.slice(a,b+1),two=[...p.slice(b),...p.slice(0,a+1)],x=size(one),y=size(two);
 return area(one)*area(two)<0&&Math.min(x.A,y.A)>.35*Math.max(x.A,y.A)&&x.A>.003&&y.A>.003&&x.A/(x.L*x.L)>.025&&y.A/(y.L*y.L)>.025}
const isZig=o=>!o.closed&&o.L>=.7&&o.turns.some((t,i,a)=>i>1&&t.turn*a[i-1].turn<0&&a[i-1].turn*a[i-2].turn<0);

function master(S,loops){
 const big=S.reduce((a,o)=>!a||o.L>a.L?o:a,null);if(!big)return null;
 const k=isHash(S)?'hash':isSun(S,loops)?'sun':isSpiral(big)?'spiral':isStar(big)?'star':isEight(big)?'infinity':isZig(big)?'zigzag':null;
 return MASTERS.find(m=>m.k===k)||null}

const many=n=>n>2?'Triple ':n>1?'Double ':'';
function nameOf(a,S){
 if(a.master)return a.master.n;
 if(!a.lines.length)return'';
 const noun=a.beams.length?many(a.beams.length)+'Beam':a.loops.length?many(a.loops.length)+'Loop':a.corners.length?'Zap':
  S.length>2?'Scribble':S.every(o=>o.straight)?'Slash':'Swoosh';
 const boom=a.cross.length?many(a.cross.length)+'Boom ':'';
 const spark=a.corners.length&&noun!='Zap'?'Sparky ':noun=='Zap'?many(a.corners.length):'';
 return spark+boom+noun}

export function analyze(strokes){
 const lines=strokes.filter(s=>s.length>1),S=lines.map(prep),C=CFG.cap;
 let loops=[];const used=new Set();
 S.forEach((o,i)=>{const l=loopsIn(o,i);if(l.length){loops.push(...l);used.add(i)}});
 loops.push(...chains(S,used));
 const m=master(S,loops);
 if(m&&(m.k=='star'||m.k=='spiral'))loops=[];  // their inner knots are part of the drawing, not traps
 const a={len:S.reduce((s,o)=>s+o.len,0),lines,
  loops:loops.sort((x,y)=>y.r-x.r).slice(0,C.loops),
  corners:S.flatMap(o=>o.turns.map(t=>t.at)).slice(0,C.corners),
  cross:m&&m.k=='spiral'?[]:crossings(S).slice(0,C.cross),
  beams:twins(S).slice(0,C.beams),master:m,name:''};
 a.name=nameOf(a,S);return a}
