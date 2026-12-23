// Status art shared by every monster, drawn live every frame, so keep it cheap.
// ctx is in cell units, origin at the monster's centre.
import {PAL} from './palette.js';
import {trace,oval} from './puppet.js';
import {settings} from '../state.js';
import {KINDS} from '../config.js';
const TAU=6.2832;
// a paper sticker: shadow, white border, flat fill, ink
function sticker(ctx,P,fill,shadow,w=.03){ctx.lineJoin=ctx.lineCap='round';ctx.lineWidth=w+.065;
 ctx.save();ctx.translate(.016,.026);ctx.fillStyle=ctx.strokeStyle=shadow;ctx.fill(P);ctx.stroke(P);ctx.restore();
 ctx.strokeStyle='#fff';ctx.stroke(P);ctx.fillStyle=fill;ctx.fill(P);ctx.strokeStyle=PAL.ink;ctx.lineWidth=w;ctx.stroke(P)}
const sharp=pts=>trace(pts.map(p=>[p[0],p[1],1]));
const BURST=sharp(Array.from({length:18},(_,i)=>{const r=i%2?.155:.215,a=i*TAU/18;return[r*Math.cos(a),r*Math.sin(a)]}));
const STAR=sharp(Array.from({length:10},(_,i)=>{const r=i%2?.055:.13,a=i*TAU/10-1.5708;return[r*Math.cos(a),r*Math.sin(a)]}));
const BANG=trace([[-.042,-.11],[0,-.13],[.042,-.11],[.018,.035,1],[-.018,.035,1]]),BANGDOT=trace(oval(.031,.031,8,0,.095));
const FLAME=trace([[.01,-.18,1],[.05,-.08],[.095,-.015],[.08,.065],[0,.1],[-.08,.065],[-.095,-.01],[-.06,-.07],[-.058,-.125,1],[-.02,-.06]]);
const DRIP=trace([[0,-.08,1],[.044,0],[.03,.042],[0,.055],[-.03,.042],[-.044,0]]);
const PLASTER=trace([[-.12,-.03],[-.095,-.058],[.095,-.058],[.12,-.03],[.12,.03],[.095,.058],[-.095,.058],[-.12,.03]]),PAD=sharp([[-.04,-.052],[.04,-.052],[.04,.052],[-.04,.052]]);
// the scribble: a pen lasso round the lower third, one per cell of width so wide bodies stay visible.
// Each strand is the near half of a loop; the ends curl up and vanish behind the body.
function lasso(v,w){const p=new Path2D(),rx=w>1?.34:.44;
 for(let n=0;n<w;n++)for(let s=0;s<2;s++){const cx=n-(w-1)/2,dir=s?-1:1;
  for(let i=0;i<=28;i++){const a=-.6+i/28*(Math.PI+1.2),j=1+.05*Math.sin(i*.7+v*2.1+s*3+n),x=cx+Math.cos(a)*rx*j,y=(s-.5)*.085+Math.sin(a)*.085*j+Math.cos(a)*.035*dir+Math.sin(v*2.1+s)*.008;i?p.lineTo(x,y):p.moveTo(x,y)}}
 return p}
const back=k=>{const c=k-1;return 1+2.7*c*c*c+1.7*c*c}; // overshoot

// each sticker is painted once per size and reused, so a busy page costs a few drawImage calls
const bits=new Map();
function bit(key,res,w,h,paint){const k=key+'@'+res;let b=bits.get(k);if(b)return b;
 const c=document.createElement('canvas');c.width=Math.ceil(w*res);c.height=Math.ceil(h*res);const x=c.getContext('2d');x.translate(c.width/2,c.height/2);x.scale(res,res);x.lineJoin=x.lineCap='round';paint(x);
 b={c,w:c.width/res,h:c.height/res};bits.set(k,b);if(bits.size>240)bits.delete(bits.keys().next().value);return b}
const put=(ctx,b)=>ctx.drawImage(b.c,-b.w/2,-b.h/2,b.w,b.h);

function paintPips(ctx,max,hp,shadow){const r=.037,d=r*2.5,full=new Path2D(),empty=new Path2D(),all=new Path2D(),shine=new Path2D();
 for(let i=0;i<max;i++){const x=(i-(max-1)/2)*d,p=i<hp?full:empty;
  for(const q of[all,p]){q.moveTo(x+r,0);q.arc(x,0,r,0,TAU)}if(i<hp){shine.moveTo(x-r*.3+r*.24,-r*.32);shine.arc(x-r*.3,-r*.32,r*.24,0,TAU)}}
 ctx.save();ctx.translate(.012,.018);ctx.strokeStyle=shadow;ctx.lineWidth=.045;ctx.stroke(all);ctx.restore();
 ctx.strokeStyle='#fff';ctx.lineWidth=.05;ctx.stroke(all);ctx.fillStyle='#fff';ctx.fill(empty);ctx.fillStyle=PAL.red;ctx.fill(full);ctx.fillStyle='#fff';ctx.fill(shine);
 ctx.strokeStyle=PAL.ink;ctx.lineWidth=.017;ctx.stroke(all)}
// too many hits for pips: a pencil-drawn bar, coloured in by hand up to k
function paintBar(ctx,len,k,shadow){const a=len/2,b=.046,P=trace([[-a,-b+.006,1],[-a*.3,-b-.004],[a*.4,-b+.004],[a,-b-.002,1],[a+.006,b,1],[a*.2,b+.006],[-a*.5,b-.003],[-a-.004,b+.002,1]]);
 sticker(ctx,P,'#fff',shadow,.02);
 const x=-a+len*k;ctx.save();ctx.clip(P);ctx.fillStyle=PAL.red;ctx.fill(sharp([[-a-.05,-.1],[x+.012,-.1],[x-.012,-.012],[x+.014,.014],[x-.008,.1],[-a-.05,.1]]));
 ctx.strokeStyle=PAL.redD;ctx.lineWidth=.014;ctx.beginPath();for(let i=-a;i<x-.035;i+=.052){ctx.moveTo(i,.05);ctx.lineTo(i+.035,-.035)}ctx.stroke();ctx.restore();
 ctx.strokeStyle=PAL.ink;ctx.lineWidth=.02;ctx.stroke(P)}
function paintPlaster(x,shadow){sticker(x,PLASTER,PAL.cream,shadow,.024);x.fillStyle=PAL.pink;x.fill(PAD);
 x.fillStyle=PAL.ink;for(const[a,b]of[[-.085,-.02],[-.072,.025],[.085,.02],[.072,-.025]]){x.beginPath();x.arc(a,b,.01,0,TAU);x.fill()}}
function paintDrip(x,shadow){sticker(x,DRIP,PAL.sky,shadow,.022);x.fillStyle='#fff';x.beginPath();x.arc(-.015,.012,.011,0,TAU);x.fill()}
function paintFlame(x,shadow){sticker(x,FLAME,PAL.orange,shadow,.024);x.translate(0,.035);x.scale(.5,.55);x.fillStyle=PAL.yellow;x.fill(FLAME)}
function paintBang(x,shadow){sticker(x,BURST,PAL.red,shadow,.028);x.fillStyle='#fff';x.fill(BANG);x.fill(BANGDOT)}

export function statusOver(ctx,e,now,o={}){
 const w=e.w||1,h=e.h||1,big=w>1||h>1?1.4:1,T=o.theme,shadow=T?.shadow||PAL.shadow,calm=settings.calm,t=calm?0:now,id=e.id||0,
  m=ctx.getTransform(),res=Math.round(Math.hypot(m.a,m.b)),away=-(e.face||-1); // the side behind the monster
 if(e.max>1&&e.hp<=e.max*.35){ctx.save();ctx.translate(away*.27*w,-h*(h>1?.3:.22));ctx.rotate(away*.55);ctx.scale(big,big);put(ctx,bit('plaster'+shadow,Math.round(res*big),.36,.24,x=>paintPlaster(x,shadow)));ctx.restore()}
 if(e.trap>0){const v=calm?0:Math.floor(now/125)%3,pen=T?.pen||'#2b4fc4',under=T?.k=='night'?T.ink:'#fff';ctx.save();ctx.translate(0,h>1?.4*h:.3);
  put(ctx,bit('lasso'+v+w+pen,res,w+.2,.4,x=>{const P=lasso(v,w);x.strokeStyle=under;x.lineWidth=.056;x.stroke(P);x.strokeStyle=pen;x.lineWidth=.026;x.stroke(P)}));ctx.restore()}
 if(e.wet>0){const d=bit('drip'+shadow,Math.round(res*big*1.3),.2,.24,x=>paintDrip(x,shadow));
  for(let i=0;i<3;i++){const k=calm?.3+i*.2:(now/800+i*.37+id*.13)%1,s=1.3*big*Math.min(1,k*5,(1-k)*3.5);if(s<.07)continue;
   ctx.save();ctx.translate((i-1)*.3*w+(i==1?.07:0),((i==1?-.3:-.1)+k*k*.42)*h);ctx.scale(s,s*(1+k*.35));put(ctx,d);ctx.restore()}}
 if(e.burn>0){const F=bit('flame'+shadow,Math.round(res*big*1.1),.32,.4,x=>paintFlame(x,shadow));
  const spots=w>1?[...Array.from({length:w},(_,i)=>[away*w*(.4-i*.27),.5,.9]),[away*w*.46,0,.65]]:[[-.34,.47,.9],[.34,.47,.8],[away*.43,.02,.65]];
  for(let i=0;i<spots.length;i++){const[px,py,k]=spots[i],f=Math.sin(t/85+i*2.4),g=Math.sin(t/57+i*1.3),s=big*k;
   ctx.save();ctx.translate(px,py*h);ctx.rotate(Math.sign(px)*(py<.3?.4:.12)+g*.1);ctx.scale(s*(1-f*.1),s*(1+f*.18));ctx.translate(0,-.06);put(ctx,F);ctx.restore()}}
 if(e.max>1&&!KINDS[e.kind]?.boss){const max=Math.round(e.max),hp=Math.max(0,Math.min(max,Math.ceil(e.hp))); // bosses: the HUD shows their hp
  const z=Math.max(1,94/(res/(globalThis.devicePixelRatio||1))),R=Math.round(res*z);
  ctx.save();ctx.translate(0,h*.5-.03-.046*(z-1));ctx.scale(z,z);
  if(max>6){const len=w>1?.8:.56,k=hp?Math.max(1,Math.round(hp/max*32))/32:0;put(ctx,bit('bar'+k+'/'+w+shadow,R,len+.14,.22,x=>paintBar(x,len,k,shadow)))}
  else put(ctx,bit('pips'+max+'/'+hp+shadow,R,max*.0925+.08,.18,x=>paintPips(x,max,hp,shadow)));ctx.restore()}
 if(e.daze>0){const D=bit('daze'+shadow,Math.round(res*big),.4,.4,x=>sticker(x,STAR,PAL.yellow,shadow,.026)),k=Math.min(1,e.daze/200);
  for(let i=0;i<4;i++){const a=t/330+i*TAU/4;ctx.save();ctx.translate(Math.cos(a)*.42*w,-h*.42+Math.sin(a)*.09*h);const z=k*big*(.75+.2*Math.sin(a));ctx.scale(z,z);put(ctx,D);ctx.restore()}}
 if(e.wind>0&&!e.move?.shots){const s=back(calm?1:Math.min(1,e.wind*4))*big*(.85+.3*e.wind);
  ctx.save();ctx.translate(away*(w/2-.07),-h/2-.02);ctx.scale(s,s);ctx.rotate(away*.14+(calm?0:Math.sin(now/70)*.07*e.wind));put(ctx,bit('bang'+shadow,Math.round(res*big),.54,.54,x=>paintBang(x,shadow)));ctx.restore()}}

// Death: the picture tears into four jagged scraps that hop, spin, fall and shrink away.
const cuts=new Map(),box=(line,pts)=>pts.forEach((p,i)=>i?line.lineTo(...p):line.moveTo(...p));
// square monsters tear into quarters, long ones into four upright strips. [top, middle] x of the upright tear,
// moved for kinds whose shape left slivers (crab) or cut a hat in two (nurse)
const SEAM={crab:[-.14,-.03,.17],nurse:[.23,.07,0]}; // ...and the height where the two tears cross
function scraps(w,h,kind){const k=w+'/'+h+(SEAM[kind]?kind:'');let c=cuts.get(k);if(c)return c;
 const W=w/2+.45,H=h/2+.45,tear=new Path2D();let parts;
 if(w>h){const lines=[-.25,0,.25].map((u,n)=>Array.from({length:7},(_,i)=>[u*w+(i%2?.09:-.07)*(n%2?-1:1),-H+i*H/3])),edges=[[[-W,-H],[-W,H]],...lines,[[W,-H],[W,H]]];
  for(const l of lines)box(tear,l);
  parts=[0,1,2,3].map(n=>({P:sharp([...edges[n],...[...edges[n+1]].reverse()]),cx:(n-1.5)*.25*w,cy:0,sx:n<2?-1:1,sy:n%2?1:-1}))}
 else{const[top,mid,my]=SEAM[kind]||[0,-.01,0],V=[[top+.02,-H],[top-.09*w*(SEAM[kind]?.4:1),-H*.42],[top+.06*w*(SEAM[kind]?.4:1),-.23*h],[mid,my],[mid-.09*w,my+.12*h],[mid+.08*w,my+.25*h],[mid,H]],
   L=[[-W,my+.04],[-.33*w,my-.07*h],[-.17*w,my+.07*h],[mid,my],[.15*w,my-.09*h],[.3*w,my+.06*h],[W,my-.03]];
  for(const l of[V,L])box(tear,l);
  parts=[[[[-W,-H],...V.slice(0,4),...L.slice(0,3).reverse()],-1,-1],[[[W,-H],...L.slice(3).reverse(),...V.slice(0,3).reverse()],1,-1],
   [[[-W,H],...L.slice(0,4),...V.slice(4)],-1,1],[[[W,H],...V.slice(3).reverse(),...L.slice(4)],1,1]].map(([p,sx,sy])=>({P:sharp(p),cx:sx*.21*w,cy:sy*.21*h,sx,sy}))}
 c={parts,tear};cuts.set(k,c);return c}
const tornCache=new WeakMap();
// white paper edge with an ink line, only where the picture has pixels
function torn(img,bw,bh,tear){let c=tornCache.get(img);if(c)return c;
 c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);
 x.globalCompositeOperation='source-atop';x.translate(c.width/2,c.height/2);x.scale(c.width/bw,c.height/bh);x.lineJoin=x.lineCap='round';
 x.strokeStyle='#fff';x.lineWidth=.12;x.stroke(tear);x.strokeStyle=PAL.ink;x.lineWidth=.03;x.stroke(tear);tornCache.set(img,c);return c}
export function death(ctx,e,now,draw,o={}){
 const t=Math.min(1,(e.dt||0)/600);if(t>=1)return;
 const w=e.w||1,h=e.h||1,{parts,tear}=scraps(w,h,e.kind),calm=settings.calm?.3:1,wide=w>h,
  apart=1-(1-t)**2,size=t<.55?1:1-((t-.55)/.45)**2; // split fast, stay big, then shrink
 // draw() puts one cached picture on ctx: hand it the torn copy of that picture instead
 const own=ctx.drawImage;ctx.drawImage=(img,x,y,bw,bh)=>own.call(ctx,torn(img,bw,bh,tear),x,y,bw,bh);
 parts.forEach((q,i)=>{const{cx,cy}=q,up=(q.sy<0?1.25:.7)+(i%3)*.15;
  // long strips hop and tip over near where they were; quarters fly apart
  const x=(wide?(i-1.5)*.4:q.sx*(.55+(i&1)*.2)*w)*apart*calm,y=(-up*t+(q.sy<0?2.3:1.7)*t*t)*h*.8*calm+q.sy*.06*t,r=q.sx*(i>1?-1:1)*(wide?.6+i*.15:1.3+i*.3)*t*calm; // gentle spin: the baked shadow turns with the scrap
  ctx.save();ctx.translate(cx+x,cy+y);ctx.rotate(r);ctx.scale(size,size);ctx.translate(-cx,-cy);ctx.clip(q.P);draw();ctx.restore()});
 delete ctx.drawImage}
