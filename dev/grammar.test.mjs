// node dev/grammar.test.mjs [trials]   Recognition rates under a shaky hand, plus the dab exploit.
import assert from 'node:assert';
import {analyze} from '../js/grammar.js';
import {GRAMMAR,MASTERS,CFG} from '../js/config.js';
import {resample,plen} from '../js/util.js';

const N=+process.argv[2]||200;
let seed=12345;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647,between=(a,b)=>a+rand()*(b-a),coin=()=>rand()<.5;

// A wobbly hand: the line drifts off course (new drift every .12 of board travelled) plus a little touch jitter.
function shake(s,w){
 const p=resample(s,.008),gap=.12,L=plen(p),knots=Array.from({length:Math.ceil(L/gap)+3},()=>[between(-w,w),between(-w,w)]);
 let d=rand()*gap;
 return p.map((q,i)=>{if(i)d+=Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]);
  const k=Math.floor(d/gap),t=(1-Math.cos(Math.PI*(d/gap-k)))/2,a=knots[k],b=knots[k+1];
  return[q[0]+a[0]+(b[0]-a[0])*t+between(-.0012,.0012),q[1]+a[1]+(b[1]-a[1])*t+between(-.0012,.0012)]})}
// random size, turn up to 20 degrees, anywhere on the page
function place(strokes,size,w){
 const r=between(-20,20)*Math.PI/180,c=Math.cos(r),s=Math.sin(r),m=Math.max(0,.5-size*.6),cx=.5+between(-m,m),cy=.5+between(-m,m);
 return strokes.map(st=>shake(st.map(([x,y])=>{const u=(x-.5)*size,v=(y-.5)*size;return[cx+u*c-v*s,cy+u*s+v*c]}),w))}
// people start a closed shape anywhere, go either way, and stop a bit short or run past
const ring=(pts,loose)=>{const open=pts.slice(0,-1),k=Math.floor(rand()*open.length);let p=[...open.slice(k),...open.slice(0,k)];if(coin())p.reverse();p.push(p[0]);
 if(!loose)return p;const extra=Math.floor(between(-.08,.08)*p.length);return extra>0?[...p,...p.slice(1,extra+1)]:p.slice(0,p.length+extra)};

const tpl=k=>(GRAMMAR.find(g=>g.k===k)||MASTERS.find(m=>m.k===k)).i;
const vary={
 loop:()=>[ring(tpl('loop')[0],true)],
 infinity:()=>[ring(tpl('infinity')[0],false)],
 star:()=>{const v=tpl('star')[0].slice(0,5),k=Math.floor(rand()*5),p=[0,1,2,3,4,5].map(i=>v[(i+k)%5]);return[coin()?p:p.reverse()]},
};
const strokesOf=k=>{let st=vary[k]?vary[k]():tpl(k).map(s=>coin()?s:[...s].reverse());if(st.length>1&&coin())st=[...st].reverse();return st};

const found={
 line:a=>!a.corners.length&&!a.loops.length&&!a.cross.length&&!a.beams.length&&!a.master,
 corner:a=>a.corners.length>=1&&!a.master&&!a.loops.length,
 loop:a=>a.loops.length>=1&&!a.master,
 cross:a=>a.cross.length>=1&&!a.master,
 beam:a=>a.beams.length>=1&&!a.master,
 ...Object.fromEntries(MASTERS.map(m=>[m.k,a=>a.master?.k===m.k])),
};

const WOB=[0,.015,.03],NEED=[.95,.95,.85],rows=[],bad=[];
const rate=(make,ok,w)=>{let hit=0;for(let i=0;i<N;i++)if(ok(analyze(make(w))))hit++;return hit/N};
for(const[k,ok]of Object.entries(found)){
 const r=WOB.map(w=>rate(w=>place(strokesOf(k),between(.4,.9),w),ok,w));rows.push([k,...r]);
 r.forEach((v,i)=>{if(v<NEED[i])bad.push(`${k} at ${WOB[i]*100}%: ${(v*100).toFixed(1)}%`)})}
// a plain straight or gently curved line must stay plain
const plain=()=>{const len=between(.15,.95),a=rand()*6.283,turn=coin()?0:between(-1.6,1.6),p=[[0,0]];
 for(let i=1;i<=40;i++){const d=a+turn*(i/40-.5);p.push([p[i-1][0]+Math.cos(d)*len/40,p[i-1][1]+Math.sin(d)*len/40])}
 const mx=p[20][0],my=p[20][1];return p.map(([x,y])=>[x-mx+.5,y-my+.5])};
const pr=WOB.map(w=>rate(w=>[shake(plain(),w)],a=>!a.corners.length&&!a.loops.length,w));rows.push(['plain line',...pr]);
pr.forEach((v,i)=>{if(v<.97)bad.push(`plain line at ${WOB[i]*100}%: ${(v*100).toFixed(1)}%`)});

console.log('found'.padEnd(12),...WOB.map(w=>(w*100+'% wob').padStart(9)));
for(const[k,...r]of rows)console.log(k.padEnd(12),...r.map(v=>(v*100).toFixed(1).padStart(9)));

/* ---- the dab exploit ---- */
const {G}=await import('../js/state.js'),{castDrawing}=await import('../js/spells.js'),combat=await import('../js/combat.js');
const monster=()=>({id:1,kind:'fish',c:1,r:1,w:1,h:1,x:.5,y:.5,hp:1000,max:1000,t:9000,T:9000,wind:0,fl:0,trap:0,wet:0,burn:0,face:1});
const dealt=st=>{combat.newGame?.({seed:1});const e=monster();Object.assign(G,{page:{n:3,w:1,boss:0,es:[e]},stickers:{},ink:4,sh:0,state:'play',blots:G.blots||[],found:G.found||[],hp:5,maxHp:5});
 castDrawing(st);return 1000-e.hp};
const good=dealt([[[.2,.5],[.8,.5]]]);
let worst=0;
for(let i=0;i<200;i++){
 const dabs=Array.from({length:20},()=>{const x=between(.38,.62),y=between(.38,.62),a=rand()*6.283,l=between(.005,.08);return[[x,y],[x+Math.cos(a)*l,y+Math.sin(a)*l]]});
 const a=analyze(dabs);assert(!a.corners.length&&!a.loops.length&&!a.cross.length&&!a.beams.length&&!a.master,'dabs made a feature: '+a.name);
 worst=Math.max(worst,dealt(dabs))}
console.log(`dabs: 20 of them do at most ${worst.toFixed(2)}, one good line does ${good.toFixed(2)}`);
assert(good>0&&worst<good,'dabs beat a line');

/* ---- every part of the grammar really hurts (a wrong config key once made burns do nothing) ---- */
const {on}=await import('../js/bus.js'),{updateSpells}=await import('../js/spells.js');
let got=[];on('hit',(e,n,src)=>n>0&&got.push(src));
const WANT={line:['line'],corner:['spark'],cross:['burst'],beam:['beam'],star:['sun'],sun:['sun','burn'],spiral:['burn'],zigzag:['spark'],hash:['burst'],infinity:['burst']};
for(const[k,srcs]of Object.entries(WANT)){
 combat.newGame?.({seed:1});const es=[];for(let i=0;i<9;i++)es.push({...monster(),id:i,c:i%3,r:i/3|0,x:(i%3+.5)/3,y:((i/3|0)+.5)/3});
 Object.assign(G,{page:{n:3,w:1,boss:0,es},stickers:{},ink:4,sh:0,shCd:0,state:'play',found:[]});got=[];
 castDrawing(tpl(k).map(s=>s.map(([x,y])=>[.05+x*.9,.05+y*.9])));for(let t=0;t<2500;t+=50)updateSpells(50);
 for(const s of srcs)assert(got.includes(s),`${k} did no ${s} damage`)}
console.log('every element and masterpiece deals damage');
// page-wide spells reach the Evil Eyes whichever eye is open
for(const k of['star','sun'])for(const open of[0,1]){
 combat.newGame?.({seed:1});const e={...monster(),kind:'boss_eyes',w:2,h:2,open};Object.assign(G,{page:{n:3,w:5,boss:1,es:[e]},stickers:{},ink:4,state:'play',found:[]});got=[];
 castDrawing(tpl(k));assert(got.includes('sun'),`${k} missed the boss with eye ${open} open`)}

// speed: preview() runs this on every pointer move
const long=Array.from({length:8},(_,i)=>place(tpl('spiral'),.7,.015)[0]);
let t=performance.now();for(let i=0;i<50;i++)analyze(long.map(s=>s.slice(0,s.length-(i%3))));
console.log(`analyze, 8 long strokes: ${((performance.now()-t)/50).toFixed(2)} ms`);

assert(!bad.length,'below target:\n '+bad.join('\n '));
console.log('OK');
