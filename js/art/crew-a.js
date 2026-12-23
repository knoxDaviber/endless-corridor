// Crew A: Bubble Ghost, Jellyfringe, Toothy Basher and the first three bosses.
import {PAL} from './palette.js';
import {part,oval,flip,eye,ink,maw,wave,FRAME,LOOP} from './puppet.js';
import {settings} from '../state.js';
const TAU=6.2832,MOUTH='#6b1f26';
const dot=(c,x,y,rx,col,ry=rx,r=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,r,0,TAU);c.fill()};
// outline around a centre line, w0 wide at the root and w1 at the tip: limbs, tentacles, curls
function tube(line,w0,w1=w0){const L=[],R=[],n=line.length;line.forEach((p,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,w=w0+(w1-w0)*i/(n-1),nx=-dy/d*w,ny=dx/d*w;L.push([p[0]+nx,p[1]+ny]);R.push([p[0]-nx,p[1]-ny])});
 const z=line[n-1],y=line[n-2],d=Math.hypot(z[0]-y[0],z[1]-y[1])||1;return[...L,[z[0]+(z[0]-y[0])/d*w1,z[1]+(z[1]-y[1])/d*w1],...R.reverse()]}
// cloud outline: n bumps round an ellipse
function fluff(x,y,rx,ry,n,d=.2){const o=[];for(let i=0;i<n;i++)[0,.2,.5,.8].forEach((f,j)=>{const a=(i+f)/n*TAU,k=j?(j==2?1+d*.45:1+d*.15):1-d;o.push([x+rx*k*Math.cos(a),y+ry*k*Math.sin(a),j?0:1])});return o}
// ">" and "<": squeezed shut, the trapped face
const squint=(c,x,y,r,side,w=.032)=>ink(c,[[x-r*.7*side,y-r*.65,1],[x+r*.65*side,y,1],[x-r*.7*side,y+r*.65,1]],w);
const wobbly=(c,x,y,k,w=.028)=>ink(c,[[x-k,y],[x-k*.5,y-k*.35],[x,y+k*.1],[x+k*.5,y-k*.35],[x+k,y]],w);
const DROP=part([[0,-.075,1],[.042,.0],[.03,.04],[0,.052],[-.03,.04],[-.042,0]],{fill:PAL.sky,dark:PAL.skyD,w:.026,marks:[{pts:[[-.018,.01],[-.012,-.018]],col:'#fff',w:.018}]});
// one mood flag per drawing, strongest first
const mood=e=>e.hurt?'hurt':e.trap?'trap':e.wind?'wind':e.low?'low':e.angry?'mad':'idle';

/* ---- Bubble Ghost: a bath ghost that never quite woke up, with a duck nesting in the bed hair. ---- */
const G_={
 body:part([[0,-.31],[.18,-.28],[.28,-.16],[.3,0],[.32,.12],[.42,.23],[.45,.34],[.37,.41],[.25,.37],[.13,.28],[0,.26],[-.13,.28],[-.25,.37],[-.37,.41],[-.45,.34],[-.42,.23],[-.32,.12],[-.3,0],[-.28,-.16],[-.18,-.28]],{fill:PAL.mint,dark:PAL.mintD,marks:[
  {pts:[[-.6,.3],[-.38,.25],[-.27,.3],[-.15,.21],[0,.23],[.15,.21],[.27,.3],[.38,.25],[.6,.3],[.6,.6],[-.6,.6]],fill:'#fff'},{pts:[[-.24,-.05],[-.22,-.15],[-.15,-.22]],col:'#fff',w:.036}]}),
 hair:part([[-.27,-.15,1],[-.36,-.29,1],[-.23,-.26],[-.26,-.45,1],[-.12,-.35],[-.07,-.52,1],[.02,-.38],[.13,-.5,1],[.13,-.35],[.29,-.42,1],[.23,-.28],[.38,-.24,1],[.27,-.14,1],[.18,-.22],[.11,-.155,1],[.04,-.235],[-.05,-.145,1],[-.11,-.235],[-.19,-.135,1],[-.21,-.2]],{fill:PAL.sky,dark:PAL.skyD,marks:[{pts:[[-.19,-.29],[-.14,-.33]],col:'#fff',w:.026},{pts:[[-.03,-.34],[-.05,-.41]],col:'#fff',w:.026},{pts:[[.07,-.29],[.13,-.33]]},{pts:[[.19,-.23],[.25,-.25]]}]}),
 curl:part(tube([[.07,-.37],[.09,-.52],[.18,-.6],[.26,-.56],[.23,-.49],[.19,-.51]],.024,.01),{fill:PAL.sky,dark:PAL.skyD,w:.028,sh:[-.02,-.02]}),
 duck:part([[-.1,.0],[-.13,-.065,1],[-.065,-.04],[-.025,-.05],[-.03,-.1],[.01,-.14],[.065,-.135],[.09,-.09],[.065,-.05],[.1,-.02],[.09,.035],[.02,.06],[-.06,.045]],{fill:PAL.yellow,dark:PAL.yellowD,w:.028,marks:[{pts:[[-.055,.005],[-.02,.028],[.035,.01]]}]}),
 beak:part([[.075,-.11,1],[.145,-.09],[.14,-.072],[.08,-.062,1]],{fill:PAL.orange,dark:PAL.orangeD,w:.022}),
 hand:part([[-.07,0],[-.045,-.048],[.005,-.056],[.025,-.028],[.062,-.048],[.076,-.012],[.045,.042],[-.015,.058],[-.058,.038]],{fill:PAL.mint,dark:PAL.mintD,w:.03}),
 bub:part(oval(.098,.098,10),{fill:'#fff',dark:PAL.sky,w:.022,sh:[-.02,-.024],marks:[{pts:[[-.056,.004],[-.04,-.04],[0,-.058]],col:PAL.sky,w:.022}]}),
 ring:part([...oval(.64,.62,18),[.64,0]],{open:1,thick:.028,fill:PAL.sky})};
// tall glossy eye with a heavy lid
function tallEye(c,x,y,rx,ry,lid,lk,skin,soft){c.save();c.translate(x+lk[0]*.016,y+lk[1]*.012);dot(c,0,0,rx,PAL.ink,ry);
 const h=-ry+lid*ry*2,hy=Math.max(-ry*.45,h+rx*.55);dot(c,-rx*.22,hy,rx*.42,'#fff');dot(c,rx*.3,ry*.48,rx*.2,'#fff');
 if(lid){c.beginPath();c.ellipse(0,0,rx+.012,ry+.012,0,0,TAU);c.clip();c.fillStyle=skin;c.fillRect(-rx-.03,-ry-.03,rx*2+.06,h+ry+.03);ink(c,soft?[[-rx-.022,h+.034],[0,h-.024],[rx+.022,h+.034]]:[[-rx-.022,h+.016],[0,h-.012],[rx+.022,h+.016]],soft?.022:.03)}c.restore()}
function ghost(e,now,o){const m=mood(e),w=e.wind,lk=o.look,br=wave(now,1500,e.id),sw=wave(now,750,e.id),P=[],ph=(settings.calm?0:now/1500*TAU/4)+.35;
 const orbit=front=>{if(e.bubble)return;for(let i=0;i<4;i++){const a=i*TAU/4+ph,s=Math.sin(a);if((s>0)==front)P.push({p:G_.bub,x:Math.cos(a)*.6,y:.08+s*.24,sx:.82+.24*s})}};
 orbit(false);
 const sx=1+br*.022,sy=1-br*.022,droop=m=='low'?.78:1+(e.bubble?0:.2*w); // hair stays inside the big bubble

 P.push({p:G_.body,sx,sy,draw:c=>{const S=PAL.mint,big=m=='wind'?1:0;
   dot(c,-.205,.075,.058+.012*w,PAL.pink,.033+.012*w);dot(c,.205,.075,.058+.012*w,PAL.pink,.033+.012*w);
   if(m=='hurt'){eye(c,-.115,-.01,.065,{mood:'x'});eye(c,.115,-.01,.065,{mood:'x'});wobbly(c,0,.12,.07)}
   else if(m=='trap'){squint(c,-.115,-.01,.065,1);squint(c,.115,-.01,.065,-1);wobbly(c,0,.12,.065)}
   else{const lid=big?0:m=='low'?.08:m=='mad'?.34:.52+.06*Math.max(0,br),soft=m=='idle';
    tallEye(c,-.115,-.005,.064+.006*big,.098+.012*big,lid,lk,S,soft);tallEye(c,.115,-.005,.064+.006*big,.098+.012*big,lid,lk,S,soft);
    if(soft)for(const s of[-1,1]){ink(c,[[s*.175,.012],[s*.212,.004]],.016);ink(c,[[s*.172,.034],[s*.204,.038]],.016)}
    if(m=='low'){ink(c,[[-.19,-.095],[-.05,-.14]],.03);ink(c,[[.19,-.095],[.05,-.14]],.03);wobbly(c,0,.135,.05)}
    else if(m=='mad'){ink(c,[[-.19,-.13],[-.045,-.07]],.036);ink(c,[[.19,-.13],[.045,-.07]],.036);ink(c,[[-.05,.14],[0,.11],[.05,.14]],.03)}
    else if(big){maw(c,oval(.042+.022*w,.045+.03*w,8,0,.135),[],oval(.035,.03,8,0,.18))}
    else{ink(c,[[-.052,.092],[-.028,.115],[0,.124],[.028,.115],[.052,.092]],.024);
     const r=.036+.032*(.5+.5*br);c.beginPath();c.arc(.06+r*.7,.125+r*.5,r,0,TAU);c.fillStyle='#fff';c.fill();c.strokeStyle=PAL.skyD;c.lineWidth=.018;c.stroke();dot(c,.06+r*.45,.125+r*.2,r*.26,PAL.sky)}}}});
 P.push({p:G_.curl,sx,sy:sy*droop,r:sw*.08+(m=='low'?.45:0)},{p:G_.hair,sx,sy:sy*droop});
 P.push({p:G_.duck,x:-.13,y:-.45*sy*droop+(w?-.05*w:0),r:-.16+br*.09},{p:G_.beak,x:-.13,y:-.45*sy*droop+(w?-.05*w:0),r:-.16+br*.09});
 const out=m=='trap'?.38:m=='wind'?.31+.11*w:.31,lift=m=='wind'?.14*w:0,flail=m=='hurt'?.7:0;
 P.push({p:G_.hand,x:-out,y:.13-lift+br*.012,sx:-1,sy:1,r:.25+sw*.16+flail+w*.9},{p:G_.hand,x:out,y:.13-lift-br*.012,r:-.25-sw*.16-flail-w*.9});
 if(m=='low'||m=='trap')P.push({p:DROP,x:.27,y:-.12,r:.2});
 if(m=='mad')for(const s of[-1,1]){const t=((settings.calm?0:now/750)+(s>0?.5:0))%1;P.push({p:B.puff,x:s*(.34+t*.14),y:-.26-t*.16,sx:.5+Math.sin(t*3.1416)*.7})}
 orbit(true);
 if(e.bubble)P.push({p:G_.ring,y:-.04,sx:1+br*.012,sy:1-br*.012,draw:c=>{c.globalAlpha=.12;dot(c,0,0,.64,PAL.sky,.62);c.globalAlpha=1;c.lineCap='round';c.strokeStyle='#fff';
   c.lineWidth=.062;c.beginPath();c.arc(0,0,.54,3.55,4.35);c.stroke();dot(c,-.53,-.05,.034,'#fff');c.lineWidth=.032;c.beginPath();c.arc(0,0,.55,.45,1.1);c.stroke()}});
 return{parts:P}}

/* ---- Jellyfringe: a jellyfish who is in a band and will not stop mentioning it. ---- */
const TENT=[[PAL.pink,PAL.pinkD],[PAL.lilac,PAL.lilacD]].map(([f,d])=>Array.from({length:LOOP},(_,k)=>{const ph=k/LOOP*TAU,line=Array.from({length:6},(_,i)=>{const t=i/5;return[Math.sin(t*6-ph)*.062*t,t*.33]});return part(tube(line,.044,.019),{fill:f,dark:d,w:.03,sh:[-.022,-.02]})}));
const J={
 bell:part([[0,-.32],[.18,-.28],[.29,-.16],[.32,.0],[.39,.15],[.33,.19,1],[.25,.215],[.165,.17,1],[.085,.22],[0,.175,1],[-.085,.22],[-.165,.17,1],[-.25,.215],[-.33,.19,1],[-.39,.15],[-.32,0],[-.29,-.16],[-.18,-.28]],{fill:PAL.pink,dark:PAL.pinkD,marks:[{pts:[[.24,.02],[.27,.09]],col:'#fff',w:.032},{pts:[[.215,-.06],[.217,-.057]],col:'#fff',w:.036}]}),
 hair:part([[-.25,-.18],[-.31,-.38,1],[-.21,-.34],[-.23,-.58,1],[-.11,-.45],[-.08,-.71,1],[.02,-.51],[.11,-.76,1],[.13,-.52],[.29,-.68,1],[.24,-.44],[.39,-.46,1],[.29,-.31],[.26,-.18]],{fill:PAL.lilac,dark:PAL.lilacD,marks:[{pts:[[-.17,-.34],[-.19,-.46]],col:'#fff',w:.028},{pts:[[-.04,-.42],[-.06,-.57]],col:'#fff',w:.028},{pts:[[.07,-.36],[.1,-.6]]},{pts:[[.17,-.35],[.24,-.52]]}]}),
 band:part([[-.29,-.215,1],[-.12,-.265],[.12,-.265],[.29,-.215,1],[.315,-.11,1],[.12,-.155],[-.12,-.155],[-.315,-.11,1]],{fill:PAL.yellow,dark:PAL.yellowD,marks:[{pts:[[-.29,-.162],[-.12,-.21],[.12,-.21],[.29,-.162]],col:PAL.red,w:.028}]}),
 knot:part([[0,0],[.1,-.06],[.15,-.02,1],[.07,.015],[.13,.09,1],[.07,.1],[0,.035]],{fill:PAL.yellow,dark:PAL.yellowD,w:.028}),
 arm:part(tube([[.2,.14],[.31,.23],[.42,.21],[.46,.12]],.048,.028),{fill:PAL.pink,dark:PAL.pinkD,w:.03,sh:[-.02,-.02]}),
 handle:part(tube([[0,.11],[0,-.01]],.022,.032),{fill:PAL.greyD,dark:PAL.ink,w:.026,sh:[-.012,0]}),
 mic:part(oval(.07,.068,10,0,-.075),{fill:PAL.grey,dark:PAL.greyD,w:.03,marks:[{pts:[[-.06,-.095],[.0,-.045],[.035,-.02]],w:.014},{pts:[[-.035,-.13],[.025,-.085],[.064,-.05]],w:.014},{pts:[[.045,-.12],[-.02,-.055],[-.05,-.035]],w:.014},{pts:[[-.035,-.105],[-.015,-.125]],col:'#fff',w:.022}]})};
function fringe(c,dy){for(const[x,l,a]of[[-.225,.075,.03],[-.15,.095,.02],[-.072,.06,.01],[.005,.088,0],[.08,.055,-.01],[.155,.09,-.02],[.228,.068,-.03]]){const t=-.15+dy+Math.abs(x)*.12;c.fillStyle=PAL.lilacD;c.strokeStyle=PAL.ink;c.lineWidth=.018;c.beginPath();c.moveTo(x-.026,t);c.lineTo(x+a,t+l);c.lineTo(x+.028,t);c.closePath();c.fill();c.stroke()}}
function jelly(e,now,o){const m=mood(e),w=e.wind,lk=o.look,br=wave(now,750,e.id),sw=wave(now,1500,e.id),k=settings.calm?0:Math.round(now/FRAME),P=[];
 const flare=m=='wind'?1+1.5*w:m=='trap'?-.25:m=='hurt'?2:1,pull=m=='trap'?.55:1;
 [[-.29,.55,0,1],[.29,-.55,3,1],[-.165,.24,7,0],[.165,-.22,10,0],[0,.02,5,1]].forEach(([x,r,off,col])=>P.push({p:TENT[col][(k+off+e.id*3)%LOOP],x:x*pull,y:.14,r:r*flare*.75,sy:m=='low'?.85:1}));
 const sing=m=='wind',hy=br*.008,flop=m=='low'?.62:m=='hurt'?.82:1+.22*w,lean=m=='low'?-.22:m=='hurt'?.2:sw*.05;
 P.push({p:J.hair,y:-.2+.2*flop+hy,sx:1,sy:flop,r:lean*.6},{p:J.bell,sx:1+br*.025,sy:1-br*.025,draw:c=>{
   const S=PAL.pink,ey=.025;
   if(m=='hurt'){eye(c,-.12,ey,.07,{mood:'x'});eye(c,.12,ey,.07,{mood:'x'});maw(c,oval(.06,.035,8,.02,.125))}
   else if(m=='trap'){squint(c,-.12,ey,.07,1);squint(c,.12,ey,.07,-1);wobbly(c,.01,.125,.07)}
   else{const L={look:lk,skin:S,iris:PAL.lilacD,pr:.42},lid=sing?.12:m=='low'?.2:m=='mad'?.4:.6;
    eye(c,-.12,ey,.078,{...L,lid,brow:m=='mad'?.42:m=='low'?-.3:0});eye(c,.12,ey,.078,{...L,lid,brow:m=='mad'?-.42:m=='low'?.3:0});
    if(!sing){ink(c,[[-.2,ey+.105],[-.12,ey+.12],[-.06,ey+.108]],.016,PAL.pinkD);ink(c,[[.06,ey+.108],[.12,ey+.12],[.2,ey+.105]],.016,PAL.pinkD)}
    if(sing)maw(c,[[-.09,.09],[0,.082],[.09,.09],[.06,.15+.02*w],[0,.165+.025*w],[-.06,.15+.02*w]],[[[-.06,.085],[-.035,.12],[-.012,.083]]],oval(.045,.03,8,.01,.175));
    else if(m=='mad')maw(c,[[-.07,.115],[.07,.105],[.055,.155],[-.05,.16]],[[[-.05,.11],[-.025,.14],[0,.112]],[[.005,.11],[.03,.138],[.05,.107]]]);
    else if(m=='low')wobbly(c,.01,.135,.05);
    else ink(c,[[-.015,.128],[.045,.122],[.085,.103]],.028)}
   if(m!='hurt'){c.fillStyle=PAL.yellow;c.strokeStyle=PAL.ink;c.lineWidth=.016;c.beginPath();for(let i=0;i<10;i++){const a=i*TAU/10-1.57,r=i%2?.018:.043;c.lineTo(-.235+r*Math.cos(a),.11+r*Math.sin(a))}c.closePath();c.fill();c.stroke()}
   fringe(c,m=='low'?.028:0)}});
 const slip=m=='low'?.04:0,tilt=m=='low'?.16:m=='hurt'?-.1:0;
 P.push({p:J.knot,x:.29,y:-.165+hy+slip*1.6,r:br*.22+tilt},{p:J.band,y:hy+slip,r:tilt});
 const mx=sing?.46-.24*w:.46,my=sing?.14+.11*w:.12+sw*.012,mr=sing?.2-.9*w:.25+(m=='low'||m=='hurt'?1.3:sw*.12);
 P.push({p:J.arm,x:sing?-.06*w:0,y:sing?.02*w:0},{p:J.handle,x:mx,y:my,r:mr},{p:J.mic,x:mx,y:my,r:mr});
 if(m=='low'||m=='trap')P.push({p:DROP,x:-.34,y:-.02,r:-.3});
 return{parts:P,tint:e.angry?[PAL.red,.1]:0}}

/* ---- Toothy Basher: a mailbox that started eating the post. The flag goes up when it is about to hit. ---- */
const GR={fill:PAL.green,dark:PAL.greenD},CR={fill:PAL.cream,dark:PAL.yellow},WH={fill:'#fff',dark:PAL.grey},RD={fill:PAL.red,dark:PAL.redD};
const zig=(x0,x1,y,h,n)=>{const d=(x1-x0)/n,o=[[x0,y,1]];for(let i=0;i<n;i++)o.push([x0+d*(i+.5),y+h,1],[x0+d*(i+1),y,1]);return o};
const teeth=(pts,y)=>part([...pts,[pts.at(-1)[0],y,1],[pts[0][0],y,1]],{...WH,w:.024,sh:[-.015,-.02]});
const B={
 head:part([[-.2,-.37],[0,-.43],[.2,-.37],[.27,-.22],[.3,0],[.34,.1,1],[.2,.12],[-.2,.12],[-.34,.1,1],[-.3,0],[-.27,-.22]],{...GR,marks:[{pts:[[-.33,.045],[0,.06],[.33,.045]],w:.02},{pts:[[-.25,-.01],[-.248,-.008]],w:.038},{pts:[[.25,-.01],[.252,-.008]],w:.038},{pts:[[.1,-.36],[.2,-.3],[.23,-.23]],col:'#fff',w:.034}]}),
 crack:[[-.1,-.42,1],[-.06,-.36,1],[-.11,-.33,1],[-.07,-.27,1]],
 gum:part([[-.31,.06],[0,.05],[.31,.06],[.33,.2],[.2,.32],[0,.36],[-.2,.32],[-.33,.2]],{fill:MOUTH,dark:MOUTH,w:.026}),
 jaw:part([[-.37,0,1],[-.17,.025],[0,.03],[.17,.025],[.37,0,1],[.34,.11],[.22,.21],[0,.255],[-.22,.21],[-.34,.11]],{...GR,marks:[{pts:[[-.4,.1],[0,.165],[.4,.1],[.4,.4],[-.4,.4]],fill:PAL.greenD},{pts:[[-.29,.075],[-.288,.077]],w:.05,col:PAL.yellow},{pts:[[.29,.075],[.291,.077]],w:.05,col:PAL.yellow},{pts:[[-.22,.135],[-.14,.165]],col:'#fff',w:.028}]}),
 up:teeth(zig(-.3,.3,.1,.085,5),.085),gap:teeth([[-.3,.1,1],[-.24,.185,1],[-.18,.1,1],[-.12,.185,1],[-.06,.1,1],[.06,.1,1],[.12,.185,1],[.18,.1,1],[.24,.185,1],[.3,.1,1]],.085),
 low:teeth(zig(-.28,.28,.025,-.075,5),.042),
 flag:part([[-.02,.02,1],[-.02,-.24,1],[-.165,-.235],[-.16,-.14,1],[.02,-.14,1],[.022,.02,1]],{...RD,w:.028,marks:[{pts:[[-.12,-.19],[-.05,-.19]],col:'#fff',w:.022}]}),
 letter:part([[-.09,-.06,1],[.095,-.065,1],[.1,.06,1],[-.085,.065,1]],{fill:'#fff',dark:PAL.grey,w:.024,marks:[{pts:[[-.072,-.045],[.005,.008],[.076,-.05]],w:.015},{pts:[[.043,.018],[.058,.018]],w:.028,col:PAL.red}]}),
 arm:part(fluff(.14,0,.15,.08,7,.22),{...CR,w:.028,sh:[-.02,-.035]}),
 glove:part([[-.1,-.09],[-.02,-.17],[.1,-.165],[.18,-.08],[.19,.04],[.12,.14],[.0,.17],[-.1,.11]],{...WH,marks:[{pts:[[.085,-.11],[.135,-.06]],col:PAL.grey,w:.03}]}),
 thumb:part([[-.09,.02],[-.02,-.01],[.06,.015],[.085,.07],[.045,.11],[-.02,.095],[-.085,.085]],{...WH,w:.028,sh:[-.02,-.025]}),
 cuff:part([[-.155,-.095],[-.085,-.11],[-.075,.11],[-.145,.1]],{...RD,w:.028}),
 foot:part([[-.09,.04],[-.08,-.03],[0,-.05],[.08,-.03],[.1,.04,1]],{fill:PAL.greenD,dark:PAL.greenD,w:.03,marks:[{pts:[[0,.005],[0,.035]]}]}),
 puff:part(fluff(0,0,.075,.06,5,.22),{...WH,w:.026})};
function basher(e,now,o){const m=mood(e),w=e.wind,lk=o.look,sw=wave(now,750,e.id),chew=Math.max(0,wave(now,750,e.id+2)),P=[];
 const drop=m=='wind'?.15*w:m=='hurt'?.05:m=='idle'||m=='low'?chew*.022:0,tilt=m=='hurt'?.16:0,jy=.185+drop;
 P.push({p:B.foot,x:-.17,y:.455,sx:1.15},{p:B.foot,x:.17,y:.455,sx:1.15});
 const raise=m=='wind'?.95*w:m=='mad'?.3:m=='low'||m=='trap'?-.55:m=='hurt'?.6:0;
 for(const s of[-1,1]){const a=-raise+.08+sw*.17*s*(m=='trap'?.2:1),ax=s*.27,ay=.02,len=m=='wind'?.37-.05*w:.385;
  const gx=ax+s*Math.cos(a)*len,gy=ay+Math.sin(a)*len;
  const G=p=>({p,x:gx,y:gy,r:s*a,sx:s*.93,sy:.93});P.push({p:B.arm,x:ax,y:ay,r:s*a,sx:s,sy:1},G(B.glove),G(B.thumb),G(B.cuff))}
 const up=m=='wind'?w:m=='mad'?1:0;
 P.push({p:B.flag,x:-.25,y:-.19,r:-1.45*(1-up)+(up==1?sw*.06:0)});
 P.push({p:B.gum,sy:1+drop*1.7,y:-drop*.1,draw:c=>{if(m=='wind')dot(c,0,.25+drop*.25,.11,PAL.pink,.045)}});
 P.push({p:B.jaw,y:jy,r:tilt},{p:B.head,draw:c=>{
   ink(c,[[-.07,-.44],[-.11,-.52]],.022);ink(c,[[0,-.45],[.005,-.545]],.022);ink(c,[[.07,-.44],[.12,-.515]],.022);
   if(m=='low')ink(c,B.crack,.022);
   const ey=-.14;
   if(m=='hurt'){eye(c,-.11,ey,.072,{mood:'x'});eye(c,.11,ey,.072,{mood:'x'})}
   else if(m=='trap'){squint(c,-.11,ey,.07,1,.036);squint(c,.11,ey,.07,-1,.036)}
   else{const L={look:lk,skin:PAL.greenD,iris:m=='mad'?PAL.red:0,pr:m=='wind'?.3:.45},worry=m=='low';
    eye(c,-.11,ey,.08,{...L,lid:worry?.05:.26,brow:worry?-.4:.46});eye(c,.11,ey,.08,{...L,lid:worry?.05:.26,brow:worry?.4:-.46})}
   const v=m=='low'?-1:1,by=m=='wind'?.02*w:0;
   ink(c,[[-.235,-.265-.01*v+by],[-.035,-.215+.045*(v-1)+by]],.052);ink(c,[[.235,-.265-.01*v+by],[.035,-.215+.045*(v-1)+by]],.052)}},
  {p:m=='low'?B.gap:B.up},{p:B.low,y:jy,r:tilt});
 if(m=='idle')P.push({p:B.letter,x:.25,y:.23+chew*.02,r:.42+sw*.06});
 if(m=='mad')for(const s of[-1,1]){const t=((settings.calm?0:now/750)+(s>0?.5:0))%1;P.push({p:B.puff,x:s*(.24+t*.16),y:-.38-t*.14,sx:.4+Math.sin(t*3.1416)*.75})}
 if(m=='low'||m=='trap')P.push({p:DROP,x:.3,y:-.3,r:.35});
 return{parts:P,tint:m=='mad'?[PAL.orange,.22]:0}}

/* ---- The Evil Eyes: two huge fish nose to nose. Their back fins make the eyebrows, small fry make the mouth. ---- */
const mx=pts=>pts.map(p=>[-p[0],p[1],p[2]]);
const BIG=[1,-1].map(s=>{const M=p=>s>0?p:flip(p),S=p=>s>0?p:mx(p);return{s,
 body:part(M([[0,.12,1],[.1,-.02],[.34,-.2],[.6,-.4],[.86,-.48],[.95,-.26],[.94,.1],[.86,.36],[.6,.49],[.3,.45],[.08,.3]]),{fill:PAL.orange,dark:PAL.orangeD,w:.05,sh:[-.07,-.09],marks:[
  {pts:S([[0,.27],[.3,.31],[.62,.37],[1.05,.2],[1.05,.6],[0,.6]]),fill:PAL.cream},{pts:S([[.8,-.02],[.87,.06],[.8,.13]]),w:.032},{pts:S([[.8,.16],[.87,.24],[.8,.31]]),w:.032},{pts:S([[.74,-.36],[.82,-.37]]),col:'#fff',w:.05}]}),
 brow:part(M([[.02,-.02,1],[.08,-.24],[.2,-.34],[.27,-.21,1],[.37,-.5],[.54,-.6],[.57,-.41,1],[.72,-.72],[.98,-.81],[1.08,-.6,1],[.8,-.41],[.55,-.28],[.3,-.12],[.13,-.02]]),{fill:PAL.red,dark:PAL.redD,w:.05,marks:[{pts:S([[.17,-.22],[.18,-.11]])},{pts:S([[.43,-.43],[.45,-.3]])},{pts:S([[.82,-.64],[.82,-.48]])}]}),
 tail:part(M([[-.07,-.14],[.15,-.3],[.32,-.42],[.4,-.34],[.28,-.03,1],[.4,.27],[.32,.35],[.13,.24],[-.07,.14]]),{fill:PAL.red,dark:PAL.redD,w:.048,marks:[{pts:S([[.09,-.12],[.26,-.25]])},{pts:S([[.09,.09],[.26,.2]])}]}),
 fin:part(M([[-.04,-.07],[.18,-.06],[.28,.07],[.15,.16],[-.03,.1]]),{fill:PAL.red,dark:PAL.redD,w:.04,marks:[{pts:S([[.07,.02],[.18,.06]]),w:.022}]})}});
const FRY=[[PAL.yellow,PAL.yellowD],[PAL.mint,PAL.mintD]].map(([f,d])=>part([[-.135,.01,1],[-.08,-.052],[0,-.072],[.055,-.022,1],[.14,-.082,1],[.112,0],[.14,.082,1],[.055,.022,1],[0,.07],[-.08,.058]],{fill:f,dark:d,w:.03,sh:[-.02,-.028],marks:[{pts:[[.058,-.03],[.1,-.12],[.2,0],[.1,.12],[.058,.03]],fill:PAL.red},{pts:[[-.072,-.014],[-.069,-.012]],col:'#fff',w:.058},{pts:[[-.079,-.011],[-.077,-.009]],w:.03},{pts:[[-.026,-.047],[-.008,0],[-.026,.046]],w:.015}]}));
const GULP=part([[-.5,.57],[-.26,.46],[0,.44],[.26,.46],[.5,.57],[.3,.76],[0,.86],[-.3,.76]],{fill:MOUTH,dark:MOUTH,w:.042,marks:[{pts:[[-.24,.84],[-.1,.74],[.1,.74],[.24,.84],[0,.95]],fill:PAL.pink}]});
const BUB=part(oval(.065,.065,9),{fill:'#fff',dark:PAL.sky,w:.022,sh:[-.018,-.02]});
function boss_eyes(e,now,o){const m=mood(e),w=e.wind,lk=o.look,sw=wave(now,m=='mad'?500:750),br=wave(now,1500),P=[];
 const t=settings.calm?.3:now/1500;
 for(const[s,off]of[[-1,0],[1,.5],[-1,.62],[1,.12]]){const q=(t+off)%1;P.push({p:BUB,x:s*(.98+.09*Math.sin(q*TAU*2)+off*.2),y:.62-q*1.5,sx:Math.sin(q*3.1416)*(off>.55?.7:1.1)})}
 for(const F of BIG){const s=F.s,left=s<0,open=left==!e.open,x=s*(.015+(m=='wind'?.03*w:0)),y=-.14+br*.014*s,worry=m=='low',ba=s*(worry?.3:m=='mad'?-.11:m=='wind'?-.13*w:0);
  P.push({p:F.tail,x:x+s*.9,y:y+.03,r:s*sw*.22},{p:F.brow,x,y:y+(worry?.02:m=='wind'?-.05*w:0),r:ba*.6,},{p:F.body,x,y,draw:c=>{
    const ex=s*.54,ey=.035,R=.255;
    if(m=='hurt'&&open){dot(c,ex,ey,R,'#fff');eye(c,ex,ey,R*.95,{mood:'x'})}
    else if(m=='trap'){dot(c,ex,ey,R,PAL.cream);ink(c,oval(R,R,14,ex,ey).concat([[ex+R,ey]]),.05);squint(c,ex,ey,.17,-s,.07)}
    else if(open)eye(c,ex,ey,R+.02*w,{look:lk,iris:m=='mad'?PAL.yellow:PAL.red,skin:PAL.orange,brow:worry?-s*.3:s*.5,lid:worry?.14:.22-.14*w,pr:m=='mad'?.22:w?.3:.44});
    else{ink(c,[[ex-.27,ey-.04],[ex-.13,ey+.09],[ex+.13,ey+.09],[ex+.27,ey-.04]],.085);
     for(const a of[-.17,0,.17])ink(c,[[ex+a,ey+.1-Math.abs(a)*.3],[ex+a*1.35,ey+.22-Math.abs(a)*.45]],.048);
     ink(c,[[ex-.23,ey-.13],[ex,ey-.2],[ex+.23,ey-.13]],.036,PAL.orangeD);ink(c,[[ex-.14,ey-.04],[ex,ey-.075],[ex+.14,ey-.04]],.026,PAL.orangeD)}
    ink(c,[[s*.05,.16],[s*.17,.2],[s*.3,.155]],.04)}},{p:F.fin,x:x+s*.5,y:y+.36,r:s*(.28+sw*.3)});}
 // the mouth: a frown of fry that splits into two rows of teeth when it opens
 const gape=m=='wind'?w:0;
 if(gape)P.push({p:GULP,y:-.04*(1-gape),sx:.75+.3*gape,sy:.55+.5*gape});
 const fry=(n,half,y0,bend,flipY)=>{for(let i=0;i<n;i++){const u=i/(n-1)*2-1,x=u*half,y=y0+bend*u*u+wave(now,750,i*1.3)*.012,sl=Math.atan(2*bend*u/half);P.push({p:FRY[i&1],x,y,r:sl+(m=='trap'||m=='hurt'?(i&1?.5:-.5):0),sx:u<-.01?-1.5:1.5,sy:flipY*1.5})}};
 if(gape){fry(5,.46,.47-.05*gape,.1,1);fry(4,.34,.83+.1*gape,-.1,-1)}
 else fry(5,.52,m=='low'?.63:.57,m=='low'?.1:m=='mad'?.2:.14,1);
 if(m=='low'||m=='trap')P.push({p:DROP,x:-.14,y:-.72,sx:1.5,r:-.3},{p:DROP,x:.2,y:-.58,sx:1.1,r:.3});
 return{parts:P}}

/* ---- King Claw: all the training went into one arm. It doubles as the royal shield. ---- */
const OR={fill:PAL.orange,dark:PAL.orangeD},GD={fill:PAL.gold,dark:PAL.yellowD};
const leg=tube([[0,0],[.18,-.02],[.3,.1],[.34,.27]],.085,.028);
const K={
 cape:part([[-.56,-.3,1],[-.34,-.2],[0,-.24],[.34,-.2],[.56,-.3,1],[.72,.1],[.94,.68,1],[.73,.66],[.53,.8,1],[.27,.7],[0,.82,1],[-.27,.7],[-.53,.8,1],[-.73,.66],[-.94,.68,1],[-.72,.1]],{fill:PAL.lilac,dark:PAL.lilacD,w:.048,sh:[-.07,-.08],marks:[{pts:[[-1.2,.6],[-.75,.56],[-.4,.65],[0,.61],[.4,.65],[.75,.56],[1.2,.6],[1.2,1],[-1.2,1]],fill:PAL.cream},{pts:[[.49,.68],[.485,.72]],w:.045},{pts:[[-.49,.68],[-.485,.72]],w:.045},{pts:[[-.52,-.2],[-.63,.05]],col:'#fff',w:.04}]}),
 legR:part(leg,{fill:PAL.red,dark:PAL.redD,w:.042}),legL:part(flip(leg),{fill:PAL.red,dark:PAL.redD,w:.042}),
 body:part([[-.56,.2],[-.49,-.07],[-.27,-.21],[0,-.17],[.27,-.21],[.49,-.07],[.58,.19],[.45,.44],[.18,.56],[-.18,.56],[-.45,.44]],{fill:PAL.red,dark:PAL.redD,w:.05,sh:[-.075,-.095],marks:[{pts:[[-.62,.34],[-.25,.27],[.2,.3],[.62,.21],[.6,.7],[-.6,.7]],fill:PAL.cream},{pts:[[-.14,.42],[0,.45],[.14,.42]],w:.022,col:PAL.yellowD},{pts:[[.37,-.11],[.45,-.04]],col:'#fff',w:.052},{pts:[[-.4,.19],[-.34,.2]],col:PAL.pink,w:.08},{pts:[[.38,.18],[.44,.17]],col:PAL.pink,w:.08}]}),
 stalk:part(tube([[0,.12],[0,-.1]],.07,.052),{fill:PAL.red,dark:PAL.redD,w:.04}),
 ball:part(oval(.155,.155,10),{fill:PAL.red,dark:PAL.redD,w:.044}),
 crown:part([[-.23,.09,1],[-.28,-.17,1],[-.12,-.04,1],[0,-.23,1],[.12,-.04,1],[.28,-.17,1],[.23,.09,1],[0,.12]],{...GD,w:.042,marks:[{pts:[[-.22,.04],[0,.07],[.22,.04]],w:.022},{pts:[[0,-.04],[.002,-.038]],w:.085,col:PAL.red},{pts:[[-.13,.015],[-.128,.017]],w:.05,col:PAL.sky},{pts:[[.13,.015],[.132,.017]],w:.05,col:PAL.sky}]}),
 pearl:part(oval(.042,.042,8),{...GD,w:.024}),
 arm:part(tube([[0,0],[-.2,.06],[-.34,.2]],.11,.14),{fill:PAL.red,dark:PAL.redD,w:.048}),
 palm:part([[.02,.42],[-.29,.35],[-.47,.11],[-.48,-.2],[-.36,-.47],[-.13,-.6,1],[-.17,-.43],[-.25,-.34,1],[-.12,-.31],[-.17,-.2,1],[-.03,-.17],[.1,-.08],[.29,.0],[.35,.18],[.26,.36]],{...OR,w:.052,sh:[-.085,-.09],marks:[
  {pts:[[-.37,-.14],[-.29,.02],[-.16,.14]],w:.026},{pts:[[-.39,-.05],[-.3,-.1]],w:.022},{pts:[[-.33,.05],[-.24,-.01]],w:.022},{pts:[[-.25,.13],[-.17,.07]],w:.022},{pts:[[-.41,-.3],[-.33,-.42]],col:PAL.cream,w:.055},{pts:[[.12,.27],[.2,.14]],w:.022},{pts:[[.11,.18],[.19,.23]],w:.018}]}),
 thumb:part([[-.02,.08],[-.02,-.17],[-.05,-.36],[-.13,-.52,1],[.04,-.5],[.2,-.36],[.27,-.14],[.22,.06],[.08,.13]],{...OR,w:.05,marks:[{pts:[[.13,-.29],[.18,-.17]],col:PAL.cream,w:.05},{pts:[[.02,-.34],[.07,-.25]],w:.022}]}),
 plaster:part([[-.16,-.04],[-.13,-.065],[.13,-.065],[.16,-.04],[.16,.04],[.13,.065],[-.13,.065],[-.16,.04]],{fill:PAL.cream,dark:PAL.yellow,w:.028,marks:[{pts:[[-.055,-.065],[.055,-.065],[.055,.065],[-.055,.065]],fill:PAL.pink},{pts:[[-.12,-.02],[-.118,-.018]],w:.02},{pts:[[-.095,.025],[-.093,.027]],w:.02},{pts:[[.095,-.025],[.097,-.023]],w:.02},{pts:[[.12,.022],[.122,.024]],w:.02}]}),
 pinch:part([[0,.06],[.08,.0],[.18,-.02],[.27,-.1],[.25,-.17,1],[.17,-.11,1],[.2,-.2,1],[.1,-.22],[.01,-.13],[-.04,-.02]],{...OR,w:.042})};
function boss_claw(e,now,o){const m=mood(e),w=e.wind,lk=o.look,br=wave(now,1500),sw=wave(now,750),P=[];
 const guard=e.guard&&m!='trap',BX=.17,by=.14+br*.012,worry=m=='low';
 P.push({p:K.cape,x:BX,y:by-.04,sx:1+sw*.025+(m=='wind'?.07*w:0),sy:1});
 for(let i=0;i<3;i++){const k=wave(now,750,i*2)*.1,y=by+.19+i*.11;
  P.push({p:K.legR,x:BX+.44-i*.08,y,r:k+i*.22},{p:K.legL,x:BX-.44+i*.08,y,r:-k-i*.22})}
 P.push({p:K.pinch,x:BX+.56,y:by+.04,r:-.1+sw*.25-(m=='wind'?.6*w:0)+(worry?.7:0)});
 for(const s of[-1,1])P.push({p:K.stalk,x:BX+s*.21,y:by-.26,r:s*.1},{p:K.ball,x:BX+s*.23,y:by-.4-(m=='wind'?.03*w:0),draw:c=>{
   if(m=='hurt'){dot(c,0,0,.115,'#fff');eye(c,0,0,.11,{mood:'x'})}
   else if(m=='trap'){dot(c,0,0,.12,'#fff');squint(c,0,0,.11,-s,.045)}
   else eye(c,0,.005,.118+(m=='wind'?.012*w:0),{look:lk,skin:PAL.red,lid:worry?.08:m=='wind'?.3-.2*w:.46,brow:worry?s*.35:m=='mad'?-s*.5:s<0?.16:-.04,pr:m=='mad'?.3:.48})}});
 const tip=worry?.5:m=='hurt'?-.4:m=='trap'?.3:.12+sw*.03;
 P.push({p:K.body,x:BX,y:by,draw:c=>{const x=.04;
   if(m=='hurt')maw(c,oval(.09,.055,8,x,.14));
   else if(m=='trap'||worry)wobbly(c,x,.15,.11,.038);
   else if(m=='wind'||m=='mad')maw(c,[[x-.15,.06],[x,.085],[x+.16,.05],[x+.09,.17+.04*w],[x,.19+.04*w],[x-.09,.17+.03*w]],[[[x-.11,.065],[x-.07,.12],[x-.03,.082]],[[x+.04,.082],[x+.08,.118],[x+.12,.062]]],oval(.08,.04,8,x,.2+.04*w));
   else ink(c,[[x-.12,.11],[x,.15],[x+.1,.125],[x+.17,.06]],.04)}},
  {p:K.crown,x:BX+(worry?.14:0),y:by-.665+(worry?.11:0)-(m=='wind'?.03*w:0),r:tip});
 for(const[px,py]of[[-.28,-.17],[0,-.23],[.28,-.17]]){const x=BX+(worry?.14:0),y=by-.665+(worry?.11:0)-(m=='wind'?.03*w:0);P.push({p:K.pearl,x:x+px*Math.cos(tip)-py*Math.sin(tip),y:y+px*Math.sin(tip)+py*Math.cos(tip)})}
 // the claw: a shield in front while guarding, a dead weight on the floor when not
 const cx=guard?-.44-(m=='wind'?.06*w:0):-.78,cy=guard?.42+br*.018-(m=='wind'?.2*w:0):.56,cr=guard?.1+br*.03-(m=='wind'?.22*w:0):-1.15,cs=guard?1:.86;
 const gape=m=='wind'?.6*w:m=='hurt'||!guard?.34:m=='mad'?.16+.12*Math.max(0,sw):Math.max(0,sw)*.09;
 const C=(x,y)=>[cx+cs*(x*Math.cos(cr)-y*Math.sin(cr)),cy+cs*(x*Math.sin(cr)+y*Math.cos(cr))];
 const at=(p,x,y,r=0)=>{const[X,Y]=C(x,y);return{p,x:X,y:Y,r:cr+r,sx:cs,sy:cs}};
 const[jx,jy]=C(0,.3);
 P.push({p:K.arm,x:BX-.34,y:by+.22,r:Math.atan2(jy-(by+.22),jx-(BX-.34))-2.54,sx:Math.min(1.25,Math.max(.5,Math.hypot(jx-BX+.34,jy-by-.22)/.4)),sy:1},at(K.thumb,.1,-.04,gape),at(K.palm,0,0),at(K.plaster,.07,.09,-.6));
 if(worry||m=='trap')P.push({p:DROP,x:BX+.55,y:by-.36,sx:1.6,r:.35});
 return{parts:P,tint:e.angry?[PAL.orange,.2]:0}}

/* ---- Captain Chomp: the biggest Basher went to sea. Two fists, each with its own anchor. ---- */
const NV={fill:PAL.skyD,dark:PAL.skyD};
const H={
 head:part([[-.3,-.52],[0,-.58],[.3,-.52],[.43,-.32],[.48,0],[.52,.2,1],[.3,.23],[-.3,.23],[-.52,.2,1],[-.48,0],[-.43,-.32]],{...GR,w:.05,sh:[-.075,-.095],marks:[{pts:[[-.49,.11],[0,.14],[.49,.11]],w:.028},{pts:[[-.4,.055],[-.398,.057]],w:.06},{pts:[[.4,.055],[.402,.057]],w:.06},{pts:[[.3,-.42],[.38,-.3],[.4,-.18]],col:'#fff',w:.052}]}),
 gum:part([[-.5,.14],[0,.11],[.5,.14],[.53,.45],[.32,.68],[0,.74],[-.32,.68],[-.53,.45]],{fill:MOUTH,dark:MOUTH,w:.04}),
 jaw:part([[-.62,0,1],[-.3,.05],[0,.06],[.3,.05],[.62,0,1],[.57,.22],[.38,.41],[0,.49],[-.38,.41],[-.57,.22]],{...GR,w:.052,sh:[-.075,-.095],marks:[{pts:[[-.7,.2],[0,.34],[.7,.2],[.7,.7],[-.7,.7]],fill:PAL.greenD},{pts:[[-.49,.13],[-.488,.132]],w:.085,col:PAL.gold},{pts:[[.49,.13],[.491,.132]],w:.085,col:PAL.gold},{pts:[[-.4,.25],[-.27,.31]],col:'#fff',w:.042}]}),
 up:teeth(zig(-.49,.49,.19,.15,5),.165),
 low:teeth(zig(-.45,.45,.06,-.13,5),.09),
 gold:part([[-.12,.182,1],[.12,.182,1],[0,.395,1]],{...GD,w:.032,marks:[{pts:[[-.04,.21],[0,.29]],col:'#fff',w:.032}]}),
 cap:part([[-.33,.08],[-.47,-.12],[-.33,-.24],[0,-.3],[.33,-.24],[.47,-.12],[.33,.08]],{...WH,w:.048,sh:[-.05,-.07],marks:[{pts:[[-.3,-.17],[-.16,-.21]],col:PAL.grey,w:.035}]}),
 band:part([[-.35,.0],[0,-.04],[.35,0],[.34,.13],[0,.09],[-.34,.13]],{...NV,w:.046,marks:[{pts:[[-.33,.035],[0,-.005],[.33,.035]],col:PAL.gold,w:.028}]}),
 visor:part([[-.37,.11,1],[0,.07],[.37,.11,1],[.29,.19],[0,.235],[-.29,.19]],{fill:PAL.ink,dark:PAL.ink,w:.042,marks:[{pts:[[-.2,.155],[-.06,.17]],col:'#fff',w:.026}]}),
 badge:part(oval(.1,.1,10),{...GD,w:.03,marks:[{pts:[[0,-.05],[0,.06]],w:.026},{pts:[[-.035,-.02],[.035,-.02]],w:.024},{pts:[[-.06,.015],[-.035,.058],[0,.062],[.035,.058],[.06,.015]],w:.026},{pts:[[0,-.065],[.002,-.063]],w:.038}]}),
 arm:part(fluff(.17,0,.2,.12,8,.2),{...CR,w:.04,sh:[-.03,-.05]}),
 fist:part([[-.19,-.17],[-.05,-.31],[.17,-.3],[.31,-.15],[.33,.07],[.22,.25],[0,.3],[-.18,.2]],{...RD,w:.052,sh:[-.07,-.08],marks:[{pts:[[.17,-.21],[.24,-.12]],col:'#fff',w:.055},{pts:[[.17,.02],[.17,.19]],col:'#fff',w:.03},{pts:[[.11,.07],[.23,.07]],col:'#fff',w:.028},{pts:[[.09,.13],[.12,.19],[.17,.2],[.22,.18],[.25,.12]],col:'#fff',w:.03},{pts:[[.17,-.035],[.198,-.008],[.17,.019],[.142,-.008],[.17,-.035]],col:'#fff',w:.024}]}),
 thumb:part([[-.16,.03],[-.04,-.02],[.09,.02],[.13,.11],[.07,.18],[-.04,.16],[-.15,.14]],{...RD,w:.045,sh:[-.035,-.04]}),
 cuff:part([[-.28,-.17],[-.15,-.19],[-.13,.19],[-.26,.18]],{...CR,w:.04}),
 wrap:part([[-.03,-.14],[.09,-.15],[.17,-.07],[.18,.05],[.1,.14],[-.02,.13]],{...WH,w:.042,marks:[{pts:[[-.02,-.08],[.16,-.02]],w:.02},{pts:[[-.02,.05],[.13,-.11]],w:.02},{pts:[[-.01,.1],[.17,.04]],w:.02},{pts:[[.075,.02],[.075,.09]],col:PAL.red,w:.03},{pts:[[.04,.055],[.11,.055]],col:PAL.red,w:.03}]}),
 frizz:part([[0,0],[.1,-.03,1],[.04,.01],[.12,.06,1],[.03,.05]],{...CR,w:.026})};
function boss_chomp(e,now,o){const m=mood(e),w=e.wind,lk=o.look,sw=wave(now,m=='mad'?500:750),br=wave(now,1500),chew=Math.max(0,wave(now,750,2)),P=[],fists=e.fists||[1,1],worry=m=='low';
 const drop=m=='wind'?.19*w:m=='hurt'?.07:m=='idle'||worry?chew*.03:m=='mad'?.18+chew*.03:0,tilt=m=='hurt'?.1:0,jy=.36+drop*.75;
 P.push({p:B.foot,x:-.27,y:.88,sx:1.6},{p:B.foot,x:.27,y:.88,sx:1.6});
 for(const i of[0,1]){const s=i?1:-1,has=fists[i],raise=m=='wind'?.6*w:m=='mad'?.2:worry||m=='trap'?-.34:m=='hurt'?.35:0;
  const a=-raise+.04+sw*.1*s,ax=s*.43,ay=.03;
  if(has){const len=.57,gx=ax+s*Math.cos(a)*len,gy=ay+Math.sin(a)*len;
   const G=p=>({p,x:gx,y:gy,r:s*a,sx:s,sy:1});P.push({p:H.arm,x:ax,y:ay,r:s*a,sx:s,sy:1},G(H.fist),G(H.thumb),G(H.cuff))}
  else{const t=a+.22+sw*.2,b=s*t,len=.36,at=(p,d,k)=>({p,x:ax+s*Math.cos(t)*d,y:ay+Math.sin(t)*d,r:b,sx:s*k,sy:k});P.push({p:H.arm,x:ax,y:ay,r:b,sx:s,sy:1.1},at(H.frizz,len+.2,1.5),at(H.wrap,len,1.45))}}
 P.push({p:H.gum,sy:1+drop*.9,y:-drop*.12,draw:c=>{if(m=='wind')dot(c,0,.55+drop*.6,.2,PAL.pink,.08)}});
 P.push({p:H.jaw,y:jy,r:tilt},{p:H.head,draw:c=>{const ey=-.14;
   if(m=='hurt'){for(const s of[-1,1]){dot(c,s*.18,ey,.12,'#fff');eye(c,s*.18,ey,.115,{mood:'x'})}}
   else if(m=='trap'){squint(c,-.18,ey,.12,1,.055);squint(c,.18,ey,.12,-1,.055)}
   else for(const s of[-1,1])eye(c,s*.18,ey,.128,{look:lk,skin:PAL.greenD,iris:m=='mad'?PAL.red:0,pr:m=='wind'?.3:.45,lid:worry?.06:.24,brow:worry?s*.4:-s*.45});
   const v=worry?-1:1,by=m=='wind'?.025*w:0;
   for(const s of[-1,1])ink(c,[[s*.38,-.315-.02*v+by],[s*.06,-.255+.07*(v-1)+by]],.078);
   if(worry){ink(c,[[-.34,-.43,1],[-.24,-.37,1],[-.3,-.32,1],[-.2,-.26,1]],.028)}}},
  {p:H.up},{p:H.low,y:jy,r:tilt},{p:H.gold,x:.196});
 const hy=-.64+br*.018-(m=='wind'?.06*w:0)+(worry?.05:0),hx=worry?.07:m=='hurt'?-.06:0,hr=worry?.2:m=='hurt'?-.24:m=='trap'?.12:-.05+sw*.015;
 P.push({p:H.cap,x:hx,y:hy,r:hr},{p:H.band,x:hx,y:hy,r:hr},{p:H.visor,x:hx,y:hy,r:hr},{p:H.badge,x:hx+Math.sin(hr)*.06,y:hy-.06,r:hr});
 if(m=='mad')for(const s of[-1,1]){const t=((settings.calm?0:now/750)+(s>0?.5:0))%1;P.push({p:B.puff,x:s*(.5+t*.22),y:-.5-t*.22,sx:.6+Math.sin(t*3.1416)*1.2})}
 if(worry||m=='trap')P.push({p:DROP,x:.5,y:-.42,sx:1.6,r:.35});
 return{parts:P,tint:m=='mad'?[PAL.orange,.2]:0}}

export const CREW_A={ghost,jelly,basher,boss_eyes,boss_claw,boss_chomp};
