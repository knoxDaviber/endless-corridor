// Puts the picture together: corridor, next page at the far end, the page and what is on it,
// the page turn and the hurt edges. Still art comes from art/paper.js and is painted once.
import {G,V,settings} from './state.js';
import {CFG} from './config.js';
import {PAL,THEMES} from './art/palette.js';
import {trace} from './art/puppet.js';
import {drawMonster} from './art/monsters.js';
import {drawFx,drawFxUnder,burst} from './art/fx.js';
import {penText,penWidth} from './art/letters.js';
import {preview} from './spells.js';
import {genWave,rng} from './waves.js';
import {TAU,lerp,clamp,seg,ease,spring,cut,line,fill,box,oval,star,canvas,margins,pageArt,padArt,coilArt,crumple,camera,corridor,grain,SCENES} from './art/paper.js';

export const cv=document.getElementById('c');
const ctx=cv.getContext('2d',{alpha:false}),B=16,SHADE='rgba(51,35,26,.2)';   // B: bleed, so a shake never shows an edge
const FAR=.84;                 // size of the pegged-up page inside the far wall
let cam,turn=null,ahead=null,puffT=-1,shieldK=0;
const cache=new Map(),stars=[],blotShape=new WeakMap();
function get(key,make){let a=cache.get(key);if(a)cache.delete(key);else a=make();cache.set(key,a);if(cache.size>16)cache.delete(cache.keys().next().value);return a}

export function resize(){
 const el=cv.parentElement,W=el.clientWidth,H=el.clientHeight,dpr=Math.min(2,devicePixelRatio||1);if(!W||!H)return;
 const S=Math.round(Math.max(100,Math.min(W-12,H*(W>=640&&W>=H*1.3?.66:.7),760)));   // css/style.css assumes .66 on wide screens
 Object.assign(V,{W,H,dpr,S,bx:Math.round((W-S)/2),by:Math.round(H-S-Math.max(14,S*.045))});
 cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
 cam=camera(W,H,V.by,S);cache.clear();turn=ahead=null;
}

/* ---------- corridor ---------- */
const still=(th,part)=>get('room/'+th.k+part,()=>{const{W,H,dpr}=V,[a,c]=canvas(W+2*B,H+2*B,dpr,part!='front');c.translate(B,B);
 corridor(c,th.k,cam,0,part);if(part!='front')grain(c,W,H);return a});
const full=a=>ctx.drawImage(a,-B,-B,V.W+2*B,V.H+2*B);
// p = 0 blits the cached picture; while walking the walls are redrawn each frame
function room(th,now,p=0){const S=SCENES[th.k];ctx.lineJoin=ctx.lineCap='round';
 if(S.under){full(still(th,'back'));S.life(ctx,cam,now);if(p)corridor(ctx,th.k,cam,p,'front');else full(still(th,'front'))}
 else if(p)corridor(ctx,th.k,cam,p);else full(still(th,''));
 S.bits(ctx,cam,p,now)}

/* ---------- pages ---------- */
const shadeOf=th=>SCENES[th.k].sh;
const blit=(a,x=V.bx,y=V.by)=>ctx.drawImage(a.c,x+a.x,y+a.y,a.w,a.h);
const pad=th=>get('pad/'+th.k,()=>padArt(th,V.S,V.dpr,shadeOf(th)));
const leaf=p=>get(`page/${p.theme.k}/${p.n}/${p.w}`,()=>pageArt(p.theme,p.n,V.S,V.dpr,p.w,shadeOf(p.theme)));
const coils=()=>get('coils',()=>coilArt(V.S,V.dpr));

// o.flat: still pictures for previews. o.lift(e): px to raise a monster by, for the landing hop.
function monsters(c,page,now,bx,by,S,{lift,...o}={}){
 const cell=S/page.n;
 for(const e of[...page.es].sort((a,b)=>a.y-b.y)){
  if(e.dead&&e.dt>650)continue;
  const dx=(G.look?.[0]??.5)-e.x,dy=(G.look?.[1]??1)-e.y,l=Math.hypot(dx,dy)||1;
  c.save();c.translate(bx+e.x*S,by+e.y*S-(lift?lift(e)*cell:0));drawMonster(c,e,cell,now,{theme:page.theme,look:[dx/l,dy/l],...o});c.restore()}}

// the next page, pegged up at the end of the corridor. drop 1..0 lowers it in from above.
function far(page,now,drop=0){
 if(!page)return;
 const{vx,vy,ft}=cam,fp=cam.fp*FAR,art=get(`far/${G.seed}/${page.w}/${page.theme.k}`,()=>{const a=pageArt(page.theme,page.n,fp,V.dpr,page.w,shadeOf(page.theme)),[pic,c]=canvas(a.w,a.h,V.dpr);
   c.drawImage(a.c,0,0,a.w,a.h);monsters(c,page,0,-a.x,-a.y,fp,{flat:true,look:[0,1],theme:G.page?.theme||page.theme});return{...a,c:pic}});  // current paper: monsters.js empties its cache when the paper changes
 const x=vx-fp/2,y=vy+ft*.08-fp/2-drop*(vy+fp),sway=settings.calm?0:Math.sin(now/1100)*.022,top=Math.min(vy-ft,y-fp*.2);
 ctx.save();ctx.translate(vx,top);ctx.rotate(sway);ctx.translate(-vx,-top);
 for(const s of[.18,.82]){const px=x+fp*s,from=[px,drop>.02?-30:top];line(ctx,[from,[px,y]],PAL.ink,2.6);line(ctx,[from,[px,y]],PAL.cream,1)}
 blit(art,x,y);
 for(const s of[.18,.82]){const px=x+fp*s,w=fp*.09,cy=y-fp*.05;line(ctx,oval(px,cy-w*.35,w*.32,w*.42,8),PAL.ink,2.2,true);cut(ctx,[[px-w*.6,cy],[px+w*.6,cy],[px+w*.45,cy+w],[px-w*.45,cy+w]],PAL.red,1.6,SHADE)}
 ctx.restore()}

/* ---------- what lies on the page ---------- */
const near=(a,b)=>a!==b&&a.c<=b.c+b.w&&b.c<=a.c+a.w&&a.r<=b.r+b.h&&b.r<=a.r+a.h;
// a sagging string between fish pairs, dashes from a nurse to whoever she can patch up
function strings(page){
 const{bx,by,S}=V,cell=S/page.n,night=page.theme.k=='night',P=e=>[bx+e.x*S,by+e.y*S];
 ctx.setLineDash([5,5]);ctx.lineWidth=2;
 for(const a of page.es){if(a.dead)continue;
  const b=a.pair!=null&&page.es[a.pair];
  if(b&&!b.dead&&a.id<b.id){const[x1,y1]=P(a),[x2,y2]=P(b);ctx.strokeStyle=night?'rgba(255,255,255,.7)':'rgba(51,35,26,.6)';
   ctx.beginPath();ctx.moveTo(x1,y1+cell*.3);ctx.quadraticCurveTo((x1+x2)/2,Math.max(y1,y2)+cell*.62,x2,y2+cell*.3);ctx.stroke()}
  if(a.kind=='nurse')for(const o of page.es)if(!o.dead&&o.hp<o.max&&near(a,o)){const[x1,y1]=P(a),[x2,y2]=P(o),mx=(x1+x2)/2,my=(y1+y2)/2,r=cell*.07;
   ctx.strokeStyle=PAL.greenD;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([]);
   cut(ctx,[[-1,-3],[1,-3],[1,-1],[3,-1],[3,1],[1,1],[1,3],[-1,3],[-1,1],[-3,1],[-3,-1],[-1,-1]].map(([u,v])=>[mx+u*r/2,my+v*r/2]),PAL.green,1.4,0,2.5);ctx.setLineDash([5,5])}}
 ctx.setLineDash([])}

// a scalloped paper frame round the page while a shield is up
function shield(dt){
 shieldK=clamp(shieldK+(G.sh>0?dt:-dt)/260);if(!shieldK)return;
 const{bx,by,S}=V,{m}=margins(S),w=(settings.calm?1:G.sh>0?spring(shieldK):shieldK)*Math.max(8,S*.026),
  x0=bx-m+2,y0=by-3,x1=bx+S+m-2,y1=by+S+m-2,n=Math.round(S/22),bump=w*.55;
 const c=ctx;c.beginPath();c.moveTo(x0,y0);
 for(const[ax,ay,cx,cy,ox,oy]of[[x0,y0,x1,y0,0,-1],[x1,y0,x1,y1,1,0],[x1,y1,x0,y1,0,1],[x0,y1,x0,y0,-1,0]])
  for(let i=0;i<n;i++)c.quadraticCurveTo(lerp(ax,cx,(i+.5)/n)+ox*bump,lerp(ay,cy,(i+.5)/n)+oy*bump,lerp(ax,cx,(i+1)/n),lerp(ay,cy,(i+1)/n));
 c.closePath();c.rect(x0+w,y0+w,x1-x0-2*w,y1-y0-2*w);
 c.strokeStyle=PAL.white;c.lineWidth=5;c.stroke();c.fillStyle=PAL.sky;c.fill('evenodd');c.strokeStyle=PAL.ink;c.lineWidth=2;c.stroke();
 const r=w*1.25;
 for(let i=0;i<G.sh;i++){const x=i%2?x1-w-r*(1+2.4*(i>>1)):x0+w+r*(1+2.4*(i>>1)),y=y0+w*.6;
  cut(c,[[x-r,y-r*.8],[x,y-r*1.15],[x+r,y-r*.8],[x+r*.85,y+r*.45],[x,y+r*1.2],[x-r*.85,y+r*.45]],PAL.sky,2,SHADE,4);cut(c,star(x,y,r*.6,r*.27),PAL.yellow,1.4)}}

// Ink puddles that shrink as they dry
function blots(c,bx,by,S,th){
 for(const b of G.blots||[]){
  let s=blotShape.get(b);
  if(!s){const R=rng(1+(b.x*9973+b.y*7919|0));blotShape.set(b,s={p:trace(Array.from({length:20},(_,i)=>{const a=i/20*TAU,r=i%2?.78+R()*.18:1+R()*.45;return[r*Math.cos(a),r*Math.sin(a)]})),
    d:Array.from({length:6},()=>[R()*TAU,1.45+R()*.4,.07+R()*.15])})}
  const r=b.r*S*spring(clamp((6000-b.t)/220))*(.25+.75*clamp(b.t/4200));if(r<1)continue;
  c.save();c.translate(bx+b.x*S,by+b.y*S);c.scale(r,r);c.strokeStyle=PAL.white;c.lineWidth=7/r;c.stroke(s.p);c.fillStyle=th.ink;
  for(const[a,d,q]of s.d){c.beginPath();c.arc(d*Math.cos(a),d*Math.sin(a),q,0,TAU);c.stroke();c.fill()}
  c.fill(s.p);c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.ellipse(-.38,-.42,.24,.11,-.7,0,TAU);c.fill();c.beginPath();c.arc(-.58,-.12,.06,0,TAU);c.fill();c.restore()}}

// The player's line: a brush pen, thinner when the hand is quick, with a blob at each end.
function brush(c,strokes,bx,by,S,th){
 const base=Math.max(3.5,S*.0155),paths=new Map(),dots=[];
 for(const s of strokes){if(!s.length)continue;let w=base*.7;
  for(let i=1;i<s.length;i++){const[x0,y0]=s[i-1],[x1,y1]=s[i];
   w+=(base*clamp(1.5-Math.hypot(x1-x0,y1-y0)*24,.55,1.35)-w)*.3;
   const k=Math.max(2,Math.round(w*Math.min(1,.5+i*.1)/base*8));let p=paths.get(k);if(!p)paths.set(k,p=new Path2D());
   p.moveTo(bx+x0*S,by+y0*S);p.lineTo(bx+x1*S,by+y1*S)}
  const a=s[0],z=s[s.length-1];dots.push([bx+a[0]*S,by+a[1]*S,base*.74],[bx+z[0]*S,by+z[1]*S,base*.66],[bx+z[0]*S+base*1.2,by+z[1]*S+base*.7,base*.2])}
 c.lineCap=c.lineJoin='round';
 for(const[col,extra]of[[th.k=='night'?th.ink:PAL.white,5],[th.pen,0]]){c.strokeStyle=c.fillStyle=col;
  for(const[k,p]of paths){c.lineWidth=k*base/8+extra;c.stroke(p)}
  for(const[x,y,r]of dots){c.beginPath();c.arc(x,y,r+extra/2,0,TAU);c.fill()}}}

function pencil(x,y,s){
 ctx.save();ctx.translate(x,y);ctx.rotate(-.9);
 cut(ctx,[[0,0],[s*.26,-s*.14],[s*1.22,-s*.14],[s*1.29,-s*.07],[s*1.29,s*.07],[s*1.22,s*.14],[s*.26,s*.14]],PAL.yellow,2,SHADE,4);
 cut(ctx,[[0,0],[s*.26,-s*.14],[s*.26,s*.14]],PAL.cream,1.4);fill(ctx,[[0,0],[s*.1,-s*.054],[s*.1,s*.054]],PAL.ink);
 fill(ctx,box(s*.26,s*.03,s*.72,s*.1),PAL.yellowD);cut(ctx,box(s*.98,-s*.14,s*.1,s*.28),PAL.grey,1.4);cut(ctx,box(s*1.08,-s*.14,s*.19,s*.28),PAL.pink,1.4);
 ctx.restore()}

// pencil at the pointer, the ring that closes while the spell waits, and what it will do
let said=['',''];
function hint(th){
 if(G.state!='play'&&G.state!='menu')return;
 const{bx,by,S}=V,st=G.strokes||[],drawing=G.aid!=null,last=st[st.length-1]?.at(-1),tip=drawing?G.look:last;
 if(!tip)return;
 const x=bx+tip[0]*S,y=by+tip[1]*S;
 if(!drawing&&G.idle!=null){const r=Math.max(13,S*.042),k=clamp(1-G.idle/CFG.idle),night=th.k=='night';ctx.lineCap='round';
  for(const[col,w,to]of[[PAL.ink,9,1],[PAL.white,6,1],[night?PAL.orange:th.pen,4.5,k]]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,r,-1.5708,-1.5708+TAU*Math.max(.001,to));ctx.stroke()}}
 if(drawing)pencil(x,y,Math.max(30,S*.095));
 const key=st.length+':'+st.reduce((n,s)=>n+s.length,0)+':'+G.wave;if(said[0]!==key)said=[key,preview(st)];
 if(!said[1])return;
 const size=Math.max(15,S*.046),half=penWidth(said[1],size)/2+6,lx=clamp(x,bx+half,bx+S-half),ly=y-S*.13<by?y+S*.12:y-S*.13;
 penText(ctx,said[1],lx,ly,size,{fill:th.k=='night'?PAL.ink:th.pen,ink:PAL.white,border:PAL.white,align:'center'})}

// tutorial: a dashed pencil line and a pencil running along it
function guide(now){
 if(!G.guide?.strokes)return;
 const{bx,by,S}=V,P=G.guide.strokes.map(s=>s.map(p=>[bx+p[0]*S,by+p[1]*S]));
 ctx.lineCap='round';ctx.setLineDash([9,9]);for(const s of P){line(ctx,s,PAL.white,7);line(ctx,s,PAL.greyD,3.5)}ctx.setLineDash([]);
 const parts=[];let L=0;for(const s of P)for(let i=1;i<s.length;i++){const d=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);parts.push([s[i-1],s[i],d]);L+=d}
 let d=Math.min(1,now/Math.max(1100,L*3.2)%1.3)*L;
 for(const[a,b,l]of parts){if(d<=l||l===parts.at(-1)[2]){const k=clamp(d/(l||1));pencil(lerp(a[0],b[0],k),lerp(a[1],b[1],k),Math.max(30,S*.095));break}d-=l}}

/* ---------- feedback ---------- */
export function critStar(x,y){stars.push({x,y,t:0});if(stars.length>8)stars.shift()}
function critStars(dt){
 const{bx,by,S}=V;
 for(let i=stars.length-1;i>=0;i--){const s=stars[i];s.t+=dt;if(s.t>=800){stars.splice(i,1);continue}
  const k=spring(seg(s.t,0,180))*(1-seg(s.t,620,800)**2),R=S*.092*k,x=bx+s.x*S,y=by+(s.y-(1-(1-s.t/800)**3)*.05)*S,a=settings.calm?0:s.t/900;if(R<2)continue;   // rides with the number that fx.float draws
  cut(ctx,star(x,y,R,R*.58,9,a),PAL.yellow,2,SHADE,4);cut(ctx,star(x,y,R*.7,R*.44,9,a+.35),PAL.orange,0)}}

const NOISE=(()=>{const R=rng(21);return Array.from({length:97},R)})();
// torn red paper pushes in from every side and pulls back
function hurtEdges(){
 const h=G.hurt;if(!(h>0))return;
 const{W,H}=V,k=settings.calm?Math.min(.5,h*2.5):h>.86?(1-h)/.14:ease(h/.86),d=Math.min(W,H)*.063*k;if(d<.5)return;
 let n=0;
 for(const[col,m,rim]of[[PAL.redD,1.4,0],[PAL.red,1,1]])
  for(const[len,at]of[[W,(a,b)=>[a,b]],[W,(a,b)=>[a,H-b]],[H,(a,b)=>[b,a]],[H,(a,b)=>[W-b,a]]]){
   const edge=[];for(let x=-8;x<len+16;x+=13){n++;edge.push(at(x,d*m*(.45+.55*NOISE[n%97])+(n%2)*5*k))}
   fill(ctx,[at(-24,-24),...edge,at(len+24,-24)],col);
   if(rim){ctx.lineJoin='round';line(ctx,edge,PAL.white,3.5);line(ctx,edge.map(([x,y],i)=>[x+(i%3-1),y+(i%2)]),PAL.ink,1)}}}

// white paper puffs round the edges when a page slaps down
function puffs(dt){
 if(puffT<0)return;puffT+=dt;const k=puffT/430;if(k>=1){puffT=-1;return}
 const{bx,by,S}=V,R=rng(4);
 for(let i=0;i<26;i++){const side=i%4,f=R(),out=k*S*(.03+R()*.07),r=S*(.022+R()*.035)*Math.sin(Math.PI*Math.min(1,k*1.1+.08))*(settings.calm?.6:1);
  const x=side<2?bx+f*S:side==2?bx-out*.2+2:bx+S+out*.2-2,y=side==0?by-out:side==1?by+S+out*.25:by+f*S;
  if(r>1){cut(ctx,oval(x,y,r,r*.82,11),PAL.white,1.8,SHADE);line(ctx,oval(x,y,r*.55,r*.45,8,3.4,5),PAL.grey,1.6)}}}

/* ---------- the page turn ---------- */
function prepare(){
 const page=G.page,{S,dpr}=V,a=leaf(page),{top}=margins(S);
 const[old,c]=canvas(a.w,a.h,dpr);c.drawImage(a.c,0,0,a.w,a.h);brush(c,G.last||[],-a.x,-a.y,S,page.theme);
 const[torn,t]=canvas(a.w,a.h,dpr),R=rng(page.w+2);t.drawImage(old,0,0,a.w,a.h);t.globalCompositeOperation='destination-out';
 const rip=[];for(let x=-4;x<=a.w+8;x+=9)rip.push([x,-a.y-top*.18+(R()-.5)*top*.5+(rip.length%2)*3]);
 fill(t,[[-4,-4],...rip,[a.w+8,-4]],'#000');t.globalCompositeOperation='source-over';line(t,rip,PAL.white,3.5);line(t,rip,PAL.ink,1.4);
 return{page,old,torn,a,after:genWave(G.wave+2,G.seed),front:0,landed:false}}
// The next page as one picture, monsters riding on it. Built a monster a frame during play,
// so the turn does not have to draw them all at once. all: finish it now.
function nextPic(all){
 const next=G.next,{S,dpr}=V;
 if(ahead?.page!==next){const b=leaf(next),[nx,c]=canvas(b.w,b.h,dpr);c.drawImage(b.c,0,0,b.w,b.h);ahead={page:next,b,nx,c,todo:[...next.es].sort((a,b)=>a.y-b.y)}}
 while(ahead.todo.length){monsters(ahead.c,{...next,es:[ahead.todo.shift()]},0,-ahead.b.x,-ahead.b.y,S,{flat:true,look:[0,1],theme:G.page.theme});if(!all)break}
 return ahead}

// the finished page: rips along the binding, crumples, and is flung past the camera
function tossOld(t){
 const{W,H,S,bx,by}=V,{a,old,torn,page}=turn,{top}=margins(S),x=bx+a.x,y=by+a.y;
 ctx.save();
 if(settings.calm){ctx.translate(0,ease(seg(t,.05,.5))*(H-by+top+40));ctx.drawImage(torn,x,y,a.w,a.h)}
 else if(t<.16){const k=t/.16,front=k*a.w;ctx.translate(x,y+top);ctx.rotate(.04*k*k);ctx.translate(-x,-y-top+S*.012*k);
  ctx.drawImage(torn,x,y,a.w,a.h);ctx.save();ctx.beginPath();ctx.rect(x+front,y-9,a.w-front+9,a.h+18);ctx.clip();ctx.drawImage(old,x,y,a.w,a.h);ctx.restore();
  if(front>turn.front+a.w*.11){turn.front=front;burst((a.x+front)/S,-.02,4,page.theme.paper)}}
 else{const k=seg(t,.16,.62),u=k*k*(1.7-.7*k),cx=x+a.w/2,cy=y+a.h/2,mid=(p0,p1,p2)=>(1-u)*(1-u)*p0+2*u*(1-u)*p1+u*u*p2,
   sc=1+.45*Math.sin(u*2.6);
  ctx.translate(mid(cx,cx+S*.18,W+S*.75),mid(cy+S*.012,cy-S*.55,H+S*.1));ctx.rotate(.04+u*4.4);ctx.scale(sc,sc);
  crumple(ctx,torn,a.w,a.h,ease(Math.min(1,k*2.1))*.95,page.w+1)}
 ctx.restore()}

// the next page: up from the far end, a little too far, then slap
function flyNext(t){
 const{S,bx,by}=V,{b,nx}=nextPic(true),k=seg(t,.34,.82),u=ease(k),calm=settings.calm,arc=calm?0:Math.sin(Math.PI*u),
  cx=bx+b.x+b.w/2,cy=by+b.y+b.h/2,s=lerp(cam.fp*FAR/S,1,u*u*(calm?1:1.15-.15*u))*(1+.12*arc);
 fill(ctx,oval(bx+S/2,by+S*.82,S*(.12+.34*u),S*(.02+.09*u),24),`rgba(51,35,26,${.06+.12*u})`);
 ctx.save();ctx.translate(lerp(cam.vx,cx,u),lerp(cam.vy+cam.ft*.08,cy,u)-arc*S*.17);
 if(!calm)ctx.rotate(-.11*Math.sin(Math.PI*1.6*k)*(1-k));
 ctx.scale(s,s*(1-.26*arc));ctx.drawImage(nx,-b.w/2,-b.h/2,b.w,b.h);ctx.restore()}

// the walls of a new chapter arrive as a torn doorway rushing at you. q = its size, in layers of the corridor
const doorSize=k=>Math.max((V.W/2+40)/cam.fw,(cam.vy+40)/cam.ft,(V.H-cam.vy+40)/cam.fb)**(k*k);
function doorway(th,p,now,q){
 const[x0,y0]=cam.at(-1,0,q),[x1,y1]=cam.at(1,1,q),R=rng(8),pts=[];
 for(const[ax,ay,bx,by]of[[x0,y0,x1,y0],[x1,y0,x1,y1],[x1,y1,x0,y1],[x0,y1,x0,y0]])for(let i=0;i<9;i++)pts.push([lerp(ax,bx,i/9)+(R()-.5)*7*q**.5,lerp(ay,by,i/9)+(R()-.5)*7*q**.5]);
 ctx.save();ctx.beginPath();pts.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1]));ctx.closePath();ctx.clip();room(th,now,p);ctx.restore();
 const w=clamp(6*q,7,30);ctx.lineJoin='round';line(ctx,pts,PAL.ink,w+5,true);line(ctx,pts,PAL.white,w,true);line(ctx,pts,th.desk,w*.55,true)}

function turnFrame(now,dt){
 const t=G.turn,{S,bx,by}=V,{page,after}=turn,next=G.next,landed=t>=.82,p=settings.calm?0:3*ease(seg(t,.1,.88));
 // a new chapter: its corridor shows through the doorway, and once that covers the screen the old one is not drawn
 const k=next.theme.k!==page.theme.k?seg(t,.1,.86):0,q=k&&doorSize(k),[x0,y0]=cam.at(-1,0,q),[x1,y1]=cam.at(1,1,q),covered=k&&x0<-20&&y0<-20&&x1>V.W+20&&y1>V.H+20;
 room(covered?next.theme:page.theme,now,p);
 if(t>.08)nextPic(true);
 if(k&&!covered)doorway(next.theme,p,now,q);
 if(t<.34)far(next,now);else if(t>.6)far(after,now,1-spring(seg(t,.6,.96)));
 blit(pad(landed?next.theme:page.theme));
 if(landed){
  if(!turn.landed){turn.landed=true;puffT=0}
  const k=seg(t,.82,1),sq=settings.calm?0:Math.sin(k*Math.PI*2.5)*(1-k)*.035,mx=bx+S/2,my=by+S/2;
  ctx.save();ctx.translate(mx,my);ctx.scale(1+sq,1-sq);ctx.translate(-mx,-my);blit(leaf(next));ctx.restore()}
 blit(coils());
 if(landed)monsters(ctx,next,now,bx,by,S,{lift:e=>settings.calm?0:Math.sin(Math.PI*seg(t,.82+(e.id%5)*.014,.995))*.34});
 else if(t>=.34)flyNext(t);
 if(t<.62)tossOld(t);
 puffs(dt);drawFx(ctx,V)}

/* ---------- the frame ---------- */
function board(page,now,dt){
 const{bx,by,S}=V,th=page.theme;
 blit(pad(th));blit(leaf(page));blit(coils());
 drawFxUnder(ctx,V);
 strings(page);shield(dt);
 monsters(ctx,page,now,bx,by,S);
 puffs(dt);
 blots(ctx,bx,by,S,th);
 guide(now);
 brush(ctx,G.strokes||[],bx,by,S,th);
 critStars(dt);
 drawFx(ctx,V);
 hint(th);
 if(G.next&&G.state=='play'&&G.aid==null)nextPic()}

export function draw(now,dt=16){
 if(!cam)resize();if(!cam)return;
 const{dpr}=V,page=G.page;
 ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.save();
 if(G.shk>0&&settings.shake&&!settings.calm){const m=11*G.shk;ctx.translate((Math.random()-.5)*m,(Math.random()-.5)*m)}
 if(G.state=='turn'&&page&&G.next){if(turn?.page!==page)turn=prepare();turnFrame(now,dt)}
 else{turn=null;room(page?.theme||THEMES[0],now);
  if(page){far(G.next,now);board(page,now,dt)}else{blit(pad(THEMES[0]));blit(coils())}}
 ctx.restore();
 hurtEdges()}

// A picture of the page as it ended, for sharing.
export function snapshot(w=720){
 const page=G.page,th=page?.theme||THEMES[0],S=Math.round(w*.92),side=(w-S)/2,{top}=margins(S),by=Math.round(top+side),h=by+S+Math.round(side*1.3),
  [pic,c]=canvas(w,h,1,true),put=a=>c.drawImage(a.c,side+a.x,by+a.y,a.w,a.h),sh=shadeOf(th);
 c.fillStyle=th.desk;c.fillRect(0,0,w,h);grain(c,w,h);
 put(padArt(th,S,1,sh));
 if(page)put(pageArt(th,page.n,S,1,page.w,sh));
 put(coilArt(S,1));
 if(page){monsters(c,page,0,side,by,S,{flat:true,look:[0,1]});blots(c,side,by,S,th);brush(c,G.strokes?.length?G.strokes:G.last||[],side,by,S,th)}
 return pic}
