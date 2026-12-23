// The rules. No ui, render or audio here: everything is announced through emit(), and it runs in node.
// Boss parts for the art: boss_eyes open 0/1 = left/right eye. boss_chomp fists[0/1] = left/right half.
// boss_spill arms = quadrants [top-left, top-right, bottom-left, bottom-right]. face 1 = looking right.
import {G,settings,sticker,maxInk} from './state.js';
import {emit} from './bus.js';
import {CFG,KINDS,STICKERS,SLOTS} from './config.js';
import {genWave,rng,hash} from './waves.js';
import {castDrawing,updateSpells} from './spells.js';

const GRACE=900,SHIELD_DRY=5000,BLOT=6000,GUARD_DOWN=2000,DIRECT=['line','spark','burst','beam'];
export const alive=()=>(G.page?.es||[]).filter(e=>!e.dead);
const boss=e=>!!KINDS[e.kind].boss;
const near=(a,b)=>a!==b&&a.c<=b.c+b.w&&b.c<=a.c+a.w&&a.r<=b.r+b.h&&b.r<=a.r+a.h;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

export function newGame({seed=Math.floor(Math.random()*1e9),daily=false}={}){
 for(const k in G)delete G[k];
 Object.assign(G,{state:'play',seed,daily,wave:1,hp:CFG.hp,maxHp:CFG.hp,sh:0,shCd:0,grace:0,strokes:[],cur:null,aid:null,idle:null,last:null,look:[.5,.5],
  page:genWave(1,seed),next:genWave(2,seed),turn:0,clearT:0,stickers:{},offer:[],stamps:[null,null],shk:0,hurt:0,kills:0,casts:0,castHits:0,combo:0,score:0,blots:[],found:[],t:0,
  rand:rng(hash(seed+':run'))});
 G.ink=maxInk();emit('wave',G.page);
}

/* ---------- hitting monsters ---------- */
export function damage(e,amount,src,at){
 if(!e||e.dead||!(amount>0))return 0;
 let crit=false;const direct=DIRECT.includes(src),miss=()=>{e.fl=.6;emit('hit',e,0,src,crit);return 0};
 if(direct)G.castHits++;
 if(e.kind=='mug'&&e.hide&&src!='burst')return miss();
 if(e.kind=='boss_eyes'&&at&&(at[0]>e.x)!=!!e.open)return miss();
 if(direct&&e.wind>0){crit=true;e.t=Math.min(e.T,e.t+CFG.stagger*Math.min(1,amount));e.wind=0;amount*=CFG.crit*(1+.5*sticker('glitter'));emit('crit',e)} // a poke barely delays it
 if(e.bubble){e.bubble=false;e.regrow=5000;return miss()}
 if(e.trap>0)amount*=1+.5*sticker('wrap');
 if(e.guard&&!(e.trap>0)&&(e.kind=='boss_claw'||src=='line'||src=='beam'))amount*=.25;
 const parts=e.fists||e.arms;
 if(parts&&parts.some(v=>v>0)){
  const i=!at?-1:e.fists?+(at[0]>e.x):(at[0]>e.x)+2*(at[1]>e.y);
  if(parts[i]>0){parts[i]=Math.max(0,parts[i]-amount);return landed(e,amount,src,crit)}
  amount*=.25}
 e.hp-=amount;landed(e,amount,src,crit);
 if(e.hp<=1e-6&&!e.dead)kill(e);
 return amount;
}
function landed(e,amount,src,crit){
 e.fl=1;G.score+=Math.round(amount*10*(1+Math.min(G.combo,10)/10));emit('hit',e,amount,src,crit);
 const clip=sticker('clip');
 if(clip&&src!='clip'){const o=alive().filter(o=>near(e,o)).sort((a,b)=>dist(e,a)-dist(e,b))[0];if(o)damage(o,amount*.3*clip,'clip')}
 return amount;
}
function kill(e){
 e.dead=true;e.dt=0;e.hp=0;e.wind=0;G.kills++;G.score+=boss(e)?500:Math.round(KINDS[e.kind].cost*50);
 G.ink=Math.min(maxInk(),G.ink+CFG.ink.kill*(1+sticker('drip')));
 if(boss(e))G.hp=Math.min(G.maxHp,G.hp+1);
 emit('kill',e);
 const pop=sticker('popcorn');if(pop)for(const o of alive().filter(o=>near(e,o)))damage(o,pop,'clip');
}
export function trap(e,ms){
 if(!e||e.dead)return;
 if(boss(e))ms=Math.min(ms,CFG.trapBoss+1000*sticker('wrap'));
 // loops wear off: each fresh trap on the same monster is shorter, so no build can lock a page forever
 const t=ms*.75**(e.worn||0);
 if(t>(e.trap||0)+200){e.trap=t;e.worn=(e.worn||0)+1;if(Math.round(e.worn)==4)emit('toast','It is getting wise to that loop')}
 if(e.guard)e.guard=false;
}
export function shield(){
 if(G.shCd>0){emit('toast','The shield is still drying');return false}
 G.sh=Math.min(CFG.maxShield+sticker('tape'),G.sh+1);return true;
}

/* ---------- casting and stamps ---------- */
function spell(strokes){
 G.casts++;G.castHits=0;
 const a=castDrawing(strokes,{mul:1});
 G.combo=G.castHits?G.combo+1:0;
 const m=a?.master;if(m&&!G.found.includes(m.k)){G.found.push(m.k);emit('found',m)}
 emit('cast',{...a,strokes,hits:G.castHits,combo:G.combo});
}
export function cast(){
 if(G.state!='play')return;
 const st=G.strokes.filter(s=>s.length>1);G.strokes=[];G.cur=null;G.aid=null;G.idle=null;
 if(st.length){G.last=st;spell(st)}
}
const plen=s=>s.reduce((n,p,i)=>i?n+Math.hypot(p[0]-s[i-1][0],p[1]-s[i-1][1]):0,0);
export function keepStamp(i){
 if(!G.last||!(i in G.stamps))return;
 G.stamps[i]={strokes:G.last.map(s=>s.map(p=>[p[0],p[1]])),ink:G.last.reduce((n,s)=>n+Math.max(CFG.ink.min,plen(s)),0),cd:G.stamps[i]?.cd||0};
 emit('toast','Kept as a stamp');
}
export function stamp(i){
 const s=G.stamps?.[i];if(G.state!='play'||!s||s.cd>0)return;
 const e=alive().sort((a,b)=>(a.trap>0)-(b.trap>0)||a.t-b.t)[0];if(!e)return;
 const cost=s.ink*CFG.stampCost;
 if(G.ink<cost)return emit('toast','Not enough ink for that stamp yet');
 const pts=s.strokes.flat(),mid=k=>(Math.min(...pts.map(p=>p[k]))+Math.max(...pts.map(p=>p[k])))/2,dx=e.x-mid(0),dy=e.y-mid(1);
 G.ink-=cost;s.cd=CFG.stampCd;emit('stamp',i);
 spell(s.strokes.map(st=>st.map(p=>[p[0]+dx,p[1]+dy])));
}

/* ---------- the monsters' turn ---------- */
function hurt(e,hearts){
 G.grace=GRACE;const blocked=G.sh>0;
 if(blocked){G.sh--;G.shCd=SHIELD_DRY}
 else{G.hp=Math.max(0,G.hp-hearts);G.combo=0;G.hurt=1;if(settings.shake&&!settings.calm)G.shk=1}
 emit('hurt',e,blocked);
 if(G.hp<=0){G.state='over';G.idle=null;G.aid=null;G.cur=null;emit('over')}
}
const addBlot=()=>G.blots.push({x:.15+.7*G.rand(),y:.15+.7*G.rand(),r:.13,t:BLOT});
function attack(e){
 if(e.kind!='blot'&&G.grace>0){e.t=G.grace;return} // never two hits on top of each other
 e.atk=1;e.t=e.T;e.wind=0;
 if(e.kind=='blot'){addBlot();G.ink=Math.max(0,G.ink-.8);return emit('toast','Blotto drank your ink!')}
 if(e.kind=='boss_spill')addBlot();
 if(e.kind=='puffer'){e.dead=true;e.dt=0;e.puff=1} // bursts once: no kill reward
 hurt(e,KINDS[e.kind].atk||1);
}
// cells a monster is standing on, for movers looking for room
const taken=(c,r,self)=>alive().some(o=>o!==self&&r>=o.r&&r<o.r+o.h&&(o.kind=='shark'?c>=Math.floor(o.x*G.page.n-o.w/2+.01)&&c<Math.ceil(o.x*G.page.n+o.w/2-.01):c>=o.c&&c<o.c+o.w));
function swim(e,dt){
 const n=G.page.n,half=e.w/2/n,x=e.x+e.face*.45/n*dt/1000,edge=e.face>0?Math.ceil((x+half)*n-.001)-1:Math.floor((x-half)*n+.001);
 if(edge<0||edge>=n||taken(edge,e.r,e))e.face=-e.face;else{e.x=x;e.c=Math.round(x*n-e.w/2)}
 rubOut(e.x-half,e.r/n,e.x+half,(e.r+1)/n);
}
function rubOut(x0,y0,x1,y1){
 const inside=p=>p[0]>=x0&&p[0]<=x1&&p[1]>=y0&&p[1]<=y1;
 if(!G.strokes.some(s=>s.some(inside)))return;
 const out=[];
 for(const s of G.strokes){const bits=[[]];for(const p of s){if(!inside(p))bits.at(-1).push(p);else if(bits.at(-1).length)bits.push([])}
  if(s===G.cur){const tail=bits.pop(),end=s.at(-1);out.push(...bits.filter(b=>b.length>1));s.splice(0,s.length,...(tail.length?tail:[end]));out.push(s)} // the pen keeps writing into this same array
  else out.push(...bits.filter(b=>b.length>1))}
 G.strokes=out;
}
function behave(e,dt){
 const n=G.page.n;
 switch(e.kind){
  case'jelly':if((e.beat=(e.beat||0)+dt)>2800){e.beat=0;
    const free=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[e.c+a,e.r+b]).filter(([c,r])=>c>=0&&r>=0&&c<n&&r<n&&!taken(c,r,e));
    if(free.length)[e.c,e.r]=free[Math.floor(G.rand()*free.length)]}break;
  case'nurse':if((e.beat=(e.beat||0)+dt)>3500){e.beat=0;
    const sick=alive().filter(o=>near(e,o)&&o.hp<o.max);
    if(sick.length){e.heal=1;for(const o of sick)o.hp=Math.min(o.max,o.hp+1)}}break;
  case'mug':if((e.beat=(e.beat||0)+dt)>(e.hide?3000:2000)){e.beat=0;e.hide=!e.hide}break;
  case'boss_eyes':if((e.beat=(e.beat||0)+dt)>3500){e.beat=0;e.open=1-e.open}break;
  case'shark':swim(e,dt);break;
  case'fish':{const p=G.page.es[e.pair];
    if(!e.angry&&p?.dead&&p.dt>1500){e.angry=true;e.T/=2;e.t=Math.min(e.t,e.T)}}break;
 }
}
function monsters(dt){
 const rate=1-.15*sticker('nap');
 for(const e of G.page.es){
  if(G.state!='play')return;if(e.dead)continue;
  e.wet=Math.max(0,e.wet-dt);e.burn=Math.max(0,e.burn-dt);
  if(!(e.trap>0))e.worn=Math.max(0,(e.worn||0)-dt/9000); // it forgets, slowly
  if(e.kind=='crab'||e.kind=='boss_claw'){e.down=e.trap>0?GUARD_DOWN:Math.max(0,(e.down||0)-dt);e.guard=!(e.trap>0)&&!e.down}
  if(e.trap>0){e.trap=Math.max(0,e.trap-dt);continue} // trapped: all its clocks stop
  if(e.kind=='ghost'&&!e.bubble&&(e.regrow-=dt)<=0)e.bubble=true;
  behave(e,dt);
  e.t-=dt*rate;e.wind=Math.max(0,Math.min(1,1-e.t/CFG.wind));
  if(e.kind=='puffer')e.puff=Math.max(0,Math.min(1,1-e.t/e.T));
  if(e.t<=0)attack(e);
 }
}

/* ---------- page flow ---------- */
function offers(){
 const full=Object.keys(G.stickers).length>=SLOTS;
 const ok=Object.keys(STICKERS).filter(k=>k=='snack'?G.hp<G.maxHp:sticker(k)<STICKERS[k].max&&(sticker(k)||!full));
 const out=[];while(out.length<3&&ok.length)out.push(...ok.splice(Math.floor(G.rand()*ok.length),1));
 if(out.length<3&&!out.includes('snack'))out.push('snack');
 return out;
}
const turnPage=()=>{G.state='turn';G.turn=0};
export function pickSticker(id){
 if(G.state!='pick'||!G.offer.includes(id))return;
 if(id=='snack')G.hp=Math.min(G.maxHp,G.hp+2);else{G.stickers[id]=sticker(id)+1;if(id=='well')G.ink+=1}
 G.offer=[];turnPage();
}
function cleared(){
 G.score+=100*G.wave;G.clearT=0;G.idle=null;
 if(G.wave%CFG.stickerEvery==0||G.page.boss){G.state='pick';G.offer=offers();emit('pick',G.offer)}else turnPage();
}
function nextPage(){
 G.wave++;G.page=G.next;G.next=genWave(G.wave+1,G.seed);
 Object.assign(G,{state:'play',turn:0,strokes:[],cur:null,aid:null,idle:null,blots:[]});
 emit('wave',G.page);emit('toast',G.page.boss?`Page ${G.wave}: ${KINDS[G.page.es[0].kind].n}!`:`Page ${G.wave}`);
}
export function update(dt){
 if(!G.page||G.state=='menu'||G.state=='pause')return;
 const n=G.page.n,glide=Math.min(1,dt/180);
 for(const e of G.page.es){
  e.fl=Math.max(0,e.fl-dt/250);e.atk=Math.max(0,e.atk-dt/400);e.heal=Math.max(0,e.heal-dt/800);
  if(e.dead)e.dt+=dt;else if(e.kind!='shark'){e.x+=((e.c+e.w/2)/n-e.x)*glide;e.y+=((e.r+e.h/2)/n-e.y)*glide}
 }
 G.hurt=Math.max(0,G.hurt-dt/700);G.shk=Math.max(0,G.shk-dt/450);
 if(G.state=='over'||G.state=='pick')return;
 G.ink=Math.min(maxInk(),G.ink+CFG.ink.regen*(1+.25*sticker('refill'))*dt/1000);
 if(G.state=='turn'){if((G.turn=Math.min(1,G.turn+dt/CFG.turn))>=1)nextPage();return}
 G.t+=dt;G.grace=Math.max(0,G.grace-dt);G.shCd=Math.max(0,G.shCd-dt);
 for(const s of G.stamps)if(s)s.cd=Math.max(0,s.cd-dt);
 for(const b of G.blots)b.t-=dt;G.blots=G.blots.filter(b=>b.t>0);
 if(settings.auto&&G.idle!=null&&G.aid==null&&(G.idle-=dt)<=0)cast();
 updateSpells(dt);
 monsters(dt);
 if(G.state=='play'&&!alive().length&&(G.clearT+=dt)>500)cleared(); // let the last pop be seen
}
