// The loop, and the glue from what the rules announce to what you see and hear.
import {G,V} from './state.js';
import {on} from './bus.js';
import {update} from './combat.js';
import {updateFx,float,burst,clearFx} from './art/fx.js';
import {PAL} from './art/palette.js';
import {draw,resize,cv,critStar} from './render.js';
import {sfx,audioInit} from './audio.js';

// one number per monster per frame: one drawing often lands on the same one several times
const hits=new Map();
on('hit',(e,amount,src,crit)=>{const h=hits.get(e)||{a:0,crit:false};h.a+=amount;h.crit||=crit;hits.set(e,h)});
function numbers(){
 const k=Math.max(.9,Math.min(1.4,V.S/400));
 for(const[e,h]of hits){const x=e.x+(Math.random()-.5)*.07,y=e.y-.06;
  if(!(h.a>0)){float(x,y,e.kind=='mug'||e.kind=='crab'?'TINK':'BLOCK',PAL.sky,17*k);sfx.block();continue}
  const n=String(Math.max(1,Math.round(h.a*10))); // shown x10: whole numbers read better
  if(h.crit){critStar(x,y);float(x,y,n,PAL.red,29*k);sfx.crit()}else float(x,y,n,PAL.yellow,19*k)}
 hits.clear()}

on('kill',e=>{burst(e.x,e.y,12,[PAL.orange,PAL.pink,PAL.green,PAL.sky][e.id%4]);sfx.pop()});
on('hurt',(e,blocked)=>blocked?sfx.block():sfx.hurt());
on('cast',a=>sfx[a.master?'master':a.cross?.length?'boom':a.beams?.length?'beam':a.loops?.length?'trap':a.corners?.length?'spark':'slash']());
on('found',()=>sfx.found());
on('pick',()=>sfx.pick());
on('over',()=>sfx.over());
on('stamp',()=>sfx.stamp());
on('wave',()=>{clearFx();hits.clear()});

let last=0,state='',landed=false;
// one frame. hold: draw without moving time on (dev page). Returns dt.
export function step(now,hold){
 const dt=Math.max(0,Math.min(50,now-last));last=now;
 if(!hold)update(dt);
 numbers();
 if(!hold&&G.state!='pause')updateFx(dt);
 if(G.state!=state){state=G.state;if(state=='turn'){sfx.turn();landed=false}}
 if(state=='turn'&&!landed&&G.turn>=.82){landed=true;sfx.slap()}
 draw(now,state=='pause'?0:dt);
 return dt}

resize();
new ResizeObserver(resize).observe(cv.parentElement);
if(!('dev'in document.documentElement.dataset)){          // dev/world.html drives the loop itself
 const[hud,pen]=await Promise.all([import('./ui.js'),import('./input.js')]);
 hud.initUI?.();pen.initInput(cv);
 addEventListener('pointerdown',()=>audioInit(),{once:true});
 requestAnimationFrame(function loop(now){hud.ui?.(step(now));requestAnimationFrame(loop)});
}
