// Little paper stickers. Each icon is a list of shapes in a 100x100 box; icon() writes them as SVG and
// drawIcon() paints the same list on canvas, so the two always match.
import {PAL} from './palette.js';
import {GRAMMAR,MASTERS} from '../config.js';
const INK=PAL.ink,WH=PAL.white,BORDER=5;

/* ---- path strings ---- */
const n=v=>+v.toFixed(1);
const E=(x,y,rx,ry=rx)=>`M${n(x-rx)} ${n(y)}a${rx} ${ry} 0 1 0 ${n(2*rx)} 0a${rx} ${ry} 0 1 0 ${n(-2*rx)} 0Z`;
const R=(x,y,w,h,r=0)=>`M${x+r} ${y}h${w-2*r}q${r} 0 ${r} ${r}v${h-2*r}q0 ${r} ${-r} ${r}h${2*r-w}q${-r} 0 ${-r} ${-r}v${2*r-h}q0 ${-r} ${r} ${-r}Z`;
const L=(...p)=>p.reduce((s,v,i)=>s+(i%2?' ':i?'L':'M')+n(v),'');
const P=(...p)=>L(...p)+'Z';
const star=(x,y,a,b,k=5,rot=-1.5708)=>P(...Array.from({length:k*2},(_,i)=>{const t=rot+i*Math.PI/k,r=i%2?b:a;return[x+r*Math.cos(t),y+r*Math.sin(t)]}).flat());
// soft bumps round a circle: popcorn, medals
const bumps=(x,y,r,k,deep=1.14)=>{let d='';for(let i=0;i<=k;i++){const t=i/k*6.2832,m=t-3.1416/k,at=(a,q)=>`${n(x+q*Math.cos(a))} ${n(y+q*Math.sin(a))}`;d+=i?`Q${at(m,r*deep*1.04)} ${at(t,r)}`:'M'+at(t,r)}return d+'Z'};

/* ---- shapes ---- */
const A=(d,f,s,o)=>({d,f,s,...o});                        // cut-out piece: colour, one shade, ink outline, sticker border
const D=(d,f,o)=>({d,f,w:0,nb:1,...o});                   // flat detail inside
const K=(d,w=4,col=INK)=>({d,line:col,w,nb:1});           // pen line
const T=(d,f,t,o)=>({d,f,t,open:1,...o});                 // fat coloured tube with ink edges
const eye=(x,y,r,lx=0,ly=0)=>[A(E(x,y,r),WH,0,{w:3,nb:1}),D(E(x+lx*r*.3,y+ly*r*.3,r*.55),INK),D(E(x+lx*r*.3-r*.18,y+ly*r*.3-r*.2,Math.max(3,r*.26)),WH)];
const eyes=(x,y,r,gap,lx,ly)=>[...eye(x-gap,y,r,lx,ly),...eye(x+gap,y,r,lx,ly)];
const grin=(x,y,w,h)=>[A(`M${x-w} ${y}Q${x} ${y+w*.2} ${x+w} ${y}Q${x+w*.8} ${y+h} ${x} ${y+h}Q${x-w*.8} ${y+h} ${x-w} ${y}Z`,'#6b1f26',0,{w:3,nb:1}),...(h>16?[D(E(x,y+h*.76,w*.46,h*.17),PAL.pink)]:[])];
const shine=(d,w=6.5)=>K(d,w,WH);
const drop=(x,y,r,h)=>`M${x} ${y-h}C${x+r*.45} ${y-h*.55} ${x+r} ${y-r*.75} ${x+r} ${y}A${r} ${r} 0 1 1 ${x-r} ${y}C${x-r} ${y-r*.75} ${x-r*.45} ${y-h*.55} ${x} ${y-h}Z`;
const HEART='M50 84C22 66 11 51 11 35C11 22 20 14 31 14C40 14 47 20 50 28C53 20 60 14 69 14C80 14 89 22 89 35C89 51 78 66 50 84Z';
// a slanted pen: s runs from the tip up to the cap, o across it
const slant=(x,y)=>(...p)=>P(...p.flatMap(([s,o])=>[x+.707*(s+o),y-.707*(s-o)]));
const hi=slant(22,82),gl=slant(30,70),cr=slant(23,82);
const arc=(x,y,r,a,b,k=28)=>Array.from({length:k+1},(_,i)=>{const t=(a+(b-a)*i/(k||1))*Math.PI/180;return[x+r*Math.cos(t),y+r*Math.sin(t)]});
const ARROW=P(...[...arc(50,52,41,-30,245),...arc(50,52,48,245,245,0),...arc(50,52,33,282,282,0),...arc(50,52,18,245,245,0),...arc(50,52,26,245,-30)].flat()); // round, then the head

/* One object each, three colours at most, nothing thinner than 6, a face only with big eyes: judged at 28 px. */
const ICONS={
 heart:[A(HEART,PAL.red,PAL.redD),shine('M22 34Q23 24 33 23')],
 heartEmpty:[A(HEART,PAL.grey,PAL.greyD),K('M52 29L43 44L57 54L47 69',7),shine('M22 34Q23 24 33 23')],
 shield:[A('M50 9Q68 19 86 20Q88 66 50 92Q12 66 14 20Q32 19 50 9Z',PAL.sky,PAL.skyD,{mark:P(4,8,26,6,96,62,84,84),mf:WH})],
 ink:[A(drop(50,62,29,54),PAL.sky,PAL.skyD),...eyes(50,58,9.5,11.5,0,.3),...grin(50,72,9,10),shine('M33 45Q36 38 41 31')],
 pause:[A(R(20,14,23,72,10),PAL.yellow,PAL.yellowD),A(R(57,14,23,72,10),PAL.yellow,PAL.yellowD),shine('M28 24V46'),shine('M65 24V46')],
 play:[A('M24 19Q24 9 33 13L81 43Q90 50 81 57L33 87Q24 91 24 81Z',PAL.yellow,PAL.yellowD),shine('M33 27V52')],
 eraser:[A('M12 60L48 20Q53 15 59 19L85 42Q90 47 86 52L51 90Q46 94 41 90L13 68Q9 64 12 60Z',PAL.pink,PAL.pinkD),A('M28 43L68 72L51 90Q46 94 41 90L13 68Q9 64 12 60Z',PAL.sky,PAL.skyD),shine('M45 34L56 23')],
 cast:[T('M16 87L50 53',PAL.lilac,12),A(star(60,41,39,18),PAL.yellow,PAL.yellowD)],
 book:[A('M7 23Q30 14 50 27Q70 14 93 23V80Q70 72 50 85Q30 72 7 80Z',PAL.red,PAL.redD),A('M14 21Q33 15 50 28V77Q33 66 14 72Z',WH,PAL.grey,{w:3}),A('M86 21Q67 15 50 28V77Q67 66 86 72Z',WH,PAL.grey,{w:3}),K('M22 37L41 42M22 53L41 58M59 42L78 37M59 58L78 53',6.5,PAL.greyD),A('M43 74H57V95L50 89L43 95Z',PAL.yellow,0,{w:3.4})],
 gear:[A(P(...Array.from({length:32},(_,i)=>{const a=(i-.5)/32*6.2832,r=i%4<2?41:29;return[50+r*Math.cos(a),50+r*Math.sin(a)]}).flat()),PAL.grey,PAL.greyD),A(E(50,50,14),PAL.cream,0)],
 trophy:[T('M28 26C8 22 9 52 35 53',PAL.gold,8),T('M72 26C92 22 91 52 65 53',PAL.gold,8),A('M25 12H75C75 46 66 63 50 63C34 63 25 46 25 12Z',PAL.gold,PAL.goldD),A(R(43,61,14,15),PAL.gold,PAL.goldD),A(R(26,73,48,18,5),PAL.lilac,PAL.lilacD),shine('M34 21V36')],
 daily:[A(R(10,17,80,73,10),WH,PAL.grey),A('M10 28Q10 17 21 17H79Q90 17 90 28V39H10Z',PAL.red,PAL.redD),T('M30 9V25',PAL.grey,8),T('M70 9V25',PAL.grey,8),A(star(50,65,22,11),PAL.yellow,PAL.yellowD)],
 share:[A('M6 46L93 9L68 84L47 64Z',WH,PAL.grey),A('M47 64L93 9L34 56L39 89L53 70Z',PAL.sky,PAL.skyD)],
 sound:[A(R(8,34,22,32,5),PAL.lilac,PAL.lilacD),A('M26 36L51 14Q57 10 57 18V82Q57 90 51 86L26 64Z',PAL.yellow,PAL.yellowD),T('M69 35Q79 50 69 65',PAL.sky,7),T('M81 22Q101 50 81 78',PAL.sky,7)],
 music:[T('M37 71V24L82 14V62',PAL.lilac,9),T('M37 29L82 19',PAL.lilac,12),A(E(25,74,16,14),PAL.pink,PAL.pinkD),A(E(70,66,16,14),PAL.sky,PAL.skyD)],
 back:[A('M8 50L44 17Q50 12 50 20V34H85Q92 34 92 41V59Q92 66 85 66H50V80Q50 88 44 83Z',PAL.orange,PAL.orangeD),shine('M22 48L39 32')],
 lock:[T('M31 47V31C31 6 69 6 69 31V47',PAL.grey,11),A(R(16,41,68,50,12),PAL.yellow,PAL.yellowD),D(E(50,60,9),INK),D('M45 63L41 80H59L55 63Z',INK)],
 stamp:[A(E(50,17,18,13),PAL.orange,PAL.orangeD),A('M40 28H60L64 47H36Z',PAL.orange,PAL.orangeD),A(R(14,44,72,31,10),PAL.lilac,PAL.lilacD),A(R(19,75,62,14,4),PAL.red,PAL.redD),...eyes(50,59,8.5,11,0,.4)],

 /* ---- upgrade stickers ---- */
 nib:[A(R(32,71,36,25,6),PAL.lilac,PAL.lilacD),A('M50 3C55 21 73 43 79 58Q83 69 70 76H30Q17 69 21 58C27 43 45 21 50 3Z',PAL.grey,PAL.greyD),K('M50 9V33',6),D(E(50,35,6.5),INK),
  A('M25 45Q50 39 75 45L79 59Q50 52 21 59Z',PAL.red,PAL.redD),A('M75 47L97 38L89 51L98 63L77 58Z',PAL.red,PAL.redD)],
 socks:[A('M27 15H63V52Q63 58 69 61L83 68Q96 76 88 88Q79 98 63 91L39 79Q26 72 27 58Z',PAL.sky,PAL.skyD),A(R(22,4,46,16,6),PAL.sky,PAL.skyD),A(P(58,27,36,57,50,57,39,84,76,47,61,47,75,27),PAL.yellow,PAL.yellowD)],
 bang:[T('M60 30C60 14 74 10 81 19',PAL.cream,6),A(R(45,23,23,16,5),PAL.grey,PAL.greyD),A(E(47,62,33),PAL.lilacD,INK),...eyes(47,50,9.5,12,.3,-.3),...grin(47,64,21,21),D('M34 66L39 75L44 67ZM50 67L55 75L60 66Z',WH),shine('M22 55Q24 43 33 38'),A(star(82,21,18,8,7),PAL.orange,PAL.orangeD,{w:3})],
 wrap:[A('M14 5H78L95 22V85Q95 95 85 95H15Q5 95 5 85V14Q5 5 14 5Z',PAL.mintD),A(P(78,5,78,22,95,22),PAL.mint,0,{w:3.4}),
  ...[[29,30],[68,30],[29,70]].flatMap(([x,y])=>[A(E(x,y,16.5),WH,PAL.mint,{w:3,nb:1}),K(`M${x-8} ${y-1}Q${x-7} ${y-8} ${x+1} ${y-9}`,6,PAL.mintD)]),A(E(68,70,16.5),PAL.mint,0,{w:3,nb:1}),K('M58 66L68 73L78 64M68 73L66 82',6)],
 crayon:[A('M71 1C80 13 97 17 97 33C97 46 85 54 71 54C57 54 45 46 45 33C45 24 53 21 54 12C60 21 66 20 67 14C67 8 69 4 71 1Z',PAL.orange,PAL.orangeD),D('M71 17C77 27 87 29 87 37C87 45 80 48 71 48C62 48 55 44 55 37C55 31 61 30 62 25C66 29 70 26 71 17Z',PAL.yellow),
  A(cr([0,-17],[50,-17],[50,17],[0,17]),PAL.red,PAL.redD,{mark:cr([8,-20],[16,-20],[16,20],[8,20])+cr([32,-20],[40,-20],[40,20],[32,20]),mf:INK}),A(cr([50,-13],[70,-5],[72,0],[70,5],[50,13]),PAL.red,PAL.redD)],
 wet:[T('M50 26V48',PAL.grey,6),A(drop(50,75,21,34),PAL.sky,PAL.skyD),A('M8 34Q14 5 50 5Q86 5 92 34Q81 27 71 35Q61 27 50 35Q39 27 29 35Q19 27 8 34Z',PAL.red,PAL.redD),shine('M37 74Q37 68 41 63')],
 mirror:[A(R(41,78,18,19,7),PAL.lilac,PAL.lilacD),A(E(50,43,32,41),PAL.lilac,PAL.lilacD),A(E(50,43,23,32),PAL.mint,PAL.mintD,{w:3.4,nb:1}),K('M37 43L54 23',9,WH),K('M42 62L63 37',7,WH)],
 carbon:[A(P(33,4,93,4,93,70,33,70),PAL.lilac,PAL.lilacD),K('M43 26Q52 11 60 24T76 23T85 17',9,WH),A(P(7,30,69,30,69,96,7,96),WH,PAL.grey),K('M17 62Q26 47 34 60T50 59T59 53',9,PAL.lilacD)],
 well:[A('M33 34H67V43Q81 46 81 58L78 82Q77 91 66 91H34Q23 91 22 82L19 58Q19 46 33 43Z',PAL.mint,PAL.mintD),D('M22 58Q35 51 50 58T78 57L75 81Q74 87 66 87H34Q26 87 25 81Z',PAL.sky),A(R(29,25,42,12,5),PAL.mint,PAL.mintD),
  ...eyes(50,70,9,11,.2,-.6),shine('M27 52Q25 57 26 65'),A('M58 4L80 8Q84 9 83 13L81 21Q80 24 76 23L56 19Q53 18 54 15L55 7Q55 4 58 4Z',PAL.lilac,PAL.lilacD),T('M36 25C30 12 18 14 17 24C16 32 26 33 26 26',PAL.lilac,7)],
 refill:[A(ARROW,PAL.sky,PAL.skyD),A(drop(50,58,15,27),PAL.sky,PAL.skyD)],
 tape:[A('M58 76L98 82L90 88L95 97L56 90Z',PAL.yellow,PAL.yellowD),A(E(47,47,42),PAL.yellow,PAL.yellowD),A(E(47,47,26),WH,0),A('M47 27Q55 33 65 33Q66 56 47 68Q28 56 29 33Q39 33 47 27Z',PAL.sky,PAL.skyD)],
 snack:[A('M57 13C39 6 16 17 11 39C5 66 24 89 50 89C73 90 90 73 90 50Q80 52 77 44Q68 45 68 36Q58 33 61 24Q54 20 57 13Z',PAL.gold,PAL.orangeD),...[[27,31],[22,57],[42,23],[72,68],[36,78],[59,80]].map(([x,y])=>D(E(x,y,5,4.4),PAL.goldD)),
  ...eyes(45,48,9.5,12,.9,-.6),A('M37 66Q45 59 54 65Q55 74 45 73Q37 74 37 66Z','#6b1f26',0,{w:3,nb:1}),A(E(84,27,6),PAL.gold,0,{w:3})],
 drip:[A(R(1,17,19,39,4),PAL.grey,PAL.greyD),A('M17 23H64Q86 23 86 46V54H62V49Q62 45 56 45H17Z',PAL.grey,PAL.greyD),T('M43 23V11',PAL.grey,10),A(R(22,1,42,14,6),PAL.red,PAL.redD),A(R(57,50,34,12,4),PAL.grey,PAL.greyD),A(drop(74,81,17,22),PAL.sky,PAL.skyD),shine('M28 32H52')],
 popcorn:[A(bumps(30,40,13,7),PAL.cream,PAL.gold,{w:3}),A(bumps(70,40,13,7),PAL.cream,PAL.gold,{w:3}),A(bumps(50,36,15,8),PAL.cream,PAL.gold,{w:3}),A('M19 43H81L72 93H28Z',WH,PAL.grey),D('M31 45H43L45 91H35ZM57 45H69L65 91H55Z',PAL.red),A(R(16,40,68,10,4),PAL.red,PAL.redD),
  ...eyes(50,66,8.5,10.5,0,-.7),A(E(50,81,5.5,6.5),'#6b1f26',0,{w:3,nb:1}),A(bumps(68,14,11,7),PAL.cream,PAL.gold,{w:3})],
 glitter:[A(gl([0,-15],[66,-15],[78,-8],[78,8],[66,15],[0,15]),PAL.pink,PAL.pinkD,{mark:gl([46,-22],[58,-22],[58,22],[46,22]),mf:PAL.pinkD}),A(star(29,72,27,12),PAL.yellow,PAL.yellowD)],
 marker:[T('M22 89H92',PAL.yellow,10),A(hi([0,5],[4,-8],[19,-11],[19,11]),PAL.yellow,PAL.yellowD),A(hi([17,-17],[68,-17],[68,17],[17,17]),PAL.green,PAL.greenD),A(hi([68,-18],[82,-18],[82,18],[68,18]),PAL.greenD)],
 clip:[T('M62 57V68C62 80 44 80 44 68V28C44 5 81 5 81 28V72C81 100 23 100 23 72V26',PAL.pink,9,{w:2.5}),...eyes(52.5,42,10,10.5,.3,.4)],
 nap:[T('M27 80L18 92',PAL.grey,8),T('M63 80L72 92',PAL.grey,8),A(E(19,31,14,13),PAL.yellow,PAL.yellowD),A(E(64,26,14,13),PAL.yellow,PAL.yellowD),A(E(45,58,32),PAL.red,PAL.redD),A(E(45,58,23),WH,PAL.grey,{w:3.4,nb:1}),K('M45 41V58H59',7.5),T('M80 5H96L80 23H96',PAL.lilac,7)],
};

/* ---- grammar cards and masterpiece medals, drawn from the same strokes the game shows ---- */
const strokes=(list,x,w,y=x)=>list.map(s=>s.map((p,i)=>(i?'L':'M')+n(x+p[0]*w)+' '+n(y+p[1]*w)).join('')).join('');
const HUE={line:[PAL.yellow,PAL.yellowD],corner:[PAL.orange,PAL.orangeD],loop:[PAL.sky,PAL.skyD],cross:[PAL.red,PAL.redD],beam:[PAL.green,PAL.greenD],
 zigzag:[PAL.red,PAL.redD],star:[PAL.lilac,PAL.lilacD],hash:[PAL.green,PAL.greenD],infinity:[PAL.pink,PAL.pinkD],spiral:[PAL.sky,PAL.skyD],sun:[PAL.orange,PAL.orangeD]};
for(const g of GRAMMAR){const card=A(R(8,8,84,84,17),...HUE[g.k]);
 ICONS['g_'+g.k]=g.k=='beam'?[card,T('M20 33H64M20 67H64',WH,9,{nb:1}),A(P(60,20,84,33,60,46),WH,0,{nb:1}),A(P(60,54,84,67,60,80),WH,0,{nb:1})]
  :[card,T(strokes(g.i,14,72),WH,9,{nb:1}),...(g.k=='cross'?[A(star(50,50,21,11,8),PAL.yellow,PAL.yellowD,{nb:1})]:[])]}
// two medals are simplified so that they survive being small
const TURNS=[Array.from({length:40},(_,i)=>{const a=i/39*11,r=.05+.4*i/39;return[.5+r*Math.cos(a),.5+r*Math.sin(a)]})];
const RAYS=[Array.from({length:17},(_,i)=>{const a=i/16*6.2832;return[.5+.13*Math.cos(a),.5+.13*Math.sin(a)]}),...Array.from({length:8},(_,i)=>{const c=Math.cos(i*.7854),s=Math.sin(i*.7854);return[[.5+.36*c,.5+.36*s],[.5+.5*c,.5+.5*s]]})];
for(const m of MASTERS){const list=m.k=='spiral'?TURNS:m.k=='sun'?RAYS:m.i;
 ICONS['m_'+m.k]=[A('M27 70L14 95L28 91L35 99L47 78Z',PAL.red,PAL.redD),A('M73 70L86 95L72 91L65 99L53 78Z',PAL.red,PAL.redD),A(bumps(50,46,42,16,1.07),PAL.gold,PAL.goldD),A(E(50,46,36),...HUE[m.k],{w:3,nb:1}),
  {d:strokes(list,22,56,18),f:WH,t:7,w:2.6,open:1,nb:1}]}

/* ---- one list of paint steps for both renderers ---- */
const steps=new Map();
function paint(name){
 let s=steps.get(name);if(s)return s;
 const list=ICONS[name]||[A(E(50,50,34),PAL.grey,PAL.greyD)],solid=list.filter(e=>!e.nb);
 s=[];
 for(const[col,dx,dy]of[['shadow',3,5],[WH,0,0]])for(const e of solid)s.push({d:e.d,fill:e.open?null:col,stroke:col,sw:(e.open?e.t+(e.w??3.5)*2:(e.w??4))+BORDER*2,dx,dy});
 for(const e of list){
  if(e.line)s.push({d:e.d,stroke:e.line,sw:e.w});
  else if(e.open)s.push({d:e.d,stroke:INK,sw:e.t+(e.w??3.5)*2},{d:e.d,stroke:e.f,sw:e.t});
  else{const w=e.w??4;
   if(e.s)s.push({d:e.d,fill:e.s,clip:e.d},{d:e.d,fill:e.f,clip:e.d,dx:-5,dy:-6});
   else if(e.mark)s.push({d:e.d,fill:e.f});
   if(e.mark)s.push({d:e.mark,fill:e.mf,clip:e.d});
   s.push({d:e.d,fill:e.s||e.mark?null:e.f,stroke:w?INK:null,sw:w})}}
 steps.set(name,s);return s}

let uid=0;
export function icon(name,size=32){
 let defs='',body='';const col=c=>c=='shadow'?`var(--shadow,${PAL.shadow})`:c||'none';
 for(const q of paint(name)){
  let el=`<path d="${q.d}"${q.dx?` transform="translate(${q.dx} ${q.dy})"`:''} style="fill:${col(q.fill)};stroke:${col(q.stroke)};stroke-width:${q.sw||0}"/>`;
  if(q.clip){const id='ec'+ ++uid;defs+=`<clipPath id="${id}"><path d="${q.clip}"/></clipPath>`;el=`<g clip-path="url(#${id})">${el}</g>`}
  body+=el}
 return`<svg class="ic" width="${size}" height="${size}" viewBox="0 0 100 100" overflow="visible" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${defs?`<defs>${defs}</defs>`:''}${body}</svg>`}

function run(c,name,shadow){
 c.lineCap=c.lineJoin='round';const col=v=>v=='shadow'?shadow:v;
 for(const q of paint(name)){c.save();if(q.clip)c.clip(new Path2D(q.clip));if(q.dx)c.translate(q.dx,q.dy);const p=new Path2D(q.d);
  if(q.fill){c.fillStyle=col(q.fill);c.fill(p)}if(q.stroke&&q.sw){c.strokeStyle=col(q.stroke);c.lineWidth=q.sw;c.stroke(p)}c.restore()}}

const shots=new Map();
// centred on x,y
export function drawIcon(ctx,name,x,y,size,theme){
 const m=ctx.getTransform(),px=Math.ceil(size*(Math.hypot(m.a,m.b)||1)/4)*4;if(px<4)return;
 const shadow=theme?.shadow||PAL.shadow,k=name+px+shadow;let c=shots.get(k);
 if(!c){c=document.createElement('canvas');c.width=c.height=Math.ceil(px*1.16);const g=c.getContext('2d');g.translate(px*.08,px*.08);g.scale(px/100,px/100);run(g,name,shadow);shots.set(k,c);if(shots.size>160)shots.delete(shots.keys().next().value)}
 const z=size/px;ctx.drawImage(c,x-size*.58,y-size*.58,c.width*z,c.height*z)}
export const ICON_NAMES=Object.keys(ICONS);
