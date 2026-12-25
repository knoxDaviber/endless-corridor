// The loop, and the glue from what the rules announce to what you see and hear.
import {G,V,settings} from './state.js';
import {on} from './bus.js';
import {update} from './combat.js';
import {fx,updateFx,float,burst,clearFx} from './art/fx.js';
import {PAL} from './art/palette.js';
import {draw,resize,cv,critStar,speak} from './render.js';
import {CFG,KINDS,VOICE} from './config.js';
import {emit} from './bus.js';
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
const size=()=>Math.max(.9,Math.min(1.4,V.S/400)),isBoss=e=>!!KINDS[e.kind].boss;
const over=(e,t,col)=>float(e.x,Math.max(.08,e.y-.07),t,col,23*size());
on('layer',e=>{sfx.layer();burst(e.x,e.y,14,PAL.pink);over(e,'Smaller!',PAL.yellow)});
on('dodge',e=>{sfx.dodge();over(e,'Missed!',PAL.white)});
on('staple',()=>{sfx.staple();emit('toast','He stapled your stamp shut!')});
const talk=(e,k,odds=1)=>{if(isBoss(e)&&!e.dead&&Math.random()<odds){const l=VOICE[e.kind][k];speak(e,l[Math.floor(Math.random()*l.length)])}};
const jolt=k=>{if(settings.shake&&!settings.calm)G.shk=Math.max(G.shk,k)};
on('kill',e=>{if(G.wave==CFG.last&&!G.ended&&isBoss(e)&&!settings.calm)for(const c of[PAL.yellow,PAL.pink,PAL.sky,PAL.green,PAL.orange])burst(e.x,e.y,24,c)}); // the last boss
on('hurt',(e,blocked)=>{blocked?sfx.block():sfx.hurt();
 if(!isBoss(e))fx('scratch',{x:e.x,y:e.y,r:Math.max(.13,.6/G.page.n)});
 float(isBoss(e)?.5:Math.max(.14,Math.min(.86,e.x)),isBoss(e)?.5:Math.max(.08,e.y-.45/G.page.n),blocked?'SHIELDED!':'OUCH!',blocked?PAL.sky:PAL.red,27*size());
 if(!blocked)talk(e,'hit')});
// attacks: hear it start, see what stops it
on('warn',e=>{if(!e.move)return sfx.warn();sfx[e.move.shots?'throw':'tell']();emit('toast',e.move.say)});
on('strike',e=>{sfx[e.did]();if(e.move.stop)jolt(1)});
on('stop',e=>{sfx.stop();jolt(.5);const[x,y]=e.aimed||[e.x,e.y];burst(e.x,e.y,24,PAL.yellow);float(.5,Math.max(.12,e.y-.1),'STOPPED!',PAL.green,34*size());talk(e,'stop')});
on('rage',e=>{sfx.rage();jolt(.8);burst(e.x,e.y,20,PAL.red);talk(e,'mad')});
on('hop',e=>{sfx.hop();talk(e,'go',.3)});
on('hopped',e=>{if(e.kind!='boss_chomp')return;sfx.thud();jolt(.45);burst(e.x,Math.min(.98,e.y+.9/G.page.n),8,PAL.grey)});
on('cut',(s,x,y)=>{sfx.snip();burst(x,y,9,PAL.sky);fx('parry',{x,y,dur:260})});
on('land',s=>{fx('boom',{x:s.x,y:s.y,r:.11,quiet:true})});
on('parry',(e,x,y,s)=>{sfx.parry();fx('parry',{x,y});burst(x,y,10,PAL.green);float(x,Math.max(.08,y-.07),s?'RETURNED!':'BLOCKED! +ink',PAL.green,23*size());if(s)fx('spark',{a:[x,y],b:[e.x,e.y]})});
on('early',e=>{sfx.early();float(e.x,Math.max(.08,e.y-.07),'Too soon!',PAL.white,18*size())});
on('cast',a=>{if(a.quick&&a.hits)float(.5,.95,`QUICK! +${Math.round((CFG.quick-1)*100)}%`,PAL.green,17*size());sfx[a.master?'master':a.cross?.length?'boom':a.beams?.length?'beam':a.loops?.length?'trap':a.corners?.length?'spark':'slash']()});
on('found',()=>sfx.found());
on('pick',()=>sfx.pick());
on('over',()=>sfx.over());
on('stamp',()=>sfx.stamp());
on('wave',p=>{clearFx();hits.clear();const b=p.boss&&p.es[0];if(b){sfx.rage();jolt(1);talk(b,'in');emit('toast',KINDS[b.kind].n+'!',true)}});

let last=0,state='',landed=false,rested=false;
// one frame. hold: draw without moving time on (dev page). Returns dt.
export function step(now,hold){
 const dt=Math.max(0,Math.min(50,now-last));last=now;
 if(!hold)update(dt);
 numbers();
 if(!hold&&G.state!='pause')updateFx(dt);
 if(G.state!=state){state=G.state;if(state=='turn'){sfx.turn();landed=false}}
 if(state=='turn'&&!landed&&G.turn>=.82){landed=true;sfx.leaf()}
 const still=state=='pause'&&!hold;                 // paused: one picture is enough, drawing on only warms the phone
 if(!still||!rested)draw(now,still?0:dt);
 rested=still;
 return dt}

resize();
const again=()=>{rested=false};                          // the picture may be gone: draw it once more
new ResizeObserver(()=>{resize();again()}).observe(cv.parentElement);
document.addEventListener('visibilitychange',again);cv.addEventListener('contextrestored',again);
if(!('dev'in document.documentElement.dataset)){          // dev/world.html drives the loop itself
 const[hud,pen]=await Promise.all([import('./ui.js'),import('./input.js')]);
 hud.initUI?.();pen.initInput(cv);
 addEventListener('pointerdown',()=>audioInit(),{once:true});
 requestAnimationFrame(function loop(now){hud.ui?.(step(now));requestAnimationFrame(loop)});
}
