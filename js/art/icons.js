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
// soft bumps round a circle: cookies, medals, popcorn
const bumps=(x,y,r,k,deep=1.14)=>{let d='';for(let i=0;i<=k;i++){const t=i/k*6.2832,m=t-3.1416/k,at=(a,q)=>`${n(x+q*Math.cos(a))} ${n(y+q*Math.sin(a))}`;d+=i?`Q${at(m,r*deep*1.04)} ${at(t,r)}`:'M'+at(t,r)}return d+'Z'};

// tilt a path written with absolute M, L, C, Q only
const turn=(d,deg,cx,cy)=>{const a=deg*Math.PI/180,c=Math.cos(a),q=Math.sin(a);return d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,x,y)=>n(cx+(x-cx)*c-(y-cy)*q)+' '+n(cy+(x-cx)*q+(y-cy)*c))};

/* ---- shapes ---- */
const A=(d,f,s,o)=>({d,f,s,...o});                        // cut-out piece: colour, one shade, ink outline, sticker border
const D=(d,f,o)=>({d,f,w:0,nb:1,...o});                   // flat detail inside
const K=(d,w=4,col=INK)=>({d,line:col,w,nb:1});           // pen line
const T=(d,f,t,o)=>({d,f,t,open:1,...o});                 // fat coloured tube with ink edges
const eye=(x,y,r,lx=0,ly=0)=>[A(E(x,y,r),WH,0,{w:2.6,nb:1}),D(E(x+lx*r*.35,y+ly*r*.35,r*.52),INK),D(E(x+lx*r*.35-r*.18,y+ly*r*.35-r*.2,r*.17),WH)];
const eyes=(x,y,r,gap,lx,ly)=>[...eye(x-gap,y,r,lx,ly),...eye(x+gap,y,r,lx,ly)];
const shut=(x,y,r,up)=>K(`M${x-r} ${y}Q${x} ${y+(up?-r*1.3:r*1.3)} ${x+r} ${y}`,3.4);
const grin=(x,y,w,h)=>[A(`M${x-w} ${y}Q${x} ${y+w*.2} ${x+w} ${y}Q${x+w*.8} ${y+h} ${x} ${y+h}Q${x-w*.8} ${y+h} ${x-w} ${y}Z`,'#6b1f26',0,{w:2.8,nb:1}),D(E(x,y+h*.76,w*.46,h*.17),PAL.pink)];
const blush=(x,y,gap)=>[D(E(x-gap,y,4.5,3),PAL.pink),D(E(x+gap,y,4.5,3),PAL.pink)];
const shine=(d,w=5)=>K(d,w,WH);
const twinkle=(x,y,r,f=PAL.yellow)=>A(star(x,y,r,r*.36,4),f,0,{w:2.4});
const drop=(x,y,r,h)=>`M${x} ${y-h}C${x+r*.45} ${y-h*.55} ${x+r} ${y-r*.75} ${x+r} ${y}A${r} ${r} 0 1 1 ${x-r} ${y}C${x-r} ${y-r*.75} ${x-r*.45} ${y-h*.55} ${x} ${y-h}Z`;
const HEART='M50 84C22 66 11 51 11 35C11 22 20 14 31 14C40 14 47 20 50 28C53 20 60 14 69 14C80 14 89 22 89 35C89 51 78 66 50 84Z';

const ICONS={
 heart:[A(HEART,PAL.red,PAL.redD),shine('M22 34Q23 24 33 23')],
 heartEmpty:[A(HEART,PAL.grey,PAL.greyD),K('M52 28L44 44L57 53L47 68',4),shine('M22 34Q23 24 33 23')],
 shield:[A('M50 9Q68 19 86 20Q88 66 50 92Q12 66 14 20Q32 19 50 9Z',PAL.sky,PAL.skyD),T('M50 34C68 32 72 52 62 62C50 73 31 64 33 49C34 39 44 34 56 37',WH,6,{nb:1})],
 ink:[A(drop(50,62,29,54),PAL.sky,PAL.skyD),...eyes(50,58,9,11,0,.3),...grin(50,71,9,9),shine('M31 62Q31 53 36 46')],
 pause:[A(R(20,14,23,72,10),PAL.yellow,PAL.yellowD),A(R(57,14,23,72,10),PAL.yellow,PAL.yellowD),shine('M28 24V46'),shine('M65 24V46')],
 play:[A('M24 19Q24 9 33 13L81 43Q90 50 81 57L33 87Q24 91 24 81Z',PAL.green,PAL.greenD),shine('M33 27V52')],
 eraser:[A('M12 60L48 20Q53 15 59 19L85 42Q90 47 86 52L51 90Q46 94 41 90L13 68Q9 64 12 60Z',PAL.pink,PAL.pinkD),A('M28 43L68 72L51 90Q46 94 41 90L13 68Q9 64 12 60Z',PAL.sky,PAL.skyD),K('M27 58L51 76',3,WH),A(E(76,80,5,4),PAL.pink,0,{w:2.4}),A(E(89,70,3.4),PAL.pink,0,{w:2}),shine('M45 34L55 24',4)],
 cast:[T('M17 85L52 50',PAL.lilac,10),A(star(62,37,30,13),PAL.yellow,PAL.yellowD),...eyes(62,37,5.5,7,0,0),K('M55 48Q62 53 69 48',3),twinkle(22,29,11,PAL.sky),twinkle(83,75,9,PAL.pink)],
 book:[A('M8 24Q30 15 50 27Q70 15 92 24V80Q70 72 50 85Q30 72 8 80Z',PAL.red,PAL.redD),A('M14 22Q33 16 50 28V77Q33 66 14 72Z',WH,PAL.grey,{w:3}),A('M86 22Q67 16 50 28V77Q67 66 86 72Z',WH,PAL.grey,{w:3}),K('M22 34L42 38M22 45L42 49M22 56L36 59',3,PAL.greyD),...eyes(68,42,7,8,-.6,.3),K('M60 57Q68 62 76 55',3),A('M45 76L55 76L55 93L50 88L45 93Z',PAL.yellow,0,{w:3,nb:1})],
 gear:[A(P(...Array.from({length:32},(_,i)=>{const a=(i-.5)/32*6.2832,r=i%4<2?39:29;return[50+r*Math.cos(a),50+r*Math.sin(a)]}).flat()),PAL.grey,PAL.greyD),A(E(50,50,18),PAL.cream,0,{w:3.4,nb:1}),...eyes(50,47,6,7.5,.5,.3),K('M44 58Q50 62 56 58',2.8)],
 trophy:[T('M28 26C9 22 10 50 34 52',PAL.gold,7),T('M72 26C91 22 90 50 66 52',PAL.gold,7),A('M25 13H75C75 46 66 62 50 62C34 62 25 46 25 13Z',PAL.gold,PAL.goldD),A(R(44,61,12,14),PAL.gold,PAL.goldD),A(R(28,74,44,15,5),PAL.lilac,PAL.lilacD),shut(40,31,5,1),shut(60,31,5,1),...grin(50,38,11,10),shine('M33 21V36')],
 daily:[A(R(12,18,76,70,10),WH,PAL.grey),A('M12 28Q12 18 22 18H78Q88 18 88 28V38H12Z',PAL.red,PAL.redD),T('M31 11V26',PAL.grey,6),T('M69 11V26',PAL.grey,6),A(E(50,63,15),PAL.yellow,PAL.yellowD,{w:3,nb:1}),K('M50 41V44M28 63H31M69 63H72M50 82V84M35 49L37 51M65 49L63 51M35 78L37 76M65 78L63 76',3.6,PAL.orange),...eyes(50,60,4,6,0,0),K('M43 69Q50 75 57 69',3)],
 share:[A('M8 46L91 12L68 82L47 64Z',WH,PAL.grey),A('M47 64L91 12L35 56L40 85L52 69Z',PAL.sky,PAL.skyD),K('M10 71L22 66M15 85L29 77M5 58L12 56',4)],
 sound:[A(R(9,35,22,30,5),PAL.lilac,PAL.lilacD),A('M27 37L52 15Q58 11 58 19V81Q58 89 52 85L27 63Z',PAL.yellow,PAL.yellowD),T('M68 36Q77 50 68 64',PAL.sky,6),T('M78 24Q96 50 78 76',PAL.sky,6)],
 music:[T('M36 71V23L81 13V62',PAL.lilac,8),T('M36 36L81 26',PAL.lilac,8),A(E(25,73,15,13),PAL.pink,PAL.pinkD),A(E(70,66,15,13),PAL.sky,PAL.skyD),shut(20,71,3.5,1),shut(31,71,3.5,1),K('M21 79Q25 83 30 78',2.8),...eyes(70,63,4.2,6,0,.3),K('M66 72Q70 76 75 71',2.8)],
 back:[A('M10 46L40 17Q46 12 46 20V33C76 30 93 48 89 85Q87 90 83 84C76 64 64 59 46 61V72Q46 80 40 75Z',PAL.orange,PAL.orangeD),shine('M22 45L37 30',4.5)],
 lock:[T('M31 47V31C31 7 69 7 69 31V47',PAL.grey,10),A(R(18,42,64,47,11),PAL.yellow,PAL.yellowD),shut(34,57,6,0),shut(66,57,6,0),D(E(50,68,6.5),INK),D('M46 70L43 82H57L54 70Z',INK),K('M27 49L40 53M73 49L60 53',3.4)],
 stamp:[A(E(50,22,17,14),PAL.orange,PAL.orangeD),A('M40 32H60Q58 45 65 54H35Q42 45 40 32Z',PAL.orange,PAL.orangeD),A(R(17,53,66,18,7),PAL.lilac,PAL.lilacD),A(R(21,70,58,8,2),PAL.red,0,{w:3}),K('M20 87Q30 82 38 87T56 87T80 86',5,PAL.red),...eyes(50,44,4.5,6,0,.4),shine('M24 59H40',4)],

 /* ---- upgrade stickers ---- */
 nib:[A(R(38,82,24,15,5),PAL.lilac,PAL.lilacD),A(R(29,70,42,15,4),PAL.grey,PAL.greyD),A('M50 3C55 20 74 42 79 57Q83 68 71 74H29Q17 68 21 57C26 42 45 20 50 3Z',PAL.yellow,PAL.yellowD),
  K('M50 5V30',3.2),D(E(50,31,4),INK),A('M31 35Q50 30 69 35L73 46Q50 40 27 46Z',PAL.red,PAL.redD,{w:3}),A('M70 37L93 27L85 41L95 51L72 46Z',PAL.red,PAL.redD,{w:3}),
  ...eyes(50,58,7.5,10.5,.3,.1),K('M31 47L45 52M69 47L55 52',4.4),K('M41 69Q50 64 59 69',3.2),twinkle(80,13,11,WH)],
 socks:[A('M14 24H38V55Q38 62 45 65L55 70Q64 77 58 85Q50 92 38 86L22 77Q13 71 14 60Z',PAL.pink,PAL.pinkD),
  A('M44 30H72V60Q72 66 79 69L86 73Q94 82 86 90Q78 95 66 90L51 81Q43 76 44 66Z',PAL.sky,PAL.skyD),D(R(45,35,26,6),WH),D(R(45,45,26,4),PAL.yellow),D(R(15,31,22,6),WH),
  ...eyes(58,58,7.5,7.8,0,-.2),K('M49 74L53 70L58 75L63 70L68 74',3),A('M68 6L52 24H61L54 40L81 17H70L79 6Z',PAL.yellow,PAL.yellowD,{w:3}),K('M16 18L11 8M27 17V6M37 18L43 9M84 36L94 31M85 47L96 48',3.6)],
 bang:[T('M60 30C60 14 74 10 81 19',PAL.cream,5),A(R(45,23,23,16,5),PAL.grey,PAL.greyD),A(E(47,62,33),PAL.lilacD,INK),...eyes(47,50,9,12,.3,-.3),...grin(47,64,21,21),D('M34 66L38 74L42 67ZM52 67L56 74L60 66Z',WH),shine('M22 55Q24 43 33 38'),A(star(82,21,17,7,7),PAL.orange,PAL.orangeD,{w:3}),D(star(82,21,8,3.5,7),PAL.yellow)],
 wrap:[A(R(10,12,80,76,9),PAL.mint,PAL.mintD),...[[27,29],[50,29],[73,29],[27,51],[73,51],[27,73],[50,73]].flatMap(([x,y])=>[A(E(x,y,9.6),WH,PAL.mint,{w:2.4,nb:1}),shine(`M${x-4.5} ${y-1}Q${x-3.5} ${y-5} ${x+.5} ${y-5.5}`,2.6)]),
  A(E(50,51,13),WH,PAL.mint,{w:2.8,nb:1}),...eyes(50,49,4,5,0,0),K('M45 57Q50 54 55 57',2.4),A(star(75,74,14,7,8),PAL.yellow,PAL.yellowD,{w:3}),K('M70 74H80',2.6)],
 crayon:[A('M29 45L55 40L69 88Q70 93 65 94L46 98Q41 99 40 94Z',PAL.red,PAL.redD),A('M29 45L34 30Q39 24 46 28L55 40Z',PAL.red,PAL.redD),
  A('M32 53L58 48L66 83L42 89Z',PAL.cream,PAL.gold,{w:3,nb:1}),K('M43 83Q48 79 53 81T63 78',2.6,PAL.orange),...eyes(48,64,7,8,.2,-.8),A(E(52,77,4.6,5.4),'#6b1f26',0,{w:2.6,nb:1}),
  A('M36 31C22 26 23 11 34 5C33 14 40 15 42 9C45 2 52 4 55 1C54 11 68 14 63 27C60 36 46 38 36 31Z',PAL.orange,PAL.orangeD),D('M40 29C34 25 36 18 41 16C42 21 46 21 49 15C55 20 56 30 49 31C45 32 42 31 40 29Z',PAL.yellow),A(drop(75,54,5.5,12),PAL.sky,0,{w:2.4})],
 wet:[A(drop(50,68,24,38),PAL.sky,PAL.skyD),shut(40,66,6,1),shut(60,66,6,1),...blush(50,73,17),...grin(50,73,8,8),T('M50 20V48',PAL.grey,4),A('M12 33Q18 6 50 6Q82 6 88 33Q78 27 69 34Q60 27 50 34Q40 27 31 34Q22 27 12 33Z',PAL.red,PAL.redD),K('M50 6V34M31 34Q33 14 50 6Q67 14 69 34',2.4),
  A(drop(12,62,4.5,10),PAL.sky,0,{w:2.2}),A(drop(89,55,4.5,10),PAL.sky,0,{w:2.2}),A(drop(84,82,4,9),PAL.sky,0,{w:2.2})],
 mirror:[A('M44 68H58L62 90Q62 95 51 95Q40 95 40 90Z',PAL.lilac,PAL.lilacD),A(E(50,42,35,34),PAL.lilac,PAL.lilacD),A(E(50,42,25,24),PAL.mint,PAL.mintD,{w:3,nb:1}),
  ...eye(41,37,6.5,.4,0),shut(60,37,6,1),...grin(50,48,12,8),A('M50 54Q50 66 57 64Q62 62 59 53Z',PAL.pink,PAL.pinkD,{w:2.6,nb:1}),shine('M31 34Q34 24 44 21',4),A(E(50,9,5),PAL.yellow,0,{w:2.6}),twinkle(86,14,9,WH)],
 carbon:[A('M37 9L86 15L78 76L29 70Z',PAL.lilac,PAL.lilacD),A('M14 26L63 24L66 89L17 91Z',WH,PAL.grey),
  ...eyes(39,47,6.5,9,.5,0),K('M28 66Q40 77 52 65',3.6),...eyes(65,34,5,7,.5,0),D('M54 49Q61 42 66 48Q71 42 79 48Q76 55 66 50Q57 55 54 49Z',INK),K('M22 32H34',3,PAL.sky)],
 well:[A('M33 34H67V43Q81 46 81 58L78 82Q77 91 66 91H34Q23 91 22 82L19 58Q19 46 33 43Z',PAL.mint,PAL.mintD),D('M22 58Q35 51 50 58T78 57L75 81Q74 87 66 87H34Q26 87 25 81Z',PAL.ink),A(R(29,25,42,12,5),PAL.mint,PAL.mintD),
  ...eyes(50,70,8,10.5,.2,-.6),shine('M27 52Q25 57 26 65',4),A('M58 4L80 8Q84 9 83 13L81 21Q80 24 76 23L56 19Q53 18 54 15L55 7Q55 4 58 4Z',PAL.orange,PAL.orangeD),T('M36 25C30 12 18 14 17 24C16 32 26 33 26 26',PAL.lilac,7),D(E(32,20,1.8),WH)],
 refill:[T('M43 78L32 88',INK,3),T('M57 78L70 82',INK,3),A('M17 84L31 82Q38 84 37 92Q28 96 17 92Z',PAL.red,PAL.redD),A('M68 76L80 71Q90 73 90 82Q80 90 70 87Z',PAL.red,PAL.redD),
  A('M80 10C72 22 79 32 76 47C73 66 62 80 47 80C29 80 19 66 22 52C27 30 58 30 80 10Z',PAL.sky,PAL.skyD),...eyes(53,52,8,9.5,.8,0),K('M39 41L52 45M70 40L58 45',3.6),...grin(55,63,9,9),K('M6 40H20M3 54H16M8 68H18',4.4),shine('M31 56Q31 47 39 43')],
 tape:[A('M10 87Q8 74 22 73H30L68 76Q70 62 72 52Q74 40 84 42Q94 46 90 60L86 76Q83 89 68 89H16Q10 90 10 87Z',PAL.green,PAL.greenD),T('M76 46L71 26',PAL.green,4),T('M86 46L90 27',PAL.green,4),...eye(70,23,8,.3,.2),...eye(91,24,8,.3,.2),
  A(E(39,52,31),PAL.yellow,PAL.yellowD),A(E(39,52,13),PAL.cream,PAL.gold,{w:3.4,nb:1}),K('M39 29C54 29 63 40 62 54',3,PAL.yellowD),shine('M15 49Q17 35 30 28'),A('M9 62L-1 70L4 73L2 78L8 76L17 72Z',PAL.cream,0,{w:2.4}),K('M76 62Q81 67 86 61',3),...blush(81,69,0).slice(0,1)],
 snack:[A('M57 13C39 6 16 17 11 39C5 66 24 89 50 89C73 90 90 73 90 50Q80 52 77 44Q68 45 68 36Q58 33 61 24Q54 20 57 13Z',PAL.gold,PAL.orangeD),...[[27,31],[22,57],[42,23],[72,68],[36,77],[59,79]].map(([x,y])=>D(E(x,y,4.6,4),'#6b3b1f')),
  ...eyes(45,48,9,11.5,.9,-.6),A('M37 66Q45 59 54 65Q55 74 45 73Q37 74 37 66Z','#6b1f26',0,{w:2.8,nb:1}),A(drop(19,45,4.5,10),PAL.sky,0,{w:2.2,nb:1}),D(E(83,27,3.4),PAL.orangeD),A(E(84,30,4),PAL.gold,0,{w:2.4}),A(E(77,17,2.8),PAL.gold,0,{w:2})],
 drip:[A(R(5,17,16,32,4),PAL.grey,PAL.greyD),A('M18 23H59Q76 23 76 40V50H58V43Q58 39 53 39H18Z',PAL.grey,PAL.greyD),T('M40 22V11',PAL.grey,7),A(R(25,5,30,11,5),PAL.red,PAL.redD),A(R(54,47,26,9,3),PAL.grey,PAL.greyD),
  A(drop(67,77,15,22),PAL.sky,PAL.skyD),...eyes(67,76,5,6.4,0,-.5),A(E(67,85,4,3.4),'#6b1f26',0,{w:2.2,nb:1}),K('M46 62V74M88 62V74M42 78V85',3.6),shine('M26 30H48',3.4)],
 popcorn:[A(bumps(30,40,13,7),PAL.cream,PAL.gold,{w:3}),A(bumps(70,40,13,7),PAL.cream,PAL.gold,{w:3}),A(bumps(50,36,15,8),PAL.cream,PAL.gold,{w:3}),A('M19 43H81L72 93H28Z',WH,PAL.grey),D('M31 45H43L45 91H35ZM57 45H69L65 91H55Z',PAL.red),A(R(16,40,68,10,4),PAL.red,PAL.redD),
  ...eyes(50,66,8,10,0,-.7),A(E(50,80,5,6),'#6b1f26',0,{w:2.6,nb:1}),A(bumps(68,14,11,7),PAL.cream,PAL.gold,{w:3}),...eyes(68,13,3.6,4.4,0,.4),K('M68 19h.2',4),K('M52 14L45 8M57 25L50 24M86 20L93 22',3)],
 glitter:[A('M17 72L62 17Q67 11 74 16L84 25Q90 31 84 37L38 90Z',PAL.pink,PAL.pinkD),A('M17 72L38 90L11 94Z',PAL.cream,PAL.gold,{w:3}),D('M14 85L11 94L20 93Z',PAL.lilacD),K('M60 22L79 39M65 17L83 33',3,PAL.yellow),
  A(star(40,52,14,6.5),PAL.lilacD,INK,{w:3}),A(star(65,56,14,6.5),PAL.lilacD,INK,{w:3}),K('M49 52L56 54',3.6),shine('M37 48L42 50M62 52L67 54',2.6),K('M41 68Q50 77 61 70',3.6),twinkle(22,26,12),twinkle(87,70,10,PAL.sky),twinkle(40,9,7,WH),twinkle(71,90,6,PAL.yellow)],
 marker:[T('M8 82Q34 70 52 82T93 72',PAL.yellow,13),A('M39 17L42 6Q43 3 47 4L62 12Q64 14 63 17L61 25Z',PAL.green,PAL.greenD),A('M35 20L68 29Q72 30 71 34L68 41L30 31L31 24Q32 19 35 20Z',PAL.grey,PAL.greyD),A('M29 31L69 42L57 84Q55 90 49 88L22 81Q16 79 18 73Z',PAL.green,PAL.greenD),
  A('M25 46L63 57L60 68L22 57Z',PAL.yellow,PAL.yellowD,{w:3,nb:1}),shut(36,56,5,1),shut(52,60,5,1),K('M30 46L41 45M47 48L58 55',3.6),K('M36 70Q44 78 53 70',3.4),twinkle(80,20,11,WH),shine('M27 68L25 75',3.4)],
 clip:[T(turn('M54 36L54 66C54 75 40 75 40 66L40 22C40 3 68 3 68 22L68 70C68 98 26 98 26 70L26 32',27,47,50),PAL.grey,5.5,{w:3}),...eyes(56,23,9,10.5,.4,.5),K('M50 39Q56 45 64 40',3),
  T(turn('M82 66L82 82C82 89 74 89 74 82L74 58C74 47 91 47 91 58L91 82C91 98 66 98 66 82L66 68',-18,79,71),PAL.pink,3,{w:2.6}),...eyes(76,55,4.6,5.4,-.8,.2),A(star(14,22,11,4.5,4,0),PAL.yellow,0,{w:2.4})],
 nap:[T('M27 80L19 90',PAL.grey,6),T('M69 80L77 90',PAL.grey,6),A(E(21,29,13,11),PAL.yellow,PAL.yellowD),A(E(48,56,33),PAL.red,PAL.redD),A(E(48,56,24),WH,PAL.grey,{w:3,nb:1}),shut(39,53,6,0),shut(57,53,6,0),A(E(48,67,4,4.6),'#6b1f26',0,{w:2.4,nb:1}),...blush(48,63,15),
  A('M32 27Q42 6 66 11Q82 15 87 36L76 40Q73 27 66 29Q50 22 32 27Z',PAL.lilac,PAL.lilacD),A(E(83,42,7),WH,PAL.grey,{w:3}),K('M49 14L54 25M64 13L68 27',3,WH),K('M80 60H93L80 72H93',4),K('M86 46H94L86 53H94',3)],
};

/* ---- grammar cards and masterpiece medals, drawn from the same strokes the game shows ---- */
const strokes=(list,x,w)=>list.map(s=>s.map((p,i)=>(i?'L':'M')+n(x+p[0]*w)+' '+n(x+p[1]*w)).join('')).join('');
const HUE={line:[PAL.yellow,PAL.yellowD],corner:[PAL.orange,PAL.orangeD],loop:[PAL.sky,PAL.skyD],cross:[PAL.red,PAL.redD],beam:[PAL.green,PAL.greenD],
 zigzag:[PAL.yellow,PAL.yellowD],star:[PAL.lilac,PAL.lilacD],hash:[PAL.green,PAL.greenD],infinity:[PAL.pink,PAL.pinkD],spiral:[PAL.sky,PAL.skyD],sun:[PAL.orange,PAL.orangeD]};
for(const g of GRAMMAR){const d=strokes(g.i,14,72);ICONS['g_'+g.k]=[A(R(9,9,82,82,17),...HUE[g.k]),T(d,WH,7.5,{nb:1})]}
for(const m of MASTERS){const d=strokes(m.i,21,58);
 ICONS['m_'+m.k]=[A('M27 66L13 93L27 89L34 97L46 74Z',PAL.red,PAL.redD),A('M73 66L87 93L73 89L66 97L54 74Z',PAL.red,PAL.redD),A(bumps(50,48,39,14,1.1),PAL.gold,PAL.goldD),A(E(50,48,31),...HUE[m.k],{w:3,nb:1}),
  {d:m.k=='sun'?strokes(m.i,20,60):strokes(m.i,23,54),f:WH,t:m.k=='spiral'||m.k=='sun'?4:m.k=='star'?4.8:6,open:1,nb:1},twinkle(84,15,10,WH)]}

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
   s.push({d:e.d,fill:e.s?null:e.f,stroke:w?INK:null,sw:w})}}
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
