// node dev/lessons.test.mjs [seeds]   Every lesson: time stops, only the asked-for action counts, then time goes on.
import assert from 'node:assert/strict';

const store={};globalThis.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v};
const {G}=await import('../js/state.js');
const {emit,on}=await import('../js/bus.js');
const {CFG,MOVES}=await import('../js/config.js');
const {genWave}=await import('../js/waves.js');
const {newGame,update,cast,parry,stamp,keepStamp,alive}=await import('../js/combat.js');
const {LESSONS,lessonStep}=await import('../js/lessons.js');

const N=+process.argv[2]||20,DT=50;
const dense=p=>p.slice(1).flatMap((b,i)=>{const a=p[i],k=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.01));return Array.from({length:k},(_,j)=>[a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k])}).concat([p.at(-1)]);
const tick=(n,f=()=>{})=>{for(let i=0;i<n;i++){update(DT);lessonStep(DT);f()}};
const only=k=>store['ec.hints']=JSON.stringify(Object.fromEntries(LESSONS.filter(l=>l.k!=k).map(l=>[l.k,1])));
const seen=()=>JSON.parse(store['ec.hints']);
let fizzles=0;on('fizzle',()=>fizzles++);

function page(w,seed,kind){
 newGame({seed});G.wave=w;G.page=genWave(w,seed);emit('wave',G.page);
 if(kind){const e=G.page.es[0];Object.assign(e,{kind,w:1,layer:0,dodged:0,pair:undefined,bubble:kind=='ghost',guard:kind=='crab'||kind=='ruler',hide:false,puff:kind=='puffer'?.6:0})}
}
function windBoss(how){
 const e=G.page.es[0],m=MOVES[e.kind].find(m=>m.stop==how&&!m.part);
 Object.assign(e,{move:m,part:-1,need:CFG.need,t:CFG.tell*.6,wind:.4,warned:true});
}
const SETUP={
 slash:s=>page(1,s),loop:s=>page(2,s),
 wind:s=>{page(1,s);G.page.es[0].t=CFG.wind*.6},
 cast:s=>{page(2,s);G.casts=2;G.strokes=[dense([[.1,.9],[.4,.9]])]},
 cross:s=>page(3,s,'ghost'),parry:s=>page(3,s),
 keep:s=>{page(3,s);G.last=[dense([[.1,.5],[.9,.5]])];emit('cast',{hits:2,strokes:G.last})},
 corner:s=>page(4,s),
 stamp:s=>{page(4,s);G.stamps[0]={strokes:[dense([[.2,.5],[.8,.5]])],ink:.6,cd:0}},
 shield:s=>page(4,s),
 shot:s=>{page(5,s);G.shots=[.2,.8].map(x=>({k:'bubble',e:G.page.es[0],x,y:.8,ox:.5,oy:.3,t:CFG.shot*.5,T:CFG.shot}))},
 big:s=>{page(5,s);windBoss('hit')},bigloop:s=>{page(10,s);windBoss('loop')},
 crab:s=>page(1,s,'crab'),urchin:s=>page(1,s,'urchin'),puffer:s=>page(1,s,'puffer'),mug:s=>page(1,s,'mug'),
 bigcorner:s=>{page(25,s);windBoss('corner')},bigbeam:s=>{page(30,s);windBoss('beam')},bigcross:s=>{page(35,s);windBoss('cross')},
 ruler:s=>page(21,s,'ruler'),doll:s=>page(22,s,'doll'),moth:s=>page(24,s,'moth'),
 gator:s=>{page(23,s,'gator');Object.assign(G.page.es[0],{t:CFG.wind*.6,wind:.4,warned:true})}};

const frozen=()=>JSON.stringify([G.hp,G.sh,G.page.es.map(e=>[e.t,e.hp,e.c,e.r,e.wind,e.trap,e.wet,e.burn,e.puff,e.hide,e.dead]),G.shots.map(s=>s.t),G.stamps.map(s=>s?.cd)]);
// a short dash in the emptiest part of the page: the wrong answer to every lesson
const dab=()=>{const at=[[.04,.96],[.96,.96],[.04,.04],[.96,.04],[.5,.97]],gap=([x,y])=>Math.min(...[...alive(),...G.shots].map(e=>Math.hypot(e.x-x,e.y-y))),[x,y]=at.sort((a,b)=>gap(b)-gap(a))[0];
 return[dense([[x-.015,y],[x+.015,y]])]};

for(const def of LESSONS)for(let seed=1;seed<=N;seed++){
 const k=def.k,why=`${k}, seed ${seed}`;
 only(k);SETUP[k](seed);
 for(let i=0;i<200&&!G.lesson;i++)tick(1);
 const L=G.lesson;assert.equal(L?.k,k,why+': starts');
 const before=frozen();for(let i=0;i<5000/DT;i++)update(DT);assert.equal(frozen(),before,why+': time stands still');

 const casts=G.casts,n=fizzles;
 if(k!='cast')G.strokes=[];
 G.strokes=dab();G.ink=1;G.idle=CFG.idle;tick(CFG.idle/DT+2);
 if(k=='cast'){assert.equal(G.strokes.length,1,why+': no auto-cast');cast()}
 assert.equal(fizzles,n+1,why+': wrong doodle fizzles');
 assert.equal(G.strokes.length,0);assert.equal(G.casts,casts);assert.equal(L.done,false);
 if(k!='parry')assert.equal(frozen(),before,why+': and changes nothing');
 assert.equal(G.ink,CFG.ink.max,why+': ink refilled');

 if(k=='parry'){
  const e=L.e;assert.equal(parry(e.x,e.y),'',why+': no tap while watching');
  for(let i=0;i<100&&L.watch;i++)lessonStep(DT);
  assert.ok(!L.watch&&e.t<CFG.parry&&e.t>0,why+': stops on yellow');
  for(let i=0;i<40;i++)tick(1);assert.ok(G.lesson===L&&e.t>0,why+': waits there');
  assert.equal(parry(e.x,e.y),'hit',why)}
 else if(k=='keep')keepStamp(0);
 else if(k=='stamp')stamp(0);
 else if(k=='cast'){G.strokes=[dense([[.1,.9],[.4,.9]])];cast(true)}
 else{G.strokes=L.g().map(dense);cast()}
 lessonStep(DT);
 assert.ok(L.done,why+': the asked-for action finishes it');assert.equal(seen()[k],1,why+': remembered');
 tick(16);assert.equal(G.lesson,null,why+': over');assert.ok(G.grace>0);
 const was=G.t;tick(4);assert.ok(G.t>was,why+': time moves again');
}

// rush: nobody is winding up, so one monster is made to
for(let seed=1;seed<=N;seed++)for(const k of['wind','parry']){
 only(k);page(3,seed);
 for(let i=0;i<60&&!G.lesson;i++)tick(1);
 assert.equal(G.lesson?.k,k,`rush ${k}, seed ${seed}`);assert.ok(G.t<2000,'soon');
}
console.log(`lessons ok: ${LESSONS.length} lessons x ${N} seeds, and rush`);
