// What an attack looks like. Every attack reads the same way: a ring closes on the target, and it lands when they touch.
// Warnings lie on the paper under the monsters, targets and thrown things over them, strikes on top of everything.
// Board units 0..1, like fx.js.
import {G,settings} from '../state.js';
import {CFG,KINDS} from '../config.js';
import {aim,answer} from '../combat.js';
import {shotAt,clamp} from '../util.js';
import {PAL} from './palette.js';
import {part,oval,render,eye,ink} from './puppet.js';
import {PROPS} from './crew-a.js';
import {PROPS as C,blades} from './crew-c.js';
import {paint,path,marker,ribbon,star,ring,sticker,word,seg,out,spring} from './fx.js';

const mix=(a,b,t)=>a+(b-a)*t,FLAT=Array(64).fill(0),shut=p=>[...p,p[0]];
const boss=e=>KINDS[e.kind].boss,big=e=>e.wind>0&&!!e.move?.stop;
// a danger area: light red with a dashed edge, filling up as the time runs out
function zone(c,all,sofar){
 c.save();c.fillStyle=PAL.red;c.globalAlpha=.16;path(c,all,true);c.fill();c.globalAlpha=.42;path(c,sofar,true);c.fill();c.restore();
 c.save();c.setLineDash([.035,.024]);path(c,all,true);for(const[col,w]of[[PAL.white,.017],[PAL.red,.009]]){c.strokeStyle=col;c.lineWidth=w;c.stroke()}c.restore()}
// the boss's own art, blown up. at board x,y; k = board size of one art unit
function prop(c,list,x,y,k,r=0,shadow='rgba(51,35,26,.3)'){c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);render(c,list.map(p=>({p})),0,{shadow});c.restore()}
function shade(c,list,x,y,k,r=0){c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.fillStyle='rgba(51,35,26,.34)';for(const p of list)c.fill(p.B[0]);c.restore()}
const lane=(a,b,w0,w1,f=1)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,n=[-dy/l,dx/l],e=[a[0]+dx*f,a[1]+dy*f],w=mix(w0,w1,f);
 return[[a[0]+n[0]*w0,a[1]+n[1]*w0],[e[0]+n[0]*w,e[1]+n[1]*w],[e[0]-n[0]*w,e[1]-n[1]*w],[a[0]-n[0]*w0,a[1]-n[1]*w0]]};
const ground=([x,y])=>[mix(x,.5,.35),y<.55?1:0];                                  // where the eye looks: the far edge
const across=([x,y])=>[x<.5?1.02:-.02,mix(y,.5,.5)];                              // where a tentacle ends up
const sea=(level,t)=>[[-.02,1.02],...Array.from({length:21},(_,i)=>[i/20*1.04-.02,1-level+Math.sin(i*.9+t/260)*.014+Math.sin(i*.4-t/420)*.012]),[1.02,1.02]];
// Captain Chomp's own teeth, from the top and the bottom of the page. d = how far each row has come in
function jaws(c,d){for(const up of[0,1]){const Y=v=>up?v:1-v,n=6;
 paint(c,[[-.03,Y(-.03)],[1.03,Y(-.03)],[1.03,Y(d-.05)],[.5,Y(d-.02)],[-.03,Y(d-.05)]],PAL.greenD,.014);
 if(d>.2)for(const[x,y,r]of[[.12,.1,.03],[.34,.24,.022],[.55,.09,.034],[.78,.2,.026],[.93,.07,.02]])paint(c,oval(r,r*.8,10,x,Y(y)),PAL.green,.007);
 for(let i=0;i<n;i++){const x=(i+.5)/n,w=.5/n;paint(c,[[x-w,Y(d-.045)],[x+w,Y(d-.045)],[x+w*.25,Y(d+.06)],[x,Y(d+.075)],[x-w*.25,Y(d+.06)]],up&&i==3?PAL.gold:PAL.white,.011)}}}

// Granny's blades, chewing up the middle of the page
function grinder(c,r,a){c.save();c.translate(.5,.5);blades(c,r,a,7);paint(c,ring(0,0,r*.16,12),PAL.ink,0);c.restore()}
// cut-paper fire: three layers of jagged strips, from a towards b
function flames(c,a,b,w,f,now){const t=settings.calm?0:now/90,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,at=(u,v)=>[a[0]+dx*u+nx*v,a[1]+dy*u+ny*v],n=7;
 for(const[col,k]of[[PAL.red,1],[PAL.orange,.68],[PAL.yellow,.38]]){
  const edge=(i,d)=>{const u=f*i/n,h=w*k*(.3+.7*i/n)*(1+.14*Math.sin(t+i*(d>0?2:3)));return[at(u-f*.4/n,d*h*.6),at(u,d*h)]};
  paint(c,[at(0,w*.16*k),...Array.from({length:n},(_,i)=>edge(i+1,1)).flat(),at(f*(.9+.1*k),0),...Array.from({length:n},(_,i)=>edge(n-i,-1).reverse()).flat(),at(0,-w*.16*k)],col,k==1?.012:0)}}
const snout=e=>{const u=1/G.page.n;return[e.x-.6*u,e.y-.35*u]};
// white paper coming in from all four edges, with torn inner sides
function creep(c,d){for(let s=0;s<4;s++){c.save();c.translate(.5,.5);c.rotate(s*1.5708);c.translate(-.5,-.5);
 paint(c,[[-.04,-.04],[1.04,-.04],...Array.from({length:13},(_,i)=>[1.04-i*.09,d*(i%2?.72:1)])],PAL.white,.008);c.restore()}}

const TELL={
 glare(c,e,w){const a=aim(e),b=ground(a);zone(c,lane(a,b,.05,.32),lane(a,b,.05,.32,w))},
 slam(c,e,w){zone(c,ring(.5,.5,.42),ring(.5,.5,.42*w));shade(c,PROPS.claw,.5,.54,.2+.55*w,-.3)},
 hook(c,e,w){const a=aim(e);zone(c,ring(.5,.5,.36),ring(.5,.5,.36*w));shade(c,PROPS.fist,mix(a[0],.5,w),mix(a[1],.5,w),.3+.65*w)},
 slap(c,e,w){const a=aim(e),b=across(a);zone(c,lane(a,b,.06,.13),lane(a,b,.06,.13,w))},
 bite(c,e,w){jaws(c,-.08+.2*w)},
 flood(c,e,w,now){const t=settings.calm?0:now;paint(c,sea(.62*w,t),PAL.lilacD,.012);path(c,sea(.62*w-.03,t+300).slice(1,-1));c.strokeStyle=PAL.lilac;c.lineWidth=.012;c.stroke()},
 grind(c,e,w,now){zone(c,ring(.5,.5,.42),ring(.5,.5,.42*w));grinder(c,.08+.3*w,settings.calm?0:now/400*(.4+w))},
 fire(c,e,w,now){const a=snout(e),b=across(a);zone(c,lane(a,b,.04,.22),lane(a,b,.04,.22,w));flames(c,a,b,.08+.08*w,.2+.2*w,now)},
 blank(c,e,w){creep(c,.02+.18*w)},
 rubout(c,e,w){const h=[[-.02,.36],[1.02,.36],[1.02,.64],[-.02,.64]],f=-.02+1.04*w;zone(c,h,[[1.02-f,.36],[1.02,.36],[1.02,.64],[1.02-f,.64]]);shade(c,C.hand,1.04-.18*w,.5,.42+.3*w,.2)}};

// s 0..1: in fast, hold, away
const STRIKE={
 glare(c,e,s){const a=e.aimed,b=ground(a),w=spring(seg(s,0,.14))*(1-out(seg(s,.5,.95)));if(w<=.01)return;
  for(const[col,k]of[[PAL.red,1],[PAL.orange,.74],[PAL.yellow,.48],[PAL.white,.2]])paint(c,lane(a,b,.05*k*w,.34*k*w),col,k==1?.012:0);
  sticker(c,star(...a,.13*w,.06*w,9,s*2),PAL.yellow,.05*w)},
 slam(c,e,s){const land=seg(s,0,.13),away=out(seg(s,.6,1)),k=mix(1.7,1,land)*(1-away);
  if(land==1){const g=1-seg(s,.55,.9);sticker(c,star(.5,.5,.47*g,.33*g,13,.2),PAL.yellow,.1*g);
   for(let i=0;i<7;i++){const a=i*.9+.3,p=[.2,.3,.38,.5].map((r,j)=>[.5+Math.cos(a+(j%2?.12:-.06))*r*g,.5+Math.sin(a+(j%2?.12:-.06))*r*g]);marker(c,p,.007*g,PAL.ink)}}
  if(k>.02)prop(c,PROPS.claw,.5,.54-away*.4,k*.75,-.3)},
 hook(c,e,s){const k=out(seg(s,0,.14)),back=out(seg(s,.55,1)),q=k*(1-back),a=e.aimed;
  if(k==1&&back<.6){const g=1-back;sticker(c,star(.5,.5,.45*g,.3*g,12,.1),PAL.yellow,.1*g)}
  prop(c,PROPS.fist,mix(a[0],.5,q),mix(a[1],.5,q),.25+.75*q,(1-q)*.8)},
 slap(c,e,s){const a=e.aimed,b=across(a),f=out(seg(s,0,.14))*(1-out(seg(s,.5,1)));if(f<.05)return;
  const pts=Array.from({length:24},(_,i)=>{const u=i/23*f;return[mix(a[0],b[0],u),mix(a[1],b[1],u)+Math.sin(u*5)*.05]});
  ribbon(c,pts,u=>.17*(1-.55*u),FLAT,PAL.lilacD,0);
  for(let i=2;i<22;i+=3){const[x,y]=pts[i],r=.026*(1-.5*i/23);paint(c,ring(x,y+.03,r,12),PAL.pink,.007);paint(c,ring(x,y+.03,r*.45,8),PAL.pinkD,0)}
  if(s>.12&&s<.6)for(let i=0;i<4;i++)sticker(c,star(pts[5+i*5][0],pts[5+i*5][1]-.12,.035,.014,5,i),PAL.yellow,.015)},
 bite(c,e,s){const d=s<.1?mix(.12,.47,seg(s,0,.1)):s<.45?.47:mix(.47,-.15,out(seg(s,.45,1)));jaws(c,d);
  if(s>.1&&s<.5){const k=spring(seg(s,.1,.2));for(const x of[.12,.88])sticker(c,star(x,.5,.09*k,.04*k,7,x),PAL.yellow,.04)}},
 grind(c,e,s,now){const k=out(seg(s,0,.14)),away=out(seg(s,.6,1)),r=mix(.38,.52,k)*(1-away);
  if(r>.02)grinder(c,r,s*14);
  if(s>.1){const q=seg(s,.1,.8);for(let i=0;i<9;i++){const a=i*.7+.2,d=.12+out(q)*(.3+(i%3)*.08);if(q<1)prop(c,C.shaving,.5+Math.cos(a)*d,.5+Math.sin(a)*d+q*q*.12,.26*(1-q*.6),a+q*6)}}},
 fire(c,e,s,now){const a=snout(e),b=across(a),f=out(seg(s,0,.16))*(1-out(seg(s,.6,1)));if(f>.03)flames(c,a,b,.34*f,out(seg(s,0,.16)),now)},
 blank(c,e,s){const inn=out(seg(s,0,.1)),tear=seg(s,.58,1)**2;
  if(inn<1){creep(c,mix(.2,.52,inn));return}
  if(tear>=1)return;
  const zig=Array.from({length:11},(_,i)=>[.5+(i%2?.05:-.04),-.04+i*.108]);
  for(const d of[-1,1]){c.save();c.translate(.5,1);c.rotate(d*tear*.5);c.translate(-.5+d*tear*.5,-1);
   paint(c,[[.5+d*.54,-.04],...zig,[.5+d*.54,1.04]],PAL.white,.012);
   const x=.5+d*.2;paint(c,oval(.07,.1,14,x,.38+d*.02),PAL.ink,0);paint(c,oval(.018,.018,8,x,.4),PAL.white,0);
   marker(c,[[.5,.66],[.5+d*.16,.69],[.5+d*.3,.63]],.014,PAL.ink);
   marker(c,[[.5+d*.34,.12],[.5+d*.22,.16],[.5+d*.36,.19],[.5+d*.2,.23]],.008,PAL.grey);c.restore()}},
 rubout(c,e,s){const k=out(seg(s,0,.3)),gone=seg(s,.6,1),x=mix(1.15,-.15,k),h=.15*(1-gone);
  if(h>.005)paint(c,[[x,.5-h],[1.03,.5-h*.8],[1.03,.5+h*.8],[x,.5+h]],PAL.white,.008);
  for(let i=0;i<10;i++){const px=1-i*.097;if(px>x&&h>.02)prop(c,C.crumb,px,.5+h*(i%2?1.15:-1.15),.5*(1-gone),i)}
  if(s<.55)prop(c,C.hand,x,.5+Math.sin(s*40)*.03,.85,-.25+Math.sin(s*40)*.12)},
 flood(c,e,s,now){const l=s<.18?mix(.62,1.06,out(seg(s,0,.18))):mix(1.06,-.05,seg(s,.35,1)**1.5);if(l<=0)return;
  paint(c,sea(l,settings.calm?0:now),PAL.lilacD,.012);
  for(let i=0;i<9;i++){const y=1.05-((i*.37+s*.9)%1)*l,r=.012+(i%3)*.009;if(y>1-l+.04)paint(c,ring(.08+(i*.29)%.86,y,r,10),PAL.lilac,.006)}}};

/* ---------- thrown things: each one is a small character, and it is coming at you ---------- */
const SHOT={
 bubble:part(oval(.36,.36,12),{fill:PAL.mint,dark:PAL.sky,w:.05,marks:[{pts:[[-.24,-.06],[-.2,-.18],[-.09,-.25]],col:'#fff',w:.06}]}),
 shell:part([[0,.32],[-.12,.3],[-.17,.2,1],[-.34,.02],[-.33,-.17],[-.2,-.3],[0,-.35],[.2,-.3],[.33,-.17],[.34,.02],[.17,.2,1],[.12,.3]],{fill:PAL.orange,dark:PAL.orangeD,w:.05,marks:[{pts:[[-.05,.2],[-.21,-.22]],col:PAL.cream,w:.035},{pts:[[0,.2],[0,-.27]],col:PAL.cream,w:.035},{pts:[[.05,.2],[.21,-.22]],col:PAL.cream,w:.035}]}),
 tooth:part([[-.27,-.27],[-.1,-.32],[.0,-.27],[.1,-.32],[.27,-.27],[.32,-.05],[.22,.16],[.17,.36],[.07,.33],[0,.13],[-.07,.33],[-.17,.36],[-.22,.16],[-.32,-.05]],{fill:PAL.white,dark:PAL.grey,w:.05}),
 shaving:part([[-.38,.06],[-.3,-.24],[-.02,-.38],[.28,-.28],[.39,.0],[.3,.28],[.02,.38],[-.22,.3],[-.2,.2,1],[-.33,.26,1],[-.3,.14,1],[-.44,.13,1]],{fill:PAL.cream,dark:PAL.yellow,w:.05,marks:[{pts:[[-.24,-.2],[0,-.32],[.25,-.22],[.33,.02],[.24,.23]],col:PAL.orange,w:.07},{pts:[[-.24,.0],[-.2,-.14],[-.06,-.23]],col:PAL.goldD,w:.028}]}),
 plane:part([[-.46,-.3,1],[.46,-.14,1],[.1,.02,1],[.02,.42,1],[-.12,.08,1]],{fill:PAL.white,dark:PAL.sky,w:.05,sh:[-.07,-.08],marks:[{pts:[[-.12,.08],[.46,-.14]],w:.025},{pts:[[-.46,-.3],[.1,.02]],col:PAL.grey,w:.03}]}),
 crumb:part([[-.34,-.12],[-.16,-.32],[.04,-.25],[.22,-.33],[.36,-.1],[.27,.06],[.34,.25],[.08,.34],[-.1,.27],[-.3,.3],[-.28,.08]],{fill:PAL.pink,dark:PAL.pinkD,w:.05,marks:[{pts:[[-.22,-.14],[-.13,-.23]],col:'#fff',w:.05},{pts:[[.18,.2],[.2,.21]],w:.035}]}),
 blob:part([[0,-.44,1],[.12,-.2],[.31,.02],[.31,.2],[.16,.35],[-.05,.37],[-.25,.29],[-.33,.1],[-.26,-.06],[-.1,-.22]],{fill:PAL.lilacD,dark:PAL.ink,w:.05,marks:[{pts:[[-.2,.02],[-.14,-.09]],col:'#fff',w:.05}]})};
// the ring everyone learns: red while it closes, yellow and fat when a tap will do
function closing(c,x,y,r,k,hot){
 const q=r*(1+1.15*(1-k));
 marker(c,shut(ring(x,y,r)),.006,PAL.white);
 for(const[col,w]of[[PAL.ink,hot?.034:.02],[hot?PAL.yellow:PAL.red,hot?.022:.012]]){path(c,ring(x,y,q),true);c.strokeStyle=col;c.lineWidth=w;c.stroke()}}

function shots(c,now){
 for(const s of G.shots||[]){if(s.t<0)continue;
  const[x,y,z]=shotAt(s),k=clamp((s.t/s.T-.3)/.7,0,1),j=settings.calm?0:Math.sin(now/40+s.x*9)*.006*k;
  if(s.t>s.T*.3)closing(c,s.x,s.y,.078,k,s.T-s.t<CFG.parry);
  c.save();c.translate(x+j,y);c.rotate(settings.calm?0:Math.sin(now/300+s.y*8)*.16);c.scale(.2*z,.2*z);
  render(c,[{p:SHOT[s.k],draw:c=>{for(const d of[-1,1])eye(c,d*.12,0,.095,{look:[0,.5],brow:-d*.45,lid:.2,skin:PAL.white});ink(c,[[-.07,.17],[0,.13],[.07,.17]],.035)}}],now,{shadow:'rgba(51,35,26,.3)'});c.restore()}}

/* ---------- the three layers ---------- */
const SAY={corner:'DRAW A V!',beam:'TWO LINES!',cross:'CROSS IT!'};
const inBoard=(c,V,f)=>{c.save();c.translate(V.bx,V.by);c.scale(V.S,V.S);c.lineJoin=c.lineCap='round';f();c.restore()};
const clipPage=c=>{c.beginPath();c.rect(0,0,1,1);c.clip()};
export function drawTells(c,V,page,now){inBoard(c,V,()=>{
 for(const e of page.es)if(!e.dead&&big(e)){c.save();clipPage(c);TELL[e.move.k](c,e,e.wind,now);c.restore()}
 // ordinary monsters: a jagged red cut-out grows behind them
 for(const e of page.es)if(!e.dead&&e.wind>0&&!boss(e)){const u=1/page.n,k=spring(clamp(e.wind*3,0,1))*(.47+.1*e.wind),p=star(0,0,1,.76,13,settings.calm?0:Math.floor(now/110)*.12).map(([a,b])=>[e.x+a*k*u*(e.w>1?e.w*.62:1),e.y+b*k*u]);
  path(c,p,true);c.strokeStyle=PAL.ink;c.lineWidth=.026;c.stroke();c.strokeStyle=PAL.white;c.lineWidth=.018;c.stroke();c.fillStyle=e.t<CFG.parry?PAL.yellow:PAL.red;c.fill()}})}
export function drawTargets(c,V,page,now,pen){inBoard(c,V,()=>{
 for(const e of page.es){if(e.dead||!(e.wind>0)||e.move?.shots)continue;
  const hot=e.t<CFG.parry&&!e.tapped,u=1/page.n;
  if(!boss(e)){closing(c,e.x,e.y,.44*u,e.wind,hot);if(hot)word(c,V,'TAP!',e.x,clamp(e.y+.44*u,.06,.95),V.S*.06,PAL.yellow);continue}
  if(e.move.stop=='loop'){const r=1.04*u,fit=v=>Math.min(.985-r,Math.max(.015+r,v)),x=fit(e.x),y=fit(e.y);
   closing(c,x,y,r,e.wind,hot);c.save();c.setLineDash([.05,.035]);c.lineDashOffset=settings.calm?0:-now/9000;
   for(const[col,w]of[[PAL.ink,.03],[PAL.white,.022],[pen,.012]]){path(c,ring(x,y,r),true);c.strokeStyle=col;c.lineWidth=w;c.stroke()}c.restore();
   word(c,V,hot?'TAP!':'CIRCLE!',x,clamp(y+r-.02,.08,.95),V.S*.07,PAL.yellow)}
  else if(SAY[e.move.stop]){const r=1.04*u,fit=v=>Math.min(.985-r,Math.max(.015+r,v)),x=fit(e.x),y=fit(e.y);
   closing(c,x,y,r,e.wind,hot);c.save();c.setLineDash([.05,.035]);c.lineDashOffset=settings.calm?0:-now/9000;
   for(const s of answer(e))for(const[col,w]of[[PAL.ink,.032],[PAL.white,.025],[pen,.013]]){path(c,s);c.strokeStyle=col;c.lineWidth=w;c.stroke()}c.restore();
   word(c,V,hot?'TAP!':SAY[e.move.stop],x,clamp(y+r-.02,.08,.95),V.S*.07,PAL.yellow)}
  else{const[x,y]=aim(e),r=.085;closing(c,x,y,r,e.wind,hot);
   paint(c,ring(x,y,.045*clamp(e.need/CFG.need,.15,1)),PAL.red,.008);                  // shrinks as you hurt it
   word(c,V,hot?'TAP!':'HIT!',x,clamp(y+(y>.8?-r-.05:r+.05),.06,.95),V.S*.07,PAL.yellow)}}
 shots(c,now)})}
export function drawStrikes(c,V,page,now){inBoard(c,V,()=>{for(const e of page.es)if(!e.dead&&boss(e)&&e.atk>0&&STRIKE[e.did]){c.save();clipPage(c);STRIKE[e.did](c,e,1-e.atk,now);c.restore()}})}
