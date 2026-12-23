// Turns an analysed drawing into hits: loops trap, lines slice, corners spark, crossings explode, twins beam.
import {G,sticker} from './state.js';
import {CFG,KINDS} from './config.js';
import {damage,trap,shield,alive,cutShots} from './combat.js';
import {analyze} from './grammar.js';
import {fx,float} from './art/fx.js';
import {resample,dist,segDist,inside,mean,clamp,crosses} from './util.js';

let page=null,later=[],zones=[];      // delayed echoes, lingering burns and plugholes: all die with the page
const sync=()=>{if(G.page!==page){page=G.page;later=[];zones=[]}};

const nOf=()=>G.page?.n||3;
const mid=e=>{const n=nOf();return[e.x??(e.c+e.w/2)/n,e.y??(e.r+e.h/2)/n]};
// hitbox: the monster's cells, a little snug. near() is the closest point of it to q.
const near=(e,q)=>{const[x,y]=mid(e),n=nOf(),hw=e.w*.44/n,hh=e.h*.44/n;return[clamp(q[0],x-hw,x+hw),clamp(q[1],y-hh,y+hh)]};
const far=(e,q)=>dist(q,near(e,q));

// The longest run any ONE stroke has inside a monster. Dabs and re-entries never add up.
function touch(e,S){
 let len=0,at=null;
 for(const s of S){const hit=s.filter(q=>far(e,q)<=CFG.R*.8);
  if(hit.length&&hit.length*.01>len){len=hit.length*.01;at=hit[hit.length>>1]}}
 return at&&{len,at:near(e,at)}}

const hit=(e,amount,src,at)=>{if(!e.dead&&amount>0)damage(e,amount,src,at)};
const trapMs=(e,mul)=>((KINDS[e.kind]?.boss?CFG.trapBoss:CFG.trap)+1000*sticker('wrap'))*clamp(mul,.5,1);

// own: the player drew this exact ink (not a mirror or carbon copy)
function run(a,mul,own,once){
 const strokes=a.lines.map(s=>resample(s,.01)),m=a.master?.k;

 cutShots(crosses(strokes,CFG.shotR));   // stamps and copies break thrown things too
 for(const l of a.loops){
  const got=alive().filter(e=>inside(mid(e),l.poly));
  for(const e of got)trap(e,trapMs(e,mul));
  if(got.length)fx('trap',{poly:l.poly});
  else if(own&&!once.shield&&l.r>=.06){once.shield=true;if(shield()!==false){fx('shield',{x:l.c[0],y:l.c[1]});float(l.c[0],Math.min(.95,l.c[1]+.17),'SHIELD!','#1f86ba',22)}}}

 for(const s of strokes){                // a circling stroke stays thin, so whoever is inside still shows
  const ring=dist(s[0],s[s.length-1])<.12&&dist(s[0],s[s.length>>1])>.08;
  fx('slash',{pts:s,w:Math.min(1,.35+mul*.65)*(ring?.55:1)});if(sticker('wet'))fx('wet',{pts:s})}
 for(const e of alive()){
  const t=touch(e,strokes);if(!t)continue;
  if(e.kind=='urchin'){if(own){G.ink=Math.max(0,G.ink-.8);fx('ink',{x:t.at[0],y:t.at[1]});float(t.at[0],t.at[1],'OUCH! -ink','#ad232d',18)}continue}
  const x=Math.min(e.kind=='eel'?3:2,t.len*nOf());
  if(sticker('wet'))e.wet=CFG.wet*sticker('wet');
  hit(e,(CFG.dmg.line+CFG.dmg.lineIn*x)*(1+.4*sticker('nib'))*mul,'line',t.at)}

 for(const c of a.corners){
  let from=c,hops=1+sticker('socks')+(m=='zigzag'?2:0);const got=new Set();
  for(let k=0;k<hops;k++){
   let e=null,best=CFG.sparkHop;for(const q of alive()){const d=far(q,from);if(!got.has(q)&&d<=best){best=d;e=q}}
   if(!e){if(!k)fx('spark',{a:c,b:[c[0]+(Math.random()-.5)*.14,c[1]-.04-Math.random()*.08],dud:1,delay:60});break}
   got.add(e);const at=near(e,from);
   fx('spark',{a:from,b:at,delay:k*70});
   const soaked=e.wet>0&&sticker('wet')?1.5+.5*sticker('wet'):1;
   if(e.kind=='jelly')hops++;
   from=mid(e);hit(e,CFG.dmg.spark*soaked*mul,'spark',at)}}

 const R=CFG.burstR*(1+.25*sticker('bang'));
 a.cross.forEach((p,i)=>{
  fx('boom',{x:p[0],y:p[1],r:i?R*.75:R,delay:i*70,quiet:i>0||a.master});   // one shout is plenty
  cutShots((x,y)=>dist([x,y],p)<=R);
  for(const e of alive())if(far(e,p)<=R)hit(e,CFG.dmg.burst*mul,'burst',near(e,p));
  const c=sticker('crayon');
  if(c){const ms=2000*c;fx('burn',{x:p[0],y:p[1],r:R*.75,ms});zones.push({x:p[0],y:p[1],r:R*.75,left:ms,wait:1000,every:1000,dmg:CFG.burn*mul,burn:1})}});

 for(const b of a.beams){
  const w=Math.max(CFG.R*2,Math.min(.16,b.w))*(1+sticker('marker')),line=resample([b.a,b.b],.02);
  fx('beam',{a:b.a,b:b.b,w});
  for(const e of alive()){const got=line.filter(q=>far(e,q)<=w/2);if(!got.length)continue;
   const c=mid(e);hit(e,CFG.dmg.beam*mul,'beam',near(e,got.reduce((x,y)=>dist(y,c)<dist(x,c)?y:x)))}}

 if(m)masterpiece(m,a,strokes,mul,own,once)}

function masterpiece(k,a,strokes,mul,own,once){
 const all=strokes.flat(),c=mean(all);
 if(k=='star')alive().forEach((e,i)=>{const p=mid(e);fx('star',{x:p[0],y:p[1],delay:80+i*55});hit(e,mul,'sun')});
 if(k=='hash'){
  // everyone the # touches, plus whoever sits in its middle square
  const X=a.cross,box=X.length>2&&[0,1].map(i=>[Math.min(...X.map(p=>p[i])),Math.max(...X.map(p=>p[i]))]);
  for(const e of alive()){const p=mid(e);
   if(touch(e,strokes)||box&&p[0]>box[0][0]&&p[0]<box[0][1]&&p[1]>box[1][0]&&p[1]<box[1][1]){
    trap(e,trapMs(e,mul)+1000);const r=.55*e.w/nOf();fx('trap',{poly:Array.from({length:25},(_,i)=>[p[0]+r*Math.cos(i/24*6.2832),p[1]+r*Math.sin(i/24*6.2832)]),delay:100})}}}
 if(k=='spiral'){
  const r=Math.max(...all.map(p=>dist(p,c)))+CFG.R;
  fx('spiral',{x:c[0],y:c[1],r});zones.push({x:c[0],y:c[1],r,left:2100,wait:350,every:350,dmg:.25*mul,drag:1})}
 if(k=='sun'){
  fx('sun',{x:c[0],y:c[1]});
  for(const e of alive()){e.burn=2000;hit(e,CFG.burn*mul,'sun')}
  zones.push({all:1,left:2000,wait:1000,every:1000,dmg:CFG.burn*.5*mul,burn:1})}
 if(own&&!once.name){once.name=true;float(clamp(c[0],.25,.75),clamp(c[1],.12,.9),a.master.n.toUpperCase()+'!','#f9d648',26)}}

export function castDrawing(strokes,{mul=1,echo=false}={}){
 sync();
 const a=analyze(strokes),once={};
 run(a,mul,!echo,once);
 const m=sticker('mirror'),c=sticker('carbon');
 if(m)run(analyze(strokes.map(s=>s.map(([x,y])=>[1-x,y]))),mul*.4*m,false,once);
 if(!echo){
  const copy=strokes.map(s=>s.map(p=>[p[0],p[1]]));
  if(c)later.push({t:600,st:copy,mul:mul*.3*c});
  if(a.master?.k=='infinity')later.push({t:850,st:copy,mul})}
 return a}

export function updateSpells(dt){
 sync();
 for(const q of later)q.t-=dt;
 const due=later.filter(q=>q.t<=0);later=later.filter(q=>q.t>0);
 for(const q of due)castDrawing(q.st,{mul:q.mul,echo:true});
 for(const z of zones){
  const step=Math.min(dt,z.left);z.left-=dt;z.wait-=step;
  const got=alive().filter(e=>z.all||far(e,[z.x,z.y])<=z.r);
  if(z.drag){const k=Math.min(.3,step/500);for(const e of got){if(KINDS[e.kind]?.boss)continue;const[x,y]=mid(e),d=dist([x,y],[z.x,z.y]);
   if(d>.07){e.x=x+(z.x-x)*k;e.y=y+(z.y-y)*k}}}
  while(z.wait<=0){z.wait+=z.every;for(const e of got){if(z.burn)e.burn=Math.max(e.burn||0,z.every);hit(e,z.dmg,'burn',z.all?undefined:near(e,[z.x,z.y]))}}}
 zones=zones.filter(z=>z.left>0)}

// short live label while drawing
export function preview(strokes){
 const a=analyze(strokes);
 if(!a.lines.length)return'';
 if(a.master)return !G.found||G.found.includes(a.master.k)?a.master.n+'!':'Secret doodle!';
 const out=[],n=(k,one,many)=>k&&out.push(k>1?k+' '+many:one);
 const full=a.loops.filter(l=>alive().some(e=>inside(mid(e),l.poly))).length;
 n(full,'Trap','traps');n(a.loops.length-full&&!full?1:0,'Shield','shields');
 n(a.cross.length,'boom','booms');n(a.beams.length,'beam','beams');n(a.corners.length,'spark','sparks');
 if(!out.length)n(a.lines.length,'Slash','slashes');
 const s=out.join(' + ');return s[0].toUpperCase()+s.slice(1)}
