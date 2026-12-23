// Style key, made by the lead: the finish every other character has to match.
import {PAL} from './palette.js';
import {part,oval,flip,eye,ink,maw,wave} from './puppet.js';
/* ---- Evil-Eye Fish: the whole fish is one angry eye; the back fin is the eyebrow. Drawn facing left. ---- */
const FC=[[PAL.yellow,PAL.yellowD,PAL.orange,PAL.orangeD],[PAL.yellow,PAL.yellowD,PAL.sky,PAL.skyD],[PAL.yellow,PAL.yellowD,PAL.green,PAL.greenD]]; // always yellow: the fins tell pairs apart
const FISH=FC.map(([a,b,c,d])=>({skin:a,
 body:part([[-.45,.23],[-.32,.07],[-.06,-.12],[.2,-.33],[.335,-.37],[.36,-.2],[.35,.12],[.33,.29],[.12,.35],[-.2,.34],[-.41,.31]],{fill:a,dark:b,marks:[{pts:[[-.42,.29],[-.2,.24],[.1,.27],[.4,.2],[.4,.4],[-.42,.4]],fill:PAL.cream},{pts:[[.24,-.02],[.29,.03],[.25,.08]]},{pts:[[.24,.1],[.29,.15],[.25,.2]]}]}),
 brow:part([[-.36,.08,1],[-.3,-.14],[-.2,-.18],[-.17,-.07,1],[-.08,-.32],[.03,-.37],[.05,-.22,1],[.16,-.48],[.31,-.53],[.42,-.36,1],[.2,-.24],[-.08,-.02]],{fill:c,dark:d,marks:[{pts:[[-.25,-.1],[-.22,-.02]]},{pts:[[-.03,-.27],[.0,-.15]]},{pts:[[.24,-.43],[.24,-.33]]}]}),
 tail:part([[-.03,-.07],[.09,-.16],[.21,-.25],[.27,-.2],[.19,-.02,1],[.28,.17],[.22,.23],[.08,.14],[-.03,.09]],{fill:c,dark:d,marks:[{pts:[[.09,-.07],[.18,-.14]]},{pts:[[.09,.06],[.18,.13]]}]}),
 fin:part([[-.02,-.05],[.13,-.03],[.19,.05],[.1,.12],[-.02,.07]],{fill:c,dark:d,w:.03,marks:[{pts:[[.06,.02],[.12,.04]],w:.018}]})}));
function fish(e,now,o){const v=FISH[e.id%3],f=e.face||-1,mad=e.angry?1:0,w=e.wind||0,sw=wave(now,mad?375:620,e.id),lk=o.look||[0,0],hurt=e.hurt;
 return{sx:-f,parts:[
  {p:v.tail,x:.23,y:-.02,r:e.hit?-.5:sw*.28},
  {p:v.brow,x:-.05,y:e.hit?.03:-w*.05,r:e.hit?.15:sw*.06-w*.12},
  {p:v.body,x:-.05,draw:c=>{
   eye(c,.05,.06,.165,{look:[-lk[0]*f,lk[1]],brow:-.62,lid:.24+.1*mad-.12*w,iris:mad?PAL.orange:PAL.red,skin:v.skin,mood:hurt?'x':e.blink?'closed':0,pr:.46});
   if(w>.15||e.hit){const j=e.hit?.17:.06+.06*w; // jaw drop: a wide wedge, so it never reads as a ball on the nose
    maw(c,[[-.47,.17,1],[-.33,.13],[-.15,.2,1],[-.2,.27+j*.7],[-.36,.27+j]],[[[-.43,.14],[-.38,.25],[-.34,.13]],[[-.33,.12],[-.29,.24],[-.24,.15]],[[-.36,.29+j],[-.32,.2+j],[-.28,.28+j]]])}
   else{ink(c,[[-.42,.245],[-.32,.215],[-.21,.25]],.028);ink(c,[[-.34,.22,1],[-.325,.27,1],[-.3,.217,1]],.02)}}},
  {p:v.fin,x:.08,y:.24,r:.25+sw*.35}]}}
/* ---- Big Claw: a small smug crab that only ever trained one arm. ---- */
const R={fill:PAL.red,dark:PAL.redD},O={fill:PAL.orange,dark:PAL.orangeD};
const jaw=[[.03,.1],[-.13,.08],[-.265,-.02],[-.3,-.17],[-.235,-.31],[-.1,-.4,1],[-.115,-.29],[-.14,-.2,1],[-.085,-.19],[-.1,-.1,1],[-.04,-.08],[.03,-.05]];
const CRAB={body:part([[-.3,.0],[-.26,-.13],[-.13,-.18],[0,-.14],[.13,-.17],[.27,-.12],[.32,.02],[.25,.15],[.08,.2],[-.12,.19],[-.25,.13]],{...R,marks:[{pts:[[-.34,.12],[-.1,.09],[.12,.1],[.36,.06],[.3,.25],[-.3,.25]],fill:PAL.cream},{pts:[[.17,-.1],[.2,-.08]],w:.03,col:'#fff'},{pts:[[-.23,.05],[-.21,.055]],w:.045,col:PAL.pink},{pts:[[.24,.05],[.26,.045]],w:.045,col:PAL.pink}]}),
 arm:part([[-.055,.06],[-.045,-.12],[-.075,-.24],[.075,-.24],[.05,-.12],[.06,.06]],{...R,marks:[{pts:[[-.045,-.09],[.0,-.075],[.045,-.09]]}]}),
 jawL:part(jaw,{...O,marks:[{pts:[[-.21,-.2],[-.225,-.12]],w:.035,col:PAL.cream}]}),jawR:part(flip(jaw.map(p=>[p[0]*.8,p[1]*.94,p[2]])),O),
 nut:part(oval(.052,.052,8),{fill:PAL.yellow,dark:PAL.yellowD,w:.028,marks:[{pts:[[-.018,.018],[.018,-.018]],w:.018}]}),
 leg:part([[0,0],[-.09,.03],[-.13,.14]],{open:1,thick:.055,fill:PAL.red}),
 mini:part([[-.02,.045],[.05,.03],[.1,.06],[.16,.05],[.115,.0,1],[.16,-.05],[.09,-.07],[.03,-.04],[-.02,-.035]],{...O,w:.03})};
function crab(e,now,o){const w=e.wind||0,g=e.guard,b=wave(now,900,e.id),sn=Math.max(0,wave(now,750,e.id*2)),open=e.hit?0:g?.14+.26*sn+.45*w:.05,hurt=e.hurt,lk=o.look||[0,0],droop=g?0:1,ar=e.hit?.34:-.16+b*.12-w*.4-droop*1.25,big=e.hit?1.3:1,ax=-.13,ay=.17;
 const tip=[ax+Math.sin(ar)*.25,ay-Math.cos(ar)*.25],cr=ar*(g?.5:1.25);
 return{sx:1,parts:[
  ...[[-.2,.36,0],[-.11,.4,-.25]].map(([x,y,r],i)=>({p:CRAB.leg,x,y,r:r+wave(now,450,i*2)*.12})),...[[.24,.36,0],[.15,.4,.25]].map(([x,y,r],i)=>({p:CRAB.leg,x,y,sx:-1,sy:1,r:r+wave(now,450,i*2+1)*.12})),
  {p:CRAB.mini,x:.3,y:.24,r:-.5+wave(now,500,e.id)*.3},
  {p:CRAB.arm,x:ax,y:ay,r:ar},
  {p:CRAB.body,x:.02,y:.27+b*.008,draw:c=>{const L={look:lk,skin:PAL.red,mood:hurt?'x':e.blink?'closed':0};
   eye(c,-.115,-.05,.1,{...L,lid:.28-.2*w,brow:.18});eye(c,.105,-.055,.115,{...L,lid:droop?0:.26-.2*w,brow:-.12});
   if(droop)ink(c,[[-.05,.1],[0,.07],[.06,.1]]);else if(w>.2||e.hit)maw(c,[[-.08,.06],[.02,.05],[.1,.055],[.06,.13],[-.03,.135]],[[[-.05,.05],[-.02,.085],[.01,.05]],[[.02,.05],[.05,.085],[.08,.05]]]);else ink(c,[[-.06,.075],[.0,.105],[.09,.06]],.028)}},
  {p:CRAB.jawR,x:tip[0],y:tip[1],r:cr+open,sx:big},{p:CRAB.jawL,x:tip[0],y:tip[1],r:cr-open,sx:big},{p:CRAB.nut,x:tip[0],y:tip[1]}]}}
export const KEY={fish,crab};
