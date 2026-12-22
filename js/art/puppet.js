// Paper-puppet engine. A character is a list of posed parts; each part is a smooth outline
// of points [x,y] ([x,y,1] = sharp corner). Units: 1 = one board cell, y points down.
import {PAL} from './palette.js';
import {settings} from '../state.js';
const TAU=6.2832;
export const FRAME=125,LOOP=12; // inner animation: 12 drawings, 8 a second, then it repeats (drawings are cached)
const rnd=s=>()=>(s=Math.imul(s^s>>>15,2246822519)+0x6D2B79F5|0,((s^s>>>13)>>>0)/4294967296);
// closed (or open) Catmull-Rom through the points; sharp points break the curve
export function trace(pts,open,j=0,seed=1){
 const r=rnd(seed*7919+pts.length),P=pts.map(p=>[p[0]+(r()-.5)*j,p[1]+(r()-.5)*j,p[2]]),n=P.length,path=new Path2D(),at=i=>open?P[Math.max(0,Math.min(n-1,i))]:P[(i+n)%n];
 path.moveTo(P[0][0],P[0][1]);
 for(let i=0;i<(open?n-1:n);i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),k=.18,
  b1=b[2]?b:[b[0]+(c[0]-a[0])*k,b[1]+(c[1]-a[1])*k],c1=c[2]?c:[c[0]-(d[0]-b[0])*k,c[1]-(d[1]-b[1])*k];
  path.bezierCurveTo(b1[0],b1[1],c1[0],c1[1],c[0],c[1])}
 if(!open)path.closePath();return path}
export const oval=(rx,ry,n=10,x=0,y=0)=>Array.from({length:n},(_,i)=>[x+rx*Math.cos(i/n*TAU),y+ry*Math.sin(i/n*TAU)]);
export const flip=pts=>pts.map(p=>[-p[0],p[1],p[2]]).reverse();
// Define a part once. o: {fill, dark (shade colour), sh ([dx,dy] shade offset), marks:[{pts|dot, col, w, fill}], w (ink width)}
let uid=0;
export function part(pts,o={}){const id=++uid,B=[0,1,2].map(i=>trace(pts,o.open,i?.011:0,id*3+i));
 return{...o,B,w:o.w??.036,marks:(o.marks||[]).map((m,k)=>({...m,B:[0,1,2].map(i=>trace(m.pts,!m.fill,i?.008:0,id*31+k*5+i))}))}}
const BORDER=.05;
// posed: [{p:part, x, y, r (radians), sx, sy, draw(ctx,boil) (face etc., in part space), tint}] in back-to-front order
export function render(ctx,posed,now,{shadow=PAL.shadow,flash=0,flat=false,border=true,tint,fx=1}={}){
 const b=settings.calm||flat?0:Math.floor(now/FRAME+.01)%3;
 const put=(q,f)=>{ctx.save();ctx.translate(q.x||0,q.y||0);if(q.r)ctx.rotate(q.r);ctx.scale(q.sx??1,q.sy??q.sx??1);f(q.p,q);ctx.restore()};
 ctx.lineJoin=ctx.lineCap='round';
 if(border){
  ctx.save();ctx.translate(.035*fx,.055);ctx.fillStyle=ctx.strokeStyle=shadow;for(const q of posed)put(q,p=>{ctx.lineWidth=p.w+BORDER*2;if(!p.open)ctx.fill(p.B[0]);ctx.stroke(p.B[0])});ctx.restore();
  ctx.fillStyle=ctx.strokeStyle='#fff';for(const q of posed)put(q,p=>{ctx.lineWidth=p.w+BORDER*2;if(!p.open)ctx.fill(p.B[0]);ctx.stroke(p.B[0])})}
 for(const q of posed)put(q,p=>{const P=p.B[b];
  if(p.open){ctx.strokeStyle=PAL.ink;ctx.lineWidth=(p.thick||p.w)+p.w*1.3;ctx.stroke(P);if(p.thick){ctx.strokeStyle=flash>.5?'#fff':p.fill;ctx.lineWidth=p.thick-p.w*.4;ctx.stroke(P)}}
  else{ctx.save();ctx.clip(P);const[dx0,dy]=p.sh||[-.045,-.06],dx=dx0*fx;
   if(flash>.5){ctx.fillStyle='#fff';ctx.fill(P)}
   else{ctx.fillStyle=p.dark||p.fill;ctx.fill(P);ctx.translate(dx,dy);ctx.fillStyle=q.fill||p.fill;ctx.fill(P);ctx.translate(-dx,-dy);
    if(tint){ctx.globalAlpha=tint[1];ctx.fillStyle=tint[0];ctx.fill(P);ctx.globalAlpha=1}
    for(const m of p.marks)if(m.fill){ctx.fillStyle=m.fill;ctx.fill(m.B[b])}}
   ctx.restore();
   // two offset strokes: the line is heavier on the lower right, like a brush pen
   ctx.strokeStyle=PAL.ink;ctx.lineWidth=p.w;ctx.stroke(P);ctx.save();ctx.translate(.007*fx,.01);ctx.stroke(P);ctx.restore()}
  for(const m of p.marks)if(!m.fill){ctx.strokeStyle=m.col||PAL.ink;ctx.lineWidth=m.w||.024;ctx.stroke(m.B[b])}
  q.draw?.(ctx,b)})}
// Big doodle eye. lid 0..1 closes it; brow = angle of the angry lid; look = unit vector; mood: 'x' hurt, 'closed'
export function eye(ctx,x,y,r,{look=[0,0],lid=0,brow=0,iris,skin=PAL.yellow,mood,pr=.5}={}){
 ctx.save();ctx.translate(x,y);ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=PAL.ink;ctx.lineWidth=Math.max(.022,r*.22);
 if(mood=='x'){const k=r*.7;ctx.beginPath();ctx.moveTo(-k,-k);ctx.lineTo(k,k);ctx.moveTo(k,-k);ctx.lineTo(-k,k);ctx.stroke();ctx.restore();return}
 if(mood=='closed'){ctx.beginPath();ctx.arc(0,-r*.3,r*.8,.35,2.8);ctx.stroke();ctx.restore();return}
 ctx.beginPath();ctx.ellipse(0,0,r,r*1.08,0,0,TAU);ctx.fillStyle='#fff';ctx.fill();ctx.save();ctx.clip();
 const lx=look[0]*r*.34,ly=look[1]*r*.34;
 if(iris){ctx.fillStyle=iris;ctx.beginPath();ctx.arc(lx,ly,r*.72,0,TAU);ctx.fill()}
 ctx.fillStyle=PAL.ink;ctx.beginPath();ctx.ellipse(lx*1.15,ly*1.15,r*pr*.86,r*pr,0,0,TAU);ctx.fill();
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(lx*1.1-r*.2,ly*1.1-r*.24,r*.19,0,TAU);ctx.fill();
 if(lid||brow){ctx.rotate(brow);ctx.fillStyle=skin;const h=-r*1.3+lid*r*2.4;ctx.fillRect(-r*2,-r*3,r*4,r*3+h);ctx.beginPath();ctx.moveTo(-r*2,h);ctx.lineTo(r*2,h);ctx.stroke()}
 ctx.restore();ctx.beginPath();ctx.ellipse(0,0,r,r*1.08,0,0,TAU);ctx.stroke();ctx.restore()}
export function ink(ctx,pts,w=.026,col=PAL.ink){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap=ctx.lineJoin='round';ctx.stroke(trace(pts,true))}
// toothy or plain mouth: closed shape filled dark, teeth on top
export function maw(ctx,pts,teeth=[],tongue){const P=trace(pts);ctx.save();ctx.fillStyle='#6b1f26';ctx.fill(P);ctx.clip(P);
 if(tongue){ctx.fillStyle=PAL.pink;ctx.fill(trace(tongue))}ctx.lineJoin='round';
 for(const t of teeth){const q=trace(t.map(p=>[p[0],p[1],1]));ctx.fillStyle='#fff';ctx.fill(q);ctx.strokeStyle=PAL.ink;ctx.lineWidth=.016;ctx.stroke(q)}
 ctx.restore();ctx.strokeStyle=PAL.ink;ctx.lineWidth=.03;ctx.lineJoin='round';ctx.stroke(P)}
// Looping sine. The period snaps so it fits the 1.5 s loop a whole number of times.
export const wave=(now,ms,off=0)=>settings.calm?0:Math.sin(now/(FRAME*LOOP)*Math.max(1,Math.round(FRAME*LOOP/ms))*TAU+off);
