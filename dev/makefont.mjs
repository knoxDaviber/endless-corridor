// Builds assets/pen.ttf, our own marker font "Doodle Pen". Run: node dev/makefont.mjs
// Each glyph is a few pen strokes. The outline is the edge of "everywhere the fat nib touched" (a distance
// field traced by marching squares), so strokes merge into one clean contour with round caps and joins.
import {writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';

/* ---- glyphs. Grid: baseline 0, x-height 46, capitals 68, ascender 72, descender -22; 1 unit = 10 font units.
   Point [x,y] is smooth, [x,y,1] a sharp corner. A one-point stroke is a dot. ---- */
const R=6.6,STEP=.5,U=10;
const A=(cx,cy,rx,ry,a,b)=>{const n=Math.max(2,Math.ceil(Math.abs(b-a)/15));
 return Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return[cx+rx*Math.cos(t),cy+ry*Math.sin(t),i&&i<n?0:1]})};
const O=(cx,cy,rx,ry)=>A(cx,cy,rx,ry,90,450).map(p=>[p[0],p[1]]);
const L=(...p)=>{const out=[];for(let i=0;i<p.length;i+=2)out.push([p[i],p[i+1],1]);return out}; // straight runs
const bowl=O(15,23,15,23),n=(x,w,top=30,ry=16)=>[[x,top-2,1],...A(x+w/2,top,w/2,ry,180,0),[x+w,0,1]];
const fill=pts=>Object.assign(pts,{solid:true}),dot=(x,y,k=1.3)=>Object.assign([[x,y]],{k});
const comma=(x,y)=>Object.assign([[x+2,y+2],[x+1.5,y-4],[x-2.5,y-11]],{k:1.15});

// ch: [width of the pen path, ...strokes]; g.k = nib size for crowded glyphs
const G={
 A:[40,L(0,0,20,68,40,0),L(8,23,32,25)],
 B:[34,[...L(0,0,0,68),...A(15,52,15,16,90,-90),...L(0,36)],[...L(2,36),...A(17,18,17,18,90,-90),...L(0,0)]],
 C:[36,A(20,34,20,34,48,312)],
 D:[37,[...L(0,0,0,68),...A(11,34,26,34,90,-90),...L(0,0)]],
 E:[31,L(30,68,0,68,0,0,31,0),L(0,36,24,35)],
 F:[29,L(29,68,0,68,0,0),L(0,36,23,35)],
 G:[39,[...A(20,34,20,34,48,345),...L(40,29,23,29)]],
 H:[36,L(0,68,0,0),L(36,68,36,0),L(0,34,36,36)],
 I:[22,L(11,68,11,0),L(1,68,21,68),L(0,0,22,0)],
 J:[29,L(9,68,29,68),[...L(27,68),...A(13.5,19,13.5,19,0,-175)]],
 K:[34,L(0,68,0,0),L(32,68,2,28),L(12,39,34,0)],
 L:[28,L(0,68,0,0,28,0)],
 M:[46,L(0,0,3,68,23,26,43,68,46,0)],
 N:[36,L(0,0,0,68,36,0,36,68)],
 O:[42,O(21,34,21,34)],
 P:[33,[...L(0,0,0,68),...A(15,50,18,18,90,-90),...L(0,32)]],
 Q:[43,O(21,34,21,34),L(26,17,43,-3)],
 R:[35,[...L(0,0,0,68),...A(15,50,18,18,90,-90),...L(0,32)],L(15,32,35,0)],
 S:[32,[...A(17,52,15,16,35,270),...A(16,18,16,18,90,-145)]],
 T:[36,L(0,68,36,68),L(18,68,18,0)],
 U:[36,[...L(0,68),...A(18,22,18,22,180,360),...L(36,68)]],
 V:[38,L(0,68,19,0,38,68)],
 W:[54,L(0,68,13,0,27,50,41,0,54,68)],
 X:[36,L(2,68,35,0),L(35,68,0,0)],
 Y:[36,L(0,68,18,34,36,68),L(18,34,18,0)],
 Z:[34,L(2,68,33,68,0,0,34,0)],

 a:[30,bowl,L(30,46,30,0)],
 b:[30,L(0,72,0,0),bowl],
 c:[28,A(16,23,16,23,48,312)],
 d:[30,bowl,L(30,72,30,0)],
 e:[30,[...L(1,23,30,23),...A(15,23,15,23,0,318)]],
 f:[23,[...A(18,61,10,11,45,180),...L(8,0)],L(0,44,20,44)],
 g:[30,bowl,[...L(30,46,30,-7),...A(16,-7,14,15,0,-145)]],
 h:[28,L(0,72,0,0),n(0,28)],
 i:[0,L(0,45,0,0),dot(0,66)],
 j:[14,[...L(14,45,14,-9),...A(2,-9,12,13,0,-135)],dot(14,66)],
 k:[28,L(0,72,0,0),L(25,46,2,19),L(10,27,28,0)],
 l:[11,[...L(0,72,0,11),...A(11,11,11,11,180,285)]],
 m:[44,L(0,46,0,0),n(0,22,32,14),n(22,22,32,14)],
 n:[28,L(0,46,0,0),n(0,28)],
 o:[32,O(16,23,16,23)],
 p:[30,L(0,46,0,-22),bowl],
 q:[34,bowl,L(30,46,30,-21,36,-14)],
 r:[22,L(0,46,0,0),[[0,27,1],...A(15,29,15,17,180,58)]],
 s:[25,[...A(13,34,11.5,12,32,270),...A(12.5,11,12.5,11,90,-148)]],
 t:[23,[...L(8,63,8,13),...A(19,13,11,13,180,305)],L(0,44,21,44)],
 u:[28,[...L(0,46),...A(14,17,14,17,180,360)],L(28,46,28,0)],
 v:[30,L(0,46,15,0,30,46)],
 w:[46,L(0,46,11,0,23,34,35,0,46,46)],
 x:[28,L(1,46,28,0),L(27,46,0,0)],
 y:[30,L(0,46,15,3),[[30,46,1],[14,3],[9,-16],[1,-21]]],
 z:[26,L(2,46,25,46,0,0,27,0)],

 0:[34,O(17,34,17,34)],
 1:[26,L(2,52,14,68,14,0),L(2,0,26,0)],
 2:[32,[...A(16,50,15.5,18,158,-32),...L(0,0,32,0)]],
 3:[31,[...A(15,51,14,17,148,-90),...A(15,17,16,17,90,-148)]],
 4:[37,L(27,0,27,68,0,20,37,20)],
 5:[31,[...L(28,68,6,68,4,39),...A(14,21,17,21,122,-148)]],
 6:[32,[[27,65,1],[16,67],[6,55],[1,38],...A(16,20,16,20,180,540)]],
 7:[32,L(0,68,32,68,11,0)],
 8:[32,O(16,51,13,17),O(16,17,16,17)],
 9:[32,O(16,48,16,20),[[32,48,1],[31,27],[23,7],[6,1,1]]],

 ' ':[6],
 '.':[0,dot(0,1)],
 ',':[3,comma(1,0)],
 '!':[2,L(1,68,1,23),dot(1,1)],
 '?':[28,[...A(14,53,14,15,165,-55),[15,32],[14,22,1]],dot(14,1)],
 "'":[1,L(1,70,0,55)],
 '"':[15,L(1,70,0,55),L(15,70,14,55)],
 ':':[0,dot(0,36),dot(0,4)],
 ';':[3,dot(2,36),comma(1,1)],
 '-':[20,L(0,28,20,29)],
 '+':[32,L(0,28,32,28),L(16,44,16,12)],
 '×':[28,L(1,42,27,15),L(27,43,1,14)],
 '%':Object.assign([42,O(9,54,9,13),L(36,68,6,0),O(33,14,9,13)],{k:.78}),
 '/':[28,L(0,-6,28,72)],
 '(':[12,[[12,74,1],[2,53],[0,31],[2,9],[12,-12,1]]],
 ')':[12,[[0,74,1],[10,53],[12,31],[10,9],[0,-12,1]]],
 '#':Object.assign([40,L(15,64,8,2),L(33,64,26,2),L(3,45,40,45),L(0,21,37,21)],{k:.82}),
 '&':Object.assign([37,[[36,0,1],[20,19],[9,40],[7,55],[15,67],[25,60],[22,48],[6,33],[0,18],[5,4],[17,0],[28,8],[36,26,1]]],{k:.88}),
 '=':[28,L(0,38,28,39),L(0,18,28,18)],
 '*':Object.assign([24,L(12,68,12,40),L(1,61,23,47),L(1,47,23,61)],{k:.85}),
 '♥':Object.assign([46,fill([[23,4,1],[6,22],[0,41],[5,55],[15,58],[23,45,1],[31,58],[41,55],[46,41],[40,22],[23,4,1]])],{k:.7}),
 '★':Object.assign([48,fill(L(...[0,1,2,3,4,5,6,7,8,9,10].flatMap(i=>{const a=Math.PI/2+i*Math.PI/5,r=i%2?13:30;return[24+r*Math.cos(a),31+r*Math.sin(a)]})))],{k:.6}),
 '·':[0,dot(0,28)],
 '…':[36,dot(0,1),dot(18,1),dot(36,1)],
 '—':[56,L(0,28,56,28)],
 '→':[40,L(0,28,38,28),L(25,42,40,28,25,14)],
 '←':[40,L(2,28,40,28),L(15,42,0,28,15,14)],
};
// pairs that look gappy: left glyphs, right glyphs, how much closer (grid units)
const KERN=[['T','acdegmnopqrsuvwxyz',9],['T','.,',10],['A','TVWY',7],['VWY','A',7],['VY','aeou',6],['W','aeo',4],['FP','.,',10],['F','aeo',4],['L','TVWY',9],['7','.,',9],['r','.,',6]];
const ALIAS={'’':"'",'‘':"'",'“':'"','”':'"','–':'-','❤':'♥',' ':' ','−':'-'};
const REQUIRED='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,!?\'":;-+×%/()#&=*♥';

/* ---- strokes to outline ---- */
const rnd=s=>()=>(s=Math.imul(s^s>>>15,2246822519)+0x6D2B79F5|0,((s^s>>>13)>>>0)/4294967296);
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],len=v=>Math.hypot(v[0],v[1]),unit=v=>{const l=len(v)||1;return[v[0]/l,v[1]/l]};
// smooth curve through the points; handles never longer than a third of their segment, so nothing overshoots
function flatten(pts){
 const P=pts.filter((p,i)=>!i||len(sub(p,pts[i-1]))>.3),N=P.length;if(N<2)return[P[0],P[0]];
 const closed=len(sub(P[0],P[N-1]))<.4;
 const tan=i=>{const a=P[i-1]??(closed?P[N-2]:null),c=P[i+1]??(closed?P[1]:null),b=P[i];
  if(b[2]||!a||!c)return null;const u=unit(sub(b,a)),v=unit(sub(c,b));return unit([u[0]+v[0],u[1]+v[1]])};
 const out=[P[0]];
 for(let i=0;i<N-1;i++){const b=P[i],c=P[i+1],d=len(sub(c,b)),t0=tan(i),t1=tan(i+1),
  p=t0?[b[0]+t0[0]*d/3,b[1]+t0[1]*d/3]:b,q=t1?[c[0]-t1[0]*d/3,c[1]-t1[1]*d/3]:c,m=Math.max(1,Math.ceil(d/2));
  for(let k=1;k<=m;k++){const t=k/m,s=1-t;out.push([0,1].map(j=>s*s*s*b[j]+3*s*s*t*p[j]+3*s*t*t*q[j]+t*t*t*c[j]))}}
 return out}

function inside(p,poly){let w=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];
 if((a[1]>p[1])!=(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])w=!w}return w}

function outline(ch){
 const g=G[ch],[w,...strokes]=g,r=rnd(ch.codePointAt(0)*977+13),
  p1=r()*6.28,p2=r()*6.28,p3=r()*6.28,tilt=(r()-.5)*.075,dy=(r()-.5)*3,tall=1+(r()-.5)*.09,
  // the wonk: a slow wave, a little lean, an unsteady baseline
  warp=([x,y])=>{const X=x+1.25*Math.sin(y*.085+p1),Y=y*tall+.8*Math.sin(x*.11+p2);return[X+(Y-34)*tilt,Y+(X-w/2)*tilt*.4+dy]};
 const S=strokes.map((s,i)=>{const line=flatten(s).map(warp),base=R*(g.k||1)*(s.k||1);let run=0;
  const nib=d=>base*(1+.09*Math.sin(d/17+p3+i*2)+.11*Math.max(0,1-d/14)); // a blot where the marker lands
  return{line,solid:s.solid,seg:line.slice(1).map((b,j)=>{const a=line[j],r0=nib(run);
   run+=len(sub(b,a));return[a,b,r0,nib(run)]})}});
 if(!S.length)return{adv:(w+20)*U,loops:[]};
 const all=S.flatMap(s=>s.line),m=R*1.6,x0=Math.min(...all.map(p=>p[0]))-m,y0=Math.min(...all.map(p=>p[1]))-m,
  nx=Math.ceil((Math.max(...all.map(p=>p[0]))+m-x0)/STEP)+1,ny=Math.ceil((Math.max(...all.map(p=>p[1]))+m-y0)/STEP)+1,
  F=new Float64Array(nx*ny).fill(1e3);
 for(const s of S)for(const[a,b,ra,rb]of s.seg){const pad=Math.max(ra,rb)+STEP*2,
  i0=Math.max(0,Math.floor((Math.min(a[0],b[0])-pad-x0)/STEP)),i1=Math.min(nx-1,Math.ceil((Math.max(a[0],b[0])+pad-x0)/STEP)),
  j0=Math.max(0,Math.floor((Math.min(a[1],b[1])-pad-y0)/STEP)),j1=Math.min(ny-1,Math.ceil((Math.max(a[1],b[1])+pad-y0)/STEP)),
  vx=b[0]-a[0],vy=b[1]-a[1],l2=vx*vx+vy*vy||1;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=x0+i*STEP-a[0],py=y0+j*STEP-a[1],t=Math.max(0,Math.min(1,(px*vx+py*vy)/l2)),
   d=Math.hypot(px-vx*t,py-vy*t)-(ra+(rb-ra)*t);if(d<F[j*nx+i])F[j*nx+i]=d}}
 for(const s of S)if(s.solid)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(inside([x0+i*STEP,y0+j*STEP],s.line))F[j*nx+i]=-1;
 // marching squares: each cell links the edge where the ink starts to the edge where it stops (outer contours clockwise)
 const next=new Map(),at=new Map();
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  const c=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],v=c.map(([x,y])=>F[y*nx+x]||-1e-6),cross=[];
  for(let k=0;k<4;k++){const a=c[k],b=c[(k+1)%4],va=v[k],vb=v[(k+1)%4];if((va<0)==(vb<0))continue;
   const key=(Math.min(a[1],b[1])*nx+Math.min(a[0],b[0]))*2+(a[0]==b[0]?1:0),t=va/(va-vb);
   at.set(key,[x0+(a[0]+(b[0]-a[0])*t)*STEP,y0+(a[1]+(b[1]-a[1])*t)*STEP]);cross.push({key,enter:vb<0})}
  cross.forEach((e,k)=>{if(e.enter)next.set(e.key,cross[(k+1)%cross.length].key)})}
 const loops=[];
 while(next.size){const start=next.keys().next().value,loop=[];let k=start;
  do{loop.push(at.get(k));const t=next.get(k);next.delete(k);k=t}while(k!=start&&k!=null);
  if(loop.length>6)loops.push(simplify(loop,.24))}
 const lsb=ch=='♥'||ch=='★'?3:4; // solid shapes sit a little tighter
 return{adv:Math.round((w+2*R+2*lsb)*U),loops:loops.map(l=>l.map(p=>[Math.round((p[0]+R+lsb)*U),Math.round((p[1]+R)*U)]))}}

function simplify(loop,eps){
 const dp=a=>{if(a.length<3)return a;const p=a[0],q=a[a.length-1],v=sub(q,p),l=len(v)||1;let best=0,bi=0;
  for(let i=1;i<a.length-1;i++){const d=Math.abs((a[i][0]-p[0])*v[1]-(a[i][1]-p[1])*v[0])/l;if(d>best){best=d;bi=i}}
  return best>eps?[...dp(a.slice(0,bi+1)).slice(0,-1),...dp(a.slice(bi))]:[p,q]};
 let far=0,fd=0;loop.forEach((p,i)=>{const d=len(sub(p,loop[0]));if(d>fd){fd=d;far=i}});
 return[...dp(loop.slice(0,far+1)).slice(0,-1),...dp([...loop.slice(far),loop[0]]).slice(0,-1)]}

/* ---- TrueType ---- */
const W=()=>{const b=[];const o={b,u8:v=>(b.push(v&255),o),u16:v=>o.u8(v>>8).u8(v),i16:v=>o.u16(v&65535),u32:v=>o.u16(v>>>16).u16(v&65535),
 tag:s=>{for(const c of s)o.u8(c.charCodeAt(0));return o},pad:n=>{while(b.length%n)b.push(0);return o}};return o};
const chars=Object.keys(G).sort((a,b)=>a.codePointAt(0)-b.codePointAt(0));
const box={adv:500,loops:[[[60,0],[60,800],[440,800],[440,0]],[[120,60],[380,60],[380,740],[120,740]]]};
const glyphs=[box,...chars.map(outline)];
const map=new Map(chars.map((c,i)=>[c.codePointAt(0),i+1]));
for(const[a,b]of Object.entries(ALIAS))map.set(a.codePointAt(0),map.get(b.codePointAt(0)));
for(const c of REQUIRED)assert(map.has(c.codePointAt(0))&&(c==' '||glyphs[map.get(c.codePointAt(0))].loops.length),'no glyph for '+c);

const glyf=W(),loca=W(),hmtx=W();let bb=[1e4,1e4,-1e4,-1e4],maxPts=0,maxCont=0,minLsb=1e4,minRsb=1e4,maxExt=0,advMax=0,advSum=0;
for(const g of glyphs){
 loca.u32(glyf.b.length);const pts=g.loops.flat();let lsb=0;
 if(pts.length){const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),x1=Math.max(...xs),y1=Math.max(...ys);
  lsb=x0;bb=[Math.min(bb[0],x0),Math.min(bb[1],y0),Math.max(bb[2],x1),Math.max(bb[3],y1)];
  maxPts=Math.max(maxPts,pts.length);maxCont=Math.max(maxCont,g.loops.length);minLsb=Math.min(minLsb,x0);minRsb=Math.min(minRsb,g.adv-x1);maxExt=Math.max(maxExt,x1);
  glyf.i16(g.loops.length).i16(x0).i16(y0).i16(x1).i16(y1);let end=-1;for(const l of g.loops)glyf.u16(end+=l.length);
  glyf.u16(0);for(const p of pts)glyf.u8(1);                      // every point on the curve, 16-bit deltas
  for(const k of[0,1]){let last=0;for(const p of pts){glyf.i16(p[k]-last);last=p[k]}}
  glyf.pad(4)}
 hmtx.u16(g.adv).i16(lsb);advMax=Math.max(advMax,g.adv);advSum+=g.adv}
loca.u32(glyf.b.length);

const codes=[...map.keys()].sort((a,b)=>a-b),segs=[];
for(const c of codes){const s=segs[segs.length-1],d=map.get(c)-c;s&&s.end==c-1&&s.d==d?s.end=c:segs.push({start:c,end:c,d})}
segs.push({start:0xffff,end:0xffff,d:1});
const sc=segs.length,es=Math.floor(Math.log2(sc)),cmap=W().u16(0).u16(1).u16(3).u16(1).u32(12).u16(4).u16(16+sc*8).u16(0).u16(sc*2).u16(2<<es).u16(es).u16(sc*2-(2<<es));
for(const s of segs)cmap.u16(s.end);cmap.u16(0);for(const s of segs)cmap.u16(s.start);for(const s of segs)cmap.u16(s.d&65535);for(const s of segs)cmap.u16(0);

const pairs=KERN.flatMap(([ls,rs,v])=>[...ls].flatMap(l=>[...rs].map(r=>[map.get(l.codePointAt(0)),map.get(r.codePointAt(0)),-v*U]))).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
const np=pairs.length,pe=Math.floor(Math.log2(np)),kern=W().u16(0).u16(1).u16(0).u16(14+np*6).u16(1).u16(np).u16(6<<pe).u16(pe).u16(np*6-(6<<pe));
for(const[l,r,v]of pairs)kern.u16(l).u16(r).i16(v);

const ASC=900,DESC=-260,winA=Math.max(ASC,bb[3]),winD=Math.max(-DESC,-bb[1]);
const time=Math.floor((Date.UTC(2026,0,1)-Date.UTC(1904,0,1))/1000); // fixed, so rebuilding changes nothing
const head=W().u32(0x10000).u32(0x10000).u32(0).u32(0x5F0F3CF5).u16(0x000B).u16(1000).u32(0).u32(time).u32(0).u32(time)
 .i16(bb[0]).i16(bb[1]).i16(bb[2]).i16(bb[3]).u16(0).u16(8).i16(2).i16(1).i16(0);
const hhea=W().u32(0x10000).i16(ASC).i16(DESC).i16(0).u16(advMax).i16(minLsb).i16(minRsb).i16(maxExt).i16(1).i16(0).i16(0)
 .i16(0).i16(0).i16(0).i16(0).i16(0).u16(glyphs.length);
const maxp=W().u32(0x10000).u16(glyphs.length).u16(maxPts).u16(maxCont).u16(0).u16(0).u16(2).u16(0).u16(0).u16(0).u16(0).u16(0).u16(0).u16(0).u16(0);
const names=[[1,'Doodle Pen'],[2,'Regular'],[3,'Doodle Pen Regular 1.0'],[4,'Doodle Pen'],[5,'Version 1.0'],[6,'DoodlePen']];
const name=W().u16(0).u16(names.length).u16(6+names.length*12);let off=0;
for(const[id,s]of names){name.u16(3).u16(1).u16(0x409).u16(id).u16(s.length*2).u16(off);off+=s.length*2}
for(const[,s]of names)for(const c of s)name.u16(c.charCodeAt(0));
const post=W().u32(0x30000).u32(0).i16(-120).i16(60).u32(0).u32(0).u32(0).u32(0).u32(0);
const os2=W().u16(4).i16(Math.round(advSum/glyphs.length)).u16(400).u16(5).u16(0)
 .i16(650).i16(600).i16(0).i16(75).i16(650).i16(600).i16(0).i16(350).i16(60).i16(260).i16(0);
for(let i=0;i<10;i++)os2.u8(0);
os2.u32(3).u32(0).u32(0).u32(0).tag('DOOD').u16(0x40).u16(codes[0]).u16(codes[codes.length-1]).i16(ASC).i16(DESC).i16(0).u16(winA).u16(winD)
 .u32(1).u32(0).i16(580).i16(800).u16(0).u16(32).u16(1);

const tables={'OS/2':os2,cmap,glyf,head,hhea,hmtx,kern,loca,maxp,name,post},tags=Object.keys(tables).sort();
const sum=b=>{let s=0;for(let i=0;i<b.length;i+=4)s=(s+((b[i]<<24)|((b[i+1]||0)<<16)|((b[i+2]||0)<<8)|(b[i+3]||0)))>>>0;return s};
const n2=Math.floor(Math.log2(tags.length)),file=W().u32(0x10000).u16(tags.length).u16(16<<n2).u16(n2).u16(tags.length*16-(16<<n2));
let pos=12+16*tags.length,headAt=0;
for(const t of tags){const b=tables[t].b;file.tag(t).u32(sum(b)).u32(pos).u32(b.length);if(t=='head')headAt=pos;pos+=Math.ceil(b.length/4)*4}
for(const t of tags){for(const v of tables[t].b)file.u8(v);file.pad(4)}
const adj=(0xB1B0AFBA-sum(file.b))>>>0;[24,16,8,0].forEach((s,i)=>file.b[headAt+8+i]=adj>>>s&255);
assert.equal(sum(file.b),0xB1B0AFBA);
mkdirSync(new URL('../assets/',import.meta.url),{recursive:true});
writeFileSync(new URL('../assets/pen.ttf',import.meta.url),Buffer.from(file.b));
console.log(`assets/pen.ttf: ${glyphs.length} glyphs, ${codes.length} code points, ${np} kern pairs, ${(file.b.length/1024).toFixed(1)} KB, most points ${maxPts}`);
