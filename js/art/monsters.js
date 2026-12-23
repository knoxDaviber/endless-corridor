// Dispatcher. A character's drawing is cached per pose; movement, growth and squash are applied
// live to the cached picture, so 15 monsters cost about 15 drawImage calls.
import {render,wave,FRAME,LOOP} from './puppet.js';
import {KINDS} from '../config.js';
import {KEY} from './crew-key.js';
import {CREW_A} from './crew-a.js';
import {CREW_B} from './crew-b.js';
import {CREW_C} from './crew-c.js';
import {statusOver,death} from './status.js';
import {settings} from '../state.js';
const PAD=.42,MAX=420;let cache=new Map(),tag='',scratch,budget=0,stamp=-1;
const q=(v,n)=>Math.round((v||0)*n)/n;
// the only things a character may change its drawing on: keep this list short, each value multiplies the cache
function pose(e,o){const d=o.look||[0,0],f=e.face||1,big=Math.abs(d[0])+Math.abs(d[1])>.2;
 return{kind:e.kind,id:(e.pair!=null?Math.floor(Math.min(e.id,e.pair)/2):e.id)%3,w:e.w||1,h:e.h||1,face:f,
  wind:Math.ceil((e.wind||0)*3)/3,hit:(e.atk||0)>.4?1:0,fl:(e.fl||0)>(e.dead?.8:.4)&&!settings.calm?1:0,hurt:(e.fl||0)>.15||e.daze>0||!!e.dead,guard:e.guard!==false&&!(e.trap>0),trap:e.trap>0?1:0,bubble:!!e.bubble,angry:!!e.angry,open:e.open||0,
  fists:e.fists?.map(v=>v>0?1:0),arms:e.arms?.map(v=>v>0?1:0),puff:q(e.puff,4),layer:e.layer||0,hide:!!e.hide,heal:e.heal>0?1:0,low:e.max>1&&e.hp<=e.max*.35,lx:big?Math.sign(d[0])*.75:0,ly:big?Math.sign(d[1])*.6:0}}
function sprite(e,fr,s,o,blink){
 const p={...pose(e,o),blink:blink&&fr==9},head=JSON.stringify(p),k=head+s+'/'+fr;let c=cache.get(k);if(c)return c;
 if(budget<=0)for(let i=1;i<LOOP;i++)if(c=cache.get(head+s+'/'+(fr+i)%LOOP))return c; // busy frame: reuse a neighbour drawing
 budget--;const f=KEY[e.kind]||CREW_A[e.kind]||CREW_B[e.kind]||CREW_C[e.kind],rig=f(p,fr*FRAME,{look:[p.lx,p.ly]}),W=Math.ceil((p.w+PAD*2)*s),H=Math.ceil((p.h+PAD*2)*s);
 scratch??=document.createElement('canvas');scratch.width=W;scratch.height=H;const x=scratch.getContext('2d',{willReadFrequently:true}),fx=rig.sx||1;
 x.translate(W/2,H/2);x.scale(s*fx,s);render(x,rig.parts,fr*FRAME,{shadow:o.theme?.shadow,flash:p.fl,tint:rig.tint,fx,flat:o.flat});
 c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(scratch,0,0);c.u=1/s;cache.set(k,c);if(cache.size>MAX)cache.delete(cache.keys().next().value);return c}
export const drawn=k=>!!(KEY[k]||CREW_A[k]||CREW_B[k]||CREW_C[k]);
export function drawMonster(ctx,e,s,now,o={}){
 if(!drawn(e.kind))return;
 if(now!==stamp){stamp=now;budget=4}
 const res=Math.round(s*ctx.getTransform().a*1.1)||1,t=(o.theme?.k||'')+settings.calm; // per size and paper
 if(t!==tag){tag=t;cache.clear()}
 const live=!o.flat&&!settings.calm,fr=live?(Math.floor(now/FRAME)+e.id*5)%LOOP:0,
 w=e.wind||0,a=e.atk||0,u=1-a,lunge=!a?0:u<.15?u/.15:u<.35?1:(1-(u-.35)/.65)**2, // 60 ms out, hold, ease back
 near=Math.max(a,e.T?1-Math.max(0,e.t)/e.T:.5),k=(o.flat?1:.88+.12*near)*(1-.08*w)*(1+(KINDS[e.kind]?.boss?.22:.5)*lunge),sq=1+.16*(e.fl||0)+.12*w-.1*lunge, // crouch, then spring up
 b=live?Math.sin(now/1500*6.2832+e.id*1.7):0,blink=live&&(Math.floor((now/FRAME+e.id*5)/LOOP)+e.id)%3==0,foot=.44*(e.h||1);
 const body=()=>{const c=sprite(e,fr,res,o,blink);ctx.save();ctx.scale(k,k);ctx.translate(0,foot);ctx.scale(sq,1/sq);ctx.rotate(b*.025/(e.w||1));ctx.translate(0,-foot+b*.014);ctx.drawImage(c,-c.width*c.u/2,-c.height*c.u/2,c.width*c.u,c.height*c.u);ctx.restore()};
 ctx.save();ctx.scale(s,s);if(live&&w>.35&&!e.dead)ctx.translate(Math.sin(now/17+e.id)*.024*w,0); // it trembles before it goes
 if(e.dead)death(ctx,e,now,body,o);else{body();if(!o.flat&&!o.bare)statusOver(ctx,e,now,o)}ctx.restore()}
// On the board: draw everyone with o.bare first, then this for each, so no body hides a neighbour's pips or "!".
export function drawStatus(ctx,e,s,now,o={}){if(e.dead)return;ctx.save();ctx.scale(s,s);statusOver(ctx,e,now,o);ctx.restore()}
