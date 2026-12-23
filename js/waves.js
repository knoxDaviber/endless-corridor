// Seeded page builder: same seed, same run. Spends a budget on KINDS; see docs/DESIGN.md.
import {CFG,KINDS,BOSSES,gridOf} from './config.js';
import {themeOf} from './art/palette.js';
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const GUARDS=['crab','boss_claw','ruler'],LATE=Object.keys(KINDS).filter(k=>KINDS[k].late),
 LATE_BOSS=LATE.filter(k=>KINDS[k].boss),wide=k=>k=='fish'?2:KINDS[k].w||1;
// pages 5 to 20 in order, then the three new bosses, then any of the seven, never the same twice running
function bossOf(w,seed){
 if(w<=CFG.last)return BOSSES[(w/5-1)%BOSSES.length];
 const i=(w-CFG.last)/5-1;if(i<LATE_BOSS.length)return LATE_BOSS[i];
 const prev=bossOf(w-5,seed),any=[...BOSSES,...LATE_BOSS].filter(k=>k!=prev);
 return any[Math.floor(rng(hash(seed+':boss'+w))()*any.length)];
}
export function genWave(w,seed=0){
 const n=gridOf(w),R=rng(hash(seed+':'+w)),boss=w%5==0,es=[],occ=new Set(),cap=Math.floor(n*n*.45);
 const pick=a=>a[Math.floor(R()*a.length)];
 const speed=Math.max(.5,1-.008*(w-1)),tough=1+.01*Math.max(0,w-6)+.04*Math.max(0,w-25),grit=1.04**Math.max(0,w-32), // grit: nobody lasts for ever
 spread=Math.min(.7,w/30); // hp grows gently, speed first
 const spots=(cw,ch)=>{const o=[];for(let r=0;r+ch<=n;r++)for(let c=0;c+cw<=n;c++){let ok=1;for(let i=0;i<cw;i++)for(let j=0;j<ch;j++)if(occ.has((r+j)*n+c+i))ok=0;if(ok)o.push([c,r])}return o};
 // later pages spread monsters out, so one stroke catches fewer of them
 const place=list=>{if(es.length&&R()<spread){const far=([c,r])=>Math.min(...es.map(e=>Math.hypot(e.c-c,e.r-r))),m=Math.max(...list.map(far));return pick(list.filter(p=>far(p)==m))}return pick(list)};
 const add=(kind,c,r,cw=1,ch=1)=>{const K=KINDS[kind],hp=w<3?1:Math.round((K.boss?K.hp*(1+.05*(w-5)):K.hp*tough)*grit),T=Math.round(K.T*1000*speed),
   e={id:es.length,kind,c,r,w:cw,h:ch,x:(c+cw/2)/n,y:(r+ch/2)/n,hp,max:hp,T,t:Math.round(T*(w<3?.9+.4*R():K.boss?.8:.35+.55*R())),wind:0,trap:0,wet:0,burn:0,
    bubble:kind=='ghost',guard:GUARDS.includes(kind),open:kind=='boss_eyes'&&R()<.5?1:0,puff:0,hide:kind=='mug',heal:0,angry:false,layer:0,dodged:0,face:R()<.5?-1:1,fl:0,atk:0,dead:false,dt:0};
  if(kind=='boss_chomp')e.fists=[0,0].map(()=>Math.round(hp*.25));
  if(kind=='boss_spill')e.arms=[0,0,0,0].map(()=>Math.round(hp*.15));
  for(let i=0;i<cw;i++)for(let j=0;j<ch;j++)occ.add((r+j)*n+c+i);es.push(e);return e};
 // returns the cells used, 0 if it does not fit. Fish always come as a left-right pair.
 const spawn=(kind,room)=>{const cw=wide(kind);if(cw>room)return 0;const list=spots(cw,1);if(!list.length)return 0;const[c,r]=place(list);
  if(kind=='fish'){const a=add(kind,c,r),b=add(kind,c+1,r);a.pair=b.id;b.pair=a.id;a.face=1;b.face=-1;b.t=a.t}else add(kind,c,r,cw);return cw};
 if(boss){add(bossOf(w,seed),(n-2)/2,Math.floor(R()*(n-1)),2,2);
  if(w>=10&&R()<.6)spawn(w>=CFG.last+5?pick(LATE.filter(k=>!KINDS[k].boss&&KINDS[k].from<=w)):'fish',cap-4);
 }else{let money=1.1+1.05*w,used=0;const count={},max=1+Math.floor(w/11);
  const cost=k=>KINDS[k].cost*(k=='fish'?2:1),buy=k=>{const u=spawn(k,cap-used);if(u){used+=u;money-=cost(k);count[k]=(count[k]||0)+1}return u};
  const open=Object.keys(KINDS).filter(k=>!KINDS[k].boss&&KINDS[k].from<=w);
  for(const k of open)if(KINDS[k].from==w&&w>1){buy(k);if(money>=cost(k)+1.6)buy(k)} // the new one gets its own page
  for(;;){const can=open.filter(k=>cost(k)<=money+.3&&(cap-used)>=wide(k)&&(count[k]||0)<(k=='fish'?2+max:max)); // .3 = a little overdraft
   if(!can.length)break;
   // later pages lean on the expensive kinds
   const wt=can.map(k=>(KINDS[k].cost)**Math.min(2,w/14));let x=R()*wt.reduce((a,b)=>a+b,0),i=0;while((x-=wt[i])>0)i++;
   if(!buy(can[i]))break}
  if(!es.length)spawn('fish',cap)}
 return{n,w,boss,theme:themeOf(w),es};
}
