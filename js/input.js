// Drawing with one finger, the ink it costs, the Cast and eraser buttons, and the keys.
import {G,V,maxInk} from './state.js';
import {CFG} from './config.js';
import {emit} from './bus.js';
import {cast,parry} from './combat.js';
import {dist,lerp,plen} from './util.js';
import {audioInit,sfx} from './audio.js';
import {togglePause,pressStamp,toast} from './ui.js';

const $=s=>document.querySelector(s);
const kick=(el,c)=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
const cost=s=>Math.max(CFG.ink.min,plen(s));
let len=0,downAt=0; // length of the stroke under the pen; G.spent = ink this drawing has used

function pressCast(){
 if(G.state!='play')return;const b=$('#cast');
 if(G.strokes.some(s=>s.length>1)){cast(true);kick(b,'pop')}else{kick(b,'dud');toast('Draw something first')}
}
function clearDrawing(){
 if(G.state!='play')return;if(!G.strokes.length)return kick($('#clear'),'dud');
 // nothing was cast, so the ink comes back (never more than was paid, even if the shark cut strokes apart)
 G.ink=Math.min(maxInk(),G.ink+Math.min(G.spent||0,G.strokes.reduce((n,s)=>n+cost(s),0)));
 G.strokes=[];G.cur=null;G.aid=null;G.idle=null;G.spent=0;sfx.erase();
}

export function initInput(cv){
 const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-V.bx)/V.S,(e.clientY-r.top-V.by)/V.S]};
 const onPage=p=>p.map(v=>Math.min(1,Math.max(0,v)));
 function add(p){
  const last=G.cur.at(-1);let d=dist(last,p);if(d<.004)return;
  // the first CFG.ink.min of a stroke is already paid for
  let extra=Math.max(0,len+d-Math.max(len,CFG.ink.min));
  if(extra>G.ink){const can=d-(extra-G.ink);emit('dry');if(can<.004)return;p=lerp(last,p,can/d);d=can;extra=G.ink}
  G.ink-=extra;G.spent+=extra;len+=d;G.cur.push(p);sfx.draw();
 }
 function lift(e){
  if(e.pointerId!==G.aid)return;G.aid=null;
  // a finger never lands quite still: a very short touch is a tap too
  const tap=G.cur&&(G.cur.length<2||(len<.03&&performance.now()-downAt<220));
  if(tap){parry(...G.cur[0]);const s=G.cur;G.strokes=G.strokes.filter(v=>v!==s);G.ink=Math.min(maxInk(),G.ink+CFG.ink.min);G.spent-=CFG.ink.min} // a tap is free
  G.cur=null;if(G.strokes.length&&G.state=='play')G.idle=CFG.idle;
 }
 cv.addEventListener('pointerdown',e=>{
  if(G.state!='play'||G.lesson?.watch||G.aid!=null||e.button>0)return;
  const p=at(e),slack=14/V.S;
  if(p.some(v=>v<-slack||v>1+slack))return; // touches that start off the page are ignored
  if(!G.strokes.length&&parry(...p,false)=='hit'){e.preventDefault();return} // on the press itself: timing should feel exact
  if(G.ink<CFG.ink.min)return parry(...p)||emit('dry');
  e.preventDefault();
  if(!G.strokes.length)G.spent=0;
  G.ink-=CFG.ink.min;G.spent+=CFG.ink.min;len=0;downAt=performance.now();
  G.aid=e.pointerId;G.idle=null;G.cur=[onPage(p)];G.strokes.push(G.cur);
  cv.setPointerCapture?.(e.pointerId);
 });
 cv.addEventListener('pointermove',e=>{
  G.look=at(e);if(e.pointerId!==G.aid||!G.cur||G.state!='play')return;
  const all=e.getCoalescedEvents?.();
  for(const c of all?.length?all:[e])add(onPage(at(c)));
 });
 cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);
 cv.addEventListener('contextmenu',e=>e.preventDefault());

 // buttons answer on the press itself; click with detail 0 is the keyboard
 for(const[id,act]of[['#cast',pressCast],['#clear',clearDrawing]]){const b=$(id);
  b.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();act()});
  b.addEventListener('click',e=>{if(e.detail===0)act()})}

 for(const t of['pointerdown','keydown'])addEventListener(t,audioInit,{capture:true}); // browsers want a tap before sound
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code=='Escape'||e.code=='KeyP'){if(!e.repeat)togglePause();return}
  if(G.state!='play')return;
  if(e.code=='Space'){if(e.target.closest?.('button'))return;e.preventDefault();if(!e.repeat)pressCast()}
  else if(e.code=='KeyC'||e.code=='Backspace'){e.preventDefault();clearDrawing()}
  else if(e.code=='Digit1'||e.code=='Digit2'){if(!e.repeat)pressStamp(+e.code.at(-1)-1)}
 });
}
