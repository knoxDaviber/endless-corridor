// Puts the picture together: corridor, next page at the far end, the page and what is on it,
// the page turn and the hurt edges. Still art comes from art/paper.js and is painted once.
import {G,V,settings} from './state.js';
import {CFG,ROAM} from './config.js';
import {PAL,THEMES} from './art/palette.js';
import {trace} from './art/puppet.js';
import {drawMonster,drawStatus} from './art/monsters.js';
import {drawFx,drawFxUnder} from './art/fx.js';
import {drawTells,drawTargets,drawStrikes} from './art/moves.js';
import {penText,penWidth,drawLogo} from './art/letters.js';
import {preview} from './spells.js';
import {focus} from './lessons.js';
import {genWave,rng} from './waves.js';
import {TAU,lerp,clamp,seg,ease,spring,cut,line,fill,box,oval,star,canvas,margins,pageArt,padArt,coilArt,folded,wad,drawWad,camera,corridor,grain,SCENES} from './art/paper.js';

export const cv=document.getElementById('c');
const ctx=cv.getContext('2d',{alpha:false}),B=16,SHADE='rgba(51,35,26,.2)';   // B: bleed, so a shake never shows an edge
const FAR=.84;                 // size of the pegged-up page inside the far wall
let cam,turn=null,ahead=null,puffT=-1,shieldK=0;
const cache=new Map(),stars=[],blotShape=new WeakMap();
function get(key,make){let a=cache.get(key);if(a)cache.delete(key);else a=make();cache.set(key,a);if(cache.size>16)cache.delete(cache.keys().next().value);return a}

export function resize(){
 const el=cv.parentElement,W=el.clientWidth,H=el.clientHeight,dpr=Math.min(2,devicePixelRatio||1);if(!W||!H)return;
 const wide=W>=640&&W>=H*1.3,S=Math.round(Math.max(100,Math.min(W-(wide?12:24),H*(wide?.66:.7),760)));   // css/style.css assumes .66 on wide screens
 Object.assign(V,{W,H,dpr,S,bx:Math.round((W-S)/2),by:Math.round(H-S-Math.max(18,S*.05))});
 cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
 cam=camera(W,H,V.by,S);cache.clear();turn=ahead=null;
}

/* ---------- corridor ---------- */
const WASH={notebook:'rgba(253,252,246,.22)',graph:'rgba(253,252,246,.15)',kraft:'rgba(143,95,20,.2)',night:'rgba(22,29,61,.3)'};
const still=(th,part)=>get('room/'+th.k+part,()=>{const{W,H,dpr}=V,[a,c]=canvas(W+2*B,H+2*B,dpr,part!='front');c.translate(B,B);
 corridor(c,th.k,cam,0,part);if(part!='front')grain(c,W,H);return a});
const full=a=>ctx.drawImage(a,-B,-B,V.W+2*B,V.H+2*B);
// p = 0 blits the cached picture; while walking the walls are redrawn each frame
function room(th,now,p=0){const S=SCENES[th.k];ctx.lineJoin=ctx.lineCap='round';
 if(S.under){full(still(th,'back'));S.life(ctx,cam,now);if(p)corridor(ctx,th.k,cam,p,'front');else full(still(th,'front'))}
 else if(p)corridor(ctx,th.k,cam,p);else full(still(th,''));
 S.bits(ctx,cam,p,now);
 ctx.fillStyle=WASH[th.k];ctx.fillRect(-B,-B,V.W+2*B,V.H+2*B)}                // one flat wash: the page stays the brightest thing

/* ---------- pages ---------- */
const shadeOf=th=>SCENES[th.k].sh;
const blit=(a,x=V.bx,y=V.by)=>ctx.drawImage(a.c,x+a.x,y+a.y,a.w,a.h);
const pad=th=>get('pad/'+th.k,()=>padArt(th,V.S,V.dpr,shadeOf(th)));
const leaf=p=>get(`page/${p.theme.k}/${p.n}/${p.w}`,()=>pageArt(p.theme,p.n,V.S,V.dpr,p.w,shadeOf(p.theme)));
const coils=()=>get('coils',()=>coilArt(V.S,V.dpr));

// o.flat: still pictures for previews. o.lift(e): cells to raise a monster by, for the landing hop.
// Pips and "!" go on in a second pass, so no body hides a neighbour's.
// how each boss crosses the page (ROAM): he shuffles, he jumps, she dives into her puddle, they squabble over the way
function gait(c,e,cell){
 const k=1-e.mv/ROAM[e.kind].ms,s=Math.sin(Math.PI*k),d=Math.sign((e.c+e.w/2)/G.page.n-e.from[0])||1,foot=cell*.9;
 if(e.kind=='boss_spill'){c.translate(0,foot);c.scale(1+.35*s,1-.93*s);c.translate(0,-foot)}
 else if(settings.calm)return;
 else if(e.kind=='boss_claw'){c.translate(0,-Math.abs(Math.sin(k*Math.PI*5))*cell*.12);c.rotate(d*.09)}
 else if(e.kind=='boss_chomp'){c.translate(0,foot-s*cell*.6);c.scale(1-.1*s,1+.12*s);c.translate(0,-foot)}
 else c.rotate(d*Math.sin(k*TAU)*.14)}
function monsters(c,page,now,bx,by,S,{lift,...o}={}){
 const cell=S/page.n,list=page.es.filter(e=>!(e.dead&&e.dt>650)).sort((a,b)=>a.y-b.y),
  at=(e,f)=>{c.save();c.translate(bx+e.x*S,by+e.y*S-(lift?lift(e)*cell:0));if(e.mv>0)gait(c,e,cell);f();c.restore()};
 for(const e of list){const dx=(G.look?.[0]??.5)-e.x,dy=(G.look?.[1]??1)-e.y,l=Math.hypot(dx,dy)||1;
  at(e,()=>drawMonster(c,e,cell,now,{theme:page.theme,look:[dx/l,dy/l],bare:true,...o}))}
 if(!o.flat)for(const e of list)at(e,()=>drawStatus(c,e,cell,now,{theme:page.theme,...o}))}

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
 const{bx,by,S}=V,cell=S/page.n,P=e=>[bx+e.x*S,by+e.y*S];
 ctx.setLineDash([5,5]);ctx.lineWidth=2;
 for(const a of page.es){if(a.dead)continue;
  const b=a.pair!=null&&page.es[a.pair];
  if(b&&!b.dead&&a.id<b.id){const[x1,y1]=P(a),[x2,y2]=P(b);ctx.setLineDash([]);
   ctx.beginPath();ctx.moveTo(x1,y1+cell*.3);ctx.quadraticCurveTo((x1+x2)/2,Math.max(y1,y2)+cell*.62,x2,y2+cell*.3);
   for(const[col,w]of[[PAL.ink,4.5],[PAL.cream,2]]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()}ctx.setLineDash([5,5]);ctx.lineWidth=2}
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

const darkPaper=th=>th.k=='kraft'||th.k=='night';   // light gel pens there: edge them dark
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
 for(const[col,extra]of[[darkPaper(th)?th.ink:PAL.white,darkPaper(th)?3.5:5],[th.pen,0]]){c.strokeStyle=c.fillStyle=col;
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
 if(!drawing&&G.idle!=null){const r=Math.max(13,S*.042),k=clamp(1-G.idle/CFG.idle),dark=darkPaper(th);ctx.lineCap='round';
  for(const[col,w,to]of[[dark?th.ink:PAL.ink,dark?10:9,1],[dark?'rgba(255,255,255,.28)':PAL.white,6,1],[th.pen,dark?5:4.5,k]]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,r,-1.5708,-1.5708+TAU*Math.max(.001,to));ctx.stroke()}}
 if(drawing)pencil(x,y,Math.max(30,S*.095));
 const key=st.length+':'+st.reduce((n,s)=>n+s.length,0)+':'+G.wave;if(said[0]!==key)said=[key,preview(st)];
 if(!said[1])return;
 // a paper tag on the coils: clear of bottom-row hp and of the drawing hand
 const size=Math.max(14,S*.042),w=penWidth(said[1],size)+22,h=size*1.55,tx=bx+S/2,ty=by-margins(S).top*.55;
 cut(ctx,box(tx-w/2,ty-h/2,w,h),PAL.white,2,SHADE);
 penText(ctx,said[1],tx,ty,size,{fill:darkPaper(th)?PAL.ink:th.pen,align:'center'})}

// tutorial: long dashes in this paper's pen, a start dot, an arrow, and a pencil running along them
function guide(now,th){
 if(!G.guide?.strokes)return;
 const{bx,by,S}=V,P=G.guide.strokes.map(s=>s.map(p=>[bx+p[0]*S,by+p[1]*S])),under=darkPaper(th)?th.ink:PAL.white;
 ctx.lineCap='round';ctx.setLineDash([S*.038,S*.032]);for(const s of P){line(ctx,s,under,9);line(ctx,s,th.pen,5)}ctx.setLineDash([]);
 for(const s of P){const a=s[0],z=s[s.length-1],q=s[Math.max(0,s.length-5)],an=Math.atan2(z[1]-q[1],z[0]-q[0]),
   tip=(d,o)=>[z[0]+Math.cos(an+o)*d,z[1]+Math.sin(an+o)*d];
  cut(ctx,oval(a[0],a[1],7,7,10),th.pen,2.2,0,3);cut(ctx,[tip(13,0),tip(11,2.3),tip(11,-2.3)],th.pen,2.2,0,3)}
 const parts=[];let L=0;for(const s of P)for(let i=1;i<s.length;i++){const d=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);parts.push([s[i-1],s[i],d]);L+=d}
 let d=Math.min(1,now/Math.max(1100,L*3.2)%1.3)*L;
 for(const[a,b,l]of parts){if(d<=l||l===parts.at(-1)[2]){const k=clamp(d/(l||1));pencil(lerp(a[0],b[0],k),lerp(a[1],b[1],k),Math.max(30,S*.095));break}d-=l}}

/* ---------- feedback ---------- */
// a boss says something: a paper bubble over its head
let bark=null;
export function speak(e,str){bark={e,str,t:0}}
function bubble(dt){
 if(!bark||!G.page.es.includes(bark.e)||(bark.t+=dt)>2000){bark=null;return}
 const{e,str,t}=bark,{W,bx,by,S}=V,k=spring(seg(t,0,190))*(1-ease(seg(t,1840,2000))),size=Math.max(15,S*.048),w=penWidth(str,size)/2+size*.75,h=size*.95,
  px=bx+e.x*S,x=clamp(px+S*.06,w+8,W-w-8),y=by+(e.y-e.h/2/G.page.n)*S-h*.7,tx=clamp(px-x,-w*.6,w*.6);
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(-.02);
 cut(ctx,[[-w,-h*.6],[-w*.9,-h],[w*.92,-h*.95],[w,-h*.5],[w*.97,h*.65],[w*.88,h],[tx+size*.6,h],[tx-size*.1,h*1.75],[tx-size*.3,h],[-w*.9,h*.96],[-w*.98,h*.5]],PAL.white,2.5,SHADE);
 penText(ctx,str,0,0,size,{fill:PAL.ink,align:'center'});ctx.restore()}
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

// a few uneven clouds round the edges when a page slaps down: three lobes, one outline
function puffs(dt){
 if(puffT<0)return;puffT+=dt;const k=puffT/430;if(k>=1){puffT=-1;return}
 const{bx,by,S}=V,R=rng(12),grow=Math.sin(Math.PI*Math.min(1,k*1.1+.08))*(settings.calm?.6:1);
 for(let i=0;i<10;i++){const side=[0,1,2,3,1,0,1,3,2,1][i],f=.04+R()*.92,out=k*S*(.02+R()*.07),r=S*(.012+R()**1.6*.048)*grow;if(r<1)continue;
  const x=side<2?bx+f*S:side==2?bx-out*.3:bx+S+out*.3,y=side==0?by-out*.6:side==1?by+S+out*.4:by+f*S,
   across=side<2?[1,0]:[0,1],
   lobes=[[0,0,1],[-1,.2,.62],[.92,-.1,.74]].map(([a,b,q])=>oval(x+(a*across[0]+b*across[1])*r,y+(a*across[1]+b*across[0])*r,r*q,r*q*.86,12));
  for(const l of lobes)fill(ctx,l.map(p=>[p[0]+2,p[1]+4]),SHADE);
  for(const l of lobes)line(ctx,l,PAL.ink,3.6,true);
  for(const l of lobes)fill(ctx,l,PAL.white);
  line(ctx,oval(x,y,r*.55,r*.45,8,3.4,5),PAL.grey,1.6)}}

/* ---------- the page turn ---------- */
function prepare(){
 const page=G.page,{S,dpr}=V,a=leaf(page),{m,top}=margins(S);
 const[old,c]=canvas(a.w,a.h,dpr);c.drawImage(a.c,0,0,a.w,a.h);brush(c,G.last||[],-a.x,-a.y,S,page.theme);
 const[torn,t]=canvas(a.w,a.h,dpr),R=rng(page.w+2);t.drawImage(old,0,0,a.w,a.h);t.globalCompositeOperation='destination-out';
 const rip=[];for(let x=-4;x<=a.w+8;x+=9)rip.push([x,-a.y-top*.18+(R()-.5)*top*.5+(rip.length%2)*3]);
 fill(t,[[-4,-4],...rip,[a.w+8,-4]],'#000');t.globalCompositeOperation='source-over';line(t,rip,PAL.white,3.5);line(t,rip,PAL.ink,1.4);
 // the part that is paper, below the rip: flat (to fold the corners of), and with them folded (to crumple)
 const fw=S+2*m,fh=S+m+top*.18,[flat,f]=canvas(fw,fh,dpr),[bent,g]=canvas(fw,fh,dpr);
 f.fillStyle=page.theme.paper;f.fillRect(0,0,fw,fh);f.drawImage(torn,a.x+m,a.y+top*.18,a.w,a.h);
 g.translate(fw/2,fh/2);folded(g,flat,fw,fh,[1,1,1,1],page.theme.paper);
 return{page,old,torn,a,flat,bent,fw,fh,after:genWave(G.wave+2,G.seed),landed:false}}
// The next page as one picture, monsters riding on it. Built a monster a frame during play,
// so the turn does not have to draw them all at once. all: finish it now.
function nextPic(all){
 const next=G.next,{S,dpr}=V;
 if(ahead?.page!==next){const b=leaf(next),[nx,c]=canvas(b.w,b.h,dpr);c.drawImage(b.c,0,0,b.w,b.h);ahead={page:next,b,nx,c,todo:[...next.es].sort((a,b)=>a.y-b.y)}}
 while(ahead.todo.length){monsters(ahead.c,{...next,es:[ahead.todo.shift()]},0,-ahead.b.x,-ahead.b.y,S,{flat:true,look:[0,1],theme:G.page.theme});if(!all)break}
 return ahead}

// scraps thrown off the binding as the rip runs along it (worked out from t, so they follow it exactly)
function scraps(t){
 const{S,bx,by}=V,R=rng(6),{top}=margins(S);
 for(let i=0;i<13;i++){const at=(i+R())/13,age=t-at*.14,vx=(R()-.5)*S*1.3,vy=-S*(.25+R()*1.1),spin=(R()-.5)*30,s=S*(.016+R()*.028)*(1-seg(age,.18,.3));
  if(age<=0||s<1)continue;
  ctx.save();ctx.translate(bx+at*S+vx*age,by-top*.3+vy*age+S*4*age*age);ctx.rotate(spin*age);
  cut(ctx,[[-s,-s*.6],[s*.9,-s*.8],[s*.55,s*.1],[s,s*.7],[-s*.7,s*.6]],turn.page.theme.paper,1.8,SHADE,3);ctx.restore()}}

// the finished page: rips along the binding, folds its corners in, scrunches into a ball,
// lifts off the pad, draws back and is flung past the camera
function tossOld(t){
 const{W,H,S,bx,by}=V,{a,old,torn,page,flat,bent,fw,fh}=turn,{m,top}=margins(S),x=bx+a.x,y=by+a.y,paper=page.theme.paper;
 ctx.save();
 if(settings.calm){ctx.translate(0,ease(seg(t,.05,.5))*(H-by+top+40));ctx.drawImage(torn,x,y,a.w,a.h);ctx.restore();return}
 if(t<.13){const k=t/.13,front=k*a.w;ctx.translate(x,y+top);ctx.rotate(.04*k*k);ctx.translate(-x,-y-top+S*.012*k);
  ctx.drawImage(torn,x,y,a.w,a.h);ctx.save();ctx.beginPath();ctx.rect(x+front,y-9,a.w-front+9,a.h+18);ctx.clip();ctx.drawImage(old,x,y,a.w,a.h);ctx.restore();
  ctx.restore();scraps(t);return}
 const k=seg(t,.235,.4),lift=S*.13*ease(seg(t,.22,.41)),wind=ease(seg(t,.4,.48)),u=seg(t,.47,.66)**1.7,
  pulse=Math.max(0,Math.sin(seg(t,.24,.4)*TAU*2)),                                        // two hard squeezes
  cx=bx+S/2,cy=by+(S+m-top*.18)/2,x0=cx-S*.07*wind,y0=cy-lift-S*.02*wind,mx=x0+S*.3,my=y0-S*.34,ex=W+S*.8,ey=by+S*.8,
  mid=(p0,p1,p2)=>(1-u)*(1-u)*p0+2*u*(1-u)*p1+u*u*p2,px=mid(x0,mx,ex),py=mid(y0,my,ey),
  sc=1+1.7*u*u,rot=.04*(1-seg(t,.13,.3))-.35*wind+u*8;
 if(!k){ // corners over, one after another
  ctx.translate(cx,cy);ctx.rotate(rot);folded(ctx,flat,fw,fh,[0,1,2,3].map(i=>ease(seg(t,.13+i*.025,.18+i*.025))),paper);ctx.restore();return}
 const shape=wad(fw,fh,k,page.w+3),out=shape.rim.map(i=>[shape.V[i].x,shape.V[i].y]),gone=1-u;
 // its shadow stays on the pad: it comes apart from the ball as that lifts, and shrinks away as it leaves
 if(gone>.2){ctx.save();ctx.translate(lerp(x0+lift*.5,cx+S*.22,u),lerp(y0+lift*1.25,cy+S*.2,u));ctx.rotate(rot*.4);ctx.scale(gone,gone);fill(ctx,out,'rgba(51,35,26,.24)');ctx.restore()}
 if(u>.02&&u<.8){const dx=(1-u)*(mx-x0)+u*(ex-mx),dy=(1-u)*(my-y0)+u*(ey-my),l=Math.hypot(dx,dy)||1,r=S*.19*sc;ctx.lineCap='round';
  for(const[o,len]of[[-.7,.2],[0,.34],[.7,.24]]){const sx=px-dx/l*r*1.25-dy/l*r*o,sy=py-dy/l*r*1.25+dx/l*r*o;line(ctx,[[sx,sy],[sx-dx/l*S*len,sy-dy/l*S*len]],PAL.ink,3)}}
 ctx.translate(px,py);ctx.rotate(rot);ctx.scale(sc*(1-.09*pulse),sc*(1+.07*pulse));
 drawWad(ctx,bent,shape,k,paper);
 ctx.restore()}

// the next page: up from the far end, a little too far, then slap
function flyNext(t){
 const{S,bx,by}=V,{b,nx}=nextPic(true),k=seg(t,.34,.82),u=ease(k),calm=settings.calm,arc=calm?0:Math.sin(Math.PI*u),
  cx=bx+b.x+b.w/2,cy=by+b.y+b.h/2,s=lerp(cam.fp*FAR/S,1,u*u*(calm?1:1.15-.15*u))*(1+.12*arc);
 ctx.save();ctx.translate(lerp(cam.vx,cx,u),lerp(cam.vy+cam.ft*.08,cy,u)-arc*S*.17);
 if(!calm)ctx.rotate(-.11*Math.sin(Math.PI*1.6*k)*(1-k));
 ctx.scale(s,s*(1-.26*arc));
 ctx.fillStyle='rgba(51,35,26,.24)';ctx.fillRect(-S/2+S*.18*(1-u)+5,-S/2+S*.34*(1-u)+8,S,S);   // its own shape, closing up as it lands
 ctx.drawImage(nx,-b.w/2,-b.h/2,b.w,b.h);ctx.restore()}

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
 puffs(dt);
 if(landed)monsters(ctx,next,now,bx,by,S,{lift:e=>settings.calm?0:Math.sin(Math.PI*seg(t,.82+(e.id%5)*.014,.995))*.34});
 else if(t>=.34)flyNext(t);
 if(t<.66)tossOld(t);
 drawFx(ctx,V)}

/* ---------- a lesson stops time ---------- */
// a sheet of tracing paper over everything, with a hand-cut hole round what matters.
// The hole closes in from large and opens out again at the end; nothing fades.
let froze=null; // {L, now}: the moment this lesson stopped the clock
function tracing(th,now){
 const L=G.lesson;if(!L)return;
 const{W,H,bx,by,S}=V,f=focus(L),big=Math.hypot(W,H),
  open=settings.calm?0:Math.max(1-spring(seg(now-froze.now,0,300)),L.done?ease(seg(700-L.left,400,700)):0),
  cx=bx+S*(f?(f[0]+f[2])/2:.5),cy=by+S*(f?(f[1]+f[3])/2:.5),rx=(f?(f[2]-f[0])/2*S*1.08+8:0)+open*big,ry=(f?(f[3]-f[1])/2*S*1.08+8:0)+open*big,
  R=rng(31),sq=v=>Math.sign(v)*Math.sqrt(Math.abs(v)),
  hole=rx>2?Array.from({length:44},(_,i)=>{const a=i/44*TAU,j=(R()-.5)*4;return[cx+sq(Math.cos(a))*(rx+j),cy+sq(Math.sin(a))*(ry+j)]}):null;
 ctx.beginPath();ctx.rect(-B,-B,W+2*B,H+2*B);
 if(hole){hole.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1]));ctx.closePath()}
 ctx.globalAlpha=.6;ctx.fillStyle=th.paper;ctx.fill('evenodd');ctx.globalAlpha=1;
 if(hole){ctx.lineJoin='round';line(ctx,hole,PAL.ink,10,true);line(ctx,hole,PAL.white,6,true)}}

/* ---------- the frame ---------- */
// t stands still during a lesson (no bob, no line boil); now keeps the guide moving
function board(page,t,dt,now){
 const{bx,by,S}=V,th=page.theme;
 blit(pad(th));blit(leaf(page));blit(coils());
 drawFxUnder(ctx,V);
 strings(page);shield(dt);
 puffs(dt);
 drawTells(ctx,V,page,t);
 monsters(ctx,page,t,bx,by,S);
 blots(ctx,bx,by,S,th);
 bubble(dt);   // under the rings and thrown things: talk never hides an attack
 tracing(th,now);
 guide(now,th);
 drawTargets(ctx,V,page,t,th.pen);
 brush(ctx,G.strokes||[],bx,by,S,th);
 drawStrikes(ctx,V,page,t);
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
 else{turn=null;
  if(!G.lesson)froze=null;else if(froze?.L!==G.lesson)froze={L:G.lesson,now};
  const t=froze?.now??now;room(page?.theme||THEMES[0],t);
  if(page){far(G.next,t);board(page,t,dt,now)}else{blit(pad(THEMES[0]));blit(coils())}}
 ctx.restore();
 hurtEdges()}

// A picture of the run, for sharing: the game's name, a page with the ink on it, how far it got and where to play.
// shot {page,strokes}: the best doodle as it landed. Without one: the page as it ended.
export function snapshot(w=720,shot){
 const page=shot?.page||G.page,ink=shot?.strokes||(G.strokes?.length?G.strokes:G.last||[]),th=page?.theme||THEMES[0],
  S=Math.round(w*.86),side=(w-S)/2,{top}=margins(S),logo=w*.72,by=Math.round(w*.05+logo*.44+top),h=Math.round(by+S+w*.27),
  [pic,c]=canvas(w,h,1,true),put=a=>c.drawImage(a.c,side+a.x,by+a.y,a.w,a.h),sh=shadeOf(th),
  tag=(str,y,size,fill)=>{const tw=penWidth(str,size)+size*1.2,th=size*1.6;cut(c,box((w-tw)/2,y-th/2,tw,th),fill,w*.004,SHADE);penText(c,str,w/2,y,size,{fill:PAL.ink,align:'center'})};
 c.fillStyle=th.desk;c.fillRect(0,0,w,h);grain(c,w,h);
 put(padArt(th,S,1,sh));
 if(page)put(pageArt(th,page.n,S,1,page.w,sh));
 put(coilArt(S,1));
 if(page){monsters(c,page,0,side,by,S,{flat:true,look:[0,1]});if(!shot)blots(c,side,by,S,th);brush(c,ink,side,by,S,th)}
 c.save();c.translate(w/2,w*.03+logo*.22);drawLogo(c,logo,0,th);c.restore();
 tag(`Page ${G.wave}${G.ended?' · unlimited':''} · ${Math.round(G.score).toLocaleString('en-US')} points`,by+S+w*.095,w*(G.ended?.047:.058),PAL.yellow);
 tag(location.protocol=='https:'?(location.host+location.pathname).replace(/(index\.html)?$/,'').replace(/\/$/,''):'Anything you draw is a spell!',by+S+w*.2,w*.034,PAL.white);
 return pic}
