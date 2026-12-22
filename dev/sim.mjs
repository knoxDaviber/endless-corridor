// Headless balance check: bots play the real rules at a fixed 50 ms step.  node dev/sim.mjs [seeds] [bot]
import assert from 'node:assert/strict';
import {G} from '../js/state.js';
import {on} from '../js/bus.js';
import {CFG,KINDS,STICKERS,gridOf} from '../js/config.js';
import {genWave,rng,hash} from '../js/waves.js';
import {newGame,update,cast,stamp,keepStamp,pickSticker,alive,damage,trap,shield} from '../js/combat.js';

const DT=50,SEEDS=+process.argv[2]||30,LIMIT=45*60e3;

/* ---- drawing ---- */
const dense=pts=>pts.slice(1).flatMap((b,i)=>{const a=pts[i],k=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.015));return Array.from({length:k},(_,j)=>[a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k])}).concat([pts.at(-1)]);
const plen=s=>s.reduce((n,p,i)=>i?n+Math.hypot(p[0]-s[i-1][0],p[1]-s[i-1][1]):0,0);
const cost=st=>st.reduce((n,s)=>n+Math.max(CFG.ink.min,plen(s)),0);
const clip=v=>Math.max(.005,Math.min(.995,v));
// err = how shaky the hand is; spends ink like input does. false when the pen is too dry
function draw(strokes,R,err=0){
 const off=[(R()-.5)*2*err,(R()-.5)*2*err];
 const st=strokes.map(s=>dense(s.map(([x,y])=>[clip(x+off[0]+(R()-.5)*err*.6),clip(y+off[1]+(R()-.5)*err*.6)]))),c=cost(st);
 if(c>G.ink)return false;
 G.ink-=c;G.strokes=st;cast();return true;
}
const loop=(x,y,r)=>[Array.from({length:21},(_,i)=>[x+r*Math.cos(i/20*6.5),y+r*Math.sin(i/20*6.5)])];
const cross=(x,y,s)=>[[[x-s,y-s],[x+s,y+s]],[[x+s,y-s],[x-s,y+s]]];
const half=e=>.5*e.w/G.page.n,cell=()=>1/G.page.n;
const through=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,p=cell()*.3;return[[[a.x-dx/d*p,a.y-dy/d*p],[b.x+dx/d*p,b.y+dy/d*p]]]};
const slash=e=>[[[e.x-half(e)-.03,e.y+.03],[e.x+half(e)+.03,e.y-.03]]];
const urgent=()=>alive().sort((a,b)=>(a.trap>0)-(b.trap>0)||a.t-b.t);
const pickOf=(R,a)=>a[Math.floor(R()*a.length)];

/* ---- the players ---- */
const BOTS={
 idle:()=>()=>{},
 dabber:R=>{let c=0;return dt=>{if((c-=dt)>0)return;c=150;const e=pickOf(R,alive());if(e&&draw([[[e.x-.012,e.y],[e.x+.012,e.y]]],R,.02))c=150}},
 scribbler:R=>{let c=0;return dt=>{if((c-=dt)>0)return;const s=[Array.from({length:6},()=>[R(),R()])];
   let n=s[0].length;while(n>1&&cost([dense(s[0].slice(0,n))])>G.ink)n--;if(n>1&&G.ink>1){draw([s[0].slice(0,n)],R);c=1200}}},
 average:R=>{let c=1000;return dt=>{if((c-=dt)>0)return;const es=urgent();if(!es.length)return;
   const e=R()<.6?es[0]:pickOf(R,es),o=es.filter(o=>o!==e).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0],k=R();
   const s=k<.55?(o&&Math.hypot(o.x-e.x,o.y-e.y)<.6?through(e,o):slash(e)):k<.75?loop(e.x,e.y,Math.min(.2,cell()*.6)):cross(e.x,e.y,cell()*.3);
   if(draw(s,R,.045))c=1500+R()*600;else c=300}},
 good:R=>{let c=600;return dt=>{if((c-=dt)>0)return;const es=urgent();if(!es.length)return;
   // hit whoever is winding up; otherwise the most dangerous thing on the page
   const e=es.find(e=>e.wind>0&&!(e.trap>0))||es.find(e=>e.kind=='nurse')||es.find(e=>e.kind=='puffer'&&e.puff>.4)||es[0];
   const big=e.w>1&&e.h>1,x=big&&e.kind=='boss_eyes'?e.x+(e.open?.5:-.5)*cell():e.x,part=e.fists||e.arms,i=part?part.findIndex(v=>v>0):-1;
   const px=i>=0?e.x+(i%2?.6:-.6)*cell():x,py=i>=0&&e.arms?e.y+(i>1?.6:-.6)*cell():e.y,s=cell()*.3,r=Math.min(.22,cell()*(big?1:.6));
   const mate=e.kind=='fish'&&G.page.es[e.pair],other=es.find(o=>o!==e&&!(o.kind=='urchin')&&Math.abs(o.y-e.y)<.02);
   let d;
   if(G.sh==0&&G.hp<=2&&!es.some(e=>e.wind>.6)&&G.shCd<=0&&G.ink>2)d=loop(.03,.03,.04);
   else if((e.kind=='crab'||e.kind=='boss_claw')&&e.guard)d=loop(e.x,e.y,r);
   else if(e.kind=='urchin')d=cross(e.x+(e.x<.5?1:-1)*(half(e)+.06),e.y,.045); // blow it up from next door
   else if(e.kind=='mug'&&e.hide)d=cross(e.x,e.y,s);
   else if(mate&&!mate.dead)d=through(e,mate);
   else if(e.kind=='eel'||e.kind=='shark')d=[[[e.x-half(e),e.y],[e.x+half(e),e.y]],[[e.x-s,e.y-s],[e.x+s,e.y+s]]];
   else if(e.hp>1.5||e.kind=='ghost'||big)d=cross(px,py,s*1.2);
   else d=other?through(e,other):slash(e);
   if(draw(d,R,.012))c=1000+R()*400;else c=250}},
 looper:R=>{let c=500;return dt=>{if((c-=dt)>0)return;const es=urgent();if(!es.length)return;const e=es[0];
   const d=!(e.trap>400)&&e.t<3000?loop(e.x,e.y,Math.min(.22,cell()*(e.w>1?1:.6))):G.ink>2?(es[1]?through(e,es[1]):slash(e)):null;
   if(d&&draw(d,R,.012))c=700+R()*300;else c=200}},
 shield:R=>{let c=500;return dt=>{for(let i=0;i<2;i++)stamp(i);if((c-=dt)>0)return;c=600;
   if(G.sh<CFG.maxShield&&draw(loop(.06,.06,.05),R)){const i=G.stamps.indexOf(null);if(i>=0)keepStamp(i)}}}};
const WANT=['well','refill','nib','bang','socks','wrap','tape','nap','popcorn','clip','drip','glitter','carbon','mirror'];

/* ---- runs ---- */
let lost=[],durs=[],dry=0;
on('hurt',(e,blocked)=>{if(!blocked)lost[G.wave-1]=(lost[G.wave-1]||0)+(KINDS[e.kind].atk||1)});
function run(name,seed){
 newGame({seed});const R=rng(hash(name+seed)),bot=BOTS[name](R);let t=0,start=0,wave=1,starve=0;
 while(G.state!='over'&&t<LIMIT){
  if(G.state=='pick'){const want=name=='looper'?['wrap','refill','well','tape','nap']:name=='good'?WANT:null;
   pickSticker(want?[...G.offer].sort((a,b)=>(want.indexOf(a)+1||99)-(want.indexOf(b)+1||99))[0]:pickOf(R,G.offer));continue}
  if(G.state=='play')bot(DT);
  update(DT);t+=DT;
  if(G.wave!=wave){durs.push(t-start);start=t;wave=G.wave}
  starve=G.state=='play'&&G.ink<.4?starve+DT:0;dry=Math.max(dry,starve);
 }
 return{wave:G.wave,t,alive:G.state!='over'};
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
newGame({seed:1});assert(shield()&&G.sh==1);assert(shield()&&G.sh==1,'one shield without tape');
G.last=[dense([[.1,.1],[.9,.9]])];keepStamp(0);G.ink=0;stamp(0);assert(G.stamps[0].cd==0&&G.casts==0,'no ink, no stamp');
{const e=alive()[0],hp=e.hp=e.max=10;e.wind=.5;e.t=700;damage(e,1,'line');assert(e.hp==hp-CFG.crit&&e.t==700+CFG.stagger,'crit pushes the attack back')}
{const mon=(w,k)=>{for(let seed=0;;seed++){newGame({seed});Object.assign(G,{wave:w,page:genWave(w,seed)});const e=G.page.es.find(e=>e.kind==k);if(e)return e}};
 let e=mon(3,'ghost'),hp=e.hp;damage(e,1,'line');assert(e.hp==hp&&!e.bubble,'bubble soaks one hit');
 e=mon(6,'crab');hp=e.hp;damage(e,1,'line');assert.equal(e.hp,hp-.25,'claw guards');trap(e,CFG.trap);damage(e,1,'line');assert.equal(e.hp,hp-1.25,'trapped claw is open');
 e=mon(5,'boss_eyes');hp=e.hp;e.open=0;damage(e,1,'line',[e.x+.1,e.y]);assert.equal(e.hp,hp,'shut eye');damage(e,1,'line',[e.x-.1,e.y]);assert.equal(e.hp,hp-1,'open eye');
 e=mon(15,'boss_chomp');hp=e.hp;const f=e.fists[0];damage(e,1,'line',[e.x-.1,e.y]);assert(e.fists[0]==f-1&&e.hp==hp,'fist first');damage(e,1,'clip');assert.equal(e.hp,hp-.25,'head is tough');
 e=mon(10,'boss_claw');trap(e,CFG.trap);assert.equal(e.trap,CFG.trapBoss,'bosses slip out sooner');
 e=mon(3,'fish');damage(e,99,'line');for(let i=0;i<40;i++)update(50);assert(G.page.es[e.pair].angry,'widowed fish gets angry');
 e=mon(13,'shark');const stroke=dense([[0,e.y],[1,e.y]]);G.cur=stroke;G.strokes=[stroke];update(50);const inside=p=>Math.abs(p[0]-e.x)<e.w/2/G.page.n-.01&&Math.abs(p[1]-e.y)<.01;
 assert(G.strokes.includes(G.cur)&&G.cur===stroke&&!G.strokes.flat().some(inside),'shark rubs the line out, the pen keeps its stroke')}

/* ---- balance ---- */
const only=process.argv[3],R={},fail=[];
console.log('bot        wave med (min-max)   run med   page s   alive at cap   hearts lost on waves 1-5 | 6-10 | 11-20 | 21+');
for(const name of only?[only]:Object.keys(BOTS)){
 const res=[];lost=[];durs=[];dry=0;
 for(let s=1;s<=SEEDS;s++)res.push(run(name,s));
 const waves=res.map(r=>r.wave),per=(a,b)=>{let h=0,n=0;for(let w=a;w<=b;w++){const reached=waves.filter(x=>x>=w).length;h+=lost[w-1]||0;n+=reached}return n?(h/n).toFixed(1):'-'};
 const r=R[name]={wave:median(waves),max:Math.max(...waves),page:median(durs)/1000,dry:dry/1000,immortal:res.filter(r=>r.alive).length};
 console.log(name.padEnd(10),`${r.wave} (${Math.min(...waves)}-${r.max})`.padEnd(20),`${(median(res.map(r=>r.t))/60e3).toFixed(1)}m`.padEnd(9),(r.page?r.page.toFixed(0):'-').padEnd(8),String(r.immortal).padEnd(14),per(1,5),'|',per(6,10),'|',per(11,20),'|',per(21,99),` dry ${r.dry}s`);
}
if(!only){
 const want=(ok,m)=>ok||fail.push(m),a=R.average;
 for(const k in R)want(!R[k].immortal,k+' can live forever');
 want(R.idle.wave==1,'idle should die on wave 1');
 for(const k of['dabber','scribbler','shield'])want(R[k].wave<=a.wave*.7,k+' should do clearly worse than average');
 want(a.wave>=8&&a.wave<=13,'average should die around wave 8-13');
 want(R.looper.max<=60&&R.looper.wave<=R.good.wave+5,'locking monsters in loops must not be the best way to play');
 want(R.good.wave>20&&R.good.wave<=47,'good should pass 20 and die by about 45');
 for(const k of['average','good'])want(R[k].page>=10&&R[k].page<=35,k+' pages should take 10-35 s');
 want(a.dry<=3&&R.good.dry<=3,'the pen stays dry for over 3 s');
 console.log(fail.length?'FAIL\n - '+fail.join('\n - '):'PASS');process.exit(fail.length?1:0);
}
