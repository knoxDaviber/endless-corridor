// Crew C: the late pages. Sir Ruler, Nesting Nell, Staple Gator, Paper Moth, Granny Grind, Foldzilla, The Blank Page.
import {PAL} from './palette.js';
import {part,oval,eye,ink,wave} from './puppet.js';
import {settings} from '../state.js';
const TAU=6.2832,MOUTH='#6b1f26';
const dot=(c,x,y,rx,col,ry=rx,r=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,r,0,TAU);c.fill()};
const squint=(c,x,y,r,side,w=.032)=>ink(c,[[x-r*.7*side,y-r*.65,1],[x+r*.65*side,y,1],[x-r*.7*side,y+r*.65,1]],w);
const poly=(c,pts,col,w=.02)=>{c.beginPath();pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]));c.closePath();c.fillStyle=col;c.fill();if(w){c.strokeStyle=PAL.ink;c.lineWidth=w;c.stroke()}};
const mood=e=>e.hurt?'hurt':e.trap?'trap':e.hit?'hit':e.wind?'wind':e.low?'low':e.angry?'mad':'idle';
// an eye with the usual hurt, trapped and blink faces
function face(c,x,y,r,e,m,side,o){
 if(m=='hurt'){dot(c,x,y,r,'#fff');eye(c,x,y,r,{mood:'x'})}
 else if(m=='trap'){dot(c,x,y,r,'#fff');squint(c,x,y,r,-side)}
 else if(e.blink&&(m=='idle'||m=='low'||m=='mad'))eye(c,x,y,r,{mood:'closed'});
 else eye(c,x,y,r,{look:e.look,...o})}
const sharp=pts=>pts.map(p=>[p[0],p[1],1]);
const sp=(pts,o)=>part(sharp(pts),o);
const BL={fill:PAL.sky,dark:PAL.skyD},RD={fill:PAL.red,dark:PAL.redD},GR={fill:PAL.green,dark:PAL.greenD},WH={fill:'#fff',dark:PAL.grey},GY={fill:PAL.grey,dark:PAL.greyD},CR={fill:PAL.cream,dark:PAL.yellow},PK={fill:PAL.pink,dark:PAL.pinkD};

/* ---- Sir Ruler: a knight snapped off a wooden ruler, very sure that everyone is up to something. ---- */
const tick=(y,l)=>({pts:[[.23,y],[.23-l,y]],w:.026});
const R_={
 // the plank is the knight: snapped off at the top, numbered side out
 body:sp([[-.22,-.27],[-.13,-.33],[-.1,-.42],[-.03,-.38],[.01,-.5],[.07,-.45],[.22,-.53],[.22,.34],[-.22,.34]],{fill:PAL.gold,dark:PAL.goldD,marks:[{pts:sharp([[-.24,-.24],[-.13,-.33],[-.1,-.42],[-.03,-.38],[.01,-.5],[.07,-.45],[.24,-.54],[.24,-.47],[.08,-.39],[.03,-.42],[-.01,-.31],[-.08,-.34],[-.11,-.27]]),fill:PAL.cream},...Array.from({length:10},(_,i)=>tick(-.41+i*.078,i%3==1?.14:.075)),{pts:[[-.17,.1],[-.16,.2],[-.17,.31]],col:PAL.goldD,w:.02}]}),
 visor:sp([[-.28,-.24],[.13,-.24],[.13,.01],[-.28,.01]],{...GY,marks:[{pts:sharp([[-.24,-.2],[.09,-.2],[.09,-.03],[-.24,-.03]]),fill:PAL.ink},{pts:[[-.25,-.215],[0,-.215]],col:'#fff',w:.022}]}),
 tash:part([[0,.0],[-.09,-.035],[-.19,.03],[-.27,-.045],[-.24,.07],[-.11,.085],[0,.045],[.11,.085],[.24,.07],[.27,-.045],[.19,.03],[.09,-.035]],{...WH,w:.03}),
 leg:sp([[-.045,-.04],[.045,-.04],[.045,.05],[-.12,.07],[-.11,.02],[-.045,.01]],{fill:PAL.ink,dark:PAL.ink}),
 shield:sp([[-.26,-.31],[.25,.2],[-.26,.2]],{...BL,w:.042,marks:[{pts:sharp([[-.19,-.11],[.06,.13],[-.19,.13]]),fill:PAL.cream},{pts:sharp([[-.19,-.11],[.06,.13],[-.19,.13],[-.19,-.11]]),w:.024},{pts:[[-.23,-.2],[-.23,-.14]],col:'#fff',w:.03},{pts:[[-.14,.19],[-.14,.165]],w:.016},{pts:[[-.04,.19],[-.04,.165]],w:.016},{pts:[[.06,.19],[.06,.165]],w:.016}]}),
 lance:sp([[-.3,-.07],[.24,-.07],[.24,.07],[-.3,.07]],{fill:PAL.yellow,dark:PAL.yellowD,marks:[{pts:[[-.28,0],[.22,0]],col:PAL.yellowD,w:.022},{pts:sharp([[.17,-.08],[.25,-.08],[.25,.08],[.17,.08]]),fill:PAL.pink}]}),
 point:sp([[-.3,-.07],[-.48,0],[-.3,.07]],{...CR,marks:[{pts:sharp([[-.42,-.03],[-.5,0],[-.42,.03]]),fill:PAL.ink}]}),
 hand:part(oval(.07,.065,8),{...GY,w:.03})};
function ruler(e,now,o){const m=mood(e),w=e.wind,br=wave(now,1500,e.id),sw=wave(now,750,e.id),P=[],hit=m=='hit',up=e.guard,lean=hit?-.16:w*.13+sw*.02,x=.04;
 e={...e,look:o.look};
 for(const s of[-1,1])P.push({p:R_.leg,x:x+s*.1,y:.38-Math.max(0,s*sw)*.02*(1-w)});
 const lance=(lx,ly,r)=>P.push({p:R_.lance,x:lx,y:ly,r},{p:R_.point,x:lx,y:ly,r},{p:R_.hand,x:lx+Math.cos(r)*.1,y:ly+Math.sin(r)*.1});
 if(!hit)lance(x+.36+w*.02,.06-w*.1,w?.3+w*.1:1.45+sw*.04); // upright beside him until he means it
 const hy=br*.012-(hit?0:w*.03),head={x:x+lean*.3,y:hy,r:lean};
 P.push({p:R_.body,...head},{p:R_.visor,...head,draw:c=>{
   for(const s of[-1,1])face(c,-.075+s*.09,-.115,.085,e,m,s,{skin:PAL.grey,lid:hit?.1:w?.4-.25*w:.36,brow:m=='low'?s*.4:-s*(hit?.5:.22),pr:w>.5||hit?.34:.5});
   }},{p:R_.tash,x:head.x-.065-lean*.08,y:hy+.075,r:lean+(hit?0:sw*.05),sx:hit?.95:.84});
 P.push(up?{p:R_.shield,x:-.16-w*.03,y:.24+br*.008,r:sw*.02,sx:.88}:{p:R_.shield,x:-.3,y:.38,r:-.55+sw*.03,sx:.8,sy:.66});
 if(hit)lance(-.36,.12,-.04);
 return{parts:P}}

/* ---- Nesting Nell: sweet on top. The seam is a mouth. ---- */
const flower=(x,y,r)=>[{pts:Array.from({length:20},(_,i)=>{const a=i/20*TAU,k=r*(1+.38*Math.cos(a*5));return[x+Math.cos(a)*k,y+Math.sin(a)*k]}),fill:'#fff'},{pts:oval(r*.45,r*.45,8,x,y),fill:PAL.yellow}];
const N_=[[RD,PAL.yellow],[BL,PAL.pink],[{fill:PAL.lilacD,dark:PAL.ink},PAL.mint]].map(([C,a])=>({
 top:part([[-.33,.06,1],[-.31,-.1],[-.24,-.3],[-.11,-.42],[0,-.44],[.11,-.42],[.24,-.3],[.31,-.1],[.33,.06,1],[0,.08]],{...C,marks:[{pts:oval(.215,.2,14,0,-.16),fill:PAL.cream},{pts:oval(.215,.2,14,0,-.16).concat([[.215,-.16]]),w:.022},{pts:[[-.19,-.21],[-.08,-.3],[.01,-.34],[.09,-.29],[.19,-.22],[.14,-.34],[0,-.39],[-.13,-.34]],fill:PAL.goldD},{pts:[[-.24,-.24],[-.18,-.33]],col:'#fff',w:.032}]}),
 knot:part([[0,0],[-.13,-.055],[-.14,.06],[-.02,.025],[.02,.025],[.14,.06],[.13,-.055]],{...C,w:.028}),
 low:part([[-.33,.06,1],[0,.08],[.33,.06,1],[.36,.2],[.3,.35],[.17,.43],[-.17,.43],[-.3,.35],[-.36,.2]],{...C,marks:[{pts:oval(.21,.17,12,0,.26),fill:a},...flower(0,.265,.075),{pts:[[-.27,.3],[-.23,.36]],col:'#fff',w:.03}]}),
 gap:part(oval(.3,.2,14),{fill:MOUTH,dark:MOUTH,w:.028})}));
const zigzag=(x0,x1,y,h,n)=>Array.from({length:n},(_,i)=>{const w=(x1-x0)/n,x=x0+i*w;return[[x,y],[x+w,y],[x+w/2,y+h]]});
function doll(e,now,o){const m=mood(e),w=e.wind,br=wave(now,1500,e.id),sw=wave(now,750,e.id),hit=m=='hit',l=Math.min(2,e.layer||0),k=[1,.83,.67][l],V=N_[l],P=[],grump=[0,.3,.55][l];
 e={...e,look:o.look};
 const put=(p,x,y,r=0,draw)=>P.push({p,x:x*k,y:.43+(y-.43)*k,r,sx:k,sy:k,draw});
 const lift=hit?.19:w?.04+.13*w:m=='hurt'?.04:m=='trap'?0:Math.max(0,sw)*.008,tilt=hit?.2:w?wave(now,375,e.id)*.09*w+.04:m=='hurt'?-.1:sw*.02,ty=-lift+br*.006;
 if(lift>.03)put(V.gap,0,.06-lift/2+(hit?.01:0),tilt/2,c=>{c.save();c.scale(1,Math.min(1,.35+lift*3.4));
   if(!hit)for(const s of[-1,1]){dot(c,s*.11,0,.062,PAL.yellow,.05);dot(c,s*.1,.008,.025,PAL.ink);ink(c,[[s*.19,-.085],[s*.04,-.02]],.03)}
   else dot(c,0,.09,.14,PAL.pink,.06);c.restore()});
 put(V.low,0,0,0,c=>{const big=lift>.03;for(const t of zigzag(-.3,.3,.085,big?-.1:-.055,big?5:6))poly(c,t,'#fff',.016);ink(c,[[-.32,.075],[0,.092],[.32,.075]],.026)});
 put(V.top,hit?.03:0,ty,tilt,c=>{
   for(const s of[-1,1]){face(c,s*.092,-.165,.075,e,m,s,{skin:PAL.cream,lid:w?.1:grump*.5+.06,brow:-s*grump,pr:w?.34:.55});
    dot(c,s*.15,-.075,.042,PAL.pink,.03);
    if(grump||w||hit)ink(c,[[s*.17,-.27-grump*.02],[s*.04,-.25+grump*.08]],.03)}
   if(m=='hurt'||hit)dot(c,0,-.055,.028,MOUTH,.035);else ink(c,l==2?[[-.04,-.045],[0,-.065],[.04,-.045]]:l==1?[[-.035,-.055],[.035,-.055]]:[[-.045,-.068],[0,-.042],[.045,-.068]],.022);
   const big=lift>.03;for(const t of zigzag(-.3,.3,.062,big?.1:.055,big?4:5))poly(c,t,'#fff',.016)});
 put(V.knot,hit?.03:0,.015+ty,tilt);
 return{parts:P}}

/* ---- Staple Gator: a desk stapler that bites. Hinged at the back, facing left. ---- */
const staple=(c,x,y,d)=>{const p=[[x-.05,y],[x-.04,y+d*.11],[x+.04,y+d*.11],[x+.05,y]];c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](...q));c.strokeStyle=PAL.ink;c.lineWidth=.055;c.stroke();c.strokeStyle='#fff';c.lineWidth=.024;c.stroke()};
const G_={
 base:part([[-.78,.17],[-.72,.11,1],[.62,.11,1],[.8,.2],[.78,.3],[.6,.34],[-.7,.3]],{...GR,w:.042}),
 belly:part([[-.66,.3,1],[.66,.33,1],[.6,.43],[-.58,.41]],{...RD,w:.038,marks:[{pts:[[-.45,.355],[-.2,.36]],col:'#fff',w:.028}]}),
 leg:part([[-.08,-.07],[.08,-.07],[.09,.04],[.05,.08],[-.13,.08],[-.11,.02]],{...GR,marks:[{pts:[[-.08,.07],[-.075,.04]],w:.018},{pts:[[-.02,.07],[-.015,.04]],w:.018}]}),
 tail:part([[-.06,-.08],[.08,-.07],[.19,-.14],[.22,-.27,1],[.25,-.08],[.14,.06],[-.06,.08]],{...GR}),
 up:part([[.06,.08],[-1,.08,1],[-1.45,.08],[-1.56,0],[-1.53,-.12],[-1.38,-.17],[-1.2,-.11],[-.85,-.14],[-.5,-.22],[-.1,-.22],[.1,-.1]],{...GR,w:.048,sh:[-.05,-.08],marks:[{pts:[[-1.44,-.09],[-1.42,-.085]],w:.05},{pts:[[-1.32,-.095],[-1.3,-.09]],w:.05},{pts:[[-1.05,-.065],[-.75,-.085]],col:'#fff',w:.03},...[[-.3,-.08],[-.12,-.02],[-.66,-.06]].map(([x,y])=>({pts:oval(.045,.035,8,x,y),fill:PAL.greenD}))]}),
 socket:part(oval(.15,.15,10),{...GR,w:.042}),
 pin:part(oval(.1,.1,10),{...GY,w:.038,marks:[{pts:[[-.04,.035],[.04,-.035]],w:.028}]}),
 bit:sp([[-.07,.05],[-.06,-.04],[.06,-.04],[.07,.05],[.04,.05],[.03,-.01],[-.03,-.01],[-.04,.05]],{...GY,w:.02})};
function gator(e,now,o){const m=mood(e),w=e.wind,br=wave(now,1500,e.id),sw=wave(now,750,e.id),hit=m=='hit',P=[],px=.6,py=.06;
 e={...e,look:o.look};
 const open=hit?0:w?.14+.37*w:m=='trap'?0:m=='hurt'?.24:m=='low'?.05+Math.max(0,sw)*.03:.1+Math.max(0,br)*.07;
 P.push({p:G_.tail,x:.74,y:.18,r:sw*.16},{p:G_.belly,y:0},{p:G_.base,draw:c=>{if(!hit)for(let i=0;i<6;i++)staple(c,-.66+i*.2,.115,-.85)}});
 for(const[x,s]of[[-.42,1],[.44,-1]])P.push({p:G_.leg,x,y:.36-Math.max(0,s*sw)*.015});
 if(open>.18)P.push({p:EMPTY,x:px,y:py,draw:c=>{poly(c,[[-.1,.06],[-1.42*Math.cos(open),.06-1.42*Math.sin(open)],[-1.36,.07]],MOUTH,.03)}});
 const C=Math.cos(open),S=Math.sin(open),at=(x,y)=>({x:px+x*C-y*S,y:py+x*S+y*C,r:open});
 P.push({p:G_.up,x:px,y:py,r:open,draw:c=>{if(!hit)for(let i=0;i<7;i++)staple(c,-1.45+i*.2,.075,w?1.15:.9);else for(let i=0;i<8;i++)staple(c,-1.45+i*.19,.1,.65)}});
 for(const[x,y,s]of[[-.72,-.24,-1],[-.42,-.29,1]])P.push({p:G_.socket,...at(x,y),draw:c=>{c.rotate(-open);face(c,0,0,.12,e,m,s,{skin:PAL.green,iris:w||hit?PAL.orange:0,lid:w?.08:hit?.3:m=='low'?0:.28,brow:m=='low'?s*.4:-s*(w||hit?.45:.15),pr:w>.5?.3:.5})}});
 P.push({p:G_.pin,x:px+.06,y:py+.02});
 if(hit)for(const[x,y,r]of[[-.95,-.34,-.6],[-.66,-.55,.3],[-1.12,.02,-1.4],[-1.02,.42,2.6],[-.3,-.6,.9]])P.push({p:G_.bit,x,y,r,sx:1.25});
 return{parts:P}}

/* ---- Paper Moth: a sticky note that has not slept since it was peeled off. ---- */
const wu=[[0,.02],[-.07,-.2,1],[-.3,-.44,1],[-.47,-.38,1],[-.45,-.06,1],[-.28,.08,1]],wl=[[0,.02],[-.3,.1,1],[-.36,.34,1],[-.16,.4,1],[-.03,.2]];
const curl=[{pts:sharp([[-.366,-.44],[-.573,-.38],[-.561,-.24],[-.45,-.31]]),fill:PAL.cream},{pts:[[-.561,-.24],[-.45,-.31],[-.366,-.44]],w:.022}];
const wide=p=>[p[0]*1.22,p[1],p[2]];
const M_={
 wu:part(wu.map(wide),{...PK,marks:[...curl,{pts:[[0,0],[-.43,-.35]],col:PAL.pinkD,w:.026},{pts:[[-.06,-.02],[-.42,-.08]],col:PAL.pinkD,w:.022},{pts:[[-.33,-.35],[-.2,-.27]],col:'#fff',w:.022}]}),
 wl:part(wl.map(wide),{fill:PAL.pink,dark:PAL.pinkD,marks:[{pts:[[-.02,.05],[-.29,.32]],col:PAL.pinkD,w:.026}]}),
 body:part([...Array.from({length:30},(_,i)=>{const a=i/30*TAU,k=i%3?1:.84;return[Math.cos(a)*.13*k,.19+Math.sin(a)*.21*k,i%3?0:1]})],{...CR}),
 head:part([...Array.from({length:36},(_,i)=>{const a=i/36*TAU,k=i%3?1:.91;return[Math.cos(a)*.195*k,Math.sin(a)*.16*k,i%3?0:1]})],{...CR}),
 ant:sp([[0,0],[-.03,-.11],[-.11,-.1],[-.08,-.16],[-.17,-.18],[-.11,-.21],[-.17,-.28],[-.08,-.25],[-.09,-.32],[-.02,-.26],[.02,-.31],[.04,-.2],[.025,-.02]],{fill:PAL.pinkD,dark:PAL.pinkD,w:.026}),
 foot:part([[0,0],[.01,.09]],{open:1,thick:.03,fill:PAL.ink,w:.02})};
function moth(e,now,o){const m=mood(e),w=e.wind,br=wave(now,1500,e.id),fl=wave(now,m=='mad'?250:375,e.id),hit=m=='hit',P=[],y=br*.03+fl*.012+(m=='trap'?.04:0);
 e={...e,look:o.look};
 // flapping: the wings fold towards the body and open again
 const sx=hit?1.25:m=='trap'?.7:m=='hurt'?.85:w?1.15-.5*w+wave(now,188)*.06:1.06+fl*.2,lift=hit?0:w?-.3*w:-fl*.13;
 const eyes=s=>c=>{if(!hit)return;const x=-.33,yy=-.17;dot(c,x,yy,.125,PAL.ink);dot(c,x,yy,.1,PAL.yellow);dot(c,x+.02,yy+.02,.055,PAL.ink);dot(c,x,yy-.005,.018,'#fff');ink(c,[[x-.14,yy-.17],[x+.13,yy-.04]],.055)};
 for(const s of[1,-1])P.push({p:M_.wl,x:s*.07,y:y+.04,sx:s*sx,sy:1.1,r:-s*lift*.5},{p:M_.wu,x:s*.07,y,sx:s*sx,sy:1.12,r:s*lift,draw:eyes(s)});
 for(const s of[-1,1])P.push({p:M_.foot,x:s*.05,y:y+.36,r:fl*.2*s});
 P.push({p:M_.body,y});
 for(const s of[1,-1])P.push({p:M_.ant,x:s*.08,y:y-.2,sx:s,sy:1,r:s*(m=='low'||m=='trap'?-.7:-.1+br*.1+(w?.25*w:0))});
 P.push({p:M_.head,y:y-.08,draw:c=>{
   for(const s of[-1,1])face(c,s*.092,-.005,.095,e,m,s,{skin:PAL.lilac,iris:hit?PAL.red:0,lid:w?.3-.25*w:hit?.1:m=='low'?.65:.54+br*.07,brow:m=='low'?s*.3:hit||w>.5?-s*.4:s*.12,pr:hit?.3:.6});
   if(m=='hurt'||hit||w>.5)dot(c,0,.13,.028,MOUTH,.034);else ink(c,[[-.035,.135],[0,.125],[.035,.14]],.022)}});
 return{parts:P}}

/* ---- Granny Grind: a hand-cranked pencil sharpener who calls you dearie. ---- */
const curlMarks=(r,x=0,y=0)=>[{pts:Array.from({length:22},(_,i)=>{const a=i/21*11,q=r*(.82-.68*i/21);return[x+Math.cos(a)*q,y+Math.sin(a)*q]}),col:PAL.goldD,w:.03}];
const shaving=r=>part(Array.from({length:32},(_,i)=>{const a=i/32*TAU,k=i%4?1:.86;return[Math.cos(a)*r*k,Math.sin(a)*r*k,i%4?0:1]}),{...CR,w:.045,marks:[{pts:Array.from({length:14},(_,i)=>{const a=-.3+i/13*3.4;return[Math.cos(a)*r*.93,Math.sin(a)*r*.93]}),col:PAL.orange,w:.06},...curlMarks(r*.86)]});
const O_={
 body:part([[-.5,-.56],[0,-.62],[.5,-.56],[.62,-.3],[.66,.2],[.6,.66],[.5,.8,1],[-.5,.8,1],[-.6,.66],[-.66,.2],[-.62,-.3]],{...GY,w:.055,sh:[-.1,-.1],marks:[{pts:[[-.66,.6],[0,.68],[.66,.6],[.66,.9],[-.66,.9]],fill:PAL.greyD},{pts:[[-.63,.6],[0,.68],[.63,.6]],w:.03},{pts:[[-.56,-.4],[0,-.45],[.56,-.4]],w:.03},{pts:[[-.52,-.24],[-.56,.05],[-.55,.3]],col:'#fff',w:.06},{pts:[[-.45,.73],[-.448,.732]],w:.06},{pts:[[.45,.73],[.452,.732]],w:.06}]}),
 foot:part([[-.17,.0],[-.12,-.09],[.1,-.09],[.17,0],[.15,.07],[-.15,.07]],{fill:PAL.lilacD,dark:PAL.ink}),
 lip:part(oval(1,1,18),{fill:PAL.greyD,dark:PAL.ink,w:.11}),
 bun:shaving(.25),curl:shaving(.19),small:shaving(.14),
 rod:part([[0,0],[.26,0]],{open:1,thick:.13,fill:PAL.greyD}),
 knob:part([[-.1,-.13],[.04,-.16],[.14,-.06],[.14,.08],[.04,.16],[-.1,.13],[-.14,0]],{...RD,w:.045,marks:[{pts:[[-.06,-.09],[.03,-.11]],col:'#fff',w:.04}]}),
 band:part([[-.08,-.12],[.08,-.12],[.08,.12],[-.08,.12]],{...PK,marks:[...[-.06,.02].flatMap(y=>[{pts:sharp([[-.07,y],[-.035,y+.035],[0,y],[.035,y+.035],[.07,y]]),col:'#fff',w:.025}])]})};
// spiral blades, seen down the pencil hole
function blades(c,r,a,n=5){for(let i=0;i<n;i++){const t=a+i*TAU/n,P=(d,k)=>[Math.cos(t+d)*r*k,Math.sin(t+d)*r*k];c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(...P(-.2,.8),...P(.55,1));c.quadraticCurveTo(...P(.75,.55),0,0);c.fillStyle=i%2?PAL.grey:'#fff';c.fill();c.strokeStyle=PAL.ink;c.lineWidth=r*.06;c.stroke()}}
function boss_grind(e,now,o){const m=mood(e),w=e.wind,br=wave(now,1500),sw=wave(now,750),hit=m=='hit',P=[],y=br*.012+(hit?.04:0),x=-.08;
 e={...e,look:o.look};
 for(const s of[-1,1])P.push({p:O_.foot,x:x+s*.34,y:.86});
 // the crank is her arm: it turns lazily, and whirls before she bites
 const spin=w||hit?(settings.calm?0:now/1500*TAU*3)+w*2:-.5+sw*.3+(m=='trap'?1.6:0),L=1.35,cx=x+.62,cy=.06,hx=cx+Math.cos(spin)*.26*L,hy=cy+Math.sin(spin)*.26*L;
 P.push({p:O_.curl,x:x-.55,y:y-.42,r:sw*.1},{p:O_.curl,x:x+.56,y:y-.43,r:-sw*.1});
 P.push({p:O_.body,x,y,sx:hit?1.06:1,sy:1});
 P.push({p:O_.bun,x:x+.02+sw*.008,y:y-.7-(hit?.04:0),r:br*.08},{p:O_.small,x:x-.3,y:y-.57},{p:O_.small,x:x+.32,y:y-.56,r:2});
 const mr=hit?.44:m=='wind'?.25+.11*w:m=='hurt'?.2:m=='trap'?.17:.23+Math.max(0,br)*.012,my=y+(hit?.28:.31);
 P.push({p:O_.lip,x,y:my,sx:mr,sy:mr*(m=='hurt'?.75:1),draw:c=>{c.scale(1/mr,1/(mr*(m=='hurt'?.75:1)));
   const q=mr*.86;dot(c,0,0,q,MOUTH);
   c.save();c.beginPath();c.arc(0,0,q,0,TAU);c.clip();blades(c,q*.95,w||hit?(settings.calm?0:now/1500*TAU*2):.4+(m=='mad'?sw*.6:br*.15));c.restore();
   dot(c,0,0,q*.2,PAL.ink);ink(c,[...oval(q,q,16),[q,0]],.028)}});
 const ey=y-.2,glasses=c=>{for(const s of[-1,1]){const gx=s*.22,gy=.055;c.beginPath();c.arc(gx,gy,.17,0,Math.PI);c.closePath();c.fillStyle='rgba(255,255,255,.45)';c.fill();c.strokeStyle=PAL.goldD;c.lineWidth=.038;c.stroke();ink(c,[[gx+s*.17,gy],[s*.5,gy-.1]],.03,PAL.goldD)}ink(c,[[-.06,.055],[0,.025],[.06,.055]],.03,PAL.goldD)};
 P.push({p:EMPTY,x,y:ey,draw:c=>{const sweet=m=='idle'||m=='low';
   for(const s of[-1,1]){
    face(c,s*.22,-.045,.135,e,m,s,{skin:PAL.grey,iris:m=='mad'||hit?PAL.red:0,lid:hit?.12:w?.3:m=='low'?0:sweet?.34:.26,brow:m=='low'?s*.4:sweet?s*.22:-s*.55,pr:hit||w>.5?.28:.52});
    dot(c,s*.43,.17,.075,PAL.pink,.05);
    ink(c,[[s*.36,-.2-(sweet?0:.03)],[s*.24,-.23],[s*.1,-.19+(sweet?-.03:.07)]],.032)}
   glasses(c)}});
 P.push({p:O_.rod,x:cx,y:cy,r:spin,sx:L,sy:L},{p:O_.band,x:cx+Math.cos(spin)*.1,y:cy+Math.sin(spin)*.1,r:spin},{p:O_.knob,x:hx,y:hy,r:spin});
 if(m=='mad'||hit)for(const[sx,sy,r]of[[-.85,.45,.3],[-.8,-.05,-1]])P.push({p:O_.small,x:sx+sw*.04,y:sy,r:r+sw,sx:.6});
 return{parts:P,tint:m=='mad'?[PAL.red,.16]:0}}
const EMPTY=part([[0,0],[.001,0],[0,.001]],{w:.001,fill:PAL.grey});

/* ---- Foldzilla: one sheet, no glue, enormous opinion of itself. Every fold is a straight line. ---- */
// a facet with its shaded half
const facet=(pts,half,C,extra=[])=>sp(pts,{fill:C[0],dark:C[1],w:.042,sh:[-.03,-.04],marks:[{pts:sharp(half),fill:C[1]},{pts:[half[0],half[1]],w:.02},...extra]});
const dragonParts=(A,mad)=>{const R=[PAL.red,PAL.redD];return{
 tail:facet([[-.22,.14],[.17,-.02],[.12,-.2],[.36,-.36],[.29,-.55],[.5,-.7],[.44,-.45],[.52,-.3],[.3,-.16],[.38,.08],[0,.34]],[[0,.34],[.38,.08],[.3,-.16],[.52,-.3],[.44,-.45],[.5,-.7],[.36,-.36],[.12,-.2],[.17,-.02],[0,.16]],A),
 wing:facet(mad?[[-.1,.1],[-.14,-.46],[.1,-.24],[.3,-.56],[.34,-.24],[.56,-.34],[.24,.08]]:[[-.1,.1],[-.08,-.44],[.14,-.24],[.38,-.46],[.34,-.18],[.54,-.2],[.22,.09]],[[-.1,.1],[.38,-.46],[.54,-.2],[.22,.09]],[PAL.cream,mad?PAL.yellow:A[0]],[{pts:[[-.1,.1],[-.1,-.4]],w:.02}]),
 body:facet([[-.46,.12],[-.14,-.14],[.34,-.04],[.56,.34],[.4,.64],[-.34,.66],[-.56,.4]],[[-.14,-.14],[.34,-.04],[.56,.34],[.4,.64],[.08,.66]],A),
 belly:facet([[-.4,.14],[-.17,-.04],[.04,.24],[0,.66],[-.32,.66],[-.5,.42]],[[-.17,-.04],[.04,.24],[0,.66],[-.14,.66]],R,[{pts:[[-.46,.3],[-.02,.33]],w:.02},{pts:[[-.45,.48],[-.01,.5]],w:.02}]),
 foot:facet([[-.14,-.14],[.1,-.16],[.13,.06],[.06,.1],[-.24,.1],[-.14,0]],[[.1,-.16],[.13,.06],[.06,.1],[-.04,.1]],A),
 head:facet([[-.56,-.04],[-.3,-.17],[-.02,-.2],[.2,-.1],[.24,.12],[.02,.2],[-.3,.13],[-.55,.08]],[[-.56,.04],[.24,.04],[.24,.12],[.02,.2],[-.3,.13],[-.55,.08]],A,[{pts:[[-.49,-.035],[-.45,-.04]],w:.045}]),
 jaw:facet([[-.46,-.02],[.16,-.04],[.14,.1],[-.12,.15],[-.4,.08]],[[-.46,.03],[.16,.03],[.14,.1],[-.12,.15],[-.4,.08]],A),
 horn:sp(mad?[[-.09,.04],[.06,-.3],[.08,-.06],[.27,-.22],[.14,.07]]:[[-.08,.04],[.1,-.18],[.12,.07]],{fill:PAL.cream,dark:PAL.yellow,w:.038}),
 crown:sp([[-.14,.05],[-.17,-.14],[-.07,-.05],[0,-.19],[.07,-.05],[.17,-.14],[.14,.05]],{fill:PAL.yellow,dark:PAL.yellowD,w:.034,marks:[{pts:[[0,-.19],[0,.05]],w:.018}]}),
 puff:part(oval(.14,.125,10),{fill:PAL.pink,dark:PAL.pinkD,w:.036})}};
const D_=[dragonParts([PAL.mint,PAL.green],0),dragonParts([PAL.orange,PAL.orangeD],1)];
// three necks: proud, coiled back, shot forward
const NECK={idle:[[-.2,.14],[-.02,-.08],[-.34,-.24],[-.2,-.46]],wind:[[-.16,.14],[.22,-.06],[-.14,-.28],[.04,-.52]],hit:[[-.2,.18],[-.36,-.02],[-.42,.24],[-.52,.1]]};
const neck=(line,C)=>{const L=[],R=[];line.forEach(([x,y],i)=>{const w=.17-i*.022;L.push([x-w,y]);R.push([x+w,y])});return facet([...L,...R.reverse()],[line[0],line[1],line[2],line[3],R[0],R[1],R[2],R[3]],C)};
const NK=[[PAL.mint,PAL.green],[PAL.orange,PAL.orangeD]].map(C=>Object.fromEntries(Object.entries(NECK).map(([k,l])=>[k,neck(l,C)])));
function boss_dragon(e,now,o){const m=mood(e),w=e.wind,br=wave(now,1500),sw=wave(now,750),hit=m=='hit',mad=e.angry?1:0,D=D_[mad],P=[];
 e={...e,look:o.look};
 const pose=hit?'hit':w>.4?'wind':'idle',tip=NECK[pose][3],hx=tip[0]-(hit?.08:.06),hy=tip[1]-(hit?.03:.08)+br*.012+(m=='trap'?.1:0),hr=hit?-.06:w?.14*w:m=='hurt'?-.2:m=='low'?-.16:.04+br*.03;
 P.push({p:D.tail,x:.4,y:.42,r:sw*.07,sx:.95,sy:1},{p:D.wing,x:.32,y:.05,r:sw*.16+.3,sx:.75},{p:D.wing,x:.1,y:.15,r:sw*.16-(w?.3*w:0)},
  {p:D.foot,x:.34,y:.8},{p:D.body,x:.04,y:.13+br*.006},{p:D.foot,x:-.34,y:.8},{p:D.belly,x:.04,y:.13+br*.006},{p:NK[mad][pose],y:br*.006});
 const C=Math.cos(hr),S=Math.sin(hr),at=(p,x,y,r=0,k=1)=>({p,x:hx+x*C-y*S,y:hy+x*S+y*C,r:hr+r,sx:k,sy:k});
 const gape=hit?.62:m=='hurt'?.2:w>.6?0:m=='trap'?0:w?.08:0;
 P.push(at(D.horn,.1,-.14,.25,1.15));
 if(gape){P.push({...at(EMPTY,0,0),draw:c=>{poly(c,[[-.5,.04],[.12,.02],[-.44*Math.cos(gape),.1+.5*Math.sin(gape)]],MOUTH,.03);if(hit)for(const t of[[[-.46,.07],[-.38,.07],[-.42,.17]],[[-.3,.07],[-.22,.07],[-.26,.19]],[[-.38,.33],[-.3,.3],[-.37,.22]]])poly(c,t,'#fff',.016)}})}
 P.push({...at(D.jaw,.02,.11,0),r:hr-gape},at(D.head,0,0));
 P.push(at(D.horn,-.02,-.17,-.15),at(D.crown,.14,-.2-(hit?.06:0),.3+(m=='low'?.6:0)));
 P.push({...at(EMPTY,0,0),draw:c=>{for(const s of[-1,1]){const x=-.11+s*.115;
   face(c,x,-.075,s<0?.1:.115,e,m,s,{skin:mad?PAL.orange:PAL.mint,iris:mad||hit?PAL.red:PAL.yellow,lid:hit?.15:w?.3:m=='low'?.1:.5,brow:m=='low'?s*.4:mad||hit||w?-s*.5:.14,pr:hit?.28:.46})}
   if(!gape&&m!='hurt')ink(c,[[-.53,.055],[-.28,.085],[-.08,.075],[.02,.035]],.028);
   if(!gape&&(m=='idle'||mad))poly(c,[[-.4,.074],[-.33,.082],[-.37,.14]],'#fff',.016)}});
 if(w>.3&&!hit)P.push({...at(D.puff,.04,.1,0,.8+w*.55),draw:c=>ink(c,[[-.08,-.05],[-.03,-.08]],.026,'#fff')});
 const k=1.2; // fill the two by two cells
 return{parts:P.map(q=>({...q,x:(q.x||0)*k+.01,y:.9+((q.y||0)-.9)*k,sx:(q.sx??1)*k,sy:(q.sy??q.sx??1)*k}))}}

/* ---- The Blank Page: it was going to be a drawing once. ---- */
const Z_={
 sheet:part([[-.54,-.78,1],[-.2,-.82],[.18,-.78],[.42,-.79,1],[.58,-.6,1],[.54,-.2],[.5,.2],[.55,.6],[.62,.84,1],[.42,.76,1],[.28,.86,1],[.1,.77,1],[-.08,.85,1],[-.24,.75,1],[-.4,.83,1],[-.58,.72,1],[-.5,.4],[-.53,0],[-.57,-.4]],{fill:'#fff',dark:PAL.lilac,w:.068,sh:[-.085,-.05],marks:[
  ...[-.4,-.24,-.08,.08,.24].map(x=>({pts:oval(.038,.038,8,x,-.71),fill:PAL.greyD})),
  {pts:[[-.42,-.54],[-.25,-.57],[-.36,-.49],[-.18,-.52]],col:PAL.grey,w:.035},{pts:[[.12,.62],[.36,.57],[.2,.68],[.42,.64]],col:PAL.grey,w:.035},{pts:[[-.4,.42],[-.31,.5],[-.38,.55]],col:PAL.grey,w:.03}]}),
 flap:part([[0,0,1],[.16,.19,1],[.02,.15],[-.05,.17,1]],{fill:PAL.grey,dark:PAL.lilac,w:.042}),
 hand:part([[-.2,-.13],[-.14,-.17],[.18,-.15],[.21,-.1],[.19,.14],[.13,.17],[-.19,.15],[-.22,.1]],{...PK,w:.055,sh:[-.06,-.07],marks:[{pts:sharp([[.04,-.19],[.25,-.19],[.25,.19],[.02,.19]]),fill:PAL.sky},{pts:[[.035,-.16],[.022,.16]],w:.03},{pts:[[-.15,-.1],[-.05,-.11]],col:'#fff',w:.04}]}),
 crumb:part(oval(.035,.028,7),{...PK,w:.022})};
const scrawl=(c,rx,ry,n)=>{c.beginPath();for(let i=0;i<=n;i++){const a=i*2.4,k=.25+.68*((i*7)%11)/11;c[i?'lineTo':'moveTo'](Math.cos(a)*rx*k,Math.sin(a)*ry*k)}c.strokeStyle=PAL.lilacD;c.lineWidth=.022;c.stroke()};
function boss_blank(e,now,o){const m=mood(e),w=e.wind,br=wave(now,1500),sw=wave(now,750),hit=m=='hit',P=[],lean=br*.018+(m=='hurt'?-.09:m=='trap'?.05:0);
 P.push({p:Z_.sheet,r:lean,y:br*.012,sx:hit?1.06:1,sy:1,draw:c=>{const lk=o.look;
   for(const[s,x,y,rx,ry]of[[-1,-.2,-.31,.105,.15],[1,.21,-.27,.085,.11]]){const k=m=='wind'?1+.55*w:hit?1.6:m=='low'?.8:1;
    ink(c,[[x-.15,y-.2*k],[x+.02,y-.23*k],[x+.1,y-.19*k]],.02,PAL.grey); // the rubbed-out lines of an older face
    if(m=='hurt')eye(c,x,y,rx*1.1,{mood:'x'});else if(m=='trap')squint(c,x,y,rx*1.2,-s,.045);
    else if(e.blink&&m=='idle')ink(c,[[x-rx,y],[x,y+.025],[x+rx,y]],.035);
    else{dot(c,x,y,rx*k,PAL.ink,ry*k,s*.12);dot(c,x+lk[0]*.04,y+lk[1]*.05,.026+(m=='mad'?.008:0),m=='mad'||hit?PAL.red:'#fff')}
    if(m=='mad')ink(c,[[x+s*.14,y-.25],[x-s*.1,y-.14]],.045)}
   if(hit){c.save();c.translate(0,.22);dot(c,0,0,.42,PAL.ink,.38);scrawl(c,.42,.38,70);ink(c,[...oval(.43,.39,22),[.43,0]],.035);c.restore()}
   else if(m=='wind'){c.save();c.translate(0,.19);const h=.035+.09*w;dot(c,0,0,.3,PAL.ink,h);ink(c,[[-.39,-.05],[-.3,0]],.03);ink(c,[[.3,0],[.39,-.06]],.03);c.restore()}
   else ink(c,m=='hurt'?[[-.3,.2],[-.15,.15],[0,.21],[.15,.15],[.3,.2]]:m=='low'?[[-.28,.24],[0,.14],[.28,.22]]:m=='trap'?[[-.26,.19],[.26,.19]]:m=='mad'?[[-.38,.11],[-.14,.23],[.14,.2],[.38,.1]]:[[-.38,.14+br*.01],[-.12,.2],[.14,.19],[.39,.12-br*.01]],.042)}});
 P.push({p:Z_.flap,x:.42*Math.cos(lean)+.78*Math.sin(lean),y:-.78+.42*Math.sin(lean),r:lean});
 for(const s of[-1,1]){const bob=wave(now,1500,s*1.6)*.05,x=s*(hit?.8:w?.74:.73),y=hit?.45:w?.26-.78*w+bob*.3:m=='trap'?.62:.3+bob;
  P.push({p:Z_.hand,x,y,r:hit?s*.9:w?s*(.25+.5*w):m=='trap'?-s*1.2:s*.12+bob,sx:-s*(hit?1.3:1.18),sy:hit?1.3:1.18})}
 for(const[x,y,i]of[[-.78,.58,0],[.82,.62,2],[.7,.76,4]])P.push({p:Z_.crumb,x,y:y+wave(now,750,i)*.04,r:i});
 return{parts:P,tint:e.angry?[PAL.lilacD,.14]:0}}

// pieces js/art/moves.js blows up when they strike
export const PROPS={shaving:[O_.bun],hand:[Z_.hand],crumb:[Z_.crumb]};
export {blades};
export const CREW_C={ruler,doll,gator,moth,boss_grind,boss_dragon,boss_blank};
