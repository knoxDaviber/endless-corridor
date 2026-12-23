// Nib, our mascot: a stubby, over-eager pencil with a pink eraser for a head. Built like the monsters
// (paper puppet, cached drawings). Units: 1 = Nib's height; eraser top at -.52, shoe soles at .49.
import {PAL} from './palette.js';
import {part,oval,render,eye,ink,maw,trace,wave,FRAME,LOOP} from './puppet.js';
import {settings} from '../state.js';
const PINK={fill:PAL.pink,dark:PAL.pinkD},ARM={open:1,thick:.05,fill:PAL.yellow,w:.03};
const star=(R,r,n)=>Array.from({length:n*2},(_,i)=>{const a=i/n*3.14159-1.5708,k=i%2?r:R;return[Math.cos(a)*k,Math.sin(a)*k,1]});
// a fluffy ball: soft bumps all round
const fluff=(r,n)=>Array.from({length:n*2},(_,i)=>{const a=i/n*3.14159,k=i%2?r*1.22:r*.9;return[Math.cos(a)*k,Math.sin(a)*k,i%2?0:1]});
let P;
function build(){
 const eraser=[[-.215,-.335,1],[-.222,-.43],[-.17,-.505],[-.02,-.53]];
 const shine={pts:[[-.155,-.45],[-.09,-.483]],col:PAL.white,w:.03};
 const arm=pts=>({p:part(pts,ARM),end:pts[pts.length-1]});
 return{
  barrel:part([[-.215,-.24,1],[.215,-.24,1],[.228,-.04],[.215,.15,1],[.108,.183],[0,.15,1],[-.108,.183],[-.215,.15,1],[-.228,-.04]],
   {fill:PAL.yellow,dark:PAL.yellowD,marks:[{pts:[[-.168,-.22],[-.172,.15]],col:PAL.yellowD,w:.022},{pts:[[.168,-.22],[.17,.15]],col:PAL.yellowD,w:.022},{pts:[[-.198,-.17],[-.2,-.02]],col:PAL.cream,w:.022}]}),
  band:part([[-.232,-.345,1],[.232,-.345,1],[.24,-.285],[.232,-.222,1],[-.232,-.222,1],[-.24,-.285]],
   {fill:PAL.grey,dark:PAL.greyD,marks:[{pts:[[-.22,-.308],[0,-.3],[.22,-.308]],w:.016},{pts:[[-.22,-.262],[0,-.254],[.22,-.262]],w:.016}]}),
  eraser:part([...eraser,[.13,-.51],[.21,-.44],[.215,-.335,1]],{...PINK,marks:[shine]}),
  chewed:part([...eraser,[.02,-.465,1],[.075,-.455,1],[.1,-.495,1],[.15,-.43,1],[.21,-.42],[.215,-.335,1]],{...PINK,marks:[shine]}),
  cone:part([[-.215,.147,1],[-.108,.183],[0,.15,1],[.108,.183],[.215,.147,1],[.045,.445,1],[-.045,.445,1]],
   {fill:PAL.cream,dark:PAL.gold,marks:[{pts:[[-.11,.33],[-.04,.31],[.012,.335],[.11,.325],[.045,.465],[-.045,.465]],fill:PAL.greyD},{pts:[[-.052,.345],[-.022,.41]],col:PAL.white,w:.018}]}),
  leg:part([[0,0],[-.012,.085],[-.02,.165]],{open:1,thick:.035,fill:PAL.ink,w:.03}),
  shoe:part([[-.11,.012],[-.085,-.04],[-.02,-.052],[.038,-.02],[.04,.03,1],[-.11,.032,1]],{fill:PAL.red,dark:PAL.redD,w:.028,marks:[{pts:[[-.1,.014],[.03,.012]],col:PAL.white,w:.016}]}),
  hand:part(oval(.052,.048,8),{fill:PAL.yellow,dark:PAL.yellowD,w:.028}),
  arms:{down:arm([[0,0],[-.105,.035],[-.13,.14]]),up:arm([[0,0],[-.125,-.02],[-.16,-.17]]),high:arm([[0,0],[-.115,-.11],[-.12,-.31]]),
   out:arm([[0,0],[-.1,-.065],[-.21,-.03]]),hip:arm([[0,0],[-.115,.07],[-.015,.15]]),chin:arm([[0,0],[-.1,.14],[.04,.2],[.14,.15]]),flop:arm([[0,0],[-.085,.09],[-.06,.18]])},
  pom:part(fluff(.1,8),{fill:PAL.pink,dark:PAL.pinkD,w:.028,marks:[{pts:[[-.05,.0],[-.02,-.05]],col:PAL.white,w:.022},{pts:[[.02,.05],[.05,.02]],col:PAL.pinkD,w:.02}]}),
  pom2:part(fluff(.1,8),{fill:PAL.sky,dark:PAL.skyD,w:.028,marks:[{pts:[[-.05,.0],[-.02,-.05]],col:PAL.white,w:.022},{pts:[[.02,.05],[.05,.02]],col:PAL.skyD,w:.02}]}),
  bang:part(star(.11,.05,5),{fill:PAL.yellow,dark:PAL.orange,w:.026}),
  drop:part([[0,-.07,1],[.042,.0],[.035,.038],[0,.052],[-.035,.038],[-.042,0]],{fill:PAL.sky,dark:PAL.skyD,w:.024,sh:[-.02,-.015],marks:[{pts:[[-.018,.028],[-.022,0]],col:PAL.white,w:.018}]}),
  plaster:part([[-.09,-.033],[.09,-.033],[.105,0],[.09,.033],[-.09,.033],[-.105,0]],{fill:PAL.cream,dark:PAL.gold,w:.022,marks:[{pts:[[-.028,-.03],[-.028,.03]],w:.012},{pts:[[.028,-.03],[.028,.03]],w:.012},{pts:[[-.004,-.004],[.004,.004]],w:.016}]}),
  cap:part([[-.235,-.41,1],[-.2,-.54],[-.05,-.66],[.17,-.68],[.33,-.57],[.38,-.41,1],[.31,-.4,1],[.24,-.5],[.215,-.415,1]],
   {fill:PAL.lilac,dark:PAL.lilacD,marks:[{pts:[[-.14,-.6],[-.08,-.42]],col:PAL.white,w:.035},{pts:[[.05,-.68],[.12,-.47]],col:PAL.white,w:.035},{pts:[[.23,-.66],[.26,-.52]],col:PAL.white,w:.035}]}),
  bobble:part(oval(.058,.058,9),{fill:PAL.white,dark:PAL.grey,w:.026}),
  cloud:part([[-.15,0],[-.12,-.08],[-.04,-.07],[.02,-.13],[.11,-.08],[.16,-.02],[.11,.07],[.02,.07],[-.05,.1],[-.12,.07]],{fill:PAL.white,dark:PAL.grey,w:.026}),
  puff:part(oval(.033,.03,8),{fill:PAL.white,dark:PAL.grey,w:.022})}}

const flat=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,6.2832);c.fill()};
const cheeks=c=>{for(const x of[-.155,.155]){c.fillStyle=PAL.pink;c.beginPath();c.ellipse(x,.03,.034,.022,0,0,6.2832);c.fill()}};
const eyes=(c,o={},r=.082)=>{for(const x of[-.09,.09])eye(c,x,-.092,r,{skin:PAL.yellow,pr:.56,...o})};
const arcs=(c,up)=>{for(const x of[-.092,.092])ink(c,[[x-.055,-.08+(up?0:-.035)],[x,-.085+(up?-.05:.015)],[x+.055,-.08+(up?0:-.035)]],.028)};
const FACE={
 idle(c,now){const blink=wave(now,1500)>.97;if(blink)arcs(c,false);else eyes(c,{look:[Math.round(wave(now,1500,2))*.5,.1]});cheeks(c);
  maw(c,[[-.072,.055,1],[0,.068],[.075,.048,1],[.045,.11],[0,.128],[-.048,.108]],[[[-.028,.05],[.014,.05],[.012,.092],[-.026,.092]]],oval(.045,.022,8,.005,.122))},
 happy(c){arcs(c,true);cheeks(c);maw(c,[[-.12,.025,1],[0,.035],[.12,.022,1],[.09,.12],[.005,.168],[-.088,.122]],[[[-.085,.015],[.085,.015],[.075,.062],[-.075,.062]]],oval(.07,.04,8,.005,.155))},
 cheer(c){eyes(c,{look:[0,-.5],pr:.72},.092);for(const x of[-.09,.09]){flat(c,x+.028,-.104,.014,PAL.white);ink(c,[[x-.06,-.222],[x,-.24],[x+.06,-.22]],.022)}
  cheeks(c);maw(c,[[-.115,.04,1],[0,.03],[.115,.038,1],[.092,.13],[.005,.178],[-.09,.132]],[],oval(.072,.05,8,.01,.165))},
 ouch(c){for(const k of[-1,1])ink(c,[[k*.158,-.15,1],[k*.048,-.092,1],[k*.152,-.038,1]],.032);
  ink(c,[[-.11,.11,1],[-.055,.065],[0,.11],[.055,.065],[.11,.108,1]],.03)},
 think(c){eyes(c,{look:[.85,-.85],lid:.16,brow:.05});ink(c,[[-.165,-.205],[-.09,-.208],[-.028,-.19]],.028);ink(c,[[.03,-.225],[.1,-.255],[.17,-.235]],.028);
  ink(c,[[.0,.085],[.045,.07],[.095,.082]],.03)},
 sleep(c,now){arcs(c,false);cheeks(c);const m=trace(oval(.026,.03+.008*wave(now,1500),8,0,.085));c.fillStyle=PAL.ink;c.fill(m);
  const r=.04+.022*(1+wave(now,1500));c.beginPath();c.arc(.03+r*.8,.075-r*.2,r,0,6.2832);c.fillStyle=PAL.mint;c.fill();c.strokeStyle=PAL.ink;c.lineWidth=.018;c.stroke();flat(c,.03+r*.55,.075-r*.5,r*.2,PAL.white)}};

// mood -> where the arms are, how the whole pencil stands, and what is drawn around it
function pose(mood,now){
 const s=wave(now,1500),f=wave(now,750),q=wave(now,375),hop=Math.abs(wave(now,1500,.3));
 const o={l:'down',r:'down',la:0,ra:0,x:0,y:0,rot:0,sx:1,sy:1,legs:[.0,.0],feet:0,extra:[],head:P.eraser};
 if(mood=='idle'){o.sy=1+.022*f;o.sx=1-.014*f;o.r='up';o.ra=.25+.3*Math.max(0,s)+.18*q*(s>0)}
 if(mood=='happy'){o.l=o.r='up';o.la=o.ra=f*.25;o.y=-.07*Math.abs(f);o.sy=1+.05*Math.abs(f);o.sx=1-.035*Math.abs(f);o.rot=s*.07;o.legs=[.18,-.18]}
 if(mood=='cheer'){o.l=o.r='high';o.la=f*.18;o.ra=-f*.18;o.y=-.08-.1*hop;o.rot=-s*.05;o.legs=[.55,-.55];o.hold=[P.pom,P.pom2];
  o.extra=[PAL.red,PAL.green,PAL.sky,PAL.lilac,PAL.orange,PAL.pink,PAL.yellow,PAL.sky].map((col,i)=>c=>{const a=i*.785+.4,d=.47+.06*wave(now,750,i*2),x=Math.cos(a)*d*1.02,y=Math.sin(a)*d-.14;
   c.save();c.translate(x,y);c.rotate(i+f*1.3);c.fillStyle=col;c.strokeStyle=PAL.ink;c.lineWidth=.014;c.beginPath();c.rect(-.026,-.018,.052,.036);c.fill();c.stroke();c.restore()})}
 if(mood=='ouch'){o.l='out';o.r='up';o.la=.25+q*.16;o.ra=-.15-q*.16;o.rot=-.17+q*.02;o.sy=.93;o.sx=1.06;o.y=.03;o.legs=[.5,-.35];o.head=P.chewed}
 if(mood=='think'){o.l='hip';o.r='chin';o.rot=.07+s*.025;o.legs=[0,-.22]}
 if(mood=='sleep'){o.l=o.r='flop';o.rot=.17+s*.025;o.sy=.95+.025*s;o.sx=1.03-.018*s;o.legs=[.5,-.5];o.y=.02}
 return o}

function scene(c,mood,now,shadow){
 const o=pose(mood,now),posed=[],behind=[],front=[];
 for(const[k,x,i]of[[1,-.15,0],[-1,.15,1]]){const r=o.legs[i],fx=x+Math.sin(-r)*.165,fy=.28+Math.cos(r)*.165;
  posed.push({p:P.leg,x,y:.28,r,sx:k,sy:1},{p:P.shoe,x:fx-k*.012,y:fy+.012,sx:k,sy:1,r:r*.25*k})}
 posed.push({p:P.cone},{p:P.barrel,draw:x=>{x.translate(0,-.022);FACE[mood](x,now)}},{p:o.head},{p:P.band});
 if(mood=='sleep')posed.push({p:P.cap},{p:P.bobble,x:.355,y:-.375+wave(now,1500)*.012});
 if(mood=='ouch')posed.push({p:P.plaster,x:-.07,y:-.425,r:-.5});
 for(const[side,k,a]of[[o.l,1,o.la],[o.r,-1,o.ra]]){const A=P.arms[side],x=-.212*k,y=.025,rot=a*k,[ex,ey]=A.end,cs=Math.cos(rot),sn=Math.sin(rot),hx=x+ex*k*cs-ey*sn,hy=y+ex*k*sn+ey*cs;
  posed.push({p:A.p,x,y,r:rot,sx:k,sy:1},{p:o.hold?o.hold[k>0?0:1]:P.hand,x:hx,y:hy,r:o.hold?wave(now,375,k)*.35:0})}
 if(mood=='ouch')front.push({p:P.drop,sx:1.4,x:-.43,y:-.2+.03*wave(now,750),r:-.7},{p:P.bang,x:.33,y:-.48,r:wave(now,750)*.4},{p:P.bang,x:.47,y:-.23,sx:.66,r:-wave(now,750,2)*.5});
 if(mood=='think')front.push({p:P.puff,x:.27,y:-.39,sx:.75},{p:P.puff,x:.33,y:-.48},{p:P.cloud,x:.45,y:-.66+.015*wave(now,1500),sx:1.2,draw:x=>{ink(x,[[-.045,-.055],[-.01,-.085],[.04,-.072],[.042,-.035],[.008,-.012],[.004,.012]],.03);flat(x,.004,.052,.019,PAL.ink)}});
 c.save();c.translate(o.x,.5+o.y);c.rotate(o.rot);c.scale(o.sx,o.sy);c.translate(0,-.5);render(c,posed,now,{shadow});c.restore();
 if(front.length)render(c,front,now,{shadow});
 for(const e of o.extra)e(c);
 if(mood=='sleep'){const t=settings.calm?0:(now%1500)/1500;[[.37,-.56,.05],[.47,-.68,.07],[.56,-.83,.09]].forEach(([x,y,r],i)=>{const X=x+.012*wave(now,750,i),Y=y-t*.03,pts=[[X-r,Y-r*.8,1],[X+r*.8,Y-r*.85,1],[X-r*.8,Y+r*.8,1],[X+r,Y+r*.75,1]];
  ink(c,pts,.075,PAL.white);ink(c,pts,.032)})}}

const W=1.66,H=1.68,CX=.07,CY=-.22,MAX=90,shots=new Map(); // box around the drawing, and its cache
export function drawNib(ctx,mood,s,now=0,theme){
 if(!FACE[mood])mood='idle';P??=build();
 const m=ctx.getTransform(),u=Math.round(s*(Math.hypot(m.a,m.b)||1)/4)*4||4,fr=settings.calm?0:Math.floor(now/FRAME)%LOOP,shadow=theme?.shadow||PAL.shadow,k=mood+u+'/'+fr+shadow+settings.calm;
 let c=shots.get(k);
 if(!c){c=document.createElement('canvas');c.width=Math.ceil(W*u);c.height=Math.ceil(H*u);const x=c.getContext('2d');
  x.translate(c.width/2-CX*u,c.height/2-CY*u);x.scale(u,u);x.lineJoin=x.lineCap='round';scene(x,mood,fr*FRAME,shadow);shots.set(k,c);if(shots.size>MAX)shots.delete(shots.keys().next().value)}
 const z=s/u;ctx.drawImage(c,CX*s-c.width*z/2,CY*s-c.height*z/2,c.width*z,c.height*z)}
