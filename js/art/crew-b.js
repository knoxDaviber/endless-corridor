// crew-b: puffer, nurse, blot, urchin, shark, mug, eel, boss_spill. Half sea, half pencil case.
import {PAL,THEMES} from './palette.js';
import {part,oval,flip,trace,eye,ink,maw,wave,FRAME,LOOP} from './puppet.js';
import {settings} from '../state.js';
const TAU=6.2832,D=TAU/360,BLUE=THEMES[0].pen,NAVY=THEMES[3].paper; // wet ink is the notebook's own pen colour
const turn=now=>settings.calm?.3:now/(FRAME*LOOP)%1; // 0..1 once per loop
const memo=new Map(),once=(k,f)=>memo.get(k)||memo.set(k,f()).get(k);
const at=(a,r,x=0,y=0)=>[x+Math.cos(a*D)*r,y+Math.sin(a*D)*r];
function dot(c,x,y,r,fill,w=0,ry=r){c.beginPath();c.ellipse(x,y,r,ry,0,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=PAL.ink;c.stroke()}}
function shape(c,pts,fill,w=.02){const p=trace(pts);c.fillStyle=fill;c.fill(p);if(w){c.lineJoin='round';c.lineWidth=w;c.strokeStyle=PAL.ink;c.stroke(p)}}
// X eye on a white disc, for skins too dark for a bare X
function xeye(c,x,y,r){dot(c,x,y,r,'#fff',.025);const k=r*.56;ink(c,[[x-k,y-k],[x+k,y+k]],.03);ink(c,[[x+k,y-k],[x-k,y+k]],.03)}
const sweat=(c,x,y,s,col=PAL.sky)=>{shape(c,[[x,y-s*1.7,1],[x+s*.75,y-s*.3],[x+s*.7,y+s*.6],[x,y+s],[x-s*.7,y+s*.6],[x-s*.75,y-s*.3]],col,.025);dot(c,x-s*.25,y+s*.15,s*.22,'#fff')};
// worried eyebrows: inner ends lifted
const worry=(c,x,y,gap,l,w=.028)=>{ink(c,[[x-gap-l,y+.028],[x-gap,y-.024]],w);ink(c,[[x+gap,y-.024],[x+gap+l,y+.028]],w)};
const arc=(rx,ry,a0,a1,n,x=0,y=0)=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*D;return[x+rx*Math.cos(a),y+ry*Math.sin(a)]});

/* ---- Puffball: a smug walnut that will not stop inhaling. ---- */
const PUF=[0,1,2,3,4].map(i=>{const R=.28+i*.034,bulge=[0,0,.03,.08,.13][i],g=a=>Math.exp(-(((a-28)/26)**2))+Math.exp(-(((a-152)/26)**2));
 return{R,body:part(Array.from({length:18},(_,k)=>at(k*20,R*(1+bulge*g(k*20)))),{fill:PAL.orange,dark:PAL.orangeD,sh:[-.03,-.045],marks:[
  {pts:[[-R*1.4,R*.3],[-R*.55,R*.22],[0,R*.36],[R*.55,R*.22],[R*1.4,R*.3],[R,R*1.5],[-R,R*1.5]],fill:PAL.cream},
  {pts:[[R*.2,-R*.78],[R*.44,-R*.66],[R*.6,-R*.48]],col:'#fff',w:.032}]})}});
const SPIKE=part([[-.085,.05,1],[0,-.14,1],[.085,.05,1]],{fill:PAL.cream,dark:PAL.yellow,w:.026,sh:[-.034,0]});
const PTAIL=part([[-.02,-.035],[.07,-.1],[.14,-.11],[.12,-.03],[.075,0,1],[.14,.04],[.13,.11],[.06,.09],[-.02,.04]],{fill:PAL.orange,dark:PAL.orangeD,w:.03,marks:[{pts:[[.05,-.04],[.1,-.07]],w:.025},{pts:[[.05,.035],[.1,.065]],w:.025}]});
const PFIN=part([[.02,-.03],[-.07,-.08],[-.13,-.05],[-.14,.02],[-.1,.07],[.02,.04]],{fill:PAL.orange,dark:PAL.orangeD,w:.028,marks:[{pts:[[-.035,0],[-.1,-.01]],w:.025}]});
function puffer(e,now,o){const i=Math.round((e.puff||0)*4),v=PUF[i],R=v.R,w=e.wind||0,hurt=e.hurt,br=wave(now,1500,e.id),lk=o.look||[0,0],cy=.04,tr=e.trap,er=.062+R*.15,mood=e.blink?'closed':0;
 return{sx:1,tint:i==4?[PAL.red,.36]:i==3?[PAL.red,.14]:0,parts:[
  ...[-162,-126,-90,-54,-18,42,80,118].map((a,k)=>{const[x,y]=at(a,R*.99,0,cy);return{p:SPIKE,x,y,r:(a+90)*D+wave(now,750,k*2+e.id)*(i==4?.18:.1)}}),
  {p:PTAIL,x:R*.93,y:cy-.02,sx:.9+i*.07,r:wave(now,500,e.id)*.32},
  {p:v.body,y:cy,sx:1+br*.03,sy:1-br*.03,draw:c=>{
   const ex=R*.43,ey=-R*.2,my=R*.44,ch=R*(.14+i*.03);
   for(const s of[-1,1])dot(c,s*R*.68,R*.3,ch,PAL.pink,i>2?.025:0,ch*.72);
   if(hurt){for(const s of[-1,1])eye(c,s*ex,ey,er,{mood:'x'});dot(c,0,my,.045,'#6b1f26',.028,.05)}
   else{
    if(w>.5)for(const s of[-1,1])ink(c,[[s*(ex+er*.7),ey-er*.65,1],[s*(ex-er*.55),ey,1],[s*(ex+er*.7),ey+er*.65,1]],.038);
    else for(const s of[-1,1]){eye(c,s*ex,ey,er,{look:tr?[.9,-.3]:lk,skin:i==4?PAL.red:PAL.orange,mood,pr:i==4?.26:i==3?.38:.64,lid:i>=3?0:tr?.4:e.angry?.28:0,brow:e.angry?-s*.45:0});
     if(!mood&&i<3&&!tr)dot(c,s*ex+er*.22+(lk[0]||0)*er*.34,ey+er*.26+(lk[1]||0)*er*.34,er*.11,'#fff')}
    if(e.low||i>=3)worry(c,0,ey-er*(i==4?1.45:1.3),ex*.45,er*.9,.03);
    else if(!e.angry&&!tr)ink(c,[[ex-er*.55,ey-er*1.34-Math.max(0,br)*.02],[ex+er*.2,ey-er*1.62-Math.max(0,br)*.03],[ex+er*.85,ey-er*1.4]],.03);
    if(w>.5||i==4){const q=i==4?.055:.044; // lips clamped on a mouthful of air
     shape(c,[[-q,my],[-q*.4,my-q*.55],[0,my-q*.25],[q*.4,my-q*.55],[q,my],[0,my+q*.7]],PAL.pink,.026);ink(c,[[-q*.7,my],[0,my+.006],[q*.7,my]],.025)}
    else if(tr||e.low)ink(c,[[-.06,my+.012],[-.02,my-.012],[.02,my+.012],[.06,my-.008]],.028);
    else if(i>=2){dot(c,0,my,.036,PAL.pink,.028,.032);dot(c,0,my,.013,PAL.ink)}
    else shape(c,[[-.048,my-.012],[0,my-.004],[.054,my-.03],[.038,my+.026],[-.004,my+.04]],'#6b1f26',.028)}
   if(e.low||i==4||w>.5)sweat(c,-R*.84,-R*.45,.035);
   if(i==4&&!hurt){sweat(c,R*.86,-R*.56+br*.012,.03);for(const s of[-1,1])ink(c,[[s*R*.1,-R*.62],[s*R*.18,-R*.5],[s*R*.06,-R*.46]],.025,PAL.redD)}}},
  {p:PFIN,x:-R*.92,y:cy+R*.46,r:wave(now,375,e.id)*.45}]}}

/* ---- Nurse Star: patches up everyone, plaster and all. ---- */
function starPts(A){return A.flatMap(([a,L,b],i)=>{const prev=i?A[i-1][0]:A[4][0]-360;
 return[at((prev+a)/2,.225),at(a-18+b*.4,L*.7),at(a-9+b,L*.96),at(a+b,L*1.02),at(a+9+b,L*.96),at(a+18+b*.4,L*.7)]})}
const star=(key,A)=>once(key,()=>part(starPts(A),{fill:PAL.pink,dark:PAL.pinkD,marks:A.flatMap(([a,L,b],i)=>i?[[.25,.022,.35],[.33,.018,.75],[.395,.013,1]].map(([r,s,k])=>({pts:oval(s,s,6,...at(a+b*k,r*L/.47)),fill:'#fff'})):[])}));
const CAP=part([[-.11,.05,1],[-.165,-.06,1],[-.085,-.095],[0,-.106],[.085,-.095],[.165,-.06,1],[.11,.05,1],[0,.032]],{fill:'#fff',dark:PAL.grey,w:.03,sh:[-.025,-.03],marks:[
 {pts:[[-.016,-.07,1],[.016,-.07,1],[.016,-.044,1],[.042,-.044,1],[.042,-.012,1],[.016,-.012,1],[.016,.014,1],[-.016,.014,1],[-.016,-.012,1],[-.042,-.012,1],[-.042,-.044,1],[-.016,-.044,1]],fill:PAL.green}]});
const PLASTER=part([[-.1,-.026],[-.085,-.04],[.085,-.04],[.1,-.026],[.1,.026],[.085,.04],[-.085,.04],[-.1,.026]],{fill:PAL.cream,dark:PAL.yellowD,w:.025,sh:[-.015,-.02],marks:[
 {pts:[[-.035,-.05,1],[.035,-.05,1],[.035,.05,1],[-.035,.05,1]],fill:PAL.yellow},...[-.07,.07].flatMap(x=>[-.014,.014].map(y=>({pts:oval(.006,.006,5,x,y),fill:PAL.goldD})))]});
const PLUS=part([[-.034,-.095],[.034,-.095],[.034,-.034],[.095,-.034],[.095,.034],[.034,.034],[.034,.095],[-.034,.095],[-.034,.034],[-.095,.034],[-.095,-.034],[-.034,-.034]].map(p=>[...p,1]),{fill:PAL.green,dark:PAL.greenD,w:.025,sh:[-.02,-.022]});
const THERMO=part([[-.026,.05],[-.028,-.2],[0,-.228],[.028,-.2],[.026,.05],[.044,.085],[0,.125],[-.044,.085]],{fill:'#fff',dark:PAL.grey,w:.025,sh:[-.012,0],marks:[
 {pts:[[-.01,-.11,1],[.01,-.11,1],[.012,.06],[.04,.085],[0,.12],[-.04,.085],[-.012,.06]],fill:PAL.red},{pts:[[0,-.16],[.024,-.16]],w:.025},{pts:[[0,-.1],[.024,-.1]],w:.025}]});
function nurse(e,now,o){const w=e.wind||0,hit=e.hit,heal=e.heal&&!hit,tr=e.trap,hurt=e.hurt,low=e.low,lk=o.look||[0,0],fr=Math.floor(now/FRAME)%LOOP,sag=!heal&&!w&&!hit&&(tr||low),mood=e.blink?'closed':0,
 bend=k=>hit?0:wave(now,1500,k*1.3+e.id)*(heal?11:sag?3:7),
 A=[[-90,.47,bend(0)*.5],[hit?10:heal?-46:w?-18-w*24:sag?6:-18,hit?.6:.48,bend(1)],[54,.45,bend(2)*.6],[126,.45,bend(3)*.6],[hit?207:heal?226:sag?174:198,hit?.57:.48,bend(4)]],
 cy=.05,tip=at(A[0][0]+A[0][2],.345,0,cy),hand=at(A[1][0]+A[1][2],.4,0,cy),sway=hit?.16:wave(now,1500,e.id)*.035;
 return{sx:1,parts:[
  ...(heal?[[-.37,-.29,0],[.41,-.34,.37],[.19,-.47,.68]].map(([x,y,k])=>{const t=(turn(now)+k)%1;return{p:PLUS,x,y:y+.09-t*.16,sx:(settings.calm?1:Math.sin(t*3.1416)+.12)}}):[]),
  ...(w?[{p:THERMO,x:hand[0]+.02,y:hand[1]-.02,r:.2+w*.5,sx:1.15}]:[]),
  {p:star(`s${fr}${heal?'h':''}${w}${hit?'x':''}${sag?'d':''}${e.id}`,A),y:cy,r:sway,draw:c=>{
   const ex=.108,ey=-.025,r=.1;
   for(const s of[-1,1])dot(c,s*.178,.1,.036,PAL.red,0,.022);
   if(hurt){for(const s of[-1,1])eye(c,s*ex,ey,r,{mood:'x'});dot(c,0,.135,.03,'#6b1f26',.026,.038)}
   else{
    if(heal)for(const s of[-1,1])ink(c,[[s*ex-.066,ey+.022],[s*ex,ey-.044],[s*ex+.066,ey+.022]],.036);
    else for(const s of[-1,1]){eye(c,s*ex,ey,r,{look:tr?[.9,-.2]:hit?[0,.2]:lk,iris:PAL.skyD,skin:PAL.pink,mood,pr:hit?.34:.58,lid:hit?.14:w?.34:tr?.42:e.angry?.3:0,brow:w||hit||e.angry?s*-.45:0});
     if(!w&&!hit&&!mood)for(const a of[-58,-30]){const d=s<0?180-a:a;ink(c,[at(d,r*1.05,s*ex,ey),at(d,r*1.4,s*ex,ey)],.028)}}
    if(low||tr)worry(c,0,ey-.145,.05,.08,.03);
    else if((e.angry||hit)&&!heal)for(const s of[-1,1])ink(c,[[s*.2,ey-.165],[s*.055,ey-.1]],.04);
    if(heal)maw(c,[[-.075,.095],[0,.106],[.075,.095],[.048,.152],[0,.172],[-.048,.152]],[],[[-.05,.158],[0,.134],[.05,.158],[0,.195]]);
    else if(hit)maw(c,[[-.08,.1],[0,.082],[.08,.1],[.072,.17],[0,.205],[-.072,.17]],[[[-.075,.08],[-.04,.122],[0,.08]],[[0,.08],[.04,.122],[.075,.08]]],[[-.06,.185],[0,.15],[.06,.185],[0,.23]]);
    else if(w)ink(c,[[-.048,.14],[0,.116],[.048,.14]],.03);
    else if(low||tr)ink(c,[[-.048,.132],[-.016,.118],[.016,.136],[.048,.122]],.028);
    else ink(c,[[-.055,.108],[0,.144],[.055,.108]],.03);
    if(low)sweat(c,.2,-.1,.03)}}},
  ...(hit?[{p:THERMO,x:hand[0]+.1,y:hand[1]+.03,r:1.85,sx:1.6}]:[]),
  {p:PLASTER,x:at(54,.29,0,cy)[0],y:at(54,.29,0,cy)[1],r:-.55},
  {p:CAP,x:tip[0]+(hurt?.07:low?.05:0),y:tip[1]-.012-(hit?.08:0)+(settings.calm?0:wave(now,750,e.id+1)*.008),r:hit?-.5:hurt?.55:low?.38:-.13+sway}]}}

/* ---- Blotto: a baby octopus of wet ink wearing the bottle lid, cheeks loaded. ---- */
const INK={fill:BLUE,dark:NAVY};
const suck=(...p)=>p.map(([x,y,r])=>({pts:oval(r,r,6,x,y),fill:PAL.sky}));
const curl=[[-.05,-.07],[.07,-.05],[.14,0],[.18,-.05],[.16,-.11],[.22,-.15],[.29,-.1],[.3,0],[.24,.09],[.12,.12],[-.05,.07]],curlS=suck([.08,.055,.022],[.17,.045,.02],[.23,-.015,.016],[.22,-.085,.012]);
const nub=[[-.075,-.05],[-.058,.07],[-.075,.135],[-.02,.175],[.045,.15],[.062,.08],[.075,-.05]],nubS=suck([-.022,.125,.02],[-.005,.065,.017]);
const BL={curlR:part(curl,{...INK,marks:curlS}),curlL:part(flip(curl),{...INK,marks:suck([-.08,.055,.022],[-.17,.045,.02],[-.23,-.015,.016],[-.22,-.085,.012])}),
 nubR:part(nub,{...INK,marks:nubS}),nubL:part(flip(nub),{...INK,marks:suck([.022,.125,.02],[.005,.065,.017])}),
 heads:[0,.045,.095].map((b,k)=>part([[0,-.31],[.18,-.27],[.29,-.14],[.31,-.01],[.31+b,.08],[.3+b,.19],[.24+b*.5,.27],[.15,.23],[.07,.27],[0,.26],[-.09,.28],[-.16,.23],[-.24-b*.5,.27],[-.3-b,.19],[-.31-b,.08],[-.31,-.02],[-.29,-.15],[-.18,-.27]],{...INK,sh:[-.05,-.06],marks:[
  {pts:[[-.255,-.075],[-.22,-.17],[-.135,-.235],[-.115,-.21],[-.18,-.155],[-.22,-.065]],fill:'#fff'},{pts:oval(.02,.02,6,-.255,-.02),fill:'#fff'},
  {pts:oval(.018,.026,7,-.26-b,.085),fill:'#fff'},{pts:oval(.012,.016,6,.215+b,.075),fill:'#fff'}]})),
 mouth:part(oval(.052,.044,10),{fill:'#6b1f26',dark:'#6b1f26',w:.025}),
 lid:part([[-.13,-.045,1],[-.07,-.082],[.07,-.082],[.13,-.045,1],[.132,.055],[.07,.08],[-.07,.08],[-.132,.055]],{fill:PAL.gold,dark:PAL.goldD,w:.032,marks:[
  {pts:oval(.128,.036,10,0,-.046),fill:PAL.yellow},{pts:[[-.128,-.044],[-.06,-.012],[.06,-.012],[.128,-.044]],w:.025},...[-.07,0,.07].map(x=>({pts:[[x,-.002],[x,.058]],w:.028,col:PAL.goldD}))]}),
 glob:part(oval(.175,.165,12),{...INK,w:.032,sh:[-.04,-.045],marks:[{pts:oval(.048,.034,7,-.07,-.07),fill:'#fff'},{pts:oval(.017,.017,6,-.11,-.005),fill:'#fff'}]}),
 halo:part(oval(.222,.212,12),{fill:'#fff',w:.025}),
 drop:part([[0,-.085,1],[.033,-.022],[.038,.018],[0,.042],[-.038,.018],[-.033,-.022]],{...INK,w:.025,sh:[-.012,-.012],marks:[{pts:oval(.009,.012,5,-.013,.008),fill:'#fff'}]})};
function blot(e,now,o){const w=e.wind||0,hit=e.hit,hurt=e.hurt,tr=e.trap,low=e.low,lk=o.look||[0,0],t=turn(now),br=wave(now,750,e.id),sw=k=>wave(now,1500,k+e.id*2)*(tr?.05:.16),
 full=hit?0:w>.75?2:w?1:0,bul=hit?-.012:[0,.045,.095][full]+(br>.5&&!w?.008:0),hy=-.03+br*.012,sad=(tr||low)&&!hit&&!w,my=hit?.15:.125,mood=e.blink?'closed':0;
 const drip=(x,y,off)=>{const q=(t+off)%1,s=q<.4?.1+q*2.5:q>.85?(1-q)*6.6:1.1;return{p:BL.drop,x,y:y+(q<.4?0:(q-.4)**2*.6),sx:s,sy:s*1.05}};
 return{sx:1,parts:[
  {p:BL.curlL,x:-.17,y:.24,r:hit?.8:sw(0)+(tr?-.5:0)},{p:BL.curlR,x:.17,y:.24,r:hit?-.8:-sw(1.6)+(tr?.5:0)},
  {p:BL.nubL,x:-.085,y:.26,r:hit?.6:sw(3)+.22},{p:BL.nubR,x:.085,y:.26,r:hit?-.6:-sw(4.4)-.22},
  {p:BL.heads[full],y:hy,sx:1+br*.02,sy:1-br*.02,draw:c=>{
   const ex=.125,ey=-.04,r=.102;
   for(const s of[-1,1]){const x=s*(.215+bul*.8);dot(c,x,.13,.052+bul*.15,PAL.pink,0,.033+bul*.1);ink(c,arc(.085+bul*.5,.075+bul*.4,s<0?20:100,s<0?80:160,3,x-s*.02,.15),.025,NAVY)}
   if(hurt)for(const s of[-1,1])xeye(c,s*ex,ey,r);
   else if(full==2)for(const s of[-1,1]){dot(c,s*ex,ey,r,'#fff',.025);ink(c,[[s*(ex+.058),ey-.052,1],[s*(ex-.04),ey,1],[s*(ex+.058),ey+.052,1]],.036)}
   else for(const s of[-1,1])eye(c,s*ex,ey,r,{look:tr?[-.9,.2]:hit?[0,.3]:lk,skin:BLUE,mood,pr:hit?.36:.62,lid:e.angry?.36:w?.3:tr?.45:low?.18:0,brow:e.angry||hit?-s*.5:low?s*.4:0});
   if(low&&!hurt){worry(c,0,-.175,.065,.085,.034);sweat(c,-.245,-.14,.03)}}},
  {p:BL.lid,x:hit?.17:low?.11:.05,y:hit?-.45:hy-(low?.25:.325)+(settings.calm?0:wave(now,750,e.id+2)*.01),r:hit?.8:hurt?.6:low?.45:.17,draw:c=>{if(low)ink(c,[[-.03,-.07],[.01,-.03],[-.015,.005],[.02,.05]],.025)}},
  {p:BL.mouth,y:hy+my+(sad&&!hurt?.012:0),sx:hit?1.8:hurt?.85:full==2?.62:full?.55:sad?.95:1,sy:hit?1.8:hurt?1.15:full==2?.6:full?.65:sad?.42:1,draw:c=>{
   if(full&&!hurt)return ink(c,oval(.068,.066,9),.05,PAL.pink);
   if(!hit&&!sad&&!hurt){dot(c,0,.026,.034,PAL.pink,0,.018);shape(c,[[-.03,-.043,1],[.004,-.044,1],[-.012,-.008,1]],'#fff',0)}}},
  ...(hit?[{p:BL.halo,x:0,y:.37},{p:BL.glob,x:0,y:.37},...[[-.36,.27,-1.9],[.36,.27,1.9],[-.27,.52,-2.5],[.28,.53,2.5]].map(([x,y,r])=>({p:BL.drop,x,y,r,sx:1.3}))]
    :full==2?[]:[drip(-.295,.19,e.id*.3)]),
  ...(low||hurt?[drip(.3,.11,.55)]:[])]}}

/* ---- Pincushion: a sea urchin from the sewing box. Do not touch. ---- */
const PIN={ball:[[PAL.red,PAL.redD],[PAL.yellow,PAL.yellowD],[PAL.sky,PAL.skyD],[PAL.green,PAL.greenD]].map(([a,b])=>part(oval(.085,.085,11),{fill:a,dark:b,w:.03,sh:[-.026,-.032],marks:[{pts:oval(.022,.022,6,-.028,-.032),fill:'#fff'}]})),
 stem:part([[0,.06],[0,-.13]],{open:1,thick:.036,w:.025,fill:PAL.grey}),
 spear:part([[-.036,.06],[-.028,-.08],[0,-.23,1],[.028,-.08],[.036,.06]],{fill:'#fff',dark:PAL.grey,w:.025,sh:[-.026,0]}),
 body:part([[0,-.175],[.13,-.22],[.27,-.14],[.335,.03],[.28,.2],[.14,.28],[0,.255],[-.14,.28],[-.28,.2],[-.335,.03],[-.27,-.14],[-.13,-.22]],{fill:PAL.lilac,dark:PAL.lilacD,sh:[-.05,-.055],marks:
  [-1,1].map(s=>({pts:[[s*.1,-.17],[s*.22,-.07],[s*.27,.07],[s*.23,.2]],w:.025,col:PAL.lilacD}))}),
 button:part(oval(.122,.094,14),{fill:PAL.yellow,dark:PAL.yellowD,w:.032,sh:[-.03,-.024],marks:[
  {pts:[...oval(.086,.064,14),[.086,0]],col:PAL.goldD,w:.025},...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>({pts:oval(.019,.017,6,a*.032,b*.024),fill:PAL.ink})),
  {pts:[[-.032,-.024],[.032,.024]],col:PAL.red,w:.025},{pts:[[.032,-.024],[-.032,.024]],col:PAL.red,w:.025}]}),
 foot:part(oval(.07,.042,8),{fill:PAL.lilacD,dark:NAVY,w:.03})};
// [angle, ball colour or -1 for a bare needle, how far it sticks out]: four fat pins round the button, four needles at the sides
const PINS=[[-175,-1,.01],[-147,0,0],[-118,1,.04],[-62,2,.04],[-33,3,0],[-5,-1,.01],[160,-1,-.01],[20,-1,-.01]];
function urchin(e,now,o){const w=e.wind||0,hit=e.hit,hurt=e.hurt,tr=e.trap,low=e.low,lk=o.look||[0,0],br=wave(now,1500,e.id),cy=.09,mood=e.blink?'closed':0,
 ext=hit?.07:tr?-.035:w*.1+(e.angry?.04:0),long=hit?1.75:1;
 const pins=PINS.flatMap(([a,col,l],k)=>{const droop=low&&(k==1||k==5)?(k<4?-.8:1):0,jit=hit?0:w?wave(now,375,k*2.4)*.09:wave(now,1500,k*1.9+e.id)*.14,scat=hurt?Math.sin(k*7.3)*.4:0,
   r=(a+90)*D+jit+scat+droop,u=[Math.sin(r),-Math.cos(r)],d=.055+l+ext+(w||hit?0:wave(now,750,k*1.7)*.022),
   x=Math.cos(a*D)*.3+u[0]*d,y=cy+Math.sin(a*D)*.23+u[1]*d;
  return col<0?[{p:PIN.spear,x,y,r,sx:1,sy:long}]:[{p:PIN.stem,x,y,r,sx:1,sy:long},{p:PIN.ball[col],x:x+u[0]*.14*long,y:y+u[1]*.14*long}]});
 return{sx:1,parts:[
  ...pins,
  {p:PIN.foot,x:-.15,y:.375},{p:PIN.foot,x:.15,y:.375},
  {p:PIN.body,y:cy,sx:1+br*.028,sy:1-br*.028,draw:c=>{
   const ex=.115,ey=-.035,r=.102,bk=e.angry||w||hit?.035:.012;
   for(const s of[-1,1])dot(c,s*.215,.07,.036,PAL.pinkD,0,.022);
   if(hurt){for(const s of[-1,1])eye(c,s*ex,ey,r,{mood:'x'});dot(c,0,.14,.036,'#6b1f26',.028,.042)}
   else{
    for(const s of[-1,1])eye(c,s*ex,ey,r,{look:tr?[.95,0]:lk,skin:PAL.lilac,mood,pr:w||hit?.36:.56,lid:low?.1:w?.2:tr?.42:hit?0:.12,brow:low?s*.4:-s*.36});
    if(low)worry(c,0,-.155,.045,.09,.038);
    else ink(c,[[-.205,-.155-bk*.3],[-.1,-.147],[-.03,-.14+bk],[.03,-.14+bk],[.1,-.147],[.205,-.155-bk*.3]],.042);
    if(hit)maw(c,[[-.1,.09],[0,.07],[.1,.09],[.095,.19],[0,.225],[-.095,.19]],[[[-.095,.07],[-.055,.128],[-.02,.07]],[[.02,.07],[.055,.128],[.095,.07]]],[[-.07,.205],[0,.165],[.07,.205],[0,.25]]);
    else if(w)maw(c,[[-.095,.1],[0,.085],[.095,.1],[.08,.175],[0,.185],[-.08,.175]],[[[-.09,.08],[-.055,.14],[-.022,.08]],[[-.022,.08],[.014,.14],[.052,.08]],[[.042,.08],[.07,.135],[.1,.08]],[[-.06,.2],[-.022,.138],[.012,.2]]]);
    else{ink(c,[[-.07,.142],[-.028,.112],[.028,.112],[.07,.142]],.032);if(!low&&!tr)shape(c,[[.016,.115,1],[.042,.073,1],[.066,.13,1]],'#fff',.025)}
    if(low)sweat(c,-.24,-.06,.03)}}},
  {p:PIN.button,x:hurt?.05:0,y:hit?-.27:-.19+br*.012,r:hurt?.5:hit?-.35:wave(now,1500,e.id+1)*.12},
  ...(low?[{p:once('thread',()=>part([[0,0],[-.05,.08],[.0,.14],[-.07,.17],[-.06,.23],[-.13,.21]],{open:1,thick:.022,w:.025,fill:PAL.red})),x:-.27,y:.17,r:wave(now,750,1)*.1}]:[])]}}

/* ---- Eraser Shark: a worn pink-and-blue rubber with dopey teeth. Drawn facing right. ---- */
const SH={tail:part([[.08,-.08],[-.08,-.17],[-.22,-.31],[-.31,-.33,1],[-.27,-.18],[-.19,0,1],[-.28,.2,1],[-.2,.23],[-.05,.13],[.08,.11]],{fill:PAL.sky,dark:PAL.skyD,marks:[{pts:[[-.08,-.07],[-.2,-.2]]},{pts:[[-.08,.06],[-.18,.14]]}]}),
 dorsal:part([[-.2,.06],[-.12,-.14],[-.01,-.27],[.11,-.3,1],[.1,-.15],[.19,.06]],{fill:PAL.sky,dark:PAL.skyD,marks:[{pts:[[.0,-.19],[-.06,-.05]],col:'#fff',w:.028}]}),
 back:part([[-.68,-.17],[-.64,-.215],[-.3,-.245],[.1,-.245,1],[-.1,.3,1],[-.38,.31],[-.58,.29],[-.63,.24]],{fill:PAL.sky,dark:PAL.skyD,sh:[-.04,-.075],marks:[
  {pts:[[-.63,-.17],[-.3,-.195],[.03,-.195]],col:'#fff',w:.028},{pts:[[-.36,-.12,1],[-.325,-.035,1],[-.235,-.03,1],[-.305,.025,1],[-.28,.115,1],[-.36,.06,1],[-.44,.115,1],[-.415,.025,1],[-.485,-.03,1],[-.395,-.035,1]],fill:'#fff'},{pts:[[-.53,.18],[-.46,.16],[-.39,.19],[-.32,.17],[-.25,.19]],col:'#fff',w:.026},...[[-.5,-.02],[-.33,.14],[-.2,-.08],[-.46,.19],[-.28,.03]].map(([x,y])=>({pts:oval(.011,.009,5,x,y),fill:PAL.skyD}))]}),
 front:part([[.08,-.245,1],[.4,-.29],[.68,-.26],[.86,-.17],[.97,-.02],[.96,.12],[.86,.23],[.64,.3],[.3,.31],[-.12,.3,1]],{fill:PAL.pink,dark:PAL.pinkD,sh:[-.045,-.075],marks:[
  {pts:[[.84,-.21],[.92,-.11],[.9,-.05],[.96,0],[.91,.05],[1,.09],[1,-.21]],fill:PAL.grey},{pts:[[.89,-.075],[.93,-.035]],col:PAL.greyD,w:.02},{pts:[[.855,-.12],[.875,-.1]],col:PAL.greyD,w:.02},
  {pts:[[.14,-.195],[.4,-.235],[.66,-.215]],col:'#fff',w:.028},{pts:[[.1,-.06],[.07,.02],[.09,.09]]},{pts:[[.17,-.05],[.14,.03],[.16,.1]]},
  ...[[.02,.18],[.2,.2],[.3,-.06],[.1,-.14]].map(([x,y])=>({pts:oval(.012,.01,5,x,y),fill:PAL.pinkD}))]}),
 pec:part([[-.03,-.05],[.15,-.02],[.07,.09],[-.09,.18],[-.18,.16],[-.09,.05]],{fill:PAL.pink,dark:PAL.pinkD,marks:[{pts:[[.04,.02],[-.07,.11]],w:.018}]}),
 crumb:part([[-.052,.006],[-.03,-.038],[.012,-.022],[.042,-.042],[.056,.006],[.022,.04],[-.028,.034]],{fill:PAL.pink,dark:PAL.pinkD,w:.022,sh:[-.012,-.014],marks:[{pts:[[-.022,.006],[0,-.008],[.02,.008]],w:.012}]})};
function shark(e,now,o){const w=e.wind||0,hit=e.hit,hurt=e.hurt,tr=e.trap,low=e.low,f=e.face||1,lk=o.look||[0,0],sw=wave(now,e.angry?500:750,e.id),mood=e.blink?'closed':0;
 return{sx:f,parts:[
  ...(hurt||hit?[0,1,2,3,4].map(k=>({p:SH.crumb,x:-.66+k*.37+wave(now,500,k*2)*.02,y:-.4-Math.sin(k*2.1)*.07,r:k*1.7,sx:2})):[]),
  {p:SH.tail,x:-.66,y:.03,r:hit?-.55:sw*.2+w*.28},
  {p:SH.dorsal,x:-.17,y:-.22,r:hit?.18:-.04+sw*.05-w*.14},
  {p:SH.back,draw:c=>{if(low)ink(c,[[-.45,-.24,1],[-.4,-.12,1],[-.47,-.06,1],[-.4,.05,1]],.025)}},
  {p:SH.front,draw:c=>{
   const lx=lk[0]*f,ly=lk[1],drop=w*.17;
   if(hurt)dot(c,.63,.15,.07,'#6b1f26',.03,.085);
   else if(hit){ // CHOMP: the jaws are clamped on a mouthful of your page
    shape(c,[[.28,.03,1],[.6,.0],[.95,-.04,1],[.91,.18],[.7,.29],[.43,.24]],'#fff',.036);
    ink(c,[[.3,.08,1],[.39,.2,1],[.48,.06,1],[.57,.22,1],[.66,.04,1],[.75,.21,1],[.83,.02,1],[.9,.13,1]],.032);
    for(const[a,b]of[[[1.02,-.14],[1.13,-.23]],[[1.06,.04],[1.19,.04]],[[1.01,.2],[1.11,.3]]])ink(c,[a,b],.036)}
   else if(tr||low){ink(c,[[.38,.15],[.48,.11],[.6,.15],[.72,.11],[.86,.12]],.032);shape(c,[[.52,.125,1],[.6,.15,1],[.585,.215],[.525,.205]],'#fff',.025)}
   else maw(c,[[.33,.055],[.5,.095],[.72,.085],[.93,.01-drop*.3],[.89,.13+drop*.5],[.75,.23+drop],[.55,.25+drop],[.4,.17+drop*.6]],
    [[[.52,.07],[.635,.075],[.625,.175],[.535,.17]],[[.655,.075],[.765,.06],[.775,.155],[.67,.17]],...(w?[[[.79,.04],[.85,.11],[.89,.0]],[[.41,.08],[.44,.14],[.49,.09]]]:[]),[[.48,.3+drop],[.525,.19+drop],[.585,.3+drop]]],
    [[.55,.24+drop],[.68,.17+drop],[.85,.2+drop],[.7,.33+drop]]);
   if(hurt){eye(c,.39,-.14,.12,{mood:'x'});eye(c,.68,-.12,.095,{mood:'x'})}
   else{const L=(x,y,r,px,py,s)=>eye(c,x,y,r,{look:tr?[0,-1]:w||hit?[lx,ly]:[px+lx*.3,py+ly*.3],skin:PAL.pink,mood,pr:w?.3:hit?.34:.5,lid:hit?.34:e.angry?.34:tr?.1:0,brow:e.angry||hit?-s*.45:0});
    L(.4,-.14,.128,.55,.25,-1);L(.68,-.12,.096,-.5,-.35,1);
    if(low){worry(c,.54,-.295,.04,.11,.032);sweat(c,.2,-.14,.038)}}}},
  {p:SH.pec,x:.14,y:.22,r:hit?.7:wave(now,750,e.id+2)*.3}].map(q=>{const x=(q.x||0)-w*.05,y=q.y||0,a=-w*.11,cs=Math.cos(a),sn=Math.sin(a);return{...q,x:x*cs-y*sn,y:x*sn+y*cs,r:(q.r||0)+a}})}}

/* ---- Mugsy: a shy hermit crab renting a chipped mug. ---- */
const OR={fill:PAL.orange,dark:PAL.orangeD};
const claw=[[-.07,.075],[-.115,-.005],[-.105,-.095],[-.065,-.145,1],[-.008,-.05,1],[.065,-.135,1],[.108,-.07],[.095,.025],[.04,.085]];
const MUG={handle:part([[.26,.11],[.42,.09],[.49,.19],[.43,.31],[.24,.33]],{open:1,thick:.085,w:.03,fill:PAL.sky}),
 rim:part([...arc(.345,.165,180,200,2),[-.325,-.056,1],[-.24,-.05,1],[-.275,-.09,1],[-.215,-.094,1],[-.235,-.121,1],...arc(.345,.165,232,360,8),[.345,.01,1],[-.345,.01,1]],{fill:PAL.sky,dark:PAL.skyD,sh:[-.02,-.03],marks:[{pts:[[-.34,-.04,1],[-.22,-.03,1],[-.19,-.1,1],[-.23,-.14,1],[-.232,-.112,1],[-.2,-.085,1],[-.26,-.08,1],[-.222,-.04,1],[-.33,-.03,1]],fill:PAL.cream}]}),
 hole:part(oval(.275,.092,14),{fill:PAL.ink,dark:PAL.ink,w:.028}),
 wall:part([[-.345,0,1],...arc(.275,.092,180,0,10),[.345,0,1],[.335,.19],[.315,.38],[.24,.455],[0,.475],[-.24,.455],[-.315,.38],[-.338,.14]],{fill:PAL.sky,dark:PAL.skyD,sh:[-.065,-.012],marks:[
  {pts:[[-.4,.27],[0,.33],[.4,.27],[.4,.38],[0,.44],[-.4,.38]],fill:PAL.cream},
  {pts:[[-.33,.06],[-.25,.12],[-.27,.17],[-.19,.21],[-.2,.25],[-.155,.29]],w:.028},
  {pts:[[.02,.405],[-.025,.365],[-.028,.33],[-.005,.315],[.02,.335],[.045,.315],[.068,.33],[.065,.365]],fill:PAL.red},
  {pts:[[.285,.1],[.282,.19],[.272,.26]],col:'#fff',w:.032}]}),
 head:part([[-.2,.14],[-.215,-.02],[-.16,-.12],[-.05,-.155],[.05,-.155],[.16,-.12],[.215,-.02],[.2,.14]],{...OR,marks:[{pts:oval(.022,.014,6,-.14,-.03),fill:PAL.red},{pts:oval(.022,.014,6,.14,-.03),fill:PAL.red},{pts:[[-.03,-.125],[0,-.105],[.03,-.125]],w:.025}]}),
 stalk:part([[0,.06],[0,-.1]],{open:1,thick:.05,w:.028,fill:PAL.orange}),
 bulb:part(oval(.11,.113,11),{...OR,w:.028}),
 clawL:part(claw,{...OR,w:.028,sh:[-.022,-.028],marks:[{pts:[[-.06,-.03],[-.045,-.07]],col:PAL.cream,w:.026}]}),clawR:part(flip(claw),{...OR,w:.028,sh:[-.022,-.028]}),
 shut:part([[-.1,.08],[-.14,-.02],[-.115,-.11],[-.06,-.185,1],[0,-.07,1],[.06,-.185,1],[.115,-.11],[.135,-.02],[.1,.07],[0,.095]],{...OR,w:.03,sh:[-.024,-.03],marks:[{pts:[[0,-.07],[0,-.01]],w:.028},{pts:[[-.09,-.035],[-.075,-.09]],col:PAL.cream,w:.03}]}),
 feeler:part([[0,0],[.06,-.1],[.13,-.12],[.17,-.07]],{open:1,thick:.02,w:.025,fill:PAL.red})};
function mug(e,now,o){const w=e.wind||0,hit=e.hit,hurt=e.hurt,tr=e.trap,low=e.low,hide=e.hide,lk=o.look||[0,0],br=wave(now,1500,e.id),q=hit?0:wave(now,750,e.id),mood=e.blink?'closed':0,
 up=hit?-.03:w*.06+(settings.calm?0:br*.014)-(tr?.03:0),x0=-.04,rock=wave(now,1500,e.id+1)*(hide?.012:.03);
 const crab=hide?[]:[
  ...[-1,1].map(s=>({p:MUG.feeler,x:x0+s*.13,y:-.1-up,sx:s,sy:1,r:wave(now,500,s+e.id)*.25-.1})),
  ...[-1,1].map(s=>({p:MUG.stalk,x:x0+s*.1,y:-.2-up-s*q*.03,r:s*(.12+(low?.25:0))+q*.2})),
  {p:MUG.head,x:x0,y:-.08-up,draw:c=>{
   if(hurt)dot(c,0,0,.034,'#6b1f26',.025,.04);
   else if(w||hit){const k=hit?1.3:1;maw(c,[[-.07*k,-.02],[0,-.04*k],[.07*k,-.02],[.048*k,.05*k],[0,.068*k],[-.048*k,.05*k]],[[[-.05,-.05],[-.025,.005],[0,-.05]],[[0,-.05],[.025,.005],[.05,-.05]]])}
   else if(tr||low)ink(c,[[-.045,.012],[-.015,-.008],[.015,.012],[.045,-.006]],.028);
   else{ink(c,[[-.055,-.018],[0,.02],[.055,-.018]],.03);shape(c,[[-.028,.006,1],[.002,.01,1],[-.012,.038,1]],'#fff',.025)}}},
  ...[-1,1].map(s=>({p:MUG.bulb,x:x0+s*(.118+(low?.04:0))+q*.045,y:-.325-up+(low?.035:0)-s*q*.045,draw:c=>{
   eye(c,0,0,.1,{look:tr?[.9,.3]:hit?[0,.6]:lk,skin:PAL.orange,mood:hurt?'x':mood,pr:w||hit?.34:.56,lid:e.angry?.36:tr?.45:w?.1:0,brow:e.angry||hit?-s*.45:0});
   if(low&&!hurt)ink(c,[[s*-.02,-.15],[s*.09,-.1]],.032)}}))];
 const claws=hit?[-1,1].map(s=>({p:MUG.shut,x:x0+s*.315,y:.01,r:s*2.55,sx:1.08,draw:c=>{for(const[a,b]of[[[-.06,-.21],[-.09,-.28]],[[.0,-.22],[.0,-.3]],[[.06,-.21],[.09,-.28]]])ink(c,[a,b],.028)}}))
  :hide?[]:[{p:MUG.clawL,x:x0-.19-w*.09,y:.095-w*.2+q*.03,r:-.18-w*.4+q*.2},{p:MUG.clawR,x:x0+.22+w*.07,y:.11-w*.2-q*.03,r:.18+w*.4+q*.2}];
 const parts=[
  {p:MUG.handle},{p:MUG.rim,x:x0},
  {p:MUG.hole,x:x0,draw:c=>{if(!hide)return;
   const d=tr?.02:wave(now,1500,e.id*2)*.025;
   for(const s of[-1,1]){const x=s*.085+d;
    if(hurt){ink(c,[[x-.04,-.03],[x+.04,.04]],.032,PAL.yellow);ink(c,[[x+.04,-.03],[x-.04,.04]],.032,PAL.yellow)}
    else if(mood)ink(c,[[x-.045,.012],[x,.026],[x+.045,.012]],.028,PAL.yellow);
    else{dot(c,x,.008,.06,PAL.yellow,0,.066);c.save();c.beginPath();c.rect(x-.07,-.06,.14,.14);c.clip();dot(c,x+(lk[0]||0)*.015,.018,.024,PAL.ink,0,.036);c.restore();dot(c,x-.018,-.008,.013,'#fff');
     if(e.angry||w||hit)shape(c,[[x-.08,-.08,1],[x+.08,-.08,1],[x+.08,-.015-s*.03,1],[x-.08,-.015+s*.03,1]],PAL.ink,0)}}}},
  ...crab,
  {p:MUG.wall,x:x0,draw:c=>{ink(c,arc(.315,.155,148,12,9),.025);ink(c,arc(.298,.126,112,58,4),.025,'#fff');if(low){ink(c,[[.13,.115],[.1,.19],[.15,.22],[.11,.31],[.14,.35]],.028);ink(c,[[.1,.19],[.06,.2]],.025)}}},
  ...claws];
 // the whole mug rocks on its base
 const py=.47;return{sx:1,parts:parts.map(a=>{const x=a.x||0,y=(a.y||0)-py,cs=Math.cos(rock),sn=Math.sin(rock);return{...a,x:x*cs-y*sn,y:py+x*sn+y*cs,r:(a.r||0)+rock}})}}

/* ---- Zigzeel: three squares of fat split-pin lightning with an underbite. Drawn facing right. ---- */
const EEL={fill:PAL.sky,dark:PAL.skyD},JL=.38,TX=-1.24,HK=1.33;
const big=pts=>pts.map(p=>[p[0]*HK,p[1]*HK,p[2]]);
const SEG=[0,1,2,3,4].map(i=>{const a=.135+i*.019,b=a+.019,m=(a+b)/2,L=JL;
 return part([[0,-a],[L*.3,-m],[L*.48,-m-.085,1],[L*.66,-m,1],[L,-b],[L+b*.55,0],[L,b],[L*.5,m],[0,a],[-a*.55,0]],{...EEL,sh:[-.02,-.075],marks:i%2?[{pts:[[L*.1,-a*.55],[L*.32,-m*.68]],col:'#fff',w:.034}]
  :[{pts:[[.5,-.9],[.9,-.9],[.68,-.18],[.95,-.18],[.22,.95],[.45,.12],[.12,.12]].map(([x,y])=>[x*L,y*m,1]),fill:PAL.yellow}]})});
const HEAD=part(big([[-.11,-.11],[0,-.19],[.16,-.22],[.34,-.19],[.45,-.11],[.46,-.02,1],[.22,.02],[.1,.07],[.0,.15],[-.11,.11]]),{...EEL,marks:[{pts:oval(.018,.018,6,.385*HK,-.11*HK),fill:PAL.ink}]});
const JAW=part(big([[0,-.01],[.16,-.02],[.34,-.04],[.49,-.075,1],[.51,.02],[.42,.11],[.24,.165],[.05,.15],[-.05,.07]]),{...EEL,marks:[{pts:big([[-.1,.07],[.2,.085],[.6,0],[.6,.3],[-.1,.3]]),fill:PAL.cream}]});
const MOUTH=part(big([[0,-.03],[.2,-.06],[.36,-.04],[.3,.06],[.1,.1]]),{fill:'#6b1f26',dark:'#6b1f26',w:.02});
const BUMP=[part(oval(.14,.145,12),{...EEL,w:.032}),part(oval(.115,.12,11),{...EEL,w:.032})];
const BOLT=[[0,-.055],[-.11,-.2,1],[-.07,-.075,1],[-.2,-.1,1],[-.075,.14,1],[-.075,.02,1],[.03,.06]];
const TAIL=part(BOLT,{fill:PAL.yellow,dark:PAL.yellowD}),TAILLOW=part(BOLT,{fill:PAL.grey,dark:PAL.greyD});
const ZAP=part([[.01,-.09,1],[.05,-.085,1],[.01,-.02,1],[.05,-.02,1],[-.045,.095,1],[-.012,.008,1],[-.048,.006,1]],{fill:PAL.yellow,dark:PAL.yellowD,w:.016,sh:[-.012,0]});
function eel(e,now,o){const w=e.wind||0,hit=e.hit,hurt=e.hurt,tr=e.trap,low=e.low,f=e.face||1,lk=o.look||[0,0],mood=hurt?'x':e.blink?'closed':0,
 A=tr?.05:.14+w*.055+(e.angry?.025:0)+(hit?.045:0),
 J=[0,1,2,3,4,5].map(i=>[TX+i*JL+(5-i)*w*.02,.03+(i%2?-1:1)*(hit?-1:1)*A*(i==5?.3:1)+wave(now,e.angry?750:1500,-i*1.15+e.id)*(tr?.012:hit?.02:.048)]);
 const ang=i=>Math.atan2(J[i+1][1]-J[i][1],J[i+1][0]-J[i][0]),len=i=>Math.hypot(J[i+1][0]-J[i][0],J[i+1][1]-J[i][1]),
 hx=J[5][0]+(hit?.08:-w*.08),hy=J[5][1]+(hit?.07:-w*.06),hr=hit?.17:wave(now,1500,e.id+1)*.06-w*.3,
 P=(x,y)=>[hx+x*Math.cos(hr)-y*Math.sin(hr),hy+x*Math.sin(hr)+y*Math.cos(hr)],open=hit?.5:hurt?.34:w*.4+(low||tr?0:Math.max(0,wave(now,1500,e.id))*.08);
 const on=(p,x,y,r=0,extra)=>{const[X,Y]=P(x*HK,y*HK);return{p,x:X,y:Y,r:hr+r,...extra}};
 const look=(dx,dy)=>tr?[-.8,.3]:w||hit?[lk[0]*f,lk[1]]:[lk[0]*f*.5+dx,lk[1]*.5+dy];
 return{sx:f,parts:[
  {p:low?TAILLOW:TAIL,x:J[0][0],y:J[0][1],sx:1.6,sy:1.6,r:ang(0)+(hit?-.5:wave(now,500,e.id)*.3)+(low?-.5:0)},
  ...SEG.map((p,i)=>({p,x:J[i][0],y:J[i][1],r:ang(i),sx:len(i)/JL,sy:1})),
  on(MOUTH,.1,.03,0,{sx:1,sy:.8+open*2.4}),
  on(HEAD,0,0),
  on(BUMP[0],.07,-.215,0,{draw:c=>{eye(c,0,0,.13,{look:look(.35,.4),skin:PAL.sky,mood,pr:w||hit?.28:.5,lid:e.angry?.4:tr?.45:0,brow:e.angry||hit?.45:0});if(low&&!hurt)ink(c,[[-.12,-.14],[.04,-.2]],.036)}}),
  on(BUMP[1],.29,-.19,0,{draw:c=>{eye(c,0,0,.104,{look:look(-.4,-.3),skin:PAL.sky,mood,pr:w||hit?.3:.52,lid:e.angry?.4:tr?.45:0,brow:e.angry||hit?-.45:0});if(low&&!hurt)ink(c,[[-.04,-.165],[.11,-.1]],.034)}}),
  on(JAW,.06,.055,open,{draw:c=>{shape(c,big([[.23,-.01,1],[.29,-.165,1],[.355,-.03,1]]),'#fff',.028);shape(c,big([[.37,-.035,1],[.45,-.175,1],[.48,-.06,1]]),'#fff',.028);ink(c,big([[.16,.07],[.3,.06],[.42,.025]]),.025,PAL.skyD)}}),
  ...(low?[on({...once('eelsweat',()=>part([[0,-.07,1],[.032,-.012],[.028,.025],[0,.042],[-.028,.025],[-.032,-.012]],{fill:'#fff',dark:PAL.mint,w:.025}))},-.1,-.22)]:[]),
  // sparks: a few while charging, all along the body on the strike
  ...(hit?[[-1.04,-.42,-.3],[-.7,.46,.5],[-.3,-.45,.2],[.06,.46,-.4],[.42,-.46,.4],[1,.5,-.2]]:w||e.angry?[[-.9,-.4,-.3],[-.2,.45,.6],[.4,-.45,.2]]:[]).map(([x,y,r],k)=>({p:ZAP,x,y:y+wave(now,375,k*2)*.025,r:r+wave(now,375,k)*.25,sx:(hit?2.4:1.5+w*.5)+wave(now,500,k*3)*.2}))]}}

/* ---- The Big Spill: an octopus the size of an accident. Arms: 0 top left, 1 top right, 2 bottom left, 3 bottom right. ---- */
const ARMS=[[[-.2,.02],[-.52,.07],[-.76,-.1],[-.86,-.37],[-.83,-.63],[-.69,-.77],[-.55,-.72],[-.57,-.6]],
 [[.2,.02],[.52,.07],[.76,-.1],[.86,-.37],[.83,-.63],[.69,-.77],[.55,-.72],[.57,-.6]],
 [[-.2,.22],[-.42,.4],[-.65,.5],[-.84,.46],[-.91,.31],[-.85,.2],[-.75,.23]],
 [[.2,.22],[.42,.4],[.65,.5],[.84,.46],[.91,.31],[.85,.2],[.75,.23]]],SIDE=[1,-1,-1,1];
// the strike: all four slap the floor
const mirror=a=>a.map(([x,y])=>[-x,y]),SLAPT=[[.2,.02],[.48,-.14],[.74,-.1],[.9,.1],[.93,.36],[.95,.56],[1.08,.62]],SLAPB=[[.2,.22],[.34,.45],[.46,.63],[.63,.73],[.83,.75],[1,.68]],SLAP=[mirror(SLAPT),SLAPT,mirror(SLAPB),SLAPB];
const nrm=(s,i)=>{const a=s[Math.max(0,i-1)],b=s[Math.min(s.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l]};
function tentacle(k,fr,lift,cut,hit){return once(`arm${k}.${fr}.${lift}.${cut}.${hit}`,()=>{const from=(hit?SLAP:ARMS)[k],n=from.length,
 S=from.slice(0,cut?3:n).map(([x,y],i)=>{const u=i/(n-1),q=settings.calm?0:Math.sin(fr/LOOP*TAU+k*1.7-i*.7);return[x+q*.038*u*(k%2?1:-1),y+q*.045*u-lift*u*.24]}),
 W=S.map((_,i)=>.138-i*.108/(n-1)),L=S.map((p,i)=>{const m=nrm(S,i);return[p[0]+m[0]*W[i],p[1]+m[1]*W[i],cut&&i==2?1:0]}),R=S.map((p,i)=>{const m=nrm(S,i);return[p[0]-m[0]*W[i],p[1]-m[1]*W[i],cut&&i==2?1:0]});
 const e=S[S.length-1],b=S[S.length-2],d=Math.hypot(e[0]-b[0],e[1]-b[1]),tip=cut?[]:[[e[0]+(e[0]-b[0])/d*.035,e[1]+(e[1]-b[1])/d*.035]];
 const marks=S.map((p,i)=>{const m=nrm(S,i),s=SIDE[k],r=W[i]*.33;return i&&i<S.length-(cut?1:0)?{pts:oval(r,r,7,p[0]+m[0]*s*W[i]*.46,p[1]+m[1]*s*W[i]*.46),fill:PAL.pink}:0}).filter(Boolean);
 return{p:part([...L,...tip,...R.reverse()],{...INK,sh:[-.035,-.045],marks}),end:S[S.length-1],dir:Math.atan2(e[1]-b[1],e[0]-b[0])}})}
const WRAP=part([[-.062,-.12],[.025,-.128],[.078,-.1],[.092,0],[.075,.1],[.02,.128],[-.062,.12],[-.075,0]],{fill:'#fff',dark:PAL.grey,w:.03,marks:[
 {pts:[[-.07,-.075],[.08,-.01]],w:.018,col:PAL.greyD},{pts:[[-.075,.01],[.08,.075]],w:.018,col:PAL.greyD},{pts:[[-.07,.065],[.05,-.085]],w:.018,col:PAL.greyD},{pts:oval(.026,.03,7,.045,.025),fill:PAL.red}]});
const BOSS={puddle:part([[-.8,.76],[-.68,.65],[-.45,.64],[-.28,.55],[.1,.6],[.45,.55],[.66,.66],[.86,.74],[.74,.84],[.57,.83],[.5,.96],[.4,.96],[.34,.86],[.05,.9],[-.25,.86],[-.34,.97],[-.46,.96],[-.52,.85],[-.72,.86]],{...INK,marks:[{pts:[[-.66,.74],[-.55,.7],[-.42,.7]],col:'#fff',w:.028},{pts:[[.6,.72],[.71,.76]],col:'#fff',w:.028}]}),
 head:part([[0,-.68],[.23,-.645],[.39,-.52],[.45,-.31],[.42,-.08],[.47,.1],[.42,.27],[.31,.3],[.27,.42],[.19,.43],[.14,.33],[-.02,.36],[-.16,.33],[-.22,.46],[-.3,.45],[-.33,.31],[-.45,.24],[-.47,.08],[-.42,-.09],[-.45,-.31],[-.39,-.52],[-.23,-.645]],{...INK,sh:[-.075,-.085],marks:[
  {pts:[[-.37,-.33],[-.33,-.47],[-.22,-.56],[-.19,-.53],[-.28,-.45],[-.32,-.31]],fill:'#fff'},{pts:oval(.028,.032,7,-.375,-.25),fill:'#fff'},{pts:[[.3,-.5],[.34,-.45]],col:'#fff',w:.03}]}),
 cap:part([[-.15,-.052,1],[-.08,-.095],[.08,-.095],[.15,-.052,1],[.153,.062],[.08,.092],[-.08,.092],[-.153,.062]],{fill:PAL.gold,dark:PAL.goldD,marks:[{pts:oval(.148,.042,10,0,-.053),fill:PAL.yellow},{pts:[[-.148,-.05],[-.07,-.014],[.07,-.014],[.148,-.05]],w:.024},...[-.1,-.05,0,.05,.1].map(x=>({pts:[[x,0],[x,.068]],w:.02,col:PAL.goldD}))]}),
 bottle:part([[-.38,-.095],[-.3,-.1],[-.3,-.075],[-.22,-.09],[-.13,-.17],[.0,-.19],[.36,-.185],[.43,-.13],[.44,.12],[.37,.175],[0,.18],[-.13,.155],[-.22,.075],[-.3,.06],[-.3,.085],[-.38,.08],[-.395,0]],{fill:PAL.mint,dark:PAL.mintD,marks:[
  {pts:[[-.45,-.075],[-.2,-.1],[0,-.082],[.2,-.098],[.5,-.085],[.5,-.3],[-.45,-.3]],fill:PAL.cream},{pts:[[-.45,.13],[0,.115],[.5,.12],[.5,.3],[-.45,.3]],fill:PAL.cream},{pts:[[-.3,-.075],[-.3,.06]],w:.02},{pts:[[-.1,-.12],[.1,-.14],[.24,-.135]],col:'#fff',w:.036},{pts:[[.3,-.135],[.33,-.132]],col:'#fff',w:.036}]}),
 label:part([[-.12,-.1],[.14,-.11],[.15,.09],[-.11,.1]].map(p=>[...p,1]),{fill:PAL.cream,dark:PAL.yellow,w:.026,sh:[-.02,-.025],marks:[{pts:[[.015,-.06,1],[.055,.005],[.05,.045],[.015,.062],[-.02,.045],[-.025,.005]],fill:BLUE},{pts:[[-.001,.02],[.003,.036]],col:'#fff',w:.018}]})};
function boss_spill(e,now,o){const w=e.wind||0,hit=e.hit,hurt=e.hurt,tr=e.trap,low=e.low,lk=o.look||[0,0],arms=e.arms||[1,1,1,1],left=arms.filter(Boolean).length,
 fr=settings.calm?0:Math.floor(now/FRAME+.01)%LOOP,br=wave(now,1500,0),mood=e.blink?'closed':0,hy=br*.016-w*.02+(hit?.05:0),sad=low||left<2;
 const limbs=[0,1,2,3].flatMap(k=>{const cut=!arms[k],t=tentacle(k,fr,w,cut?1:0,hit);return cut?[{p:t.p},{p:WRAP,x:t.end[0],y:t.end[1],r:t.dir}]:[{p:t.p}]});
 return{sx:1,parts:[
  {p:BOSS.puddle},
  // drops thrown up where the arms land
  ...(hit?[[-1.1,.4,-.7],[1.1,.4,.7],[-.62,.52,-.35],[.62,.52,.35]].map(([x,y,r])=>({p:BL.drop,x,y,r,sx:1.7})):[]),
  ...limbs,
  {p:BOSS.head,y:hy,sx:1+br*.012,sy:1-br*.012,draw:c=>{
   const ex=.175,ey=-.27,r=.122;
   for(const s of[-1,1])dot(c,s*.31,-.09,.065+w*.02,PAL.pinkD,0,.042+w*.015);
   if(hurt)for(const s of[-1,1])xeye(c,s*ex,ey,r);
   else{for(const s of[-1,1]){
     ink(c,arc(r*1.22,r*1.25,205,335,5,s*ex,ey),.04,PAL.lilac);
     eye(c,s*ex,ey,r,{look:tr?[s*-.9,0]:hit?[0,.4]:lk,iris:PAL.gold,skin:PAL.lilacD,mood,pr:hit?.3:w||e.angry?.32:.52,lid:e.angry?.38:sad?.08:w?.18:tr?.5:hit?0:.16,brow:e.angry||hit?-s*.45:sad?s*.35:-s*.08});
     for(const[a,l]of[[-52,.075],[-30,.085],[-8,.07]]){const d=s<0?180-a:a,q=at(d,r*1.04,s*ex,ey);ink(c,[q,at(d,r*1.04+l,s*ex,ey),at(d-12*s,r*1.1+l,s*ex,ey)],.028)}}
    if(sad){worry(c,0,-.46,.08,.15,.045);sweat(c,.37,-.37,.05)}
    else if(e.angry||hit)for(const s of[-1,1])ink(c,[[s*.31,-.48],[s*.07,-.415]],.05)}
   const my=-.03;
   if(hurt)ink(c,[[-.11,my+.02],[-.055,my-.025],[0,my+.02],[.055,my-.025],[.11,my+.02]],.038);
   else if(w||hit){const q=hit?1.3:.7+w*.3;maw(c,arc(.125*q,.11*q,0,330,11,0,my+.035),[[[-.09,my-.1],[-.05,my-.005],[-.015,my-.1]],[[.015,my-.1],[.05,my-.005],[.09,my-.1]]],[[-.09,my+.14],[0,my+.07],[.09,my+.14],[0,my+.21]]);ink(c,arc(.14*q,.125*q,0,360,12,0,my+.035),.028,PAL.red)}
   else if(sad||tr){ink(c,[[-.09,my+.045],[0,my-.005],[.09,my+.045]],.05,PAL.red);ink(c,[[-.09,my+.045],[0,my-.005],[.09,my+.045]],.025)}
   else{shape(c,[[-.11,my],[-.055,my-.045],[0,my-.02],[.055,my-.045],[.11,my],[.055,my+.05],[0,my+.062],[-.055,my+.05]],PAL.red,.026);ink(c,[[-.11,my],[-.04,my+.012],[0,my+.004],[.04,my+.012],[.11,my]],.025);ink(c,[[-.06,my+.033],[-.03,my+.042]],.025,'#fff')}
   dot(c,.185,my-.005,.016,PAL.ink);
   // monocle: pops off when hit, swings on the slap, cracks when she is nearly beaten
   const mx=hurt?.34:hit?ex+.07:ex,mY=hurt?-.06:hit?ey+.11:ey,R=.155,chain=[[mx+R*.7,mY+R*.7],[mx+.17,mY+.27],[.24,.12],[.17,.22]];
   ink(c,chain,.032);ink(c,chain,.016,PAL.gold);
   dot(c,mx,mY,R,0,.05);c.strokeStyle=PAL.gold;c.lineWidth=.028;c.stroke();
   ink(c,arc(R*.72,R*.72,200,245,3,mx,mY),.025,'#fff');
   if(low)ink(c,[[mx+R*.9,mY-R*.35],[mx+R*.35,mY-.02],[mx+R*.45,mY+R*.3],[mx,mY+R*.55]],.025)}},
  {p:BOSS.cap,x:hit?-.2:-.13,y:hit?-.79:hy-.69+wave(now,750,1)*.012,r:hurt?-.75:hit?-.6:-.27},
  {p:BOSS.bottle,x:.06,y:.72,r:-.07},
  {p:BOSS.label,x:.24,y:.71,r:-.07},
  ...(w>.75?[[-.3,.5,1],[.36,.47,.75],[-.55,.66,.65]].map(([x,y,s],k)=>{const q=(turn(now)*2+k*.33)%1;return{p:BL.drop,x,y:y-q*.14,sx:s*(Math.sin(q*3.1416)*1.5+.15)}}):[])]}}
export const CREW_B={puffer,nurse,blot,urchin,shark,mug,eel,boss_spill};
