// Headless balance check: bots play the real rules at a fixed 50 ms step.  node dev/sim.mjs [seeds] [bot]
import assert from 'node:assert/strict';
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {availableParallelism} from 'node:os';
import {G} from '../js/state.js';
import {on} from '../js/bus.js';
import {CFG,KINDS,MOVES,STICKERS,BOSSES,gridOf} from '../js/config.js';
import {genWave,rng,hash} from '../js/waves.js';
import {newGame,update,cast,stamp,keepStamp,pickSticker,keepGoing,alive,damage,trap,shield,aim,answer as ideal,parry} from '../js/combat.js';
import {shotAt} from '../js/util.js';

const DT=50,SEEDS=+process.argv[2]||30,LIMIT=45*60e3;

/* ---- drawing ---- */
const dense=pts=>pts.slice(1).flatMap((b,i)=>{const a=pts[i],k=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.015));return Array.from({length:k},(_,j)=>[a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k])}).concat([pts.at(-1)]);
const plen=s=>s.reduce((n,p,i)=>i?n+Math.hypot(p[0]-s[i-1][0],p[1]-s[i-1][1]):0,0);
const cost=st=>st.reduce((n,s)=>n+Math.max(CFG.ink.min,plen(s)),0);
const clip=v=>Math.max(.005,Math.min(.995,v));
// err = how shaky the hand is; spends ink like input does. false when the pen is too dry
function draw(strokes,R,err=0,quick=false){
 const off=[(R()-.5)*2*err,(R()-.5)*2*err];
 const st=strokes.map(s=>dense(s.map(([x,y])=>[clip(x+off[0]+(R()-.5)*err*.6),clip(y+off[1]+(R()-.5)*err*.6)]))),c=cost(st);
 if(c>G.ink)return false;
 G.ink-=c;G.strokes=st;cast(quick);return true;
}
const loop=(x,y,r)=>[Array.from({length:21},(_,i)=>[x+r*Math.cos(i/20*6.5),y+r*Math.sin(i/20*6.5)])];
const cross=(x,y,s)=>[[[x-s,y-s],[x+s,y+s]],[[x+s,y-s],[x-s,y+s]]];
const half=e=>.5*e.w/G.page.n,cell=()=>1/G.page.n;
const through=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,p=cell()*.3;return[[[a.x-dx/d*p,a.y-dy/d*p],[b.x+dx/d*p,b.y+dy/d*p]]]};
const slash=e=>[[[e.x-half(e)-.03,e.y+.03],[e.x+half(e)+.03,e.y-.03]]];
const urgent=()=>alive().sort((a,b)=>(a.trap>0)-(b.trap>0)||a.t-b.t);
const pickOf=(R,a)=>a[Math.floor(R()*a.length)];

// one line through everything in the air, and the right answer to a boss's big move
const slashAll=()=>{const p=G.shots.filter(s=>s.t>300).map(shotAt).sort((a,b)=>a[0]-b[0]);return p.length&&[[[p[0][0]-.07,p[0][1]],...p.map(q=>[q[0],q[1]]),[p.at(-1)[0]+.07,p.at(-1)[1]]]]};
const answer=()=>{const e=alive().find(e=>e.wind>0&&e.move?.stop);if(!e)return;const[x,y]=aim(e),k=e.move.stop;return k=='loop'?loop(x,y,cell()*.95):k=='hit'?cross(x,y,cell()*.3):ideal(e)};

/* ---- the players ---- */
const BOTS={
 idle:()=>()=>{},
 dabber:R=>{let c=0;return dt=>{if((c-=dt)>0)return;c=150;const e=pickOf(R,alive());if(e&&draw([[[e.x-.012,e.y],[e.x+.012,e.y]]],R,.02))c=150}},
 scribbler:R=>{let c=0;return dt=>{if((c-=dt)>0)return;const s=[Array.from({length:6},()=>[R(),R()])];
   let n=s[0].length;while(n>1&&cost([dense(s[0].slice(0,n))])>G.ink)n--;if(n>1&&G.ink>1){draw([s[0].slice(0,n)],R);c=1200}}},
 average:R=>{let c=1000;return dt=>{if((c-=dt)>0)return;const es=urgent();if(!es.length)return;
   const save=R()<.6&&(slashAll()||answer());if(save){c=draw(save,R,.045)?1500+R()*600:300;return}
   const e=R()<.6?es[0]:pickOf(R,es),o=es.filter(o=>o!==e).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0],k=R();
   const s=k<.55?(o&&Math.hypot(o.x-e.x,o.y-e.y)<.6?through(e,o):slash(e)):k<.75?loop(e.x,e.y,Math.min(.2,cell()*.6)):cross(e.x,e.y,cell()*.3);
   if(draw(s,R,.045))c=1500+R()*600;else c=300}},
 good:R=>{let c=600;return dt=>{if((c-=dt)>0)return;const es=urgent();if(!es.length)return;
   // hit whoever is winding up; otherwise the most dangerous thing on the page
   const e=es.find(e=>e.wind>0&&!(e.trap>0))||es.find(e=>e.kind=='nurse')||es.find(e=>e.kind=='puffer'&&e.puff>.4)||es[0];
   const big=e.w>1&&e.h>1,x=big&&e.kind=='boss_eyes'?e.x+(e.open?.5:-.5)*cell():e.x,part=e.fists||e.arms,i=part?part.findIndex(v=>v>0):-1;
   const px=i>=0?e.x+(i%2?.6:-.6)*cell():x,py=i>=0&&e.arms?e.y+(i>1?.6:-.6)*cell():e.y,s=cell()*.3,r=Math.min(.22,cell()*(big?1:.6));
   const mate=e.kind=='fish'&&G.page.es[e.pair],other=es.find(o=>o!==e&&!(o.kind=='urchin')&&Math.abs(o.y-e.y)<.02);
   let d=slashAll()||answer();
   if(d);
   else if(G.sh==0&&G.hp<=2&&!es.some(e=>e.wind>.6)&&G.shCd<=0&&G.ink>2)d=loop(.03,.03,.04);
   else if((e.kind=='crab'||e.kind=='boss_claw')&&e.guard)d=loop(e.x,e.y,r);
   else if(e.kind=='ruler'&&e.guard)d=[-.3,.3].map(o=>[[e.x-cell()*.9,e.y+o*cell()],[e.x+cell()*.9,e.y+o*cell()]]); // twins
   else if(e.kind=='moth'&&!(e.wind>0)&&!(e.trap>0))d=loop(e.x,e.y,r);
   else if(e.kind=='urchin')d=cross(e.x+(e.x<.5?1:-1)*(half(e)+.06),e.y,.045); // blow it up from next door
   else if(e.kind=='mug'&&e.hide)d=cross(e.x,e.y,s);
   else if(mate&&!mate.dead)d=through(e,mate);
   else if(e.kind=='eel'||e.kind=='shark')d=[[[e.x-half(e),e.y],[e.x+half(e),e.y]],[[e.x-s,e.y-s],[e.x+s,e.y+s]]];
   else if(e.hp>1.5||e.kind=='ghost'||big)d=cross(px,py,s*1.2);
   else d=other?through(e,other):slash(e);
   if(draw(d,R,.012,R()<.5))c=1000+R()*400;else c=250}}, // presses Cast itself half the time
 stamper:R=>{const good=BOTS.good(R),keep=[cross(.5,.5,.1),loop(.5,.5,.12)];return dt=>{good(dt); // good, plus stamps: a BOOM and a circle, for whoever winds up
   keep.forEach((d,i)=>{if(!G.stamps[i])G.stamps[i]={strokes:d.map(dense),ink:cost(d.map(dense)),cd:0}});
   const e=alive().find(e=>e.wind>.35&&!(e.trap>0));if(e&&G.ink>1.2)stamp(e.move?.stop=='loop'?1:0)}},
 guard:R=>{const avg=BOTS.average(R);return dt=>{avg(dt); // average, plus a tap at the ring that comes off six times in ten
   for(const e of alive())if(e.wind>0&&!e.tapped&&!e.move?.shots&&e.t<200){if(R()<.6)parry(e.x,e.y);else e.tapped=true}}},
 looper:R=>{let c=500;return dt=>{if((c-=dt)>0)return;const es=urgent();if(!es.length)return;const e=es[0];
   const d=!(e.trap>400)&&e.t<3000?loop(e.x,e.y,Math.min(.22,cell()*(e.w>1?1:.6))):G.ink>2?(es[1]?through(e,es[1]):slash(e)):null;
   if(d&&draw(d,R,.012))c=700+R()*300;else c=200}},
 shield:R=>{let c=500;return dt=>{for(let i=0;i<2;i++)stamp(i);if((c-=dt)>0)return;c=600;
   if(G.sh<CFG.maxShield&&draw(loop(.06,.06,.05),R)){const i=G.stamps.indexOf(null);if(i>=0)keepStamp(i)}}}};
const WANT=['well','refill','nib','bang','socks','wrap','tape','nap','popcorn','clip','drip','glitter','carbon','mirror'];

/* ---- runs ---- */
let lost=[],durs=[],fights=[],dry=0;
let had=0,warns=[];on('warn',()=>warns[G.wave-1]=(warns[G.wave-1]||0)+1);const by={}; // hearts lost, per page and per monster
on('hurt',(e,blocked)=>{if(blocked)return;const h=had-G.hp;lost[G.wave-1]=(lost[G.wave-1]||0)+h;by[e.kind]=(by[e.kind]||0)+h});
function run(name,seed){
 newGame({seed});const R=rng(hash(name+seed)),bot=BOTS[name](R);let t=0,start=0,wave=1,starve=0;
 while(G.state!='over'&&t<LIMIT){
  if(G.state=='end'){keepGoing();continue}
  if(G.state=='pick'){const want=name=='looper'?['wrap','refill','well','tape','nap']:name=='good'?WANT:null;
   pickSticker(want?[...G.offer].sort((a,b)=>(want.indexOf(a)+1||99)-(want.indexOf(b)+1||99))[0]:pickOf(R,G.offer));continue}
  if(G.state=='play')bot(DT);
  had=G.hp;update(DT);t+=DT;
  if(G.wave!=wave){durs.push(t-start);if(wave%5==0)fights.push(t-start);start=t;wave=G.wave}
  starve=G.state=='play'&&G.ink<.4?starve+DT:0;dry=Math.max(dry,starve);
 }
 return{wave:G.wave,t,alive:G.state!='over',done:G.ended};
}
const median=a=>a.length?[...a].sort((x,y)=>x-y)[a.length>>1]:0;

/* ---- rules checks ---- */
assert.deepEqual(genWave(7,1),genWave(7,1),'same seed, same page');
assert.notDeepEqual(genWave(7,1).es,genWave(7,2).es,'seeds differ');
for(let seed=0;seed<SEEDS;seed++)for(let w=1;w<=50;w++){
 const p=genWave(w,seed),at=`wave ${w} seed ${seed}`,used=new Set();
 for(const e of p.es){for(let i=0;i<e.w;i++)for(let j=0;j<e.h;j++){const k=(e.r+j)*p.n+e.c+i;assert(e.c+i<p.n&&e.r+j<p.n&&!used.has(k),'overlap '+at);used.add(k)}
  if(e.kind=='fish'){const m=p.es[e.pair];assert(m.pair==e.id&&m.r==e.r&&Math.abs(m.c-e.c)==1&&e.face==Math.sign(m.c-e.c),'fish pair '+at)}
  assert((KINDS[e.kind].from||0)<=w,'too early '+at)}
 assert(p.n==gridOf(w)&&used.size<=Math.floor(p.n*p.n*.45),'too full '+at);
 assert.equal(p.es.some(e=>KINDS[e.kind].boss),w%5==0,'boss '+at);
 for(const[k,K]of Object.entries(KINDS))if(!K.boss&&K.from==w)assert(p.es.some(e=>e.kind==k),k+' not featured, '+at);
}
{newGame({seed:1});const e=alive()[0];e.wind=.5;e.t=900;e.warned=true;G.ink=1;assert(parry(e.x,e.y)=='early'&&parry(e.x,e.y)==''&&G.ink==1,'too soon: one try per attack');
 e.tapped=false;e.t=200;assert(parry(e.x,e.y)=='hit'&&e.wind==0&&e.t==e.T&&G.ink==1+CFG.parryInk&&G.hp==CFG.hp,'a tap on time blocks and wins ink');}
newGame({seed:1});assert(shield()&&G.sh==1);assert(shield()&&G.sh==1,'one shield without tape');
G.last=[dense([[.1,.1],[.9,.9]])];keepStamp(0);G.ink=0;stamp(0);assert(G.stamps[0].cd==0&&G.casts==0,'no ink, no stamp');
{const e=alive()[0],hp=e.hp=e.max=10;e.wind=.5;e.t=700;damage(e,1,'line');assert(e.hp==hp-CFG.crit&&e.t==700+CFG.stagger,'crit pushes the attack back')}
{const mon=(w,k)=>{for(let seed=0;;seed++){newGame({seed});Object.assign(G,{wave:w,page:genWave(w,seed)});const e=G.page.es.find(e=>e.kind==k);if(e)return e}};
 let e=mon(3,'ghost'),hp=e.hp;damage(e,1,'line');assert(e.hp==hp&&!e.bubble,'bubble soaks one hit');
 e=mon(6,'crab');hp=e.hp;damage(e,1,'line');assert.equal(e.hp,hp-.25,'claw guards');trap(e,CFG.trap);damage(e,1,'line');assert.equal(e.hp,hp-1.25,'trapped claw is open');
 e=mon(5,'boss_eyes');hp=e.hp;e.open=0;damage(e,1,'line',[e.x+.1,e.y]);assert.equal(e.hp,hp,'shut eye');damage(e,1,'line',[e.x-.1,e.y]);assert.equal(e.hp,hp-1,'open eye');
 e=mon(15,'boss_chomp');hp=e.hp;const f=e.fists[0];damage(e,1,'line',[e.x-.1,e.y]);assert(e.fists[0]==f-1&&e.hp==hp,'fist first');damage(e,1,'clip');assert.equal(e.hp,hp-.25,'head is tough');
 e=mon(10,'boss_claw');trap(e,CFG.trap);assert.equal(e.trap,CFG.trapBoss,'bosses slip out sooner');
 e=mon(3,'fish');{const b=G.page.es[e.pair];for(const o of G.page.es){o.dead=o!==e&&o!==b;o.t=100;o.wind=.95;o.warned=true}const hp=G.hp;assert.equal(parry(e.x,e.y),'hit');for(let i=0;i<8;i++)update(50);assert(b.wind>0&&parry(b.x,b.y)=='hit'&&G.hp==hp,'two at once can both be tapped away')}
 // a boss fight, move by move
 const until=f=>{for(let i=0;i<400&&!f();i++)update(25)},tough=()=>{for(const o of G.page.es)if(o!==e)o.dead=true;e.hp=e.max=1e4;G.hp=G.maxHp=99;G.grace=0};
 e=mon(5,'boss_eyes');tough();const seen=new Set();for(let i=0;i<900;i++){update(25);seen.add(e.c+'/'+e.r);assert(e.x-e.w/2/G.page.n>=.08&&e.x+e.w/2/G.page.n<=.92,'a boss stays on the page')}assert(seen.size>3,'a boss moves about');
 e=mon(5,'boss_eyes');tough();until(()=>G.shots.length&&G.shots.every(s=>s.t>1500));let h=G.hp,k=G.shots.length;assert(k==2);G.ink=9;const[x0,y0]=shotAt(G.shots[0]);G.strokes=[dense([[x0-.1,y0],[x0+.1,y0]])];update(1);assert(G.shots.length<k,'wet ink breaks a thrown thing');G.strokes=[];
 G.shots.length=1;until(()=>!G.shots.length);assert.equal(G.hp,h-1,'one that lands hurts');
 until(()=>e.wind>.3&&e.move.stop);h=G.hp;const at=aim(e),spot=e.x;damage(e,.4,'line',at);assert(e.wind>0,'a poke is not enough');damage(e,1,'line',at);assert(e.daze>0&&e.wind==0,'a real hit on the eye stops the glare');until(()=>!e.daze);assert.equal(G.hp,h);
 e=mon(10,'boss_claw');tough();until(()=>e.wind>.3&&e.move.stop);damage(e,5,'burst',[e.x,e.y]);assert(e.wind>0,'hits do not stop the slam');trap(e,CFG.trap);assert(e.daze>0,'a circle does');
 e=mon(15,'boss_chomp');tough();until(()=>e.wind>.3&&e.move.stop);assert.equal(e.move.k,'hook');damage(e,1.2,'burst',aim(e));assert(e.daze>0,'hit the punching fist');
 e=mon(15,'boss_chomp');tough();e.fists=[0,0];until(()=>e.wind>.3&&e.move.stop);assert.equal(e.move.k,'bite');G.shots=[];G.grace=0;h=G.hp;until(()=>e.atk>0);assert.equal(G.hp,h-2,'a bite costs two hearts');
 e=mon(3,'fish');damage(e,99,'line');for(let i=0;i<40;i++)update(50);assert(G.page.es[e.pair].angry,'widowed fish gets angry');
 e=mon(13,'shark');const stroke=dense([[0,e.y],[1,e.y]]);G.cur=stroke;G.strokes=[stroke];update(50);const inside=p=>Math.abs(p[0]-e.x)<e.w/2/G.page.n-.01&&Math.abs(p[1]-e.y)<.01;
 assert(G.strokes.includes(G.cur)&&G.cur===stroke&&!G.strokes.flat().some(inside),'shark rubs the line out, the pen keeps its stroke')
 // past page CFG.last
 const alone=()=>{for(const o of G.page.es)if(o!==e)o.dead=true},run_=ms=>{for(let i=0;i<ms/50;i++)update(50)};
 e=mon(21,'ruler');hp=e.hp=e.max=100;damage(e,1,'spark');damage(e,1,'burst');assert(e.guard&&e.hp==hp-.5,'the set square stops it');damage(e,1,'beam');assert.equal(e.hp,hp-1.5,'twins go round it');
 alone();e.t=800;update(50);assert(e.wind>0&&!e.guard,'it comes down to strike');hp=e.hp;damage(e,1,'line');assert.equal(e.hp,hp-CFG.crit,'a full crit');
 e=mon(21,'ruler');trap(e,CFG.trap);hp=e.hp=e.max=100;damage(e,1,'line');assert.equal(e.hp,hp-1,'a loop drops it too');
 e=mon(22,'doll');{const T=e.T,max=e.max,k=G.kills;let layers=0;on('layer',()=>layers++);
  for(const n of[1,2]){e.wind=.5;damage(e,999,'clip');assert(!e.dead&&e.layer==n&&e.hp==e.max&&e.max<max&&e.T<T&&e.wind==0&&G.kills==k,'a smaller one inside')}
  damage(e,999,'clip');assert(e.dead&&G.kills==k+1&&layers==2,'the last one counts')}
 e=mon(23,'gator');alone();const bite=()=>{e.t=1;G.grace=0;update(50)};bite();assert.equal(G.hp,CFG.hp-1,'no stamps, just the heart');
 G.stamps[0]={strokes:G.stamps[0]?.strokes||[dense([[.2,.5],[.8,.5]])],ink:.6,cd:0};shield();bite();assert(!G.stamps[0].stapled,'blocked, not stapled');
 bite();assert(G.stamps[0].stapled&&G.stamps[0].cd==CFG.stampCd,'stapled');G.ink=9;stamp(0);assert.equal(G.casts,0,'a stapled stamp is shut');
 keepStamp(0);for(const o of G.page.es)o.dead=true;e.dead=false;e.t=1e9;run_(CFG.stampCd-100);assert(G.stamps[0].stapled);run_(200);assert(!G.stamps[0].stapled&&!G.stamps[0].cd,'the staple comes out');
 e=mon(24,'moth');hp=e.hp=e.max=100;{const at=()=>e.c+'/'+e.r,a=at();damage(e,1,'line');assert(e.hp==hp&&at()!=a,'she dodges a line');damage(e,1,'line');assert.equal(e.hp,hp-1,'not twice running');
  e.dodged=0;damage(e,1,'beam');assert.equal(e.hp,hp-1,'twins miss too');e.dodged=0;for(const src of['spark','burst','burn'])damage(e,1,src);assert.equal(e.hp,hp-4,'these never miss');
  e.wind=.5;damage(e,1,'line');assert.equal(e.hp,hp-4-CFG.crit,'busy attacking');trap(e,CFG.trap);damage(e,1,'line');assert.equal(e.hp,hp-5-CFG.crit,'held')}
 // the three new bosses: the shape, drawn by a sloppy finger, stops the move; a plain line does not
 const big=(w,kind,move)=>{e=mon(w,kind);tough();e.nth=move=='rubout'?3:1;until(()=>e.wind>.3&&e.move.stop);assert.equal(e.move.k,move);G.shots=[];G.ink=9;G.grace=0};
 const draw_=st=>{G.ink=9;G.strokes=st.map(dense);cast()};
 for(const[w,kind,move]of[[25,'boss_grind','grind'],[30,'boss_dragon','fire'],[35,'boss_blank','blank']]){
  let got=0;for(let k=0;k<40;k++){big(w,kind,move);const R=rng(k),j=()=>(R()-.5)*.03,off=[(R()-.5)*.08,(R()-.5)*.08];
   draw_(ideal(e).map(s=>dense(s).filter((_,i,a)=>!(i%5)||i==a.length-1).map(([x,y])=>[x+off[0]+j(),y+off[1]+j()])));got+=e.daze>0}
  assert(got>=34,move+' forgives a sloppy finger: '+got+'/40');
  big(w,kind,move);draw_([[[e.x-.2,e.y],[e.x+.2,e.y]]]);assert(e.wind>0,'a line does not stop '+move);
  draw_(ideal(e).map(s=>s.map(([x,y])=>[x,y>.5?y-.45:y+.45])));assert(e.wind>0,'beside him does not stop '+move)}
 const lands=()=>{G.shots=[];until(()=>e.atk>0)};
 big(25,'boss_grind','grind');G.hp=9;lands();assert(G.ink<.1&&G.hp==7,'the grinder empties the pen');
 big(30,'boss_dragon','fire');G.hp=9;G.blots=[];lands();assert(G.hp==7&&!G.blots.length,'fire takes hearts');
 big(35,'boss_blank','blank');lands();assert.equal(G.blots.length,2,'blank leaves blots');
 big(35,'boss_blank','rubout');trap(e,CFG.trap);assert(e.daze>0,'a circle stops the rubbing out');
 big(35,'boss_blank','rubout');G.lesson=null;G.strokes=[dense([[.02,.02],[.1,.02]])];G.aid=1;lands();assert(!G.strokes.length&&G.aid==null,'wet ink is rubbed out')}
{const seven=new Set();for(let seed=0;seed<SEEDS;seed++){let last;for(let w=5;w<=60;w+=5){const k=genWave(w,seed).es[0].kind;seven.add(k);
  if(w<=20)assert.equal(k,BOSSES[w/5-1]);else if(w<40)assert.equal(k,['boss_grind','boss_dragon','boss_blank'][w/5-5]);
  assert(k!=last,'same boss twice running, seed '+seed);assert.equal(genWave(w,seed).es[0].kind,k);last=k}}
 assert.equal(seven.size,7,'all seven turn up')}

{newGame({seed:1});Object.assign(G,{wave:CFG.last,page:genWave(CFG.last,1),next:genWave(CFG.last+1,1)});let ends=0;on('end',()=>ends++);
 const clear=()=>{for(const e of G.page.es)e.dead=true;for(let i=0;i<60&&G.state=='play';i++)update(50)};
 clear();update(5000);assert(G.state=='end'&&ends==1&&!G.offer.length,'clearing the last page ends the book, no pick');
 keepGoing();assert.equal(G.state,'pick','keep going: the sticker pick comes after all');
 pickSticker(G.offer[0]);for(let i=0;i<60&&G.state=='turn';i++)update(50);assert.equal(G.wave,CFG.last+1);
 Object.assign(G,{wave:40,page:genWave(40,1),next:genWave(41,1)});clear();assert(G.state=='pick'&&ends==1,'no second ending');}

/* ---- balance ---- */
const only=process.argv[3],R={},fail=[];
if(isMainThread)console.log('bot        wave med (min-max)   run med   page s   alive at cap   finished   hearts lost on waves 1-5 | 6-10 | 11-20 | 21+');
function measure(name){
 const res=[];lost=[];durs=[];fights=[];warns=[];dry=0;for(const k in by)delete by[k];
 for(let s=1;s<=SEEDS;s++)res.push(run(name,s));
 const waves=res.map(r=>r.wave),per=(a,b,of=lost)=>{let h=0,n=0;for(let w=a;w<=b;w++){const reached=waves.filter(x=>x>=w).length;h+=of[w-1]||0;n+=reached}return n?(h/n).toFixed(1):'-'};
 const r={wave:median(waves),max:Math.max(...waves),page:median(durs)/1000,dry:dry/1000,immortal:res.filter(r=>r.alive).length,done:res.filter(r=>r.done).length/SEEDS,warn:+per(3,10,warns),past:median(res.filter(r=>r.done).map(r=>r.wave-20))};
 const say=[name.padEnd(10),`${r.wave} (${Math.min(...waves)}-${r.max})`.padEnd(20),`${(median(res.map(r=>r.t))/60e3).toFixed(1)}m`.padEnd(9),(r.page?r.page.toFixed(0):'-').padEnd(8),String(r.immortal).padEnd(14),`${Math.round(r.done*100)}%`.padEnd(10),per(1,5),'|',per(6,10),'|',per(11,20),'|',per(21,99),` dry ${r.dry}s · ${r.warn} warnings a page (3-10)`].join(' ');
 if(only&&isMainThread)console.log(say+'\n'+`boss pages ${(median(fights)/1000).toFixed(0)} s (${fights.length})`,'· runs end on',res.map(r=>r.wave).sort((a,b)=>a-b).join(' '),'· hearts lost to',Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v).join(', '));
 return{name,r,say}}
// every bot in its own thread, as many at once as there are cores to spare
if(!isMainThread)parentPort.postMessage(measure(only));
else if(only)measure(only);
else{const names=Object.keys(BOTS),out={},next=()=>{const name=names.shift();return name&&new Promise((ok,no)=>new Worker(new URL(import.meta.url),{argv:[SEEDS,name]}).on('message',m=>{R[name]=m.r;out[name]=m.say;ok()}).on('error',no)).then(next)};
 await Promise.all(Array.from({length:Math.max(1,availableParallelism()-1)},next));
 for(const k in BOTS)console.log(out[k]);console.log(`good bot, past page ${CFG.last}: dies ${R.good.past} pages further on (median of those who get there)`)}
if(!only){
 const want=(ok,m)=>ok||fail.push(m),a=R.average;
 for(const k in R)want(!R[k].immortal,k+' can live forever');
 want(R.idle.wave==1,'idle should die on wave 1');
 for(const k of['dabber','scribbler','shield'])want(R[k].wave<=a.wave*.7,k+' should do clearly worse than average');
 want(a.wave>=8&&a.wave<=13,'average should die around wave 8-13');
 want(a.done<=.1,'average should finish at most 1 run in 10');
 want(R.good.done>=.25&&R.good.done<=.85,'good should finish 25-85% of runs');
 want(R.looper.max<=60&&R.looper.wave<=R.good.wave+5,'locking monsters in loops must not be the best way to play');
 want(R.good.warn>=1.5,'monsters must get to threaten a good player on every page');
 want(R.guard.wave>a.wave&&R.guard.wave<=a.wave*2.2,'tapping on time should help, but not replace drawing');
 want(R.stamper.wave>=R.good.wave*1.15&&R.stamper.wave<=R.good.wave*2,'stamps should clearly pay off, without winning the game');
 want(R.good.wave>20&&R.good.wave<=47,'good should pass 20 and die by about 45');
 for(const k of['average','good'])want(R[k].page>=9&&R[k].page<=35,k+' pages should take 9-35 s');
 want(R.good.past>=4,'page 21 must not be a wall');
 want(a.dry<=3&&R.good.dry<=3,'the pen stays dry for over 3 s');
 console.log(fail.length?'FAIL\n - '+fail.join('\n - '):'PASS');process.exit(fail.length?1:0);
}
