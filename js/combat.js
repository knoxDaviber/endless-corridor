// The rules. No ui, render or audio here: everything is announced through emit(), and it runs in node.
// Boss parts for the art: boss_eyes open 0/1 = left/right eye. boss_chomp fists[0/1] = left/right half.
// boss_spill arms = quadrants [top-left, top-right, bottom-left, bottom-right]. face 1 = looking right.
import {G,settings,sticker,maxInk} from './state.js';
import {emit} from './bus.js';
import {CFG,KINDS,MOVES,ROAM,STICKERS,SLOTS} from './config.js';
import {genWave,rng,hash} from './waves.js';
import {castDrawing,updateSpells} from './spells.js';
import {analyze} from './grammar.js';
import {shotAt,crosses,resample} from './util.js';

const GRACE=900,SHIELD_DRY=5000,BLOT=6000,GUARD_DOWN=2000,DIRECT=['line','spark','burst','beam'];
export const alive=()=>(G.page?.es||[]).filter(e=>!e.dead);
const boss=e=>!!KINDS[e.kind].boss;
const near=(a,b)=>a!==b&&a.c<=b.c+b.w&&b.c<=a.c+a.w&&a.r<=b.r+b.h&&b.r<=a.r+a.h;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

export function newGame({seed=Math.floor(Math.random()*1e9),daily=false}={}){
 for(const k in G)delete G[k];
 Object.assign(G,{state:'play',seed,daily,wave:1,hp:CFG.hp,maxHp:CFG.hp,sh:0,shCd:0,grace:0,strokes:[],cur:null,aid:null,idle:null,last:null,look:[.5,.5],
  page:genWave(1,seed),next:genWave(2,seed),turn:0,clearT:0,stickers:{},offer:[],stamps:[null,null],shk:0,hurt:0,kills:0,casts:0,castHits:0,combo:0,score:0,blots:[],shots:[],found:[],t:0,ended:false,
  rand:rng(hash(seed+':run'))});
 G.ink=maxInk();emit('wave',G.page);
}

/* ---------- hitting monsters ---------- */
// free cells a monster could be in, for the ones that flit
const gaps=e=>{const n=G.page.n;return Array.from({length:n*n},(_,i)=>[i%n,Math.floor(i/n)]).filter(([c,r])=>(c!=e.c||r!=e.r)&&!taken(c,r,e))};
function flit(e,to){if(to.length)[e.c,e.r]=to[Math.floor(G.rand()*to.length)]}
export function damage(e,amount,src,at){
 if(!e||e.dead||!(amount>0))return 0;
 // the moth is never where a line is, unless she is busy or has only just jumped
 if(e.kind=='moth'&&(src=='line'||src=='beam')&&!(e.trap>0)&&!(e.wind>0)&&!(e.dodged>0)){e.dodged=900;emit('dodge',e);flit(e,gaps(e));return 0}
 let crit=false;const direct=DIRECT.includes(src),miss=()=>{e.fl=.6;emit('hit',e,0,src,crit);return 0};
 if(direct)G.castHits++;
 if(e.kind=='mug'&&e.hide&&src!='burst')return miss();
 if(e.kind=='boss_eyes'&&at&&(at[0]>e.x)!=!!e.open)return miss();
 if(direct&&e.wind>0&&!boss(e)){crit=true;e.t=Math.min(e.T,e.t+CFG.stagger*Math.min(1,amount));e.wind=0;amount*=CFG.crit*(1+.5*sticker('glitter'));emit('crit',e)} // a poke barely delays it
 if(e.bubble){e.bubble=false;e.regrow=5000;return miss()}
 if(e.daze>0)amount*=CFG.dazeDmg;
 if(e.trap>0)amount*=1+.5*sticker('wrap');
 if(e.guard&&!(e.trap>0)&&(e.kind=='boss_claw'||(e.kind=='ruler'?src!='beam':src=='line'||src=='beam')))amount*=.25;
 const parts=e.fists||e.arms,big=direct&&e.wind>0&&e.move?.stop=='hit';
 if(parts&&parts.some(v=>v>0)){
  const i=!at?-1:e.fists?+(at[0]>e.x):(at[0]>e.x)+2*(at[1]>e.y);
  if(parts[i]>0){
   if(big&&i==e.part){crit=true;e.need-=amount;amount*=CFG.crit}
   parts[i]=Math.max(0,parts[i]-amount);landed(e,amount,src,crit);
   if(e.part==i&&e.wind>0&&(e.need<=0||!parts[i]))stop(e);
   return amount}
  amount*=.25}
 if(big&&!e.move.part){crit=true;e.need-=amount;amount*=CFG.crit}
 e.hp-=amount;landed(e,amount,src,crit);
 if(e.hp<=1e-6&&!e.dead)kill(e);
 else if(big&&!e.move.part&&e.need<=0&&!e.dead)stop(e);
 return amount;
}
function landed(e,amount,src,crit){
 e.fl=1;G.score+=Math.round(amount*10*(1+Math.min(G.combo,10)/10));emit('hit',e,amount,src,crit);
 const clip=sticker('clip');
 if(clip&&src!='clip'){const o=alive().filter(o=>near(e,o)).sort((a,b)=>dist(e,a)-dist(e,b))[0];if(o)damage(o,amount*.3*clip,'clip')}
 return amount;
}
function kill(e){
 if(e.kind=='doll'&&e.layer<2){ // there is a smaller, quicker one inside; what was left of the blow is lost
  e.layer++;e.hp=e.max=Math.max(1,Math.round(e.max*.85));e.T=Math.round(e.T*.8);e.t=e.T;e.wind=0;e.warned=false;return emit('layer',e)}
 e.dead=true;e.dt=0;e.hp=0;e.wind=0;G.kills++;G.score+=boss(e)?500:Math.round(KINDS[e.kind].cost*50);
 G.ink=Math.min(maxInk(),G.ink+CFG.ink.kill*(1+sticker('drip')));
 if(boss(e)){G.hp=Math.min(G.maxHp,G.hp+1);cutShots(()=>true)}
 emit('kill',e);
 const pop=sticker('popcorn');if(pop)for(const o of alive().filter(o=>near(e,o)))damage(o,pop,'clip');
}
export function trap(e,ms){
 if(!e||e.dead)return;
 if(e.wind>0&&e.move?.stop=='loop')return stop(e);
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
function spell(strokes,how={}){ // how {quick} or {stamp}: worth more than waiting
 G.casts++;G.castHits=0;
 const a=castDrawing(strokes,{mul:how.stamp?CFG.stampMul:how.quick?CFG.quick:1});
 for(const e of alive())if(e.wind>0&&solves(a,e))stop(e);
 G.combo=G.castHits?G.combo+1:0;
 const m=a?.master;if(m&&!G.found.includes(m.k)){G.found.push(m.k);emit('found',m)}
 emit('cast',{...a,...how,strokes,hits:G.castHits,combo:G.combo});
}
// a big move answered with a shape: a corner on him, twins with one through him, a crossing on him. A sloppy finger will do.
export function solves(a,e){
 const k=e.move?.stop,u=1/G.page.n,on=([x,y])=>Math.abs(x-e.x)<=e.w*u/2+.04&&Math.abs(y-e.y)<=e.h*u/2+.04;
 return k=='corner'?a.corners.some(on):k=='cross'?a.cross.some(on):k=='beam'&&a.beams.length>0&&a.lines.some(s=>resample(s,.02).some(on))}
export function cast(quick=false){
 if(G.state!='play')return;
 const st=G.strokes.filter(s=>s.length>1);G.strokes=[];G.cur=null;G.aid=null;G.idle=null;
 if(!st.length)return;
 const L=G.lesson; // in a lesson only the asked-for drawing does anything
 if(L&&!L.done&&!L.ok(analyze(st),st,quick)){G.ink=maxInk();return emit('fizzle')}
 G.last=st;spell(st,{quick});
}
const plen=s=>s.reduce((n,p,i)=>i?n+Math.hypot(p[0]-s[i-1][0],p[1]-s[i-1][1]):0,0);
export function keepStamp(i){
 if(!G.last||!(i in G.stamps))return;
 G.stamps[i]={strokes:G.last.map(s=>s.map(p=>[p[0],p[1]])),ink:G.last.reduce((n,s)=>n+Math.max(CFG.ink.min,plen(s)),0),cd:G.stamps[i]?.cd||0,stapled:!!G.stamps[i]?.stapled};
 emit('toast','Kept as a stamp');
}
export function stamp(i){
 const s=G.stamps?.[i];if(G.state!='play'||!s||s.cd>0)return;
 // it aims itself: at the ringed spot of a big move first, then at whoever attacks next
 const big=e=>e.wind>0&&!!e.move?.stop,e=alive().sort((a,b)=>big(b)-big(a)||(a.trap>0)-(b.trap>0)||a.t-b.t)[0];if(!e)return;
 const cost=s.ink*CFG.stampCost;
 if(G.ink<cost)return emit('toast','Not enough ink for that stamp yet');
 const pts=s.strokes.flat(),mid=k=>(Math.min(...pts.map(p=>p[k]))+Math.max(...pts.map(p=>p[k])))/2,[ax,ay]=big(e)?aim(e):[e.x,e.y],dx=ax-mid(0),dy=ay-mid(1);
 G.ink-=cost;s.cd=CFG.stampCd;emit('stamp',i);
 spell(s.strokes.map(st=>st.map(p=>[p[0]+dx,p[1]+dy])),{stamp:true});
}

/* ---------- the monsters' turn ---------- */
function hurt(e,hearts){
 G.grace=GRACE;const blocked=G.sh>0;
 if(blocked){G.sh--;G.shCd=SHIELD_DRY}
 else{G.hp=Math.max(0,G.hp-hearts);G.combo=0;G.hurt=1;if(settings.shake&&!settings.calm)G.shk=1}
 emit('hurt',e,blocked);
 if(G.hp<=0){G.state='over';G.idle=null;G.aid=null;G.cur=null;emit('over')}
 return!blocked;
}
// Staple Gator: one of your stamps is shut for as long as it would take to dry
function staple(){
 const free=G.stamps.flatMap((s,i)=>s&&!s.stapled?[i]:[]);if(!free.length)return;
 const i=free[Math.floor(G.rand()*free.length)];Object.assign(G.stamps[i],{cd:CFG.stampCd,stapled:true});emit('staple',i);
}
const addBlot=(x=.15+.7*G.rand(),y=.15+.7*G.rand())=>G.blots.push({x,y,r:.13,t:BLOT});
// bosses take turns: throw something, then a big move
const bigNext=e=>!!((e.nth||0)%2),warning=e=>!boss(e)?CFG.wind:bigNext(e)?CFG.tell:CFG.throw;
function windUp(e){
 e.warned=true;e.tapped=false;
 if(boss(e)){
  const M=MOVES[e.kind],left=(e.fists||e.arms||[]).flatMap((v,i)=>v>0?[i]:[]);
  const big=M.filter(m=>!m.shots&&(!m.part||left.length)); // the Blank Page takes turns with its two
  e.move=bigNext(e)?big[e.kind=='boss_blank'?(e.nth>>1)%big.length:0]:M[0];e.need=CFG.need;
  e.part=e.move.part?left[Math.floor(G.rand()*left.length)]:-1}
 emit('warn',e);
}
// the spot that stops a big move, on the board
export function aim(e){
 const u=1/G.page.n,k=e.move?.k;
 return k=='glare'?[e.x+(e.open?.5:-.5)*u,e.y]:k=='hook'?[e.x+(e.part?.8:-.8)*u,e.y-.12*u]:k=='slap'?[e.x+(e.part%2?.62:-.62)*u,e.y+(e.part>1?.55:-.45)*u]:[e.x,e.y]}
// the shape that stops a big move, as strokes on the board: shown on the boss, and the tutorial's guide
export function answer(e){
 const u=1/G.page.n,at=(x,y)=>[Math.min(.97,Math.max(.03,e.x+x*u)),Math.min(.97,Math.max(.03,e.y+y*u))],k=e.move?.stop;
 return k=='corner'?[[at(-.7,-.65),at(0,.65),at(.7,-.65)]]:k=='beam'?[-.38,.38].map(y=>[at(-.95,y+.14),at(.95,y-.14)]):k=='cross'?[[at(-.75,-.75),at(.75,.75)],[at(.75,-.75),at(-.75,.75)]]:[]}
// the right answer to a big move: it is called off and the boss sees stars
export function stop(e){e.wind=0;e.nth=(e.nth||0)+1;e.warned=false;e.t=e.T;e.daze=CFG.daze;emit('stop',e)}
function launch(e){
 for(let i=0,n=e.move.shots+(e.angry?1:0);i<n;i++){
  let x,y,tries=0;const d=(a,b)=>Math.hypot(a-x,b-y);
  do{x=.14+.72*G.rand();y=.14+.72*G.rand()}while(++tries<40&&(d(e.x,e.y)<.3||G.shots.some(s=>d(s.x,s.y)<.24)));
  G.shots.push({k:e.move.k,e,x,y,ox:e.x,oy:e.y,t:-i*350,T:CFG.shot})}
}
// hit(x,y): is the thing at x,y broken?
export function cutShots(hit){
 for(const s of G.shots.filter(s=>s.t>0)){const[x,y]=shotAt(s);if(!hit(x,y))continue;
  G.shots.splice(G.shots.indexOf(s),1);G.score+=20;G.ink=Math.min(maxInk(),G.ink+.1);emit('cut',s,x,y)}
}
function flyShots(dt){
 if(G.strokes.length)cutShots(crosses(G.strokes,CFG.shotR)); // wet ink is a wall: no need to wait for the cast
 for(const s of[...G.shots])if(G.state=='play'&&(s.t+=dt)>=s.T){
  G.shots.splice(G.shots.indexOf(s),1);if(s.k=='blob')addBlot(s.x,s.y);
  emit('land',s);if(!(G.grace>0))hurt(s.e,1)}
}
// A tap just as a ring closes. Costs no ink, so it is what you do while the pen refills. One try per attack.
// Returns 'hit', 'early' (that attack can no longer be tapped away) or '' when there is nothing under the finger.
export function parry(x,y,try_=true){
 const L=G.lesson; // only the tap lesson listens, once its ring is yellow, and only to its own monster
 if(G.state!='play'||L&&(L.k!='parry'||L.watch||L.done))return'';
 const u=.6/G.page.n,s=!L&&G.shots.find(s=>{const[a,b]=shotAt(s);return s.T-s.t<CFG.parry&&Math.hypot(a-x,b-y)<.13});
 if(s){G.shots.splice(G.shots.indexOf(s),1);G.ink=Math.min(maxInk(),G.ink+CFG.parryShot);emit('parry',s.e,s.x,s.y,s);damage(s.e,CFG.parryHit,'clip');return'hit'}
 const e=alive().filter(e=>(!L||e===L.e)&&e.wind>0&&!e.move?.shots&&!e.tapped&&!(e.trap>0)&&Math.abs(e.x-x)<e.w*u&&Math.abs(e.y-y)<e.h*u).sort((a,b)=>a.t-b.t)[0];
 if(!e)return'';
 if(e.t>CFG.parry){if(try_){e.tapped=true;emit('early',e)}return'early'}
 if(e.move)e.nth=(e.nth||0)+1;
 e.wind=0;e.warned=false;e.t=e.T;G.ink=Math.min(maxInk(),G.ink+CFG.parryInk);G.grace=Math.max(G.grace,CFG.parry+150);emit('parry',e,e.x,e.y);return'hit'; // the breather lets a finger reach a second attacker
}
function attack(e){
 const m=e.move;
 if(e.kind!='blot'&&!m?.shots&&G.grace>0){e.t=G.grace;return} // never two hits on top of each other
 e.atk=1;e.t=e.T;e.wind=0;e.warned=false;
 if(m){e.aimed=aim(e);e.nth=(e.nth||0)+1;e.did=m.k;emit('strike',e);if(m.shots)return launch(e)}
 if(e.kind=='blot'){addBlot();G.ink=Math.max(0,G.ink-.8);return emit('toast','Blotto drank your ink!')}
 if(m?.k=='slap')addBlot();if(m?.k=='flood')for(let i=0;i<3;i++)addBlot();
 if(m?.k=='blank')for(let i=0;i<2;i++)addBlot();
 if(m?.k=='grind')G.ink=0;
 if(m?.k=='rubout'){G.strokes=[];G.cur=null;G.aid=null;G.idle=null}
 if(e.kind=='puffer'){e.dead=true;e.dt=0;e.puff=1} // bursts once: no kill reward
 if(hurt(e,m?.atk||KINDS[e.kind].atk||1)&&e.kind=='gator')staple();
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
// between attacks a boss goes somewhere else, each in its own way; never while it winds up, so the ringed spot stays put
function roam(e,dt){
 if(e.mv>0||e.wind>0||e.t<warning(e)+ROAM[e.kind].ms+300||(e.rest=(e.rest??1200)-dt)>0)return;
 const R=ROAM[e.kind],m=G.page.n-e.w,cols=[.25,m/2,m-.25],rows=[0,m/2,m];e.rest=R.rest*(e.angry?.6:1); // a quarter square in, or the art leaves the screen
 const free=([c,r])=>Math.abs(c-e.c)+Math.abs(r-e.r)>.1&&!alive().some(o=>o!==e&&o.c<c+e.w-.3&&c<o.c+o.w-.3&&o.r<r+e.h-.3&&r<o.r+o.h-.3),
  spots=rows.flatMap(r=>cols.map(c=>[c,r])).filter(free),
  by=R.near?([c,r])=>Math.abs(c-e.c)+Math.abs(r-e.r)<=1:R.row?([,r])=>Math.abs(r-e.r)<.1:()=>true,near=spots.filter(by),to=near.length&&G.rand()<.8?near:spots;
 if(!to.length)return;
 e.from=[e.x,e.y];[e.c,e.r]=to[Math.floor(G.rand()*to.length)];e.mv=R.ms;emit('hop',e);
}
function behave(e,dt){
 const n=G.page.n;
 if(boss(e))roam(e,dt);
 switch(e.kind){
  case'jelly':case'moth':if((e.beat=(e.beat||0)+dt)>(e.kind=='moth'?6000:2800)){e.beat=0;
    flit(e,[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[e.c+a,e.r+b]).filter(([c,r])=>c>=0&&r>=0&&c<n&&r<n&&!taken(c,r,e)))}break;
  case'nurse':if((e.beat=(e.beat||0)+dt)>3500){e.beat=0;
    const sick=alive().filter(o=>near(e,o)&&o.hp<o.max);
    if(sick.length){e.heal=1;for(const o of sick)o.hp=Math.min(o.max,o.hp+1)}}break;
  case'mug':if((e.beat=(e.beat||0)+dt)>(e.hide?3000:2000)){e.beat=0;e.hide=!e.hide}break;
  case'boss_eyes':if(!(e.wind>0)&&(e.beat=(e.beat||0)+dt)>3500){e.beat=0;e.open=1-e.open}break;
  case'shark':swim(e,dt);break;
  case'fish':{const p=G.page.es[e.pair];
    if(!e.angry&&p?.dead&&p.dt>1500){e.angry=true;e.T/=2;e.t=Math.min(e.t,e.T)}}break;
 }
}
function monsters(dt){
 const rate=1-.15*sticker('nap');let busy=G.page.es.filter(e=>!e.dead&&e.wind>0&&!boss(e)).length;
 for(const e of G.page.es){
  if(G.state!='play')return;if(e.dead)continue;
  e.wet=Math.max(0,e.wet-dt);e.burn=Math.max(0,e.burn-dt);e.dodged=Math.max(0,e.dodged-dt);
  if(!(e.trap>0))e.worn=Math.max(0,(e.worn||0)-dt/9000); // it forgets, slowly
  if(e.kind=='crab'||e.kind=='boss_claw'){e.down=e.trap>0?GUARD_DOWN:Math.max(0,(e.down||0)-dt);e.guard=!(e.trap>0)&&!(e.daze>0)&&!e.down}
  if(e.daze>0){e.daze=Math.max(0,e.daze-dt);continue}
  if(e.trap>0){e.trap=Math.max(0,e.trap-dt);continue} // trapped: all its clocks stop
  if(e.kind=='ghost'&&!e.bubble&&(e.regrow-=dt)<=0)e.bubble=true;
  behave(e,dt);
  if(boss(e)&&!e.angry&&e.hp<=e.max/2){e.angry=true;e.T*=.8;emit('rage',e)}
  e.t-=dt*rate;
  if(e.t>warning(e))e.warned=false;
  else if(!e.warned){if(!boss(e)&&e.kind!='puffer'&&busy>=CFG.windMax)e.t=CFG.wind+1;else{busy++;windUp(e)}} // the rest wait their turn
  e.wind=Math.max(0,Math.min(1,1-e.t/warning(e)));
  if(e.kind=='ruler')e.guard=!(e.wind>0); // he lowers the set square to strike (a loop drops it too)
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
const finale=()=>G.wave==CFG.last&&!G.ended;
function reward(){
 if(G.wave%CFG.stickerEvery==0||G.page.boss){G.state='pick';G.offer=offers();emit('pick',G.offer)}else turnPage();
}
function cleared(){
 G.score+=100*G.wave;G.clearT=0;G.idle=null;
 if(finale()){G.ended=true;G.state='end';G.hp=G.maxHp;return emit('end')} // all hearts back: unlimited starts fresh
 reward();
}
export function keepGoing(){if(G.state=='end')reward()}
function nextPage(){
 G.wave++;G.page=G.next;G.next=genWave(G.wave+1,G.seed);
 Object.assign(G,{state:'play',turn:0,strokes:[],cur:null,aid:null,idle:null,blots:[],shots:[]});
 emit('wave',G.page);
 if(finale())return emit('toast',`Last page! ${KINDS[G.page.es[0].kind].n}!`,true);
 emit('toast',G.page.boss?`Page ${G.wave}: ${KINDS[G.page.es[0].kind].n}!`:`Page ${G.wave}`);
}
const autoCast=dt=>{if(settings.auto&&G.idle!=null&&G.aid==null&&(G.idle-=dt)<=0)cast()};
export function update(dt){
 if(!G.page||G.state=='menu'||G.state=='pause')return;
 const n=G.page.n,glide=Math.min(1,dt/180);
 for(const e of G.page.es){
  e.fl=Math.max(0,e.fl-dt/250);e.atk=Math.max(0,e.atk-dt/(boss(e)?900:450));e.heal=Math.max(0,e.heal-dt/800);
  if(e.dead)e.dt+=dt;
  else if(e.mv>0){ // she dives and comes up elsewhere, the others cross the page
   e.mv=Math.max(0,e.mv-dt);const k=1-e.mv/ROAM[e.kind].ms,u=e.kind=='boss_spill'?+(k>=.5):k*k*(3-2*k);
   e.x=e.from[0]+((e.c+e.w/2)/n-e.from[0])*u;e.y=e.from[1]+((e.r+e.h/2)/n-e.from[1])*u;if(!e.mv)emit('hopped',e)}
  else if(e.kind!='shark'){e.x+=((e.c+e.w/2)/n-e.x)*glide;e.y+=((e.r+e.h/2)/n-e.y)*glide}
 }
 G.hurt=Math.max(0,G.hurt-dt/700);G.shk=Math.max(0,G.shk-dt/450);
 if(G.state=='over'||G.state=='pick'||G.state=='end')return;
 // a lesson stops time: the pen stays full, wet ink still breaks thrown things, and a drawing still casts
 if(G.lesson&&G.state=='play'){
  if(G.aid==null&&G.lesson.k!='parry')G.ink=maxInk();
  if(G.strokes.length)cutShots(crosses(G.strokes,CFG.shotR));
  if(!G.lesson.hold)autoCast(dt);
  return}
 G.ink=Math.min(maxInk(),G.ink+CFG.ink.regen*(1+.25*sticker('refill'))*dt/1000);
 if(G.state=='turn'){if((G.turn=Math.min(1,G.turn+dt/CFG.turn))>=1)nextPage();return}
 G.t+=dt;G.grace=Math.max(0,G.grace-dt);G.shCd=Math.max(0,G.shCd-dt);
 for(const s of G.stamps)if(s&&!(s.cd=Math.max(0,s.cd-dt)))s.stapled=false;
 for(const b of G.blots)b.t-=dt;G.blots=G.blots.filter(b=>b.t>0);
 autoCast(dt);
 updateSpells(dt);
 flyShots(dt);
 monsters(dt);
 if(G.state=='play'&&!alive().length){
  if(finale())G.shots=[]; // the book is won: nothing still in the air may take that back
  if((G.clearT+=dt)>(finale()?1600:500))cleared(); // let the last pop be seen, the very last one enjoyed
 }
}
