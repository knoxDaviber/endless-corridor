// Everything made of paper: the cutting kit, the page, the four corridor scenes and the crumple.
// Sizes are CSS px. Static art is painted once into offscreen canvases (render.js keeps them).
import {PAL,THEMES} from './palette.js';
import {rng} from '../waves.js';
import {settings} from '../state.js';
import {penText,penWidth} from './letters.js';

export const TAU=6.283185;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
export const seg=(t,a,b)=>clamp((t-a)/(b-a));
export const ease=t=>t*t*(3-2*t);
export const spring=t=>1+2.7*(t-1)**3+1.7*(t-1)**2;
const third=n=>(Math.round(n)%3+3)%3;              // moving bits repeat with the walls, so a walk loops without a jump
const{ink,cream,yellow,yellowD,gold,goldD,sky,skyD,red,redD,green,greenD,orange,orangeD,pink,pinkD,mint,mintD,lilac,lilacD,grey,greyD}=PAL;
const WHITE='#fff',SHADE='rgba(51,35,26,.2)',FAINT='rgba(51,35,26,.3)';

/* ---------- cutting kit ---------- */
export function path(c,pts,close=true){c.beginPath();for(let i=0;i<pts.length;i++)c[i?'lineTo':'moveTo'](pts[i][0],pts[i][1]);if(close)c.closePath()}
export function fill(c,pts,col){path(c,pts);c.fillStyle=col;c.fill()}
export function line(c,pts,col,w,close=false){path(c,pts,close);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
// the sticker look: solid offset shadow, white border, flat fill, ink outline
export function cut(c,pts,col,w=2,sh,border=0){
 if(sh){c.save();c.translate(w*1.3,w*2.2);path(c,pts);c.fillStyle=c.strokeStyle=sh;c.lineWidth=w+border*2;c.fill();if(border)c.stroke();c.restore()}
 path(c,pts);if(border){c.strokeStyle=WHITE;c.lineWidth=w+border*2;c.stroke()}
 c.fillStyle=col;c.fill();if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke()}}
export const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
export const oval=(x,y,rx,ry=rx,n=16,a0=0,a1=TAU)=>Array.from({length:n+(a1-a0<TAU?1:0)},(_,i)=>{const a=a0+i/n*(a1-a0);return[x+rx*Math.cos(a),y+ry*Math.sin(a)]});
export const star=(x,y,R,r=R*.46,n=5,rot=-1.5708)=>Array.from({length:n*2},(_,i)=>{const a=rot+i*3.14159/n,k=i%2?r:R;return[x+Math.cos(a)*k,y+Math.sin(a)*k]});
// hand-cut edge: every side broken into short bits and nudged
export function rough(pts,j,R,step=40){const o=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/step));
 for(let k=0;k<n;k++)o.push([lerp(a[0],b[0],k/n)+(R()-.5)*j,lerp(a[1],b[1],k/n)+(R()-.5)*j])}return o}
export function canvas(w,h,dpr,opaque){const cv=document.createElement('canvas');cv.width=Math.ceil(w*dpr);cv.height=Math.ceil(h*dpr);
 const c=cv.getContext('2d',{alpha:!opaque});c.scale(dpr,dpr);c.lineJoin=c.lineCap='round';return[cv,c]}

const circ=(n,r=.5,x=.5,y=.5)=>oval(x,y,r,r,n).concat([[x+r,y]]);
// little pencil drawings, in 0..1
export const DOODLES={
 cat:[[[.2,.35],[.2,.08],[.4,.25],[.6,.25],[.8,.08],[.8,.35],[.86,.6],[.68,.84],[.32,.84],[.14,.6],[.2,.35]],[[.36,.48],[.36,.56]],[[.64,.48],[.64,.56]],[[.4,.66],[.5,.72],[.6,.66]]],
 star:[[...star(.5,.54,.44,.2),[.5,.1]]],
 sun:[circ(14,.2),...[0,1,2,3,4,5,6,7].map(i=>{const a=i*.785;return[[.5+.3*Math.cos(a),.5+.3*Math.sin(a)],[.5+.45*Math.cos(a),.5+.45*Math.sin(a)]]})],
 house:[[[.16,.5],[.5,.14],[.84,.5],[.84,.88],[.16,.88],[.16,.5],[.84,.5]],[[.42,.88],[.42,.64],[.6,.64],[.6,.88]]],
 fish:[[[.06,.5],[.3,.26],[.58,.28],[.74,.5],[.94,.26],[.94,.74],[.74,.5],[.58,.72],[.3,.74],[.06,.5]],circ(6,.04,.28,.44)],
 heart:[[[.5,.86],[.12,.48],[.1,.28],[.24,.14],[.4,.16],[.5,.32],[.6,.16],[.76,.14],[.9,.28],[.88,.48],[.5,.86]]],
 swirl:[Array.from({length:30},(_,i)=>{const a=i*.45,r=.05+i*.014;return[.5+r*Math.cos(a),.5+r*Math.sin(a)]})],
 smile:[circ(16,.4),[[.36,.38],[.36,.46]],[[.64,.38],[.64,.46]],[[.3,.6],[.42,.72],[.58,.72],[.7,.6]]],
 flower:[...[0,1,2,3,4].map(i=>circ(8,.14,.5+.22*Math.cos(i*1.2566),.36+.22*Math.sin(i*1.2566))),circ(8,.08,.5,.36),[[.5,.7],[.52,.98]]],
 bolt:[[[.6,.04],[.24,.54],[.48,.54],[.36,.96],[.78,.4],[.52,.4],[.6,.04]]],
 xo:[[[.36,.08],[.34,.92]],[[.66,.08],[.64,.92]],[[.08,.36],[.92,.34]],[[.08,.66],[.92,.64]],[[.14,.14],[.26,.26]],[[.26,.14],[.14,.26]],circ(8,.08,.5,.5)],
 arrow:[[[.08,.8],[.3,.4],[.55,.62],[.9,.2]],[[.7,.2],[.9,.2],[.9,.4]]]};
const NAMES=Object.keys(DOODLES);
function doodle(c,name,map,col,w){c.strokeStyle=col;c.lineWidth=w;for(const s of DOODLES[name]){c.beginPath();s.forEach((p,i)=>{const q=map(p[0],p[1]);c[i?'lineTo':'moveTo'](q[0],q[1])});c.stroke()}}

/* ---------- the page ---------- */
export const margins=S=>({m:Math.max(4,S*.013),top:Math.max(13,S*.048)});
const holes=S=>{const k=Math.max(5,Math.round(S/29));return Array.from({length:k},(_,i)=>S*(i+.5)/k)};
const edgeOf=(S,R)=>{const{m,top}=margins(S);return rough([[-m,-top+R()*2],[S+m,-top+R()*2],[S+m-R()*2,S+m],[-m+R()*2,S+m-R()]],1.5,R,34)};
function frame(S,dpr,pad){const{m,top}=margins(S),w=S+2*(m+pad),h=S+m+top+2*pad,[cv,c]=canvas(w,h,dpr);c.translate(m+pad,top+pad);return[{c:cv,x:-(m+pad),y:-(top+pad),w,h},c]}
function punch(c,S){const{top}=margins(S);for(const x of holes(S)){const r=top*.2;cut(c,oval(x,-top*.46,r,r,10),greyD,1.2)}}
function sheet(c,edge,col,sh,w=2.4){c.save();c.translate(3,6);fill(c,edge,sh);line(c,edge,sh,6,true);c.restore();line(c,edge,WHITE,7,true);fill(c,edge,col);line(c,edge,ink,w,true)}
function tape(c,x,y,w,h,a){c.save();c.translate(x,y);c.rotate(a);
 const p=[[-w/2,-h/2],[w/2,-h/2],[w/2-h*.18,-h*.2],[w/2,h*.1],[w/2-h*.2,h/2],[-w/2,h/2],[-w/2+h*.2,h*.2],[-w/2,-h*.05],[-w/2+h*.16,-h*.3]];
 c.globalAlpha=.82;fill(c,p,cream);c.globalAlpha=1;line(c,p,FAINT,1,true);line(c,[[-w*.32,-h*.22],[w*.28,-h*.22]],'rgba(255,255,255,.8)',h*.12);c.restore()}

// One ruled sheet with its grid, pencil scribbles, holes and tape. x,y,w,h place it around a board of side S.
export function pageArt(th,n,S,dpr,num,sh){
 const[art,c]=frame(S,dpr,10),{m,top}=margins(S),R=rng(num*71+n*13+5),night=th.k=='night',edge=edgeOf(S,R);
 sheet(c,edge,th.paper,sh);
 c.save();path(c,edge);c.clip();
 const rule=(x0,y0,x1,y1,col,w)=>line(c,[[x0,y0],[x1,y1]],col,w);
 if(th.k=='notebook'){const d=S/15;for(let y=d*.7;y<S+m;y+=d)rule(-m,y,S+m,y,th.line,1.4);rule(S*.07,-top,S*.07,S+m,th.margin,1.8);rule(S*.07+3.5,-top,S*.07+3.5,S+m,th.margin,.9)}
 else if(th.k=='graph'){const d=S/(n*6);for(let i=-1;i*d<S+m;i++){const big=i%3==0;rule(i*d,-top,i*d,S+m,th.line,big?1.3:.7);rule(-m,i*d,S+m,i*d,th.line,big?1.3:.7)}rule(-m,-top*.02,S+m,-top*.02,th.margin,2)}
 else if(th.k=='kraft'){for(let i=0;i<S;i++){const x=R()*(S+2*m)-m,y=R()*(S+top+m)-top,a=R()*3.14,l=2+R()*7;
   rule(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,[th.line,th.line,th.margin,'#f3dcb6'][i%4],i%11?.9:1.6)}
  for(let i=0;i<S/9;i++)fill(c,oval(R()*S,R()*S,.6+R()*1.1,.6+R(),6),th.margin)}
 else{const d=S/13;for(let y=d*.8;y<S+m;y+=d)rule(-m,y,S+m,y,th.line,1.5);rule(S*.07,-top,S*.07,S+m,th.margin,1.4);
  for(let i=0;i<26;i++){const x=R()*S,y=R()*S,r=1+R()*2.6;fill(c,star(x,y,r,r*.3,4),'rgba(255,255,255,.55)')}}
 // smudges: a few faint pencil hatches, no soft edges
 for(let i=0;i<3;i++){const x=R()*S,y=R()*S,a=R()*3;c.save();c.translate(x,y);c.rotate(a);
  for(let k=0;k<9;k++)rule(-S*.03+R()*8,k*2.6-12,S*.035-R()*10,k*2.6-12+R()*3,night?'rgba(255,255,255,.05)':'rgba(51,35,26,.05)',2.2);c.restore()}
 // doodles hide in the cell corners, away from where monsters sit
 const cell=S/n,z=Math.min(cell*.22,S*.075);
 for(let i=0;i<7;i++){const gx=R()*n|0,gy=R()*n|0,x=gx*cell+(R()<.5?cell*.04:cell*.96-z),y=gy*cell+cell*.04+(R()<.5?0:cell*.92-z),a=(R()-.5)*.6,co=Math.cos(a)*z,si=Math.sin(a)*z;
  doodle(c,NAMES[R()*NAMES.length|0],(u,v)=>[x+z/2+(u-.5)*co-(v-.5)*si,y+z/2+(u-.5)*si+(v-.5)*co],night?'rgba(255,255,255,.3)':'rgba(51,35,26,.17)',1.3)}
 // the hand-ruled playing grid
 c.setLineDash([S*.022,S*.012]);
 for(let i=1;i<n;i++){const p=i*cell,j=()=>(R()-.5)*1.8,L=a=>Array.from({length:9},(_,k)=>a?[p+j(),k*S/8]:[k*S/8,p+j()]);
  for(const a of[0,1])line(c,L(a),night?'rgba(255,255,255,.3)':'rgba(51,35,26,.34)',1.8)}
 c.setLineDash([]);
 c.restore();
 punch(c,S);
 const tw=Math.max(16,S*.11),th2=tw*.32;tape(c,-m+tw*.34,S+m-tw*.2,tw,th2,.78);tape(c,S+m-tw*.34,S+m-tw*.2,tw,th2,-.78);
 return art}

// The pad under the page: loose sheets peeking out and the next blank leaf.
export function padArt(th,S,dpr,sh){
 const[art,c]=frame(S,dpr,18),R=rng(9);
 for(const[a,dx,dy,col]of[[-.024,-2,7,th.desk],[.018,3,5,cream]]){c.save();c.translate(S/2+dx,S/2+dy);c.rotate(a);c.translate(-S/2,-S/2);sheet(c,edgeOf(S,R),col,sh,2);c.restore()}
 const e=edgeOf(S,R);sheet(c,e,th.paper,sh,2);punch(c,S);
 return art}

export function coilArt(S,dpr){
 const[art,c]=frame(S,dpr,10),{top}=margins(S),rx=top*.2,ry=top*.56;
 for(const x of holes(S)){c.save();c.translate(x+rx*.5,-top*.98);c.rotate(.22);
  c.beginPath();c.ellipse(0,0,rx,ry,0,1.9,TAU+1.25);
  c.strokeStyle=ink;c.lineWidth=top*.27;c.stroke();c.strokeStyle=grey;c.lineWidth=top*.14;c.stroke();c.strokeStyle=WHITE;c.lineWidth=top*.045;c.stroke();c.restore()}
 return art}

/* ---------- crumpling ---------- */
// First the four corners fold over (f[i] 0 flat .. 1 folded), showing the back of the paper.
// img is the sheet, w x h, drawn centred on 0,0. The same corner cut shapes the ball that follows.
const CORNER=.27;
export function folded(c,img,w,h,f,paper){
 const cut_=Math.min(w,h)*CORNER,X=w/2,Y=h/2,C=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([sx,sy])=>({P:[sx*X,sy*Y],A:[sx*(X-cut_),sy*Y],B:[sx*X,sy*(Y-cut_)]})),
  body=[C[0].B,C[0].A,C[1].A,C[1].B,C[2].B,C[2].A,C[3].A,C[3].B],draw=()=>c.drawImage(img,-X,-Y,w,h);
 c.save();path(c,body);c.clip();draw();c.restore();line(c,body,ink,2.4,true);
 C.forEach(({P,A,B},i)=>{const k=f[i],Q=[lerp(P[0],A[0]+B[0]-P[0],k),lerp(P[1],A[1]+B[1]-P[1],k)],tri=[A,B,Q],up=Math.sin(Math.PI*k);
  if(up>.05)fill(c,tri.map(p=>[p[0]+up*w*.035,p[1]+up*w*.06]),'rgba(51,35,26,.2)');
  if(k<.5){c.save();path(c,tri);c.clip();                  // still the printed side, squeezed toward the crease
    const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,a=Math.atan2(B[1]-A[1],B[0]-A[0]);c.translate(mx,my);c.rotate(a);c.scale(1,1-2*k);c.rotate(-a);c.translate(-mx,-my);draw();c.restore();
    fill(c,tri,`rgba(51,35,26,${k*.4})`)}
  else{fill(c,tri,paper);fill(c,tri,'rgba(255,255,255,.3)');fill(c,tri,`rgba(51,35,26,${.3-.2*k})`)}   // the back
  line(c,tri,ink,2.4,true)})}

// Then the sheet gathers into a ball: k 0 flat (corners folded) .. 1 ball, edges first, then the middle.
// Points are 3D (x,y centred, z toward the eye) so the facets can be lit; rim is the silhouette.
const N=5;
export function wad(w,h,k,seed){
 const R=rng(seed),D=Math.min(w,h),V=[],T=[],rim=[];
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  const x=i/N*2-1,y=j/N*2-1,ring=Math.max(Math.abs(x),Math.abs(y)),edge=ring>.99,
   a=Math.atan2(y,x)+(R()-.5)*(edge?.24:.7)+(1-ring)*.8,d=D*(edge?.166+R()*.05+(R()<.25?.045:0):.165*ring*(.55+R()*.6)),
   z=D*(.19*Math.sqrt(1-ring*ring*.85)+(R()-.5)*.13),start=edge?R()*.2:.2+R()*.15,e=ease(clamp((k-start)/(1-start))),
   // flat position: the sheet with its corners folded away
   over=Math.max(0,D*CORNER-(1-Math.abs(x))*w/2-(1-Math.abs(y))*h/2),fx=x*w/2-Math.sign(x)*over/2,fy=y*h/2-Math.sign(y)*over/2;
  V.push({x:lerp(fx,Math.cos(a)*d,e),y:lerp(fy,Math.sin(a)*d,e),z:z*e,u:fx/w+.5,v:fy/h+.5})}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,d=a+N+1,e=d+1;if((i+j)%2)T.push([a,b,d],[b,e,d]);else T.push([a,b,e],[a,e,d])}
 const high=t=>V[t[0]].z+V[t[1]].z+V[t[2]].z;T.sort((a,b)=>high(a)-high(b));
 for(let i=0;i<N;i++)rim.push(i);for(let j=0;j<N;j++)rim.push(j*(N+1)+N);for(let i=N;i>0;i--)rim.push(N*(N+1)+i);for(let j=N;j>0;j--)rim.push(j*(N+1));
 return{V,T,rim}}

// Draw it, skinned with the picture img of the whole sheet. Flat cel tones, light from the upper left.
export function drawWad(c,img,{V,T,rim},k,paper){
 const out=rim.map(i=>[V[i].x,V[i].y]),show=Math.min(1,k*2.2);
 line(c,out,WHITE,10,true);
 c.save();path(c,out);c.clip();fill(c,out,paper);        // nothing pokes outside the silhouette
 for(const t of T){const[A,B,C]=t.map(i=>V[i]),[a,b,d]=t.map(i=>[V[i].u*img.width,V[i].v*img.height]),
   den=(b[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(b[1]-a[1]);if(!den)continue;
  const m0=((B.x-A.x)*(d[1]-a[1])-(C.x-A.x)*(b[1]-a[1]))/den,m2=((C.x-A.x)*(b[0]-a[0])-(B.x-A.x)*(d[0]-a[0]))/den,
   m1=((B.y-A.y)*(d[1]-a[1])-(C.y-A.y)*(b[1]-a[1]))/den,m3=((C.y-A.y)*(b[0]-a[0])-(B.y-A.y)*(d[0]-a[0]))/den,
   mx=(A.x+B.x+C.x)/3,my=(A.y+B.y+C.y)/3,big=[A,B,C].map(p=>{const l=Math.hypot(p.x-mx,p.y-my)||1;return[p.x+(p.x-mx)/l,p.y+(p.y-my)/l]});
  // a triangle turned over shows the blank back of the paper
  if(m0*m3-m1*m2>0){c.save();path(c,big);c.clip();c.transform(m0,m1,m2,m3,A.x-m0*a[0]-m2*a[1],A.y-m1*a[0]-m3*a[1]);c.drawImage(img,0,0);c.restore()}
  else fill(c,big,paper);
  const ux=B.x-A.x,uy=B.y-A.y,uz=B.z-A.z,vx=C.x-A.x,vy=C.y-A.y,vz=C.z-A.z,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,
   lit=Math.sign(nz||1)*(nx*-.5+ny*-.62+nz*.6)/(Math.hypot(nx,ny,nz)||1);
  if(show>.05){c.globalAlpha=show;
   if(lit>.84)fill(c,big,'rgba(255,255,255,.85)');else if(lit<=.56)fill(c,big,lit>.26?'rgba(51,35,26,.2)':'rgba(51,35,26,.46)');
   line(c,[[A.x,A.y],[B.x,B.y],[C.x,C.y]],'rgba(51,35,26,.45)',1.3);c.globalAlpha=1}}
 c.restore();
 // a few deep creases bite in from the edge
 const deep=seg(k,.55,.95);
 if(deep){c.globalAlpha=deep;for(const[i,turn]of[[1,.6],[4,-.35],[7,-.55],[11,.5],[13,-.3],[17,.55]]){const[x,y]=out[i],co=Math.cos(turn),si=Math.sin(turn);
   line(c,[[x,y],[(x*co-y*si)*.66,(x*si+y*co)*.66],[x*.42,y*.3],[x*.14,y*.2]],ink,2.2)}c.globalAlpha=1}
 line(c,out,ink,3,true)}

/* ---------- the corridor ---------- */
// One-point perspective. The end wall has scale 1; each layer nearer the eye is r times bigger.
// at(x,v,q): x -1..1 across, v 0..1 ceiling to floor, q = scale (1/depth).
export function camera(W,H,by,S){
 const fp=Math.max(56,Math.min(by*.54,W*.35,S*.4)),vx=W/2,vy=by*.52,fw=fp*.68,ft=Math.min(vy*.72,fp*.66),fb=fp*.62,r=W<700?1.36:1.45,
  lv=x=>Math.log(x)/Math.log(r),uw=lv((W/2+30)/fw),um=Math.ceil(Math.max(uw,lv((H-vy+30)/fb),lv((vy+30)/ft))),
  at=(x,v,q=1)=>[vx+x*fw*q,vy+(v*(ft+fb)-ft)*q];
 // a patch of wall, floor or ceiling between layers u0 and u1: m(s,t) with s left to right, t top to bottom
 const panel=(f,u0,u1)=>{const a=r**-u0,b=r**-u1;return f=='L'?(s,t)=>at(-1,t,1/lerp(b,a,s)):f=='R'?(s,t)=>at(1,t,1/lerp(a,b,s)):f=='F'?(s,t)=>at(s*2-1,1,1/lerp(a,b,t)):(s,t)=>at(s*2-1,0,1/lerp(b,a,t))};
 return{W,H,by,fp,vx,vy,fw,ft,fb,r,uw,um,at,panel,lw:q=>clamp(.85*q,.8,4)}}

const quad=(P,s0,t0,s1,t1)=>[P(s0,t0),P(s1,t0),P(s1,t1),P(s0,t1)];
const on=(P,pts)=>pts.map(p=>P(p[0],p[1]));
// how much to stretch t so a circle of radius s stays round on this patch
const aspect=P=>{const a=P(0,.5),b=P(1,.5),d=P(.5,0),e=P(.5,1);return Math.hypot(b[0]-a[0],b[1]-a[1])/(Math.hypot(e[0]-d[0],e[1]-d[1])||1)};
const disc=(P,s,t,r,n=14)=>on(P,oval(s,t,r,r*aspect(P),n));
function write(c,P,str,s0,t0,s1,t1,col){const o=P(s0,t0),a=P(s1,t0),b=P(s0,t1);c.save();
 c.transform((a[0]-o[0])/100,(a[1]-o[1])/100,(b[0]-o[0])/40,(b[1]-o[1])/40,o[0],o[1]);penText(c,str,50,21,Math.min(36,96/(penWidth(str,1)||1)),{fill:col,align:'center'});c.restore()}
// pencil drawing centred on the patch, square whatever the wall's slant
function draw(c,P,name,s,t,size,col,w){const A=aspect(P);doodle(c,name,(u,v)=>P(s+(u-.5)*size,t+(v-.5)*size*A),col,w)}
function flats(c,cam,wall,floor,ceil,edge){const{W,H,at,r,um}=cam,q=r**um;
 c.fillStyle=wall;c.fillRect(-30,-30,W+60,H+60);
 fill(c,[at(-1,1,1),at(1,1,1),at(1,1,q),at(-1,1,q)],floor);fill(c,[at(-1,0,1),at(1,0,1),at(1,0,q),at(-1,0,q)],ceil);
 for(const x of[-1,1])for(const v of[0,1])line(c,[at(x,v,1),at(x,v,q)],edge,2.4)}

/* --- things standing on the floor: little cut-outs, drawn in units of their own size, base at 0,0 --- */
const stick=(c,s,pts,col,w)=>cut(c,pts.map(p=>[p[0]*s,p[1]*s]),col,w,0,w);
const rod=(c,s,pts,col,t,w)=>{const P=pts.map(p=>[p[0]*s,p[1]*s]);line(c,P,WHITE,t*s+w*4);line(c,P,ink,t*s+w*2);line(c,P,col,t*s)};
const PROPS={
 plant:(c,s,w)=>{for(const[x,y,a]of[[-.34,-.86,-.7],[0,-1.08,0],[.34,-.82,.7]]){c.save();c.translate(x*s,y*s);c.rotate(a);stick(c,s,oval(0,0,.19,.4,12),green,w);line(c,[[0,-.28*s],[0,.3*s]],greenD,w);c.restore()}
  stick(c,s,[[-.42,-.62],[.42,-.62],[.3,0],[-.3,0]],orange,w);stick(c,s,box(-.5,-.68,1,.16),orangeD,w)},
 ball:(c,s,w)=>{stick(c,s,oval(0,-.48,.48,.48,18),red,w);fill(c,oval(0,-.48*s,.17*s,.47*s,14),WHITE);line(c,oval(0,-.48*s,.48*s,.48*s,18),ink,w,true);fill(c,oval(-.22*s,-.7*s,.07*s,.1*s,8),WHITE)},
 bag:(c,s,w)=>{rod(c,s,oval(0,-.98,.22,.2,8,3.14159,TAU),redD,.09,w);stick(c,s,[[-.46,0],[-.48,-.66],[-.3,-.98],[.3,-.98],[.48,-.66],[.46,0]],red,w);stick(c,s,box(-.3,-.46,.6,.4),redD,w);stick(c,s,box(-.07,-.52,.14,.14),yellow,w)},
 chest:(c,s,w)=>{for(const[x,y]of[[-.32,-.66],[0,-.74],[.3,-.66],[-.12,-.62],[.16,-.6]])stick(c,s,oval(x,y,.14,.13,8),yellow,w*.7);
  stick(c,s,[[-.66,-.56],[-.56,-1.02],[.56,-1.02],[.66,-.56],[.5,-.82],[-.5,-.82]],orangeD,w);stick(c,s,box(-.66,-.56,1.32,.56),orange,w);
  for(const x of[-.5,.38])stick(c,s,box(x,-.56,.12,.56),yellowD,w*.7);stick(c,s,box(-.11,-.46,.22,.22),yellow,w*.7)},
 anchor:(c,s,w)=>{rod(c,s,[[0,-1.1],[0,-.08]],greyD,.13,w);rod(c,s,[[-.3,-.86],[.3,-.86]],greyD,.1,w);rod(c,s,oval(0,-.42,.48,.4,10,.25,2.89),greyD,.13,w);
  rod(c,s,oval(0,-1.24,.13,.13,9,0,TAU),greyD,.07,w);for(const d of[-1,1])stick(c,s,[[d*.34,-.34],[d*.62,-.54],[d*.6,-.2]],grey,w)},
 shell:(c,s,w)=>{stick(c,s,[[-.16,0],...oval(0,-.34,.62,.6,11,2.75,6.67).map((p,i)=>[p[0]*(i%2?1.04:.93),p[1]]),[.16,0]],pink,w);
  for(const x of[-.42,-.21,0,.21,.42])line(c,[[x*s*.25,-.06*s],[x*s,(-.82+x*x)*s]],pinkD,w*1.2)},
 roll:(c,s,w)=>{stick(c,s,oval(0,-.5,.52,.5,18),gold,w);stick(c,s,oval(0,-.5,.22,.21,12),cream,w);line(c,oval(0,-.5*s,.38*s,.36*s,10,3.5,5),WHITE,w*1.6);stick(c,s,[[.3,-.1],[.86,-.02],[.8,.06],[.22,.02]],gold,w*.8)},
 crayons:(c,s,w)=>{for(const[x,h,col,dk]of[[-.34,.92,red,redD],[0,1.12,sky,skyD],[.34,.8,green,greenD]]){stick(c,s,[[x-.14,0],[x-.14,-h+.26],[x,-h],[x+.14,-h+.26],[x+.14,0]],col,w);stick(c,s,box(x-.14,-h*.55,.28,h*.28),dk,w*.7)}},
 cup:(c,s,w)=>{rod(c,s,[[.04,-.7],[.2,-1.28],[.46,-1.36]],pink,.08,w);stick(c,s,[[-.42,-.94],[.42,-.94],[.3,0],[-.3,0]],WHITE,w);stick(c,s,[[-.37,-.62],[.37,-.62],[.33,-.3],[-.33,-.3]],sky,w);stick(c,s,box(-.48,-1.02,.96,.11),WHITE,w)},
 cat:(c,s,w)=>{rod(c,s,[[.5,-.16],[.82,-.2],[.86,-.44],[.7,-.5]],orange,.14,w);stick(c,s,oval(.08,-.3,.6,.31,18),orange,w);for(const x of[.08,.26,.44])line(c,[[x*s,-.57*s],[(x-.05)*s,-.4*s]],orangeD,w*1.8);
  stick(c,s,[[-.76,-.56],[-.7,-.86],[-.5,-.68],[-.3,-.86],[-.22,-.56],[-.3,-.26],[-.68,-.26]],orange,w);for(const x of[-.63,-.35])line(c,oval(x*s,-.5*s,.08*s,.05*s,6,.2,2.9),ink,w);fill(c,oval(-.49*s,-.4*s,.05*s,.035*s,6),pink)},
 teddy:(c,s,w)=>{for(const x of[-.3,.3])stick(c,s,oval(x,-1.04,.16,.16,9),goldD,w);stick(c,s,oval(0,-.36,.4,.36,14),goldD,w);for(const x of[-.34,.34])stick(c,s,oval(x,-.1,.19,.13,9),goldD,w);
  stick(c,s,oval(0,-.82,.36,.31,14),goldD,w);stick(c,s,oval(0,-.73,.17,.13,9),cream,w*.7);fill(c,oval(0,-.77*s,.06*s,.045*s,6),ink);for(const x of[-.15,.15])fill(c,oval(x*s,-.9*s,.04*s,.05*s,6),ink);stick(c,s,oval(0,-.3,.2,.2,9),cream,w*.7)},
 books:(c,s,w)=>{for(const[x,y,a,col]of[[-.55,-.26,1.1,lilac],[-.45,-.48,.96,red],[-.5,-.68,.9,mint]])stick(c,s,box(x,y,a,.22),col,w);stick(c,s,[[-.12,-.7],[-.18,-1.02],[.22,-1.02],[.16,-.7]],pink,w)}};
function prop(c,cam,u,side,name){
 if(u<.2||u>cam.uw+.6)return;
 const q=cam.r**u,[x,y]=cam.at(side*.84,1,q),s=Math.min(cam.fw*.165*q,cam.fp*.45),w=clamp(.6*q,.9,3);
 fill(c,oval(x,y,s*.72,s*.17),SHADE);c.save();c.translate(x,y);c.lineJoin=c.lineCap='round';PROPS[name](c,s,w);c.restore()}
const props=(c,cam,u,m,names)=>{prop(c,cam,u+.24,-1,names[m]);prop(c,cam,u+.24,1,names[(m+1)%3])};

/* --- 1. the sunny school hallway --- */
const METAL=[[sky,skyD],[red,redD],[green,greenD],[orange,orangeD],[lilac,lilacD],[pink,pinkD]];
function lockers(c,P,w,k){
 for(let i=0;i<2;i++){const s=.05+i*.46,e=s+.43,[col,dk]=METAL[(k*2+i)%6];
  cut(c,quad(P,s,.27,e,.97),col,w,SHADE);fill(c,quad(P,e-.1,.28,e-.02,.96),dk);
  for(let j=0;j<3;j++)line(c,[P(s+.08,.32+j*.028),P(e-.15,.32+j*.028)],ink,w*.8);
  cut(c,quad(P,e-.17,.6,e-.11,.67),WHITE,w*.6);
  if((i+k)%2)cut(c,on(P,star(s+.18,.5,.12,.055).map(p=>[p[0],.5+(p[1]-.5)*aspect(P)])),yellow,w*.7,0,w);
  else cut(c,quad(P,s+.08,.47,s+.3,.53),cream,w*.6)}}
function door(c,P,w,k){
 const[col,dk]=k%2?[orange,orangeD]:[green,greenD];
 cut(c,quad(P,.08,.19,.92,.99),cream,w,SHADE);cut(c,quad(P,.16,.215,.84,.985),col,w*.8);fill(c,quad(P,.72,.23,.82,.975),dk);
 const A=aspect(P),R=.21;cut(c,disc(P,.5,.42,R),sky,w,0,w*1.2);
 line(c,[P(.5,.42-R*A),P(.5,.42+R*A)],ink,w);line(c,[P(.5-R,.42),P(.5+R,.42)],ink,w);
 line(c,[P(.37,.42-R*A*.2),P(.45,.42-R*A*.6)],WHITE,w*1.6);
 line(c,quad(P,.27,.66,.73,.9),ink,w*.8,true);
 cut(c,disc(P,.74,.58,.055,10),yellow,w*.8);
 cut(c,quad(P,.2,.235,.8,.31),cream,w*.7);write(c,P,['ART','MUSIC','CLASS 3','SCIENCE'][k%4],.22,.24,.78,.305,ink)}
function pinboard(c,P,w,k){
 cut(c,quad(P,.05,.19,.95,.6),orangeD,w,SHADE);cut(c,quad(P,.1,.215,.9,.575),gold,w*.6);
 [[.13,.235],[.52,.25],[.15,.41],[.53,.42]].forEach(([s,t],i)=>{const tilt=(i%2?.008:-.008);
  cut(c,[P(s,t+tilt),P(s+.34,t-tilt),P(s+.34,t+.135-tilt),P(s,t+.135+tilt)],WHITE,w*.6,SHADE);
  draw(c,P,NAMES[(k*4+i*3+1)%NAMES.length],s+.17,t+.072,.24,[ink,redD,skyD,greenD][i],w*.7);
  cut(c,disc(P,s+.17,t+.008,.03,8),[red,sky,green,pink][(i+k)%4],w*.6)});
 cut(c,quad(P,.06,.74,.94,.785),orange,w,SHADE);for(const s of[.14,.86])line(c,[P(s,.79),P(s,.965)],ink,w*1.8);
 [[red,.2,.69],[sky,.3,.705],[green,.4,.675]].forEach(([col,s,t])=>cut(c,quad(P,s,t,s+.085,.74),col,w*.7))}
const WALL=[lockers,door,pinboard];
const school={
 sh:mintD,
 shell(c,cam){flats(c,cam,cream,mint,THEMES[0].paper,ink)},
 end(c,cam){const{vx,vy,fw,ft,fb}=cam,x=vx-fw,y=vy-ft,w=fw*2,h=ft+fb;
  cut(c,box(x,y,w,h),cream,2);
  const wx=x+w*.07,wy=y+h*.09,ww=w*.86,wh=h*.73;
  cut(c,box(wx-3,wy-3,ww+6,wh+6),WHITE,1.6);cut(c,box(wx,wy,ww,wh),sky,1.6);
  c.save();path(c,box(wx,wy,ww,wh));c.clip();
  cut(c,star(wx+ww*.85,wy+wh*.2,fw*.19,fw*.13,12),yellow,1.4);
  for(const[a,b]of[[.2,.18],[.62,.52]])for(const[d,e,r]of[[-.07,.02,.07],[0,-.02,.095],[.08,.02,.07]])fill(c,oval(wx+ww*(a+d),wy+wh*(b+e),ww*r,ww*r*.7),WHITE);
  cut(c,oval(wx+ww*.2,wy+wh*1.06,ww*.5,wh*.36),green,1.6);cut(c,oval(wx+ww*.82,wy+wh*1.1,ww*.52,wh*.32),greenD,1.6);
  c.restore();
  line(c,[[vx,wy],[vx,wy+wh]],ink,5);line(c,[[vx,wy],[vx,wy+wh]],WHITE,2.6);line(c,[[wx,wy+wh*.55],[wx+ww,wy+wh*.55]],ink,5);line(c,[[wx,wy+wh*.55],[wx+ww,wy+wh*.55]],WHITE,2.6);
  cut(c,box(x,y+h*.86,w,h*.14),gold,1.6);
  for(const d of[-1,1]){const px=vx+d*fw*.78,py=y+h;for(const[a,b]of[[-.5,.8],[0,1],[.55,.75]])cut(c,oval(px+a*fw*.12,py-fw*.2*b-fw*.08,fw*.07,fw*.12),green,1.2);cut(c,[[px-fw*.11,py-fw*.14],[px+fw*.11,py-fw*.14],[px+fw*.08,py],[px-fw*.08,py]],orange,1.4)}},
 seg(c,cam,m,u0,u1,u){const{panel,r,lw,uw}=cam,w=lw(r**u1),F=panel('F',u0,u1),C=panel('C',u0,u1);
  for(let i=0;i<4;i++)for(let k=0;k<2;k++)if((i+k)%2)fill(c,quad(F,i/4,k/2,(i+1)/4,(k+1)/2),mintD);
  line(c,[F(0,0),F(1,0)],FAINT,w*.6);
  cut(c,quad(C,.36,.22,.64,.72),yellow,w*.8,gold);line(c,[C(.42,.47),C(.58,.47)],WHITE,w*1.5);
  line(c,[C(0,0),C(1,0)],gold,w*2.5);
  if(u0>=uw)return;
  for(const f of['L','R']){const P=panel(f,u0,u1),k=(m+(f=='R'?1:0))%3;
   fill(c,quad(P,0,.62,1,1),gold);fill(c,quad(P,0,.1,1,.145),sky);
   line(c,[P(0,.62),P(1,.62)],ink,w*.8);line(c,[P(0,.1),P(1,.1)],ink,w*.6);line(c,[P(0,.145),P(1,.145)],ink,w*.6);
   fill(c,quad(P,0,.955,1,1),orange);
   line(c,[P(0,0),P(0,1)],FAINT,w);
   WALL[k](c,P,w,m+(f=='R'?3:0))}
  props(c,cam,u,m,['plant','ball','bag'])},
 bits(c,cam,p,now){const{at,r,uw,W}=cam,t=settings.calm?0:now;
  for(let u=(p%1+1)%1+1;u<uw+1.5;u++){const q=r**(u-.5),sway=Math.sin(t/900+third(u-p)*2)*.012,v=x=>-.01+(.055+sway)*(1-x*x),w=clamp(.6*q,.8,2.4);
   line(c,Array.from({length:13},(_,i)=>{const x=i/6-1;return at(x,v(x),q)}),ink,w);
   for(let i=0;i<11;i++){const x=-.85+i*.17;cut(c,[at(x-.046,v(x-.046),q),at(x+.046,v(x+.046),q),at(x+sway*2,v(x)+.05,q)],[red,yellow,sky,green,pink][i%5],w)}}
  const a=(t/11000)%1;if(a<.5&&t){const x=W+60-(W+120)*a*2,y=cam.vy*(.55+.25*Math.sin(a*14)),s=Math.max(11,cam.fw*.14),d=Math.cos(a*14)*.3;
   c.save();c.translate(x,y);c.rotate(d);cut(c,[[-s,0],[s*.9,-s*.55],[s*.35,0],[s*.9,s*.3]],WHITE,1.6,SHADE);line(c,[[-s,0],[s*.35,0]],ink,1.2);
   for(let i=1;i<4;i++)line(c,[[s*(1+i*.6),Math.sin(i*2+a*30)*3],[s*(1.25+i*.6),Math.sin(i*2.5+a*30)*3]],FAINT,1.6);c.restore()}}};

/* --- 2. the glass tunnel under the sea --- */
function branch(c,x,y,h,col,R){const segs=[],grow=(x,y,a,l,d)=>{const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;segs.push([[x,y],[x2,y2],d]);if(d)for(const s of[-1,1])grow(x2,y2,a+s*(.45+R()*.3),l*.72,d-1)};
 grow(x,y,-1.5708+(R()-.5)*.3,h*.42,2);
 for(const[pad,cl]of[[4.5,WHITE],[2,ink],[0,col]])for(const[a,b,d]of segs){const w=h*(.07+d*.03);if(cl==WHITE)line(c,[a,b],cl,w+pad*2);else line(c,[a,b],cl,w+pad*2)}}
function weed(c,x,y,h,col,R){const p=R()*6,L=Array.from({length:12},(_,i)=>[x+Math.sin(p+i*.75)*h*.09*(i/6),y-i/11*h]),w=Math.max(4,h*.09);
 line(c,L,WHITE,w+7);line(c,L,ink,w+3);line(c,L,col,w)}
function fan(c,x,y,r,col,dk){const pts=[[x,y],...oval(x,y,r,r,14,3.45,5.97).map((p,i)=>[p[0],p[1]-(i%2)*r*.09])];cut(c,pts,col,2,0,3);
 for(let i=0;i<6;i++){const a=3.65+i*.42;line(c,[[x,y],[x+Math.cos(a)*r*.82,y+Math.sin(a)*r*.82]],dk,2.2)}}
function tubes(c,x,y,h,col,dk){for(const[d,k]of[[-.3,.7],[.28,.55],[0,1]]){const w=h*.22,cx=x+d*h*.8,ty=y-h*k;
 cut(c,[[cx-w/2,y],[cx-w*.62,ty],[cx+w*.62,ty],[cx+w/2,y]],col,2,0,3);cut(c,oval(cx,ty,w*.62,w*.26),dk,2)}}
function reef(c,x,y,s,flip,R){
 weed(c,x-flip*s*.45,y,s*1.25,greenD,R);weed(c,x+flip*s*.5,y,s*.85,green,R);
 if(R()<.5)fan(c,x+flip*s*.12,y-s*.05,s*.62,lilac,lilacD);else tubes(c,x+flip*s*.15,y,s*.8,yellow,orange);
 branch(c,x-flip*s*.12,y,s*.95,R()<.5?pink:orange,R);
 cut(c,[...oval(x,y+s*.06,s*.58,s*.3,12,3.14159,TAU)],grey,2,0,3);fill(c,oval(x+s*.2,y-s*.03,s*.2,s*.08),greyD);
 cut(c,star(x-flip*s*.3,y-s*.02,s*.15,s*.07,5,R()*6),red,1.6,0,2.5)}
function fish(c,x,y,s,dir,col,dk){c.save();c.translate(x,y);c.scale(dir,1);
 cut(c,[[-s*.6,0],[-s*1.2,-s*.55],[-s*1.05,0],[-s*1.2,s*.55]],dk,1.6,0,2.4);
 cut(c,oval(0,0,s*.85,s*.55,14),col,1.8,0,2.4);
 line(c,[[-s*.1,-s*.45],[-s*.25,0],[-s*.1,s*.45]],dk,s*.16);
 cut(c,oval(s*.42,-s*.1,s*.2,s*.2,8),WHITE,1);fill(c,oval(s*.48,-s*.09,s*.09,s*.09,6),ink);c.restore()}
function whale(c,x,y,s,t){c.save();c.translate(x,y);const tail=Math.sin(t/600)*s*.12;
 cut(c,[[-s*.8,0],[-s*1.35,-s*.45+tail],[-s*1.15,-s*.05+tail*.5],[-s*1.4,s*.2+tail],[-s*.75,s*.18]],skyD,2,SHADE,3);
 cut(c,[...oval(0,0,s,s*.56,20,3.14159,TAU),...oval(0,0,s,s*.46,14,0,3.14159)],skyD,2,SHADE,3);
 fill(c,[[s*.97,s*.08],...oval(0,.05*s,s*.92,s*.39,14,.15,2.9),[-s*.7,s*.1]],mint);
 for(const k of[.2,.29])line(c,oval(0,.02*s,s*(.92-k*.4),s*(.39-k*.3)+s*.06,10,.5,2.2),mintD,1.6);
 line(c,oval(s*.56,-s*.14,s*.1,s*.08,7,3.5,5.9),ink,2.2);fill(c,oval(s*.66,s*.01,s*.09,s*.05,8),pink);line(c,oval(s*.74,s*.02,s*.2,s*.1,8,.6,2.3),ink,1.8);
 for(const d of[-1,0,1])line(c,[[s*.2,-s*.58],[s*.2+d*s*.22,-s*.86-(d?0:s*.08)],[s*.2+d*s*.3,-s*.72]],WHITE,3.4);c.restore()}
const ARCH=[[-1,1],...oval(-.4,.5,.6,.5,8,3.14159,4.71239),...oval(.4,.5,.6,.5,8,4.71239,TAU),[1,1]];
function rib(c,cam,q,w,col){const pts=ARCH.map(p=>cam.at(p[0],p[1],q));
 line(c,pts,SHADE,w*7+5);line(c,pts,ink,w*7+3);line(c,pts,col,w*7);line(c,ARCH.map(p=>cam.at(p[0]*.975,.02+p[1]*.98,q)),WHITE,w*1.6);
 for(const i of[1,4,7,9,11,14,17]){const[x,y]=pts[i];cut(c,oval(x,y,w*1.5,w*1.5,8),grey,Math.max(.8,w*.5))}}
const sea={
 sh:skyD,under:true,
 shell(c,cam){const{W,H,vx,vy,fw,fb}=cam,R=rng(11),k=fw/92;
  c.fillStyle=sky;c.fillRect(-30,-30,W+60,H+60);
  for(let i=0;i<Math.ceil(W/170);i++){const x=(i+R())*170;fill(c,[[x,-30],[x+36*k,-30],[x-50,H*.75],[x-130,H*.75]],'rgba(255,255,255,.13)')}
  for(let y=10,j=0;j<2;y+=13,j++)for(let x=(j*23)-20;x<W+20;x+=46)line(c,oval(x,y,18,6,8,.3,2.84),'rgba(255,255,255,.6)',2.5);
  const ridge=(y,a,col,f)=>{const p=[];for(let x=-30;x<=W+40;x+=22)p.push([x,y+Math.sin(x*f)*a+Math.sin(x*f*2.7+2)*a*.5]);fill(c,[...p,[W+40,H+30],[-30,H+30]],col);line(c,p,'rgba(51,35,26,.4)',1.6)};
  ridge(vy+fb*.35,fb*.22,'#2ba2d3',.021);ridge(vy+fb*1.05,fb*.16,skyD,.033);
  for(let i=0;i<14;i++){const x=R()*W,y=R()*vy*1.3,s=(3+R()*4)*k,d=R()<.5?-1:1;fill(c,[[x-s*d*1.9,y-s*.6],[x-s*d,y],[x-s*d*1.9,y+s*.6]],skyD);fill(c,oval(x,y,s*1.2,s*.65,10),skyD)}
  for(let x=10;x<W;x+=58+R()*50)weed(c,x,vy+fb*(1.5+R()),(30+R()*50)*k,greenD,R);
  ridge(vy+fb*2.3,fb*.14,gold,.026);
  for(let i=0;i<W/45;i++){const x=R()*W,y=vy+fb*2.6+R()*(H-vy-fb*2.6),a=(9+R()*16)*k;line(c,oval(x,y,a,a*.28,8,3.5,5.9),goldD,1.8);if(i%5==0)cut(c,star(x,y+14,7*k,3*k,5,R()*6),orange,1.2,0,2)}
  for(let i=0;i<W/9;i++)fill(c,oval(R()*W,vy+fb*2.5+R()*(H-vy-fb*2.5),1+R()*2,1+R(),6),goldD);
  for(const d of[-1,1])for(const[ax,ay,s]of[[1.5,1.55,.66],[4.4,3.4,1.1],[6.4,1.9,.8],[2.7,5,1.2],[5.6,6,1.4]]){const x=vx+d*fw*ax,y=vy+fb*ay;if(x>-40&&x<W+40&&y<H+30)reef(c,x,y,fw*s,d,R)}},
 end(c,cam){const{vx,vy,fw,ft,fb}=cam,h=ft+fb,pts=[[-1,1],...oval(-.55,.34,.45,.34,6,3.14159,4.71239),...oval(.55,.34,.45,.34,6,4.71239,TAU),[1,1]].map(p=>cam.at(p[0],p[1]));
  fill(c,pts,'rgba(31,134,186,.45)');line(c,pts,ink,13,true);line(c,pts,mintD,9,true);line(c,pts,WHITE,1.5,true);
  for(let i=0;i<pts.length;i+=2){const[x,y]=pts[i];cut(c,oval(x,y,2.4,2.4,8),grey,1)}
  cut(c,box(vx-fw*1.04,vy+fb-h*.04,fw*2.08,h*.08),mintD,2)},
 seg(c,cam,m,u0,u1,u){const{panel,r,lw,uw,at}=cam,w=lw(r**u1),F=panel('F',u0,u1);
  fill(c,quad(F,0,0,1,1),m%2?mint:'#d5f4ea');
  for(let i=1;i<8;i++)line(c,[F(i/8,0),F(i/8,1)],mintD,w*.55);for(const t of[.33,.66])line(c,[F(0,t),F(1,t)],mintD,w*.55);
  fill(c,quad(F,.28,0,.72,1),'rgba(255,255,255,.55)');line(c,[F(.28,0),F(.28,1)],ink,w*.8);line(c,[F(.72,0),F(.72,1)],ink,w*.8);
  line(c,[F(0,0),F(1,0)],ink,w);
  for(const s of[.06,.94])for(const t of[.2,.8]){const[x,y]=F(s,t);cut(c,oval(x,y,w*1.3,w*.8,8),grey,w*.4)}
  if(u0<uw)for(const x of[-1,1]){const P=panel(x<0?'L':'R',u0,u1);
   line(c,[P(.18,.36),P(.62,.2)],'rgba(255,255,255,.65)',w*3);line(c,[P(.3,.42),P(.55,.33)],'rgba(255,255,255,.65)',w*1.4);
   for(const v of[.52,.985]){const L=[P(0,v),P(1,v)];line(c,L,ink,w*3.2);line(c,L,v<.9?mint:grey,w*2)}}
  if(u>.05)rib(c,cam,r**u,lw(r**u),mint);
  props(c,cam,u,m,['chest','anchor','shell'])},
 life(c,cam,now){const{W,vy,H}=cam,t=settings.calm?0:now,k=clamp(cam.fw/92,1,1.4);
  whale(c,((t*.008+W*.62)%(W+260))-130,vy*.3+Math.sin(t/1900)*6,cam.fw*.42,t);
  const cols=[[orange,orangeD],[yellow,yellowD],[pink,pinkD],[red,redD],[lilac,lilacD],[green,greenD]];
  for(let i=0;i<8;i++){const dir=i%2?1:-1,span=W+160,x=(((t*(.014+.007*(i%3))*dir+i*197)%span)+span)%span-80,y=vy*(.22+.3*(i%5))+Math.sin(t/600+i)*5;
   fish(c,x,y,(10+(i%3)*4.5)*k,dir,...cols[i%6])}
  c.strokeStyle=WHITE;c.lineWidth=1.8;
  for(let i=0;i<14;i++){const side=i%2?1:-1,x=cam.vx+side*cam.fw*(1.25+(i%5)*.75)+Math.sin(t/400+i)*4,y=(((H*.85-t*(.022+.006*(i%3))-i*83)%H)+H)%H;
   c.beginPath();c.arc(x,y,2+(i%4)*1.5,0,TAU);c.stroke()}},
 bits(){}};

/* --- 3. the cardboard-box tunnel --- */
const CARD=THEMES[2],C2=CARD.line,C3=CARD.margin,C1=CARD.paper;
function wavy(c,a,b,col,w,n=14,amp=3){const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d*amp,ny=(b[0]-a[0])/d*amp;
 line(c,Array.from({length:n+1},(_,i)=>[lerp(a[0],b[0],i/n)+(i%2?nx:-nx),lerp(a[1],b[1],i/n)+(i%2?ny:-ny)]),col,w)}
function thisWayUp(c,P,w){for(const s of[.18,.56]){line(c,on(P,[[s,.4],[s+.13,.28],[s+.26,.4],[s+.18,.4],[s+.18,.52],[s+.08,.52],[s+.08,.4]]),redD,w*1.8,true)}
 line(c,[P(.16,.555),P(.84,.555)],redD,w*2.2);write(c,P,'THIS WAY UP',.06,.57,.94,.67,redD);
 cut(c,quad(P,.14,.74,.86,.9),cream,w*.7,SHADE);draw(c,P,'fish',.5,.82,.45,ink,w*.9)}
function shipping(c,P,w){cut(c,quad(P,.08,.24,.92,.56),WHITE,w,SHADE);
 write(c,P,'TO: YOU!',.14,.26,.8,.34,ink);for(const t of[.37,.405,.44])line(c,[P(.16,t),P(.7,t)],greyD,w*.8);
 for(let i=0;i<13;i++)fill(c,quad(P,.16+i*.051,.47,.16+i*.051+(i%3?.018:.032),.535),ink);
 cut(c,quad(P,.66,.265,.86,.335),sky,w*.7);draw(c,P,'star',.76,.3,.15,WHITE,w);
 draw(c,P,'sun',.35,.72,.5,orangeD,w*1.4);draw(c,P,'house',.68,.82,.4,skyD,w*1.4)}
function fragile(c,P,w){cut(c,quad(P,.1,.22,.9,.62),cream,w*.8,SHADE);
 line(c,on(P,[[.34,.27],[.37,.39],[.46,.43],[.54,.43],[.63,.39],[.66,.27],[.34,.27]]),redD,w*1.8,true);
 line(c,[P(.5,.43),P(.5,.5)],redD,w*1.8);line(c,[P(.38,.505),P(.62,.505)],redD,w*1.8);line(c,on(P,[[.5,.28],[.45,.32],[.54,.35],[.48,.39]]),redD,w);
 write(c,P,'FRAGILE',.12,.52,.88,.61,redD);
 draw(c,P,'cat',.45,.76,.55,ink,w*1.3);draw(c,P,'heart',.8,.7,.22,red,w*1.3)}
const PRINT=[thisWayUp,shipping,fragile];
// a box flap hinged on the wall: ink only (a white rim made these read as frames), with a ragged corrugated tip
function flap(c,cam,q,w,pts,col){const[h0,t0,t1,h1]=pts.map(p=>cam.at(p[0],p[1],q)),n=14,
  tip=Array.from({length:n+1},(_,i)=>{const x=lerp(t0[0],t1[0],i/n),y=lerp(t0[1],t1[1],i/n),o=(i%2)*w*2.2,hx=(h0[0]+h1[0])/2-(t0[0]+t1[0])/2,hy=(h0[1]+h1[1])/2-(t0[1]+t1[1])/2,d=Math.hypot(hx,hy)||1;return[x+hx/d*o,y+hy/d*o]});
 const P=[h0,...tip,h1],in_=(p,o,k)=>[lerp(p[0],o[0],k),lerp(p[1],o[1],k)];
 cut(c,P,col,w,'rgba(51,35,26,.22)');
 fill(c,[t0,t1,in_(t1,h1,.3),in_(t0,h0,.3)],'rgba(51,35,26,.1)');wavy(c,in_(t0,h0,.2),in_(t1,h1,.2),C1,w*.9,20,w*1.4);
 c.setLineDash([w*4,w*3]);line(c,[in_(h0,t0,.18),in_(h1,t1,.18)],C3,w);c.setLineDash([])}
const cardboard={
 sh:C3,
 shell(c,cam){flats(c,cam,C1,C2,C2,ink)},
 end(c,cam){const{vx,vy,fw,ft,fb}=cam,x=vx-fw,y=vy-ft,w=fw*2,h=ft+fb;
  cut(c,box(x,y,w,h),C3,2.4);
  for(const[a,b]of[[[x,y],[x+w,y]],[[x,y+h],[x+w,y+h]]]){const d=a[1]<vy?1:-1;cut(c,[a,b,[b[0]-w*.09,b[1]+d*h*.14],[a[0]+w*.09,a[1]+d*h*.14]],C2,2);wavy(c,[a[0]+w*.1,a[1]+d*h*.1],[b[0]-w*.1,b[1]+d*h*.1],C3,1.2,24,2)}
  for(const d of[-1,1]){const a=vx+d*fw;cut(c,[[a,y],[a-d*w*.11,y+h*.12],[a-d*w*.11,y+h*.88],[a,y+h]],C1,2)}
  c.save();c.globalAlpha=.85;fill(c,box(vx-w*.09,y,w*.18,h),cream);c.restore();line(c,[[vx-w*.09,y],[vx-w*.09,y+h]],FAINT,1);line(c,[[vx+w*.09,y],[vx+w*.09,y+h]],FAINT,1)},
 seg(c,cam,m,u0,u1,u){const{panel,r,lw,uw}=cam,w=lw(r**u1),F=panel('F',u0,u1),C=panel('C',u0,u1);
  if(m%2){fill(c,quad(F,0,0,1,1),'#dbb785');fill(c,quad(C,0,0,1,1),'#dbb785')}
  for(const P of[F,C]){const tp=[P(.39,0),P(.61,0),P(.61,.93),P(.57,1),P(.53,.94),P(.49,1),P(.45,.95),P(.39,1)];c.globalAlpha=.9;fill(c,tp,cream);c.globalAlpha=1;line(c,tp,FAINT,1,true);line(c,[P(.43,0),P(.43,.9)],'rgba(255,255,255,.8)',w)}
  if(u0<uw)for(const f of['L','R']){const P=panel(f,u0,u1);
   if(m%2)fill(c,quad(P,0,0,1,1),'#dbb785');
   wavy(c,P(.07,0),P(.07,1),C3,w*.8,40,w);line(c,[P(0,0),P(0,1)],ink,w*.8);
   const clear=f=='L'?.33:.02;PRINT[(m+(f=='R'?1:0))%3](c,(s,t)=>P(clear+s*.65,t),w)}   // the next flap hides the near third
  if(u>.05){const q=r**u,z=lw(q),d=(m%2)*.025;
   for(const x of[-1,1])flap(c,cam,q,z,[[x,.1],[x*.9,.18+d],[x*.91,.8-d],[x,.9]],C2);
   flap(c,cam,q,z,[[-1,1],[-.86,.92],[.86,.92],[1,1]],C1);
   flap(c,cam,q,z,[[-1,0],[-.86,.115+d],[.86,.115-d*.5],[1,0]],m%2?C1:C2)}
  props(c,cam,u,m,['roll','crayons','cup'])},
 bits(c,cam,p,now){const{at,r,uw}=cam,t=settings.calm?0:now,col=[red,yellow,green,sky,pink],dk=[redD,yellowD,greenD,skyD,pinkD];
  for(let u=(p%1+1)%1+1;u<uw+1.5;u++){const q=r**u,w=clamp(.7*q,.8,3),n=third(u-p);
   const xs=Array.from({length:17},(_,i)=>-.82+i*.1025),sag=x=>.135+.06*Math.abs(Math.sin((x+.82)*5.75));
   line(c,xs.map(x=>at(x,sag(x),q)),ink,w);
   for(let i=1;i<17;i+=2){const x=xs[i],[a,b]=at(x,sag(x),q),s=clamp(3.2*q,3,11),k=(i>>1)+n,lit=!t||(Math.floor(t/500)+k)%3>0,h=k%5;
    cut(c,box(a-s*.28,b,s*.56,s*.45),greyD,w*.8);cut(c,oval(a,b+s*1.15,s*.62,s*.8,10),lit?col[h]:dk[h],w,0,lit?w:0);
    if(lit){fill(c,oval(a-s*.2,b+s*.9,s*.16,s*.24,8),WHITE);for(const d of[2.2,1.57,.94])line(c,[[a+Math.cos(d)*s*1.3,b+s*1.15+Math.sin(d)*s*1.45],[a+Math.cos(d)*s*1.75,b+s*1.15+Math.sin(d)*s*1.95]],col[h],w*1.2)}}}
  const[mx,my]=at(.55+.12*Math.sin(t/700),.3+.09*Math.sin(t/430),1.35),s=cam.fw*.07,f=Math.abs(Math.sin(t/70))*.7+.3;
  for(const d of[-1,1]){cut(c,oval(mx+d*s*.6*f,my-s*.15,s*.7*f,s*.55,10),cream,1.4);cut(c,oval(mx+d*s*.4*f,my+s*.4,s*.4*f,s*.35,8),C3,1.2)}
  cut(c,oval(mx,my+s*.05,s*.2,s*.6,10),goldD,1.2);
  const[sx,sy]=at(-.62,.19,1.35),len=cam.fw*(.42+.12*Math.sin(t/900));line(c,[[sx,sy],[sx,sy+len]],FAINT,1);
  for(const d of[-1,1])for(const a of[-.55,.05,.65])line(c,[[sx,sy+len],[sx+d*s*.9,sy+len+a*s-s*.35],[sx+d*s*1.25,sy+len+a*s+s*.2]],ink,1.4);
  cut(c,oval(sx,sy+len,s*.6,s*.55,10),ink,1);for(const d of[-1,1]){fill(c,oval(sx+d*s*.22,sy+len-s*.05,s*.17,s*.17,8),WHITE);fill(c,oval(sx+d*s*.22,sy+len,s*.08,s*.08,6),ink)}}};

/* --- 4. the starry night corridor --- */
const NT=THEMES[3],NAVY=NT.paper,MID=NT.line,PALE=NT.margin,DEEP=NT.shadow;
const spark=(c,x,y,r,col)=>fill(c,star(x,y,r,r*.28,4),col);
function moon(c,x,y,r,w=2){const pts=[...oval(x,y,r,r,18,.7,5.6),...oval(x+r*.62,y-r*.04,r*.78,r*.78,12,4.6,1.75)];cut(c,pts,yellow,w,0,w*1.2);
 line(c,oval(x-r*.55,y-r*.12,r*.14,r*.1,6,.2,2.9),ink,w*.8);fill(c,oval(x-r*.62,y+r*.2,r*.14,r*.09,8),pink);line(c,oval(x-r*.3,y+r*.38,r*.14,r*.1,6,.2,2.6),ink,w*.8)}
function window_(c,P,w,k){const A=aspect(P),top=.3,arc=(s0,s1,t)=>oval((s0+s1)/2,t,(s1-s0)/2,(s1-s0)/2*A,10,3.14159,TAU),
  shape=(s0,s1,t,b)=>on(P,[[s0,b],...arc(s0,s1,t),[s1,b]]);
 cut(c,shape(.12,.88,top,.64),cream,w,DEEP,w);
 cut(c,shape(.2,.8,top+.005,.62),yellow,w*.8);fill(c,quad(P,.2,.54,.8,.62),gold);
 line(c,[P(.5,top-.3*A),P(.5,.62)],ink,w*1.2);line(c,[P(.2,.45),P(.8,.45)],ink,w*1.2);
 if(k%2){const s=.66,t=.62;fill(c,[...disc(P,s,t-.035,.09)],ink);fill(c,on(P,[[s-.11,t],[s-.09,t-.055],[s+.09,t-.055],[s+.11,t]]),ink);for(const d of[-1,1])fill(c,on(P,[[s+d*.085,t-.05],[s+d*.075,t-.105],[s+d*.02,t-.07]]),ink)}
 for(const d of[0,1]){const s=d?.88:.12,e=d?.63:.37;cut(c,on(P,[[s,.25],[e,.25],[lerp(s,e,.35),.47],[e,.6],[s,.66]]),pink,w*.8);line(c,[P(s,.47),P(lerp(s,e,.4),.47)],pinkD,w*2)}
 cut(c,quad(P,.08,.64,.92,.675),cream,w*.8,DEEP);
 for(const[s,t]of[[.05,.3],[.96,.34],[.06,.55],[.95,.56],[.5,.2]])line(c,[P(s-(s<.5?.02:s>.5?-.02:0),t-.012),P(s+(s<.5?.02:s>.5?-.02:0),t+.012)],yellow,w*1.3)}
function moonDoor(c,P,w){cut(c,quad(P,.14,.25,.86,.99),PALE,w,DEEP);cut(c,quad(P,.21,.275,.79,.985),lilacD,w*.8);
 const A=aspect(P);cut(c,disc(P,.5,.43,.2),DEEP,w,0,w);line(c,on(P,[[.55,.43-.13*A],[.44,.43-.07*A],[.4,.43+.02*A],[.47,.43+.11*A],[.6,.43+.1*A],[.52,.43+.04*A],[.5,.43-.05*A],[.55,.43-.13*A]]),yellow,w*1.6);
 line(c,quad(P,.3,.66,.7,.9),lilac,w,true);cut(c,disc(P,.71,.59,.055,10),yellow,w*.7);
 cut(c,quad(P,.26,.285,.74,.335),cream,w*.6);write(c,P,'SHH...',.28,.285,.72,.335,ink)}
function gallery(c,P,w,k){
 [[.08,.24,.42,.2],[.55,.3,.37,.17],[.3,.48,.4,.15]].forEach(([s,t,a,h],i)=>{line(c,[P(s+a*.2,t),P(s+a/2,t-.05),P(s+a*.8,t)],PALE,w*.8);
  cut(c,quad(P,s,t,s+a,t+h),gold,w,DEEP);cut(c,quad(P,s+.035,t+.016,s+a-.035,t+h-.016),DEEP,w*.6);
  draw(c,P,NAMES[(k*3+i*4)%NAMES.length],s+a/2,t+h/2,a*.55,i%2?mint:WHITE,w*.9)});
 cut(c,quad(P,.08,.75,.92,.775),PALE,w,DEEP);
 [[red,.15,.09],[mint,.25,.07],[yellow,.33,.1],[pink,.44,.08]].forEach(([col,s,h])=>cut(c,quad(P,s,.75-h,s+.085,.75),col,w*.7));
 cut(c,on(P,[[.66,.75],[.63,.69],[.79,.69],[.76,.75]]),orange,w*.7);for(const d of[-.06,0,.06])line(c,[P(.71,.69),P(.71+d,.64)],green,w*1.8)}
const NIGHT=[window_,moonDoor,gallery];
const night={
 sh:DEEP,
 shell(c,cam){flats(c,cam,NAVY,MID,DEEP,PALE)},
 end(c,cam){const{vx,vy,fw,ft,fb}=cam,h=ft+fb,pts=[[-.95,1],...oval(0,.46,.95,.44,18,3.14159,TAU),[.95,1]].map(p=>cam.at(p[0],p[1]));
  cut(c,box(vx-fw,vy-ft,fw*2,h),MID,2);
  cut(c,pts,DEEP,2.4,0,4);
  c.save();path(c,pts);c.clip();const R=rng(5);for(let i=0;i<40;i++)spark(c,vx+(R()-.5)*fw*2,vy-ft+R()*h*.8,1+R()*3,i%3?WHITE:yellow);
  cut(c,oval(vx-fw*.5,vy+fb*1.1,fw*.8,fb*.45),NAVY,1.6);cut(c,oval(vx+fw*.6,vy+fb*1.15,fw*.8,fb*.4),MID,1.6);c.restore();
  line(c,pts,cream,3,true);
  moon(c,vx-fw*.66,vy-ft+h*.17,fw*.24,1.8);
  cut(c,box(vx-fw*1.02,vy+fb-h*.05,fw*2.04,h*.07),cream,2,DEEP)},
 seg(c,cam,m,u0,u1,u){const{panel,r,lw,uw}=cam,w=lw(r**u1),F=panel('F',u0,u1),C=panel('C',u0,u1),R=rng(m*97+3);
  for(let i=1;i<6;i++)line(c,[F(i/6,0),F(i/6,1)],NAVY,w);for(let i=0;i<6;i++){const t=(i*.37+m*.21)%1;line(c,[F(i/6,t),F((i+1)/6,t)],NAVY,w)}
  cut(c,quad(F,.29,0,.71,1),lilacD,0);
  for(const s of[.32,.68])line(c,Array.from({length:9},(_,i)=>F(s+(i%2?.025:-.025),i/8)),lilac,w*1.2);
  for(const s of[.29,.71])line(c,[F(s,0),F(s,1)],ink,w*.8);
  const[x,y]=F(.5,.5);cut(c,star(x,y,(F(.6,.5)[0]-x)*.9,(F(.6,.5)[0]-x)*.4),lilac,0);
  for(let i=0;i<7;i++){const[a,b]=C(.08+R()*.84,R());spark(c,a,b,w*(1.5+R()*2.5),i%3?PALE:cream)}
  line(c,[C(0,0),C(1,0)],MID,w*2.5);
  if(u0>=uw)return;
  for(const f of['L','R']){const P=panel(f,u0,u1),k=(m+(f=='R'?1:0))%3;
   for(let i=0;i<12;i++){const[a,b]=P(.06+R()*.88,.04+R()*.6);spark(c,a,b,w*(1.2+R()*1.8),i%4?MID:PALE)}
   fill(c,quad(P,0,.69,1,1),MID);for(let s=.2;s<1;s+=.2)line(c,[P(s,.71),P(s,.96)],NAVY,w);
   line(c,[P(0,.69),P(1,.69)],PALE,w*2);line(c,[P(0,.965),P(1,.965)],PALE,w*1.6);line(c,[P(0,0),P(0,1)],DEEP,w*1.6);
   if(k==0){const d=f=='L'?0:1,x=s=>d?1-s:s;fill(c,[F(x(0),.08),F(x(.29),.2),F(x(.29),.94),F(x(0),.8)],PALE);fill(c,[F(x(0),.2),F(x(.2),.3),F(x(.2),.8),F(x(0),.68)],lilac)}
   NIGHT[k](c,P,w,m+(f=='R'?1:0))}
  props(c,cam,u,m,['cat','teddy','books'])},
 bits(c,cam,p,now){const{at,r,uw,W,vy,vx,fw}=cam,t=settings.calm?0:now,cols=[yellow,cream,pink,mint];
  for(let u=(p%1+1)%1+1;u<uw+1.5;u++){const q=r**(u-.45),n=third(u-p);
   for(const[x,len,i]of[[-.7,.19,0],[-.28,.07,1],[.62,.14,3]]){const k=(n+i)%4,sw=Math.sin(t/800+n*2+i)*.035,[ax,ay]=at(x,0,q),[bx,by]=at(x+sw,len+(k%2)*.03,q),s=fw*.052*q;
    line(c,[[ax,ay],[bx,by]],PALE,clamp(.6*q,.8,2));cut(c,star(bx,by+s*.8,s,s*.5,5,-1.5708+sw*3),cols[k],clamp(.7*q,.8,2.4),0,clamp(q,1,3))}}
  for(let i=0;i<16;i++){const x=vx+((i*137%31)/31-.5)*fw*5,y=((i*71%23)/23)*vy*1.5,a=t?Math.abs(Math.sin(t/520+i*1.9)):.6;spark(c,x,y,1.5+a*3,i%3?WHITE:yellow)}
  const a=(t/5200)%1;if(t&&a<.14){const k=a/.14,x=vx+fw*(2.2-4*k),y=vy*.12+vy*.55*k,s=Math.max(5,fw*.07)*(1-k*k);
   line(c,[[x,y],[x+fw*.6*(1-k),y-vy*.08*(1-k)]],cream,2.4);cut(c,star(x,y,s,s*.45),yellow,1.4)}}};

export const SCENES={notebook:school,graph:sea,kraft:cardboard,night};

// Paint a corridor. p = how far the camera has walked, in layers (3 = one whole repeat of the walls).
// part: 'back' | 'front' for scenes with things living between the two (under), else both.
export function corridor(c,k,cam,p=0,part){
 const S=SCENES[k];c.lineJoin=c.lineCap='round';
 if(part!='front')S.shell(c,cam);
 if(part=='back')return;
 S.end(c,cam);
 for(let n=Math.floor(-p);n+p<cam.um;n++){const u0=Math.max(0,n+p),u1=Math.min(cam.um,n+p+1);if(u1-u0>.02)S.seg(c,cam,((n%3)+3)%3,u0,u1,n+p)}}
// speckle of paper grain, for the cached pictures only
export function grain(c,W,H){const R=rng(3);for(let i=0,n=W*H/260;i<n;i++){c.fillStyle=i%2?'rgba(51,35,26,.09)':'rgba(255,255,255,.16)';c.fillRect(R()*W,R()*H,1+R()*1.4,1+R())}}
