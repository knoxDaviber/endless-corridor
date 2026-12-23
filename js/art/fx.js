// Everything that flashes, pops or floats: marker ink and cut paper, two tones and a brown outline.
// Each effect runs anticipation, hit, follow-through, settle. Things leave by shrinking or thinning, never fading.
// Coordinates are board units 0..1. No DOM at load time: dev/sim.mjs imports this in node.
import {PAL} from './palette.js';
import {settings} from '../state.js';
import {penText} from './letters.js';
import {resample,clamp,centroid,dist} from '../util.js';

const E=[],F=[],P=Array.from({length:220},()=>({l:0}));let next=0;   // effects, floating words, pooled paper bits
const TAU=6.283185,DUR={slash:520,spark:440,boom:640,beam:620,trap:660,shield:700,star:650,sun:700,spiral:700,wet:700,ink:620,scrap:1};
const UNDER={wet:1,burn:1,ink:1};
const out=t=>1-(1-t)**3,spring=t=>1+2.7*(t-1)**3+1.7*(t-1)**2,seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const jig=(a=1)=>(Math.random()-.5)*2*a,rough=n=>Array.from({length:n},()=>jig());

export function burst(x,y,n,col=PAL.yellow){
 if(settings.calm)n=Math.ceil(n/3);
 for(let i=0;i<n;i++){const p=P[next++%P.length],a=Math.random()*TAU,v=.18+Math.random()*.55;
  Object.assign(p,{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.2,a:jig(3),va:jig(14),s:.011+Math.random()*.013,col:i%3?col:PAL.white,l:380+Math.random()*320,m:700})}}
export function float(x,y,str,col=PAL.yellow,size=18){F.push({x,y,str,col,size,t:0});if(F.length>20)F.shift()}

export function fx(kind,o={}){
 if(kind=='scrap')return burst(o.x,o.y,12,o.col);
 const e={...o,kind,t:-(o.delay||0),dur:o.ms||DUR[kind]||500,j:rough(64),hit:false};
 if(kind=='slash'||kind=='wet')e.pts=resample(o.pts,.016);
 if(kind=='trap')e.pts=resample(o.poly,.03);
 E.push(e);if(E.length>70)E.shift()}

export function updateFx(dt){
 for(const e of E){e.t+=dt;
  if(!e.hit&&e.t>=(e.kind=='star'?240:90)){e.hit=true;       // the hit beat throws paper
   if(e.kind=='boom')burst(e.x,e.y,22,PAL.orange);
   if(e.kind=='spark'&&!e.dud)burst(e.b[0],e.b[1],7,PAL.yellow);
   if(e.kind=='star')burst(e.x,e.y,9,PAL.yellow);
   if(e.kind=='shield')burst(e.x,e.y,12,PAL.sky);
   if(e.kind=='slash'){const q=e.pts[e.pts.length-1];burst(q[0],q[1],4,PAL.yellow)}}}
 for(let i=E.length-1;i>=0;i--)if(E[i].t>=E[i].dur)E.splice(i,1);
 for(const f of F)f.t+=dt;while(F.length&&F[0].t>=800)F.shift();
 const s=dt/1000;for(const p of P){if(p.l<=0)continue;p.l-=dt;p.vy+=1.3*s;p.vx*=1-1.8*s;p.vy*=1-1.2*s;p.x+=p.vx*s;p.y+=p.vy*s;p.a+=p.va*s}}
export function clearFx(){E.length=F.length=0;for(const p of P)p.l=0}

/* ---- drawing kit ---- */
function path(c,pts,close){c.beginPath();pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]));if(close)c.closePath()}
function paint(c,pts,fill,w=.011,close=true){path(c,pts,close);if(fill){c.fillStyle=fill;c.fill()}if(w){c.strokeStyle=PAL.ink;c.lineWidth=w;c.stroke()}}
// a fat marker line: ink rim, body colour, then a second tone laid off to one side
function marker(c,pts,w,fill,tone){
 if(w<.002||pts.length<2)return;
 path(c,pts);c.strokeStyle=PAL.ink;c.lineWidth=w+.018;c.stroke();c.strokeStyle=fill;c.lineWidth=w;c.stroke();
 if(tone){c.save();c.translate(w*.16,w*.2);c.strokeStyle=tone;c.lineWidth=w*.42;c.stroke();c.restore()}}
// ribbon with torn edges; width(f) by position along it
function ribbon(c,pts,width,j,fill,tone){
 const n=pts.length;if(n<2)return;const L=[],R=[],S=[];
 for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],d=dist(a,b)||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d,
   w=width(i/(n-1))/2,k=w*(1+j[i%64]*.32),m=w*(1+j[(i+23)%64]*.32),[x,y]=pts[i];
  L.push([x+nx*k,y+ny*k]);R.push([x-nx*m,y-ny*m]);S.push([x-nx*m*.25,y-ny*m*.25])}
 paint(c,[...L,...R.slice().reverse()],fill,.011);
 if(tone)paint(c,[...S,...R.slice().reverse()],tone,0)}
const star=(x,y,R,r,n,rot=0,j)=>Array.from({length:n*2},(_,i)=>{const a=rot+i/n*3.14159,k=(i%2?r:R)*(1+(j?j[i%64]*.16:0));return[x+Math.cos(a)*k,y+Math.sin(a)*k]});
const ring=(x,y,r,n=28)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i/n*TAU),y+r*Math.sin(i/n*TAU)]);
// a sticker: white border round the whole shape, colour, outline
function sticker(c,pts,fill,s){path(c,pts,true);c.strokeStyle=PAL.ink;c.lineWidth=s*.34;c.stroke();c.strokeStyle=PAL.white;c.lineWidth=s*.24;c.stroke();paint(c,pts,fill,s*.075)}
// text sits in pixel space so the lettering keeps its own line weights
function word(c,V,str,x,y,size,fill){const m=c.getTransform();c.scale(1/V.S,1/V.S);penText(c,str,x*V.S,y*V.S,size,{fill,ink:PAL.ink,border:PAL.white});c.setTransform(m)}

/* ---- the effects ---- */
const DRAW={
 slash(c,e){const t=e.t,P=e.pts,w=.04*(e.w??1),
   head=out(seg(t,0,130)),tail=out(seg(t,320,e.dur)),a=Math.floor(tail*(P.length-1)),b=Math.max(a+2,Math.ceil(head*P.length)),part=P.slice(a,b);
  const grow=t<60?.22:spring(seg(t,60,200))*.78+.22,thin=1-seg(t,360,e.dur);
  ribbon(c,part,f=>w*grow*thin*(.35+.65*Math.sin(Math.PI*clamp(f*.86+.07,0,1))),e.j,PAL.yellow,PAL.orange);
  if(t>90&&t<330&&part.length>4)marker(c,part.slice(1,-2).map(p=>[p[0]-w*.14,p[1]-w*.18]),w*.09*thin,PAL.white)},

 spark(c,e){const t=e.t,[ax,ay]=e.a,[bx,by]=e.b,d=dist(e.a,e.b)||.001,nx=-(by-ay)/d,ny=(bx-ax)/d;
  // anticipation: a little star winds up at the corner
  if(t<130)sticker(c,star(ax,ay,.034*out(seg(t,0,70))*(1-seg(t,70,130)),.012*(1-seg(t,70,130)),4,t/90),PAL.yellow,.03);
  const head=seg(t,60,140);if(!head)return;
  const k=settings.calm?0:Math.floor(t/70)*11,n=Math.max(4,Math.round(d/.045)),pts=[];
  for(let i=0;i<=n;i++){const f=i/n,off=i&&i<n?(i%2?1:-1)*(.012+.012*Math.abs(e.j[(i+k)%64])):0;pts.push([ax+(bx-ax)*f+nx*off,ay+(by-ay)*f+ny*off])}
  const thin=1-seg(t,270,e.dur),from=Math.floor(seg(t,300,e.dur)*n),part=pts.slice(from,Math.max(from+2,Math.ceil(head*n)+1));
  if(e.dud){marker(c,part,.012*thin,PAL.yellow);return}
  marker(c,part,.02*thin,PAL.yellow);marker(c,part,.006*thin,PAL.white);
  if(head==1){const s=spring(seg(t,140,240))*(1-seg(t,300,e.dur));if(s>0){sticker(c,star(bx,by,.062*s,.026*s,7,.3,e.j),PAL.yellow,.05*s);paint(c,star(bx,by,.026*s,.012*s,7,.7),PAL.white,0)}}},

 boom(c,e,V){const t=e.t,{x,y,r}=e;
  if(t<90){const k=1-out(seg(t,0,90));marker(c,[...ring(x,y,r*(.25+.6*k)),[x+r*(.25+.6*k),y]],.012+.01*(1-k),PAL.yellow);return}
  const s=spring(seg(t,90,250))*(1-out(seg(t,450,e.dur))),spin=settings.calm?0:seg(t,200,e.dur)*.25;
  if(s<=0)return;
  sticker(c,star(x,y,r*.98*s,r*.6*s,11,-.2+spin,e.j),PAL.red,r*.34*s);
  paint(c,star(x,y,r*.7*s,r*.42*s,11,.1+spin,e.j.slice(20)),PAL.orange,.008);
  paint(c,star(x,y,r*.46*s,r*.29*s,9,-spin,e.j.slice(40)),PAL.yellow,.008);
  if(s>.2&&!e.quiet)word(c,V,'BOOM',x,y,r*V.S*.46*s,PAL.white)},

 // a monster got you: three rakes across the spot it stands on
 scratch(c,e){const t=e.t,{x,y}=e,r=e.r||.17,in_=out(seg(t,0,110)),thin=1-seg(t,300,e.dur);if(thin<=0)return;
  for(const d of[-1,0,1]){const ox=d*r*.52,len=r*(d?1:1.3),pts=Array.from({length:12},(_,i)=>{const f=i/11*in_;return[x+ox+r*.35-f*r*.7+Math.sin(f*3)*r*.12,y-len+f*len*2]});
   ribbon(c,pts,f=>r*.3*thin*Math.sin(Math.PI*clamp(f*.9+.05,0,1)),e.j,PAL.white,0);ribbon(c,pts,f=>r*.2*thin*Math.sin(Math.PI*clamp(f*.9+.05,0,1)),e.j,PAL.red,PAL.redD)}},

 // blocked in time: a paper star punches outward with a ring of ink drops
 parry(c,e){const t=e.t,{x,y}=e,s=spring(seg(t,0,140))*(1-out(seg(t,300,e.dur)));if(s<=0)return;
  sticker(c,star(x,y,.15*s,.085*s,10,.2),PAL.green,.06*s);paint(c,star(x,y,.085*s,.045*s,10,.5),PAL.white,0);
  const k=out(seg(t,60,360));for(let i=0;i<8;i++){const a=i*.785,q=.12+.12*k;paint(c,ring(x+Math.cos(a)*q,y+Math.sin(a)*q,.017*s,8),PAL.sky,.006)}},

 beam(c,e){const t=e.t,a=e.a,b=e.b,line=resample([a,b],.035);
  if(t<90){const k=out(seg(t,0,90));c.setLineDash([.035,.025]);path(c,[a,[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]]);c.strokeStyle=PAL.ink;c.lineWidth=.012;c.stroke();c.setLineDash([]);return}
  const grow=spring(seg(t,90,190)),thin=1-out(seg(t,420,e.dur)),w=e.w*grow*thin;if(w<=.003)return;
  ribbon(c,line,()=>w,e.j,PAL.sky,PAL.skyD);
  ribbon(c,line,()=>w*.42,e.j.slice(7),PAL.white,0);
  const d=dist(a,b)||1,ux=(b[0]-a[0])/d,uy=(b[1]-a[1])/d,move=settings.calm?0:(t/900)%.16;
  for(let s=move;s<d;s+=.16){const x=a[0]+ux*s,y=a[1]+uy*s,k=w*.3;marker(c,[[x-ux*k-uy*k,y-uy*k+ux*k],[x,y],[x-ux*k+uy*k,y-uy*k-ux*k]],w*.09,PAL.yellow)}},

 trap(c,e){const t=e.t,m=centroid(e.pts),draw=out(seg(t,0,100)),pull=spring(seg(t,110,330))*.3+out(seg(t,480,e.dur))*.7,thin=1-seg(t,520,e.dur);
  const wob=settings.calm?0:Math.sin(t/38)*.012*(1-seg(t,330,480)),pts=e.pts.map((p,i)=>{const k=1-pull+(i%2?wob:-wob);return[m[0]+(p[0]-m[0])*k,m[1]+(p[1]-m[1])*k]});
  const part=pts.slice(0,Math.max(2,Math.ceil(draw*pts.length)));if(draw==1)part.push(pts[0]);
  marker(c,part,.024*thin,PAL.lilac,PAL.lilacD);
  if(t>300){const s=spring(seg(t,300,420))*thin,[x,y]=pts[0];if(s>0){   // the knot: two loops and tails
   for(const d of[-1,1]){sticker(c,[[x,y],[x+d*.05*s,y-.04*s],[x+d*.058*s,y],[x+d*.045*s,y+.022*s]],PAL.pink,.026*s);marker(c,[[x,y],[x+d*.025*s,y+.055*s]],.012*s,PAL.pink)}
   sticker(c,ring(x,y,.012*s,10),PAL.pinkD,.02*s)}}},

 shield(c,e){const t=e.t,i=.025,k=out(seg(t,0,240)),thin=1-seg(t,480,e.dur);
  // a scalloped paper frame races round the page, then the badge stamps down
  const side=(a,b)=>resample([a,b],.07).slice(0,-1),edge=[...side([i,i],[1-i,i]),...side([1-i,i],[1-i,1-i]),...side([1-i,1-i],[i,1-i]),...side([i,1-i],[i,i])];
  edge.slice(0,Math.ceil(k*edge.length)).forEach(([x,y])=>paint(c,ring(x,y,.022*thin,10),PAL.sky,.007*thin));
  const s=spring(seg(t,80,260))*(1-out(seg(t,500,e.dur)));if(s<=0)return;
  const {x,y}=e,q=.11*s,badge=[[x-q,y-q],[x,y-q*1.2],[x+q,y-q],[x+q*.9,y+q*.3],[x,y+q*1.2],[x-q*.9,y+q*.3]];
  sticker(c,badge,PAL.sky,q*.8);paint(c,[[x,y-q*1.2],[x+q,y-q],[x+q*.9,y+q*.3],[x,y+q*1.2]],PAL.skyD,0);paint(c,badge,null,q*.07);
  sticker(c,star(x,y,q*.55,q*.24,5,-1.5708),PAL.yellow,q*.25)},

 star(c,e){const t=e.t,{x,y}=e;if(t<0)return;
  const fall=seg(t,40,240)**2,Y=y-(1-fall)*.42,sq=t<240?1:1+.35*Math.sin(seg(t,240,380)*3.14159),s=(1-out(seg(t,450,e.dur)))*spring(seg(t,0,120));
  if(t<240){const q=.05*seg(t,0,240);paint(c,ring(x,y+.05,1,14).map(p=>[x+(p[0]-x)*q,y+.05+(p[1]-y-.05)*q*.35]),PAL.goldD,0)}
  if(s<=0)return;
  if(t>60&&t<240)for(const d of[-.022,.022])marker(c,[[x+d,Y-.14],[x+d,Y-.07]],.009,PAL.yellow);
  if(t>240&&t<460){const k=out(seg(t,240,400));for(let i=0;i<5;i++){const a=i*1.2566+.6,r=.06+.06*k;sticker(c,star(x+Math.cos(a)*r,y+Math.sin(a)*r,.02*(1-seg(t,330,460)),.008*(1-seg(t,330,460)),4,k),PAL.white,.018*(1-seg(t,330,460)))}}
  const R=.072*s,pts=star(x,Y,R,R*.48,5,-1.5708).map(([px,py])=>[x+(px-x)*sq,Y+(py-Y)/sq]);
  sticker(c,pts,PAL.yellow,R*.75);paint(c,[pts[1],pts[2],pts[3],pts[4],pts[5],pts[6],[x,Y]],PAL.gold,0);paint(c,pts,null,R*.07);
  for(const d of[-1,1])paint(c,ring(x+d*R*.17,Y,R*.075*s,8),PAL.ink,0)},

 sun(c,e){const t=e.t,{x,y}=e,s=spring(seg(t,0,200))*(1-out(seg(t,500,e.dur))),reach=out(seg(t,110,380)),spin=settings.calm?0:t/1400;
  for(let i=0;i<12;i++){const a=spin+i/12*TAU,r0=.14+reach*.3*(1+(i%2)*.4),len=.14*reach*(1-seg(t,380,e.dur));if(len<=0)continue;
   paint(c,[[x+Math.cos(a-.1)*r0,y+Math.sin(a-.1)*r0],[x+Math.cos(a)*(r0+len),y+Math.sin(a)*(r0+len)],[x+Math.cos(a+.1)*r0,y+Math.sin(a+.1)*r0]],i%2?PAL.orange:PAL.yellow,.009)}
  if(s<=0)return;const r=.105*s;
  sticker(c,ring(x,y,r),PAL.yellow,r*.5);paint(c,[...ring(x,y,r).slice(0,13),...ring(x-r*.18,y-r*.2,r*.92).slice(1,12).reverse()],PAL.gold,0);paint(c,ring(x,y,r),null,r*.07);
  for(const d of[-1,1]){marker(c,[[x+d*r*.5,y-r*.12],[x+d*r*.34,y-r*.3],[x+d*r*.18,y-r*.12]],r*.02,PAL.ink);paint(c,ring(x+d*r*.56,y+r*.18,r*.13,10),PAL.pink,0)}
  paint(c,[[x-r*.34,y+r*.18],[x+r*.34,y+r*.18],[x+r*.18,y+r*.52],[x-r*.18,y+r*.52]],PAL.redD,r*.07)},

 spiral(c,e){const t=e.t,{x,y,r}=e,grow=out(seg(t,0,260)),shrink=1-out(seg(t,420,e.dur)),spin=settings.calm?0:t/110;
  for(const[off,col,w]of[[0,PAL.lilac,.018],[3.14159,PAL.sky,.01]]){
   const pts=Array.from({length:56},(_,i)=>{const f=i/55*grow,a=off+spin+f*13,q=r*(1-f*.93)*shrink;return[x+q*Math.cos(a),y+q*Math.sin(a)]});
   marker(c,pts,w*shrink,col)}
  const s=spring(seg(t,200,330))*shrink;if(s>0){sticker(c,ring(x,y,.035*s,14),PAL.lilacD,.03*s);paint(c,ring(x,y,.016*s,10),PAL.ink,0)}},

 ink(c,e){const t=e.t,{x,y}=e,s=spring(seg(t,0,160))*(1-out(seg(t,400,e.dur)));if(s<=0)return;
  const blob=Array.from({length:18},(_,i)=>{const a=i/18*TAU,q=.062*s*(1+.45*e.j[i]*(i%2));return[x+q*Math.cos(a),y+q*Math.sin(a)]});
  paint(c,blob,PAL.ink,.01);for(let i=0;i<5;i++){const a=i*1.3+e.j[30+i],q=(.08+.03*Math.abs(e.j[40+i]))*s;paint(c,ring(x+q*Math.cos(a),y+q*Math.sin(a),.012*s,8),PAL.ink,0)}
  paint(c,ring(x-.018*s,y-.02*s,.012*s,8),PAL.lilac,0)},

 burn(c,e){const t=e.t,{x,y,r}=e,s=spring(seg(t,0,200))*(1-out(seg(t,e.dur-350,e.dur)));if(s<=0)return;
  const blob=k=>Array.from({length:22},(_,i)=>{const a=i/22*TAU,q=r*k*s*(1+.14*e.j[i]);return[x+q*Math.cos(a),y+q*Math.sin(a)]});
  paint(c,blob(1),PAL.orangeD,.01);paint(c,blob(.74),PAL.goldD,0);
  for(let i=0;i<7;i++){const a=i*.9+e.j[i+30]*.3,q=r*(.25+.55*(i%3)/2)*s,fx0=x+q*Math.cos(a),fy=y+q*Math.sin(a),
    h=.058*s*(1+(settings.calm?0:.28*Math.sin(t/75+i*2))),w=h*.34,lean=settings.calm?0:Math.sin(t/110+i)*w*.6,
    flame=(k)=>[[fx0+lean*k,fy-h*k],[fx0+w*.45*k,fy-h*.45*k],[fx0+w*k,fy-h*.1*k],[fx0+w*.55*k,fy+h*.14*k],[fx0-w*.55*k,fy+h*.14*k],[fx0-w*k,fy-h*.1*k],[fx0-w*.35*k,fy-h*.5*k]];
   paint(c,flame(1),PAL.orange,.008);paint(c,flame(.55),PAL.yellow,0)}},

 wet(c,e){const P=e.pts,w=.05*spring(seg(e.t,40,220))*(1-out(seg(e.t,420,e.dur)));if(w<=.002)return;
  ribbon(c,P,f=>w*(.7+.3*Math.sin(f*17)),e.j,PAL.sky,PAL.skyD);
  for(let i=2;i<P.length;i+=5){const q=ring(P[i][0]+e.j[i%64]*.028,P[i][1]+e.j[(i+9)%64]*.028+seg(e.t,200,e.dur)*.03,w*.2,8);paint(c,q,PAL.sky,.006)}},
};

export{paint,path,marker,ribbon,star,ring,sticker,word,seg,out,spring}; // the kit, for js/art/moves.js
function layer(c,V,under){
 c.save();c.translate(V.bx,V.by);c.scale(V.S,V.S);c.lineJoin=c.lineCap='round';
 for(const e of E)if(!!UNDER[e.kind]===under&&e.t>=0&&DRAW[e.kind]){c.save();DRAW[e.kind](c,e,V);c.restore()}
 c.restore()}
export const drawFxUnder=(c,V)=>layer(c,V,true);
export function drawFx(c,V){
 c.save();c.translate(V.bx,V.by);c.scale(V.S,V.S);c.lineJoin=c.lineCap='round';
 for(const p of P){if(p.l<=0)continue;const s=p.s*Math.min(1,p.l/260),cs=Math.cos(p.a),sn=Math.sin(p.a),flip=Math.abs(Math.cos(p.a*1.7))*.85+.15,
   q=(u,v)=>[p.x+u*s*cs-v*s*flip*sn,p.y+u*s*sn+v*s*flip*cs];
  paint(c,[q(-1,-.7),q(1,-.55),q(.8,.75),q(-.85,.6)],p.col,.005)}
 c.restore();
 layer(c,V,false);                    // over the paper bits, so words stay readable
 for(const f of F){const s=spring(seg(f.t,0,180))*(1-out(seg(f.t,620,800)));if(s<=0)continue;
  penText(c,f.str,V.bx+f.x*V.S,V.by+(f.y-out(seg(f.t,0,800))*.05)*V.S,f.size*s,{fill:f.col,ink:PAL.ink,border:PAL.white})}}
