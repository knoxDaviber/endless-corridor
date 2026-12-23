// Every menu, the HUD and the first-run tips, all DOM. The canvas page belongs to render.js.
import {G,settings,saveSettings,load,save,maxInk,sticker} from './state.js';
import {CFG,KINDS,STICKERS,GRAMMAR,MASTERS,TRICKS} from './config.js';
import {on} from './bus.js';
import {newGame,stamp,keepStamp,pickSticker,alive} from './combat.js';
import {plen} from './util.js';
import {PAL,THEMES} from './art/palette.js';
import {drawMonster} from './art/monsters.js';
import {icon} from './art/icons.js';
import {drawLogo} from './art/letters.js';
import {drawNib} from './art/nib.js';
import {sfx} from './audio.js';

const $=s=>document.querySelector(s);
const fmt=n=>Math.round(n||0).toLocaleString('en-US');
const root=document.documentElement,cssVar=(k,v)=>root.style.setProperty('--'+k,v);
const kick=(el,c)=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c)}; // restart a CSS animation

/* ---------- colours and paper ---------- */
const url=svg=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' ${svg}</svg>`)}")`;
function skin(){
 for(const[k,v]of Object.entries(PAL))cssVar(k,v);
 const P=THEMES[0];cssVar('paper',P.paper);cssVar('pshadow',P.shadow);cssVar('margin',P.margin);
 cssVar('ruled',url(`width='8' height='30'><rect y='27' width='8' height='2' fill='${P.line}'/>`));
 // pencil doodles in the title page's blank spots: heart, paper plane, cloud
 cssVar('scrawls',[['M22 37C5 25 6 9 15 9c5 0 7 5 7 7 0-2 2-7 7-7 9 0 10 16-7 28z','13% 5%'],['M4 22 40 6 30 38 21 28zM21 28 40 6','94% 3%'],
  ['M10 32a7 7 0 0 1 1-14 10 10 0 0 1 19-2 8 8 0 0 1 3 16z','15% 41%']]
  .map(([d,at])=>url(`width='44' height='44' viewBox='0 0 44 44' fill='none' stroke='${PAL.grey}' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'><path d='${d}'/>`)+' no-repeat '+at).join());
 cssVar('stripes',url(`width='9' height='9'><rect width='9' height='9' fill='${PAL.white}'/><path d='M-2 2l4-4M0 9l9-9M7 11l4-4' stroke='${PAL.ink}' stroke-width='2.6'/>`));
}
let themeK;
function theme(T){
 if(T.k==themeK)return;themeK=T.k;
 cssVar('torn',url(`width='128' height='10'><path d='M0 0H128V4L117 7 104 3 92 6 79 2 66 7 52 4 41 8 27 3 14 6 0 4z' fill='${T.desk}'/><path d='M0 4 14 6 27 3 41 8 52 4 66 7 79 2 92 6 104 3 117 7 128 4' fill='none' stroke='${PAL.ink}' stroke-width='2' stroke-linejoin='round'/>`));
 cssVar('t-desk',T.desk);cssVar('t-shadow',T.deskD);cssVar('t-paper',T.paper);cssVar('t-pen',T.pen);
 $('meta[name=theme-color]')?.setAttribute('content',T.desk);
}
// a torn top and bottom edge, the same every time for the same seed
function torn(seed){const r=i=>(Math.abs(Math.sin((seed*31+i)*127.1)*43758.5)%1*7).toFixed(1),p=[],q=[];
 for(let i=0;i<=26;i++){const x=(i/26*100).toFixed(1);p.push(`${x}% ${r(i)}px`);q.unshift(`${x}% calc(100% - ${r(i+57)}px)`)}
 return`polygon(${[...p,...q]})`}
const sheet=(html,seed)=>`<div class="wrap"><div class="sheet" style="clip-path:${torn(seed)}">${html}</div><i class="tape a"></i><i class="tape b"></i></div>`;

/* ---------- canvases ---------- */
function still(c,draw,now=0){const d=devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;if(!w)return;
 if(c.width!=Math.round(w*d)||c.height!=Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
 const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);draw(x,w,h,now)}
// screen canvases redraw from one loop that only runs while a screen has any
let anims=[],raf=0;
const run=now=>{for(const[c,f]of anims)still(c,f,now);raf=anims.length?requestAnimationFrame(run):0};
const paint=(c,draw)=>{anims.push([c,draw]);raf||=requestAnimationFrame(run)};
const nib=(mood,fit)=>(x,w,h,now)=>{x.translate(w/2,h*.56);drawNib(x,mood,h*fit,settings.calm?0:now)};
// a drawing scaled to fit a box (stamps, score card)
function thumb(x,strokes,w,h,col,lw,m){
 const f=strokes.flat(),xs=f.map(p=>p[0]),ys=f.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),
  k=Math.min((w-2*m)/Math.max(x1-x0,.06),(h-2*m)/Math.max(y1-y0,.06));
 x.strokeStyle=col;x.lineWidth=lw;x.lineCap=x.lineJoin='round';
 for(const s of strokes){x.beginPath();s.forEach((p,i)=>x[i?'lineTo':'moveTo'](w/2+(p[0]-(x0+x1)/2)*k,h/2+(p[1]-(y0+y1)/2)*k));x.stroke()}}
// the first p (0..1) of a drawing, with the nib of the pen at the end
function pen(x,strokes,w,h,p){
 const m=w*.11,P=(a,b,t)=>[m+(a[0]+(b[0]-a[0])*t)*(w-2*m),m+(a[1]+(b[1]-a[1])*t)*(h-2*m)];
 let left=strokes.reduce((n,s)=>n+plen(s),0)*p,tip;
 x.strokeStyle=THEMES[0].pen;x.lineWidth=w*.055;x.lineCap=x.lineJoin='round';
 for(const s of strokes){if(left<=0)break;x.beginPath();x.moveTo(...P(s[0],s[0],0));
  for(let i=1;i<s.length&&left>0;i++){const d=plen([s[i-1],s[i]]);tip=P(s[i-1],s[i],Math.min(1,left/(d||1)));x.lineTo(...tip);left-=d}
  x.stroke()}
 if(p<1&&tip){x.fillStyle=PAL.ink;x.beginPath();x.arc(...tip,w*.05,0,7);x.fill()}}
const model=(kind,id=0)=>{const K=KINDS[kind];return{id,kind,w:K.w||(K.boss?2:1),h:K.boss?2:1,hp:1,max:1,t:1,T:1,face:-1,guard:true,open:0,puff:.25,
 fists:kind=='boss_chomp'?[1,1]:null,arms:kind=='boss_spill'?[1,1,1,1]:null}};

/* ---------- screens ---------- */
let screen='',goBack=null,acts={};
function show(name,html,actions,back){
 screen=name;goBack=back||null;acts=actions;anims=[];
 const o=$('#ov');o.className='s-'+name;o.innerHTML=html;o.hidden=false;o.scrollTop=0;$('#app').inert=true;$('#toast').className='';
 // never focus a button on screens that can pop up mid-play: a held Space would press it
 o.querySelector('[data-focus]')?.focus({preventScroll:true});
 return o}
export function hide(){screen='';goBack=null;anims=[];const o=$('#ov');o.hidden=true;o.innerHTML='';$('#app').inert=false}
const btn=(go,cls,html,attr='')=>`<button class="btn ${cls}" data-go="${go}" ${attr}>${html}</button>`;
export function applySettings(){document.body.classList.toggle('calm',settings.calm)}
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
function start(daily){hide();newGame(daily?{seed:'daily-'+today(),daily:true}:{})}

const WALKERS=['fish','ghost','crab','puffer','jelly','urchin','mug','nurse','basher','blot','shark'];
function parade(x,W,H,now){
 const s=Math.min(H*.6,104),gap=s*.5,walk=settings.calm?0:now*.022,floor=H-15;
 x.strokeStyle=PAL.ink;x.lineWidth=3;x.lineCap='round';x.beginPath();
 for(let px=-10;px<=W+10;px+=13)x[px<0?'moveTo':'lineTo'](px,floor+Math.sin(px*.071)*1.7);x.stroke();
 const total=Math.max(W+s*4,WALKERS.reduce((n,k)=>n+(KINDS[k].w||1)*s+gap,0));
 let at=s*1.6;
 WALKERS.forEach((k,i)=>{const w=(KINDS[k].w||1)*s,px=((at+w/2-walk)%total+total)%total-s*1.5;at+=w+gap;
  if(px<-w||px>W+w)return;
  const hop=settings.calm?0:Math.abs(Math.sin(now/260+i*1.7))*s*.07;
  x.save();x.translate(px,floor-s*.45-hop);drawMonster(x,model(k,i),s,now,{theme:THEMES[0],look:[-.6,0]});x.restore()})}

export function showMenu(){
 G.state='menu';G.guide=null;theme(THEMES[0]);
 const best=load('best',{}),d=load('daily',{}),db=d.d==today()?d.score:0,
  day=new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
 const o=show('title',`
  <div class="brand"><canvas class="logo" role="img" aria-label="Endless Corridor"></canvas><p class="tagline">Anything you draw is a spell!</p></div>
  <nav class="menu"><div class="perch"><canvas class="nibhome" aria-hidden="true"></canvas>${btn('play','green huge',icon('play',42)+'<b>Play</b>','data-focus')}</div>
   ${btn('daily','sky',icon('daily',34)+`<span><b>Daily Page</b><small>${day} · ${db?'best '+fmt(db):'not played yet'}</small></span>`)}
   <div class="duo">${btn('book','pink',icon('book',30)+'<b>Doodlebook</b>')}${btn('settings','white',icon('gear',30)+'<b>Settings</b>')}</div></nav>
  <p class="cut cream note"><i class="tape"></i>${best.score?`Best: page ${best.wave} · ${fmt(best.score)} points`:'Your first page is waiting!'}</p>
  <canvas class="parade" aria-hidden="true"></canvas>`,
  {play:()=>start(false),daily:()=>start(true),book:()=>showBook(showMenu),settings:()=>showSettings(showMenu)});
 paint(o.querySelector('.logo'),(x,w,h,now)=>{x.translate(w/2,h/2);drawLogo(x,Math.min(w,h*2)*.96,settings.calm?0:now)});
 // shoes on the bottom edge of his canvas, which sits on top of Play
 paint(o.querySelector('.nibhome'),(x,w,h,now)=>{const s=h*.84;x.translate(w/2,h-s/2-3);drawNib(x,'idle',s,settings.calm?0:now)}); // 'idle' is the pose that does not hop
 paint(o.querySelector('.parade'),parade)}

/* ---------- sticker pick ---------- */
const TAG={line:'sky',corner:'yellow',cross:'orange',loop:'green',any:'lilac',ink:'mint',heal:'red',crit:'pink',beam:'pink',time:'mint'};
const disc=(id,size)=>`<span class="disc" style="--t:var(--${TAG[STICKERS[id].t]})">${icon(id,size)}</span>`;
let fresh='';
function showPick(ids){
 G.guide=null;const own=Object.keys(G.stickers),opened=performance.now();
 const cards=ids.map((id,i)=>{const s=STICKERS[id],lv=sticker(id),mate=s.t!='heal'&&own.find(o=>o!=id&&STICKERS[o].t==s.t);
  const pips=s.max?`<span class="pips" role="img" aria-label="Level ${lv+1} of ${s.max}">${Array.from({length:s.max},(_,j)=>`<i class="${j<lv?'on':j==lv?'next':''}"></i>`).join('')}</span>`:'';
  return btn('take','white card',`${disc(id,88)}<span class="txt"><b>${s.n}</b><span>${s.d}</span>${pips}${mate?`<em class="combo-hint">Combos with ${STICKERS[mate].n}!</em>`:''}</span>`,`data-id="${id}" style="--i:${i}"`)}).join('');
 const o=show('pick',`<h2 class="cut yellow head" tabindex="-1" data-focus>Pick a sticker!</h2><div class="cards">${cards}</div>`,{take:b=>{
  if(performance.now()-opened<450)return; // a stroke that was still coming down must not pick for you
  o.querySelectorAll('.card').forEach(c=>{c.classList.add(c==b?'take':'drop');c.style.pointerEvents='none'});sfx.peel();
  setTimeout(()=>{if(screen!='pick')return;fresh=b.dataset.id;hide();pickSticker(fresh)},settings.calm?0:480)}});
}

/* ---------- doodlebook ---------- */
const book=()=>{const b=load('book',{});return{met:b.met||{},popped:b.popped||{},found:b.found||[]}};
const record=f=>{const b=book();f(b);save('book',b)};
const HINT={zigzag:'Lightning never goes straight. Back, forth, back...',star:'Wish on one, without lifting the pen.',hash:'Noughts and crosses, anyone?',
 infinity:'Two loops that go round forever.',spiral:'Round and round, down the drain.',sun:'Draw whatever wakes you up.'};
let tab='spells';
function showBook(back){
 const B=book(),spell=(p,q)=>`<article class="cut white entry"><canvas data-g="${p}${q.k}" aria-hidden="true"></canvas><div><h3>${icon(p+q.k,24)}${q.n}</h3><p>${q.d}</p></div></article>`;
 const pages={
  spells:()=>GRAMMAR.map(g=>spell('g_',g)).join('')+TRICKS.map(t=>`<article class="cut white entry"><span class="q">${icon(t.k,58)}</span><div><h3>${t.n}</h3><p>${t.d}</p></div></article>`).join(''),
  secrets:()=>`<p class="count">Secret doodles found: ${MASTERS.filter(m=>B.found.includes(m.k)).length} of ${MASTERS.length}</p>`+MASTERS.map(m=>B.found.includes(m.k)?spell('m_',m)
   :`<article class="cut white entry"><span class="q">?</span><div><h3>Still a secret</h3><p>${HINT[m.k]}</p></div></article>`).join(''),
  monsters:()=>{const all=Object.entries(KINDS),met=all.filter(([k])=>B.met[k]),rest=all.filter(([k])=>!B.met[k]);
   return`<p class="count">Monsters met: ${met.length} of ${all.length}</p>`+met.map(([k,v])=>
    `<article class="cut cream beast"><canvas data-m="${k}" role="img" aria-label="${v.n}"></canvas><div><h3>${v.n}</h3><p>${v.d}</p><small>Popped ${B.popped[k]||0}</small></div></article>`).join('')+
    (rest.length?`<div class="slots">${rest.map(([k])=>`<article class="slot"><canvas data-m="${k}" role="img" aria-label="Unknown monster"></canvas><span>???</span></article>`).join('')}</div>`:'')}};
 const tabs=[['spells','Spells','sky'],['secrets','Secrets','lilac'],['monsters','Monsters','green']];
 const o=show('book',`<div class="bookhead">${btn('back','white',icon('back',26),'aria-label="Back" data-focus')}<h2>Doodlebook</h2></div>
  <div class="tabs" role="tablist">${tabs.map(([k,n,c])=>`<button class="tab ${c}" role="tab" aria-selected="${tab==k}" data-go="tab" data-k="${k}">${n}</button>`).join('')}</div>
  <div class="leaf ${tab=='monsters'?'beasts':''}" role="tabpanel">${pages[tab]()}</div>`,
  {back,tab:b=>{tab=b.dataset.k;showBook(back);$(`.tab[data-k="${tab}"]`).focus()}},back);
 o.querySelectorAll('canvas[data-g]').forEach((c,i)=>{const id=c.dataset.g,q=(id[0]=='g'?GRAMMAR:MASTERS).find(v=>v.k==id.slice(2));
  paint(c,(x,w,h,now)=>pen(x,q.i,w,h,settings.calm?1:Math.min(1,(now+i*400)%3000/1900)))});
 o.querySelectorAll('canvas[data-m]').forEach(c=>{const k=c.dataset.m;paint(c,(x,w,h)=>{const e=model(k),s=Math.min(w/(e.w+.6),h/(e.h+.6));
  x.translate(w/2,h/2+s*.06);drawMonster(x,e,s,0,{flat:true,theme:THEMES[0]});
  if(!B.met[k]){x.globalCompositeOperation='source-in';x.setTransform(1,0,0,1,0,0);x.fillStyle=PAL.grey;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='source-over'}})})}

/* ---------- settings and pause ---------- */
const SET=[['sound','Sound','Pops, scribbles and booms'],['music','Music','A little tune while you play'],['shake','Screen shake','Wobble when you get hit'],
 ['vibe','Vibration','Buzz when you get hit'],['auto','Auto-cast','Cast when the pen lifts'],['calm','Reduce flashing','No flashes, shaking or wiggling']];
function showSettings(back){
 const rows=SET.map(([k,n,d])=>`<div class="opt"><span id="o-${k}"><b>${n}</b><small>${d}</small></span>${btn('set','switch',settings[k]?'On':'Off',`role="switch" aria-checked="${!!settings[k]}" aria-labelledby="o-${k}" data-k="${k}"`)}</div>`).join('');
 const o=show('settings',`<h2 class="cut yellow head">Settings</h2>${sheet(rows+btn('tips','cream','Show the tips again')+btn('back','green',icon('back',24)+'<b>Done</b>','data-focus'),3)}`,{
  set:b=>{const k=b.dataset.k;settings[k]=!settings[k];saveSettings();applySettings();b.setAttribute('aria-checked',!!settings[k]);b.textContent=settings[k]?'On':'Off'},
  tips:b=>{save('hints',{});b.textContent='Tips are back!'},back},back);
}

let resumeTo='play';
function showPause(){
 const mine=Object.entries(G.stickers).map(([k,l])=>`<li>${disc(k,34)}<span><b>${STICKERS[k].n}${l>1?' x'+l:''}</b><br>${STICKERS[k].d}</span></li>`).join('');
 const o=show('pause',`<h2 class="cut yellow head">Paused</h2>${sheet(`<p class="sub">${G.daily?'Daily Page':'Page'} ${G.wave} · ${fmt(G.score)} points</p>
  ${btn('resume','green',icon('play',28)+'<b>Keep drawing</b>','data-focus')}
  <div class="duo slim">${btn('book','pink',icon('book',24)+'Doodlebook')}${btn('settings','white',icon('gear',24)+'Settings')}</div>
  ${mine?`<ul class="mine">${mine}</ul>`:''}${btn('quit','cream','Quit to title')}`,2)}`,
  {resume,book:()=>showBook(showPause),settings:()=>showSettings(showPause),quit:showMenu})}
export function pause(){if(G.state!='play'&&G.state!='turn')return;resumeTo=G.state;G.state='pause';showPause()}
export function resume(){if(G.state!='pause')return;hide();G.state=resumeTo}
export function togglePause(){if(goBack)return goBack();G.state=='pause'?resume():pause()}

/* ---------- game over ---------- */
let top=null,snapshot=null;
function showOver(){
 if(G.state!='over'||screen=='over')return;
 const best=load('best',{}),isNew=G.score>(best.score||0),day=String(G.seed).slice(6);
 save('best',{wave:Math.max(G.wave,best.wave||0),score:Math.max(G.score,best.score||0)});
 if(G.daily){const d=load('daily',{});save('daily',{d:day,score:Math.max(G.score,d.d==day?d.score:0)})}
 import('./render.js').then(R=>snapshot=R.snapshot).catch(()=>{});
 const secrets=MASTERS.filter(m=>G.found.includes(m.k));
 const o=show('over',`<h2 class="cut yellow head" tabindex="-1" data-focus>Scribbled out!</h2>
  <div class="hero"><canvas aria-hidden="true"></canvas>${isNew?'<p class="ribbon">New best!</p>':'<div class="bubble"><p>Sharpen up and try again!</p></div>'}</div>
  ${sheet(`<div class="stats"><div class="cut yellow total"><b>${fmt(G.score)}</b><small>score</small></div><div class="cut sky"><b>${G.wave}</b><small>${G.wave==1?'page':'pages'}</small></div><div class="cut pink"><b>${G.kills}</b><small>popped</small></div></div>
   ${top?'<figure class="shot"><i class="tape"></i><canvas class="bestd" role="img" aria-label="Your best drawing"></canvas><figcaption>Your best doodle</figcaption></figure>':''}
   ${secrets.length?`<p class="sub">Secrets found</p><ul class="chips" aria-label="Secrets found">${secrets.map(m=>`<li>${icon('m_'+m.k,20)}${m.n}</li>`).join('')}</ul>`:''}
   ${btn('again','green',icon('play',28)+'<b>Play again</b>')}
   <div class="duo slim">${btn('share','sky',icon('share',24)+'<span>Share</span>','aria-label="Share a picture"')}${btn('menu','white','Menu')}</div>`,5)}`,
  {again:()=>start(G.daily),menu:showMenu,share});
 paint(o.querySelector('.hero canvas'),nib(isNew?'cheer':'ouch',.72));
 if(top)paint(o.querySelector('.bestd'),(x,w,h)=>thumb(x,top.strokes,w,h,THEMES[0].pen,4,12))}
function share(b){
 const say=t=>b.querySelector('span').textContent=t,c=snapshot?.(1080,top);if(!c)return say('No picture yet');
 // built without waiting, because phones only allow sharing straight from the tap
 const bin=atob(c.toDataURL('image/png').split(',')[1]),file=new File([Uint8Array.from(bin,v=>v.charCodeAt(0))],'endless-corridor.png',{type:'image/png'});
 if(navigator.canShare?.({files:[file]}))navigator.share({files:[file],title:'Endless Corridor',text:`I reached page ${G.wave} with ${fmt(G.score)} points in Endless Corridor, a game where anything you draw is a spell! ${location.origin+location.pathname}`}).catch(()=>{});
 else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);say('Saved!')}}

/* ---------- toasts ---------- */
let toastT;
function note(html,big){const t=$('#toast');t.innerHTML=html;t.className=big?'show big':'show';clearTimeout(toastT);toastT=setTimeout(()=>t.className=big?'big':'',2200)}
export const toast=(m,big)=>note(String(m).replace(/</g,'&lt;'),big);

/* ---------- stamps ---------- */
export function pressStamp(i){
 if(G.state!='play')return;const s=G.stamps[i];
 if(!s)return G.last?keepStamp(i):toast('Cast a doodle first, then keep it here');
 if(s.cd>0)return toast('That stamp is still drying');
 stamp(i)}
// long press: swap in the last drawing, without using that to skip the cooldown
function replaceStamp(i){if(G.state!='play'||!G.last)return;const cd=G.stamps[i]?.cd||0;keepStamp(i);G.stamps[i].cd=cd}
function wireStamps(){
 document.querySelectorAll('.stamp').forEach(b=>{const i=+b.dataset.i;let t,held=false;
  b.onpointerdown=()=>{held=false;clearTimeout(t);t=setTimeout(()=>{held=true;replaceStamp(i);kick(b,'hold')},500)};
  b.onpointerup=b.onpointerleave=b.onpointercancel=()=>clearTimeout(t);
  b.onclick=e=>{if(!(held&&e.detail)){pressStamp(i);kick(b,'hold')}held=false;if(e.detail)b.blur()};
  b.oncontextmenu=e=>e.preventDefault()})}
function perforated(x,w,h){
 const m=2,r=3.3,nx=Math.round((w-2*m)/10),ny=Math.round((h-2*m)/10),dx=(w-2*m)/nx,dy=(h-2*m)/ny,P=Math.PI;
 x.beginPath();x.moveTo(m,m);
 for(let i=0;i<nx;i++)x.arc(m+dx*(i+.5),m,r,P,0,true);x.lineTo(w-m,m);
 for(let i=0;i<ny;i++)x.arc(w-m,m+dy*(i+.5),r,-P/2,P/2,true);x.lineTo(w-m,h-m);
 for(let i=nx-1;i>=0;i--)x.arc(m+dx*(i+.5),h-m,r,0,P,true);x.lineTo(m,h-m);
 for(let i=ny-1;i>=0;i--)x.arc(m,m+dy*(i+.5),r,P/2,-P/2,true);
 x.closePath()}
let hatch;
const stripes=()=>{const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=9;
 x.fillStyle=PAL.white;x.fillRect(0,0,9,9);x.strokeStyle=PAL.ink;x.lineWidth=2.6;x.stroke(new Path2D('M-2 2l4-4M0 9l9-9M7 11l4-4'));return c};
function stamps(){
 document.querySelectorAll('.stamp').forEach((b,i)=>{const s=G.stamps[i],c=b.querySelector('canvas'),cd=s?Math.ceil(s.cd/CFG.stampCd*48)/48:0,
  key=`${cd}/${c.clientWidth}x${c.clientHeight}/${themeK}`;
  if(cache['s'+i]===s&&cache['k'+i]===key)return;cache['s'+i]=s;cache['k'+i]=key;
  b.classList.toggle('full',!!s);b.setAttribute('aria-label',s?`Stamp ${i+1}. Tap to use, hold to replace`:`Empty stamp ${i+1}. Tap to keep your last drawing`);
  still(c,(x,w,h)=>{
   perforated(x,w,h);x.fillStyle=PAL.white;x.fill();
   x.save();x.clip();x.fillStyle=PAL.grey;x.fillRect(0,h-8,w,8);x.fillRect(w-7,0,7,h);x.restore(); // the bevel: it can be tapped
   x.strokeStyle=PAL.ink;x.lineWidth=2.5;x.lineJoin='round';x.stroke();
   x.fillStyle=PAL.cream;x.fillRect(9,9,w-18,h-18);x.lineWidth=2;if(!s)x.setLineDash([5,5]);x.strokeRect(9,9,w-18,h-18);x.setLineDash([]);
   if(!s){x.strokeStyle=PAL.goldD;x.lineWidth=3.5;x.lineCap='round';x.beginPath();x.moveTo(w/2-8,h/2);x.lineTo(w/2+8,h/2);x.moveTo(w/2,h/2-8);x.lineTo(w/2,h/2+8);x.stroke();return}
   thumb(x,s.strokes,w,h,THEMES[0].pen,3.5,15);
   if(cd>0){x.save();perforated(x,w,h);x.clip();x.beginPath();x.moveTo(w/2,h/2);x.arc(w/2,h/2,w+h,-1.5708-cd*6.2832,-1.5708);x.closePath();
    x.globalAlpha=.85;x.fillStyle=x.createPattern(hatch||=stripes(),'repeat');x.fill();x.globalAlpha=1;x.lineWidth=2.5;x.stroke();x.restore()}})})}

/* ---------- first-run tips: Nib shows a stroke on the real page, once each ---------- */
let tip=null,tipWait=500,flags={};
const cell=()=>1/G.page.n,find=k=>alive().find(e=>e.kind==k),clip=v=>Math.min(.97,Math.max(.03,v));
const line=(x0,y0,x1,y1)=>[[clip(x0),clip(y0)],[clip(x1),clip(y1)]];
const across=(e,tilt=.28)=>{const c=cell(),w=(e.w/2+.15)*c;return line(e.x-w,e.y+c*tilt,e.x+w,e.y-c*tilt)};
// near an edge the ring slides inward rather than flattening, so it still reads as a circle
const ring=(x,y,r)=>{const fit=v=>Math.min(.98-r,Math.max(.02+r,v)),cx=fit(x),cy=fit(y);return Array.from({length:25},(_,i)=>[cx+r*Math.sin(i/24*6.2832),cy-r*Math.cos(i/24*6.2832)])};
const around=e=>e&&[ring(e.x,e.y,cell()*Math.max(e.w,e.h)*.62)];
const cross=e=>e&&[across(e,.42),across(e,-.42)];
const vee=e=>{if(!e)return;const c=cell(),y=e.y+c*(e.y+c*1.1<1?.8:-.8);
 return[[[clip(e.x-c*.45),clip(y-c*.25)],[clip(e.x),clip(y+c*.25)],[clip(e.x+c*.45),clip(y-c*.25)]]]};
const emptySpot=()=>{const n=G.page.n;for(let r=n-1;r>=0;r--)for(let c=0;c<n;c++)if(!alive().some(e=>c+1>e.c&&c<e.c+e.w&&r>=e.r&&r<e.r+e.h))return[ring((c+.5)/n,(r+.5)/n,.34/n)];return[ring(.5,.85,.1)]};
const pairLine=()=>{const a=find('fish');if(!a)return;const b=alive().find(e=>e.id==a.pair)||a,[l,r]=a.x<b.x?[a,b]:[b,a],c=cell();return[line(l.x-c*.55,l.y+c*.12,r.x+c*.55,r.y-c*.12)]};
const one=k=>()=>{const e=find(k);return e&&[across(e)]},ringOn=k=>()=>around(find(k));
let good=0; // ms left in which the last doodle is worth keeping
const ready=()=>G.stamps.some(s=>s&&!(s.cd>0)&&G.ink>=s.ink*CFG.stampCost);
// k, words (10 at most), when it applies, what to draw, which button to wiggle (ui), when it is done
const TIPS=[
 {k:'slash',t:'Slash through both fish!',when:()=>G.wave==1&&find('fish'),g:pairLine,done:()=>flags.hit||!find('fish'),life:40000},
 {k:'wind',t:'It says "!" Strike now for a crit!',when:()=>alive().some(e=>e.wind>0&&!e.move),g:()=>{const e=alive().find(e=>e.wind>0&&!e.move);return e&&[across(e)]},done:()=>flags.crit,life:6000},
 {k:'shot',t:'Incoming! Slash it before it lands!',when:()=>G.shots.some(s=>s.t>0),g:()=>{const s=G.shots.find(s=>s.t>0);return s&&[line(clip(s.x-.12),clip(s.y+.05),clip(s.x+.12),clip(s.y-.05))]},done:()=>flags.cut,life:9000},
 {k:'parry',t:'Low on ink? Tap when the ring turns yellow!',when:()=>G.wave>1&&G.ink<1.8&&alive().some(e=>e.wind>0&&!e.move?.shots),done:()=>flags.parry,life:16000},
 {k:'keep',t:'Good one! Tap a stamp to keep that doodle.',ui:'.stamp',when:()=>G.wave>2&&good>0&&G.stamps.every(s=>!s),done:()=>G.stamps.some(Boolean),life:9000},
 {k:'stamp',t:'Tap your stamp: it aims itself and hits harder!',ui:'.stamp.full',when:()=>ready()&&alive().some(e=>e.wind>0),done:()=>flags.stamp,life:9000},
 {k:'ghost',t:'Its bubble blocks one hit. Hit twice!',when:()=>find('ghost'),g:()=>cross(find('ghost')),done:()=>!find('ghost')||find('ghost').hp<find('ghost').max},
 {k:'crab',t:'Claw blocks lines. Circle the crab!',when:()=>find('crab'),g:ringOn('crab'),done:()=>!find('crab')||!find('crab').guard},
 {k:'puffer',t:'Pop the puffball before it bursts!',when:()=>find('puffer'),g:one('puffer'),done:()=>!find('puffer')},
 {k:'urchin',t:'Spiky! Circle it, never slash it.',when:()=>find('urchin'),g:ringOn('urchin'),done:()=>!find('urchin')||find('urchin').trap>0},
 {k:'mug',t:'Strike when he peeks out of the mug!',when:()=>find('mug'),g:()=>{const e=find('mug');return e&&!e.hide&&[across(e)]},done:()=>!find('mug')||find('mug').hp<find('mug').max},
 {k:'loop',t:'Circle a monster to trap it!',when:()=>G.wave>1&&alive().length,g:()=>around(alive()[0]),done:()=>flags.loop&&flags.hit},
 {k:'cast',t:`Press Cast yourself: hits ${Math.round((CFG.quick-1)*100)}% harder than waiting!`,ui:'#cast',when:()=>G.wave>1&&G.casts>3&&G.strokes.length,done:()=>flags.quick,life:16000},
 {k:'corner',t:'Sharp corners throw sparks. Try a V!',when:()=>G.wave>1&&alive().length,g:()=>vee(alive()[0]),done:()=>flags.corner},
 {k:'shield',t:'An empty circle makes a shield!',when:()=>G.wave>1&&G.hp<G.maxHp&&!G.sh&&!(G.shCd>0),g:emptySpot,done:()=>G.sh>0},
 {k:'cross',t:'Cross two lines. BOOM!',when:()=>G.wave>2&&alive().length,g:()=>cross(alive()[0]),done:()=>flags.cross}];
function hideTip(){$('#nib').hidden=true;G.guide=null;point('')}
let pointed='';
function point(ui){if(ui==pointed)return;pointed=ui;document.querySelectorAll('.want').forEach(b=>b.classList.remove('want'));if(ui)document.querySelector(ui)?.classList.add('want')}
function endTip(){if(!tip)return;save('hints',{...load('hints',{}),[tip.k]:1});tip=null;tipWait=1800;hideTip()}
function tips(dt,now){
 if(G.state!='play'||G.noTips)return hideTip();
 if(tip){if(tip.done()||(tip.age+=dt)>(tip.life||14000))return endTip()}
 else{if((tipWait-=dt)>0)return;const seen=load('hints',{}),next=!seen.off&&TIPS.find(h=>!seen[h.k]&&h.when());
  if(!next){tipWait=400;return}
  flags={};tip={...next,age:0};$('#say').textContent=tip.t;$('#notips').hidden=tip.k!='slash'}
 $('#nib').hidden=false;const g=tip.g?.();G.guide=g?{strokes:g}:null;point(tip.ui||'');
 still($('#nibc'),nib('happy',.76),now)}

/* ---------- HUD ---------- */
let cache={},inkShown=1,scoreShown=0;
const set=(k,v,f)=>{if(cache[k]!==v){cache[k]=v;f(v)}};
export function ui(dt=16){
 if(screen=='title'){G.state='menu';return} // a game made behind the title must not run
 if(!G.page)return;
 const now=performance.now(),k=Math.min(1,dt/80);
 if(G.state!='menu')theme(G.page.theme||THEMES[0]);
 set('hp',`${G.hp}/${G.maxHp}/${G.sh}`,()=>{const h=$('#hearts');
  h.innerHTML=Array.from({length:G.maxHp},(_,i)=>icon(i<G.hp?'heart':'heartEmpty',24)).join('')+(G.sh?icon('shield',24)+(G.sh>1?`<b>${G.sh}</b>`:''):'');
  h.setAttribute('aria-label',`${G.hp} of ${G.maxHp} hearts${G.sh?`, ${G.sh} shields`:''}`);h.classList.toggle('beat',G.hp==1)});
 set('wave',(G.daily?'d':'')+G.wave,()=>{$('#wv').textContent=G.wave;$('#pageTab small').textContent=G.daily?'Daily':'Page';kick($('#pageTab'),'flip')});
 scoreShown+=Math.abs(G.score-scoreShown)<2?G.score-scoreShown:(G.score-scoreShown)*k;
 set('score',fmt(scoreShown),v=>{const e=$('#score');e.textContent=v;e.classList.toggle('long',v.length>6)});
 set('combo',G.combo>1?G.combo:0,v=>{const c=$('#combo');c.hidden=!v;c.textContent='combo x'+v;kick(c,'pop')});
 set('stk',JSON.stringify(G.stickers),()=>{$('#stk').innerHTML=Object.entries(G.stickers).map(([id,l])=>
  `<li class="${id==fresh?'new':''}" style="--c:var(--${TAG[STICKERS[id].t]})" title="${STICKERS[id].n}" aria-label="${STICKERS[id].n}, level ${l}">${icon(id,30)}${l>1?`<b>${l}</b>`:''}</li>`).join('');fresh=''});
 const boss=G.page.boss&&G.page.es[0];
 let hp=0;if(boss){const parts=boss.fists||boss.arms||[];hp=Math.max(0,(boss.hp+parts.reduce((a,v)=>a+v,0))/(boss.max+parts.length*Math.round(boss.max*(boss.fists?.25:.15))))}
 set('boss',boss?KINDS[boss.kind].n:'',v=>{$('#boss').hidden=!v;$('#bossn').textContent=v});
 set('bosshp',Math.round(hp*200)/2,v=>$('#bossf').style.width=v+'%');

 // ink: what is left, then striped = what the drawing on the page has used
 const max=maxInk(),cost=G.strokes.reduce((n,s)=>n+Math.max(CFG.ink.min,plen(s)),0);
 inkShown+=(G.ink/max-inkShown)*k;
 const left=Math.max(0,Math.min(1,inkShown))*100;
 $('#inkf').style.width=left+'%';
 const mark=$('#inkc').style;mark.left=left+'%';mark.width=Math.min(100-left,cost/max*100)+'%';mark.display=cost?'':'none';
 set('max',max,()=>{$('#ticks').innerHTML=Array.from({length:max-1},(_,i)=>`<b style="left:${(i+1)/max*100}%"></b>`).join('');$('#ink').setAttribute('aria-valuemax',max)});
 set('ink',Math.round(G.ink*10)/10,v=>$('#ink').setAttribute('aria-valuenow',v));
 set('dry',G.ink<CFG.ink.min,v=>$('#ink').classList.toggle('dry',v));

 const has=G.strokes.some(s=>s.length>1),fill=G.idle!=null&&G.aid==null?1-G.idle/CFG.idle:0;
 set('fill',Math.round(Math.max(0,Math.min(1,fill))*100),v=>{const f=$('#cast .fill').style;f.width=v+'%';f.borderRightWidth=v?'3px':'0'});
 set('idle',!has,v=>$('#cast').classList.toggle('idle',v));
 if(G.state=='play')good=Math.max(0,good-dt);
 // a good doodle and a free stamp, or a stamp that would stop a big move right now: show it
 set('hint',good>0&&G.stamps.some(s=>!s)?'keep':ready()&&alive().some(e=>e.wind>0&&e.move?.stop)?'use':'',v=>$('#bar').dataset.hint=v);
 stamps();tips(dt,now)}

let dryAt=0;
export function initUI(){
 skin();theme(THEMES[0]);applySettings();
 $('#pause').innerHTML=icon('pause',24);$('#clear').innerHTML=icon('eraser',32);
 $('#cast .lbl').innerHTML=icon('cast',30)+'Cast!<small>+'+Math.round((CFG.quick-1)*100)+'%</small>';
 $('#pause').onclick=e=>{togglePause();if(e.detail)e.currentTarget.blur()};
 $('#skiptip').onclick=endTip;
 $('#notips').onclick=()=>{save('hints',{off:1});tip=null;hideTip()};
 $('#ov').onclick=e=>{const b=e.target.closest('[data-go]');if(b&&acts[b.dataset.go]){sfx.tap();acts[b.dataset.go](b)}};
 wireStamps();
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

 on('toast',(m,big)=>{if(!/^Page \d+/.test(m))toast(m,big)}); // the page tab and the boss bar already say this
 on('wave',page=>{record(b=>page.es.forEach(e=>b.met[e.kind]=1));
  // a tip left over from the last page would sit in the way of the new page's own tip
  if(tip?.age>3000&&G.wave>1)endTip();else tip=null;tipWait=500;
  if(G.wave==1){top=null;scoreShown=0;cache={}}});
 on('kill',e=>record(b=>b.popped[e.kind]=(b.popped[e.kind]||0)+1));
 on('cast',a=>{if(a.stamp)flags.stamp=true;else if(a.hits>1)good=3500;if(a.quick)flags.quick=true;
  flags.hit||=a.hits>0;flags.loop||=a.loops?.length>0;flags.corner||=a.corners?.length>0;flags.cross||=a.cross?.length>0;
  // a move the player already made on their own needs no tip
  const did={corner:a.corners?.length,cross:a.cross?.length,loop:a.loops?.length&&a.hits,shield:a.loops?.length&&G.sh},seen=load('hints',{}),news=Object.keys(did).filter(k=>did[k]&&!seen[k]&&tip?.k!=k);
  if(news.length)save('hints',{...seen,...Object.fromEntries(news.map(k=>[k,1]))});
  if(a.hits>0&&(!top||a.hits>top.hits||(a.hits==top.hits&&a.len>top.len)))top={hits:a.hits,len:a.len,strokes:a.strokes.map(s=>s.map(p=>[p[0],p[1]])),
   page:{...G.page,es:G.page.es.filter(e=>!(e.dt>300)).map(e=>({...e,mv:0,fl:e.fl>.15?.3:0,dt:e.dead?110:0}))}}}); // the page as the ink landed, for the shared picture
 on('crit',()=>flags.crit=true);on('cut',()=>flags.cut=true);on('parry',(e,x,y,s)=>{flags[s?'cut':'parry']=true;kick($('#ink'),'gain')});
 on('pick',showPick);
 on('over',()=>{tip=null;hideTip();setTimeout(showOver,settings.calm?200:900)});
 on('found',m=>{record(b=>{if(!b.found.includes(m.k))b.found.push(m.k)});note(`${icon('m_'+m.k,30)}<b>Secret found: ${m.n}!</b>`,true)});
 on('hurt',(e,blocked)=>{kick($('#hearts'),'hit');if(settings.vibe&&navigator.userActivation?.hasBeenActive!==false)navigator.vibrate?.(blocked?25:[50,40,50])});
 on('dry',()=>{const now=performance.now();if(now-dryAt<900)return;dryAt=now;kick($('#ink'),'shake');toast('Out of ink! Tap a yellow ring to win some')});
 showMenu()}
