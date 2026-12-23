// Hand-drawn lettering on canvas in our own font (assets/pen.ttf, built by dev/makefont.mjs), and the logo.
// Safe to import in node (dev/sim.mjs reaches it through fx.js): nothing touches the DOM at load.
import {PAL} from './palette.js';
import {settings} from '../state.js';
import {part,render,eye,maw,oval,trace,wave,FRAME,LOOP} from './puppet.js';
const doc=globalThis.document,FONT="'Doodle Pen'",BASE=.38,MAX=260; // BASE: baseline below the visual middle
const cache=new Map(),widths=new Map();let ready=false,ruler;
export const fontReady=doc&&globalThis.FontFace?(()=>{
 const f=new FontFace('Doodle Pen',`url("${new URL('../../assets/pen.ttf',import.meta.url)}")`,{weight:'100 900'});doc.fonts.add(f);
 return f.load().then(()=>{ready=true;cache.clear();widths.clear()},e=>console.warn('pen.ttf did not load',e))})():Promise.resolve();

export function penWidth(str,size){
 str=String(str);if(!doc)return str.length*size*.56;
 let w=widths.get(str);
 if(w==null){ruler??=doc.createElement('canvas').getContext('2d');ruler.font='100px '+FONT;w=ruler.measureText(str).width;
  if(ready){widths.set(str,w);if(widths.size>600)widths.delete(widths.keys().next().value)}}
 return w*size/100}

// one word, one layer or all three: white border, ink outline (with a chunky drop), colour
function paint(c,str,size,{fill,ink,border},layer){
 c.font=size+'px '+FONT;c.textAlign='left';c.textBaseline='alphabetic';c.lineJoin=c.lineCap='round';
 const drop=ink&&border?size*.07:0;
 if(border&&layer!='ink'&&layer!='fill'){c.strokeStyle=border;c.lineWidth=size*(ink?.42:.24);c.strokeText(str,0,0);if(drop)c.strokeText(str,0,drop)}
 if(ink&&layer!='border'&&layer!='fill'){c.strokeStyle=c.fillStyle=ink;c.lineWidth=size*.19;c.strokeText(str,0,0);if(drop){c.strokeText(str,0,drop);c.fillText(str,0,drop)}}
 if(layer!='border'&&layer!='ink'){c.fillStyle=fill;c.fillText(str,0,0)}}

// drawing text with outlines is slow and labels repeat every frame: keep the pictures, in size steps
function sprite(str,px,o,layer){
 const q=px<64?Math.max(8,Math.ceil(px/4)*4):Math.ceil(px/12)*12,k=[str,q,o.fill,o.ink,o.border,layer].join('|');
 let s=cache.get(k);
 if(!s){const pad=q*.32,c=doc.createElement('canvas');c.width=Math.ceil(penWidth(str,q)+pad*2);c.height=Math.ceil(q*1.25+pad*2);
  const x=c.getContext('2d');x.translate(pad,pad+q*.95);paint(x,str,q,o,layer);
  s={c,q,pad,top:pad+q*.95};cache.set(k,s);if(cache.size>MAX)cache.delete(cache.keys().next().value)}
 return s}
const blit=(ctx,s,size,x,y)=>{const k=size/s.q;ctx.drawImage(s.c,x-s.pad*k,y-s.top*k,s.c.width*k,s.c.height*k)};

export function penText(ctx,str,x,y,size,{fill=PAL.ink,ink,border,align='center',now}={}){
 str=String(str);if(!doc||!str||size<1)return;
 const o={fill,ink:ink===true?PAL.ink:ink,border:border===true?PAL.white:border},w=penWidth(str,size),
  x0=align=='center'?x-w/2:align=='right'||align=='end'?x-w:x,base=y+size*BASE,m=ctx.getTransform(),px=size*(Math.hypot(m.a,m.b)||1);
 ctx.save();
 if(!ready){ctx.translate(x0,base);paint(ctx,str,size,o)}         // font still loading: draw, but remember nothing
 else if(now==null)blit(ctx,sprite(str,px,o,'all'),size,x0,base);
 else{                                                            // every letter leans and hops on its own
  const chars=[...str],at=[];let cx=x0;for(const ch of chars){const cw=penWidth(ch,size);at.push([cx+cw/2,cw]);cx+=cw}
  for(const layer of['border','ink','fill']){if(layer!='fill'&&!o[layer])continue;
   chars.forEach((ch,i)=>{if(ch==' ')return;const[mid,cw]=at[i],t=settings.calm?0:now;
    ctx.save();ctx.translate(mid,base-size*.35-(t?Math.abs(Math.sin(t/190-i*.6))*size*.09:0));
    ctx.rotate((i%2?.055:-.055)+(t?Math.sin(t/230+i*1.7)*.05:0));
    blit(ctx,sprite(ch,px,o,layer),size,-cw/2,size*.35);ctx.restore()})}}
 ctx.restore()}
export const penSVG=(str,size,o={})=>`<span style="font-family:${FONT};font-size:${size}px;color:${o.fill||PAL.ink}">${str}</span>`;


/* ---- the logo: big cut-paper letters, built like the monsters ---- */
// straight-edged letters: sharp corners, long edges bowed a little, as if cut with blunt scissors
const cut=pts=>pts.flatMap((p,i)=>{const q=pts[(i+1)%pts.length],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy),b=i%2?.014:-.022;
 return l>.3?[[p[0],p[1],1],[(p[0]+q[0])/2-dy/l*b,(p[1]+q[1])/2+dx/l*b]]:[[p[0],p[1],1]]});
// [width, outline, hole]; all are 1.3 tall
const SHAPE={
 E:[.9,cut([[-.45,-.64],[.43,-.66],[.41,-.34],[-.08,-.33],[-.08,-.16],[.31,-.18],[.3,.13],[-.08,.14],[-.08,.33],[.45,.31],[.46,.65],[-.46,.64]])],
 N:[1,cut([[-.49,-.64],[-.13,-.66],[.15,-.1],[.15,-.64],[.49,-.63],[.48,.65],[.13,.66],[-.17,.08],[-.17,.64],[-.5,.65]])],
 D:[1,[[-.47,-.65,1],[0,-.66],[.3,-.58],[.47,-.31],[.51,0],[.47,.32],[.3,.57],[0,.66],[-.47,.64,1]],[[-.2,-.4,1],[.05,-.39],[.21,-.23],[.25,0],[.2,.25],[.04,.39],[-.2,.4,1]]],
 T:[1.14,[[-.57,-.65,1],[-.06,-.67],[.31,-.58],[.52,-.31],[.57,0],[.52,.32],[.32,.58],[-.06,.67],[-.57,.65,1]],[[-.34,-.45,1],[.01,-.44],[.23,-.27],[.3,0],[.23,.28],[.01,.44],[-.34,.45,1]]], // the roomy D
 L:[.84,cut([[-.42,-.64],[-.05,-.66],[-.05,.31],[.42,.29],[.43,.65],[-.43,.64]])],
 S:[.92,[[.42,-.56,1],[.18,-.66],[-.14,-.66],[-.39,-.52],[-.45,-.29],[-.34,-.08],[-.06,.05],[.1,.12],[.11,.24],[-.02,.31],[-.19,.28],[-.4,.17,1],[-.46,.52,1],[-.17,.65],[.16,.66],[.41,.53],[.48,.27],[.38,.04],[.11,-.09],[-.06,-.16],[-.08,-.27],[.03,-.33],[.19,-.31],[.4,-.21,1]]],
 C:[.96,[[.47,-.43,1],[.27,-.62],[0,-.66],[-.3,-.56],[-.47,-.31],[-.5,0],[-.46,.32],[-.29,.57],[0,.66],[.28,.62],[.48,.43,1],[.23,.2,1],[.1,.31],[-.04,.31],[-.14,.19],[-.17,0],[-.14,-.19],[-.04,-.31],[.1,-.31],[.23,-.21,1]]],
 O:[1,oval(.5,.66,12),oval(.17,.3,10)],
 F:[1.04,oval(.52,.66,12)],                                                  // the O that is really an Evil-Eye Fish
 R:[.96,[[-.47,-.64,1],[.05,-.66],[.31,-.59],[.46,-.42],[.45,-.19],[.32,-.02],[.21,.04,1],[.49,.62,1],[.09,.66,1],[-.11,.15,1],[-.12,.64,1],[-.47,.65,1]],[[-.13,-.38,1],[.03,-.38],[.12,-.29],[.1,-.2],[.01,-.16],[-.13,-.16,1]]],
 I:[.62,cut([[-.3,-.64],[.3,-.66],[.3,-.37],[.16,-.36],[.16,.35],[.31,.35],[.31,.65],[-.31,.66],[-.3,.36],[-.16,.35],[-.16,-.36],[-.31,-.35]])]};
const HUE={r:[PAL.red,PAL.redD],o:[PAL.orange,PAL.orangeD],y:[PAL.yellow,PAL.yellowD],g:[PAL.green,PAL.greenD],s:[PAL.sky,PAL.skyD],l:[PAL.lilac,PAL.lilacD],p:[PAL.pink,PAL.pinkD],w:[PAL.white,PAL.grey]};
// letters, colours, tilts, lifts, size, middle
const LINES=[['ENDLESS','roygslp',[-.09,.05,-.04,.08,-.07,.05,-.08],[.03,-.05,.02,0,-.04,.02,-.06],1.12,[-.02,-.82]],
 ['CFRRITOR','syroglpw',[-.06,.04,-.07,.06,-.04,.05,-.06,.07],[0,.03,-.02,.04,-.03,0,.03,-.02],1,[-.43,.76]]];
const UW=9.45,UH=4.05,CY=.12,W1=.072;                                           // logo box in letter units
let LOGO;const shots=new Map();let shotTag='';
function build(){
 const line=(pts,c,w=W1*.8)=>{c.strokeStyle=PAL.ink;c.lineWidth=w;c.stroke(pts)};
 const piece=(pts,h,o={})=>part(pts,{fill:HUE[h][0],dark:HUE[h][1],w:W1,sh:[-.085,-.11],...o});
 const set=[];
 LINES.forEach(([word,hues,tilt,lift,k,[mx,my]],row)=>{
  const gap=.07,total=[...word].reduce((a,ch)=>a+SHAPE[ch][0]*k+gap,-gap);let x=mx-total/2;
  [...word].forEach((ch,i)=>{const[w,pts,hole]=SHAPE[ch],L={ch,row,x:x+w*k/2,y:my+lift[i],r:tilt[i],k,
    p:piece(pts,hues[i],hole?{marks:[{pts:hole,fill:PAL.white}]}:{})};
   if(hole){const H=trace(hole);L.draw=c=>line(H,c,W1*.75)}
   set.push(L);x+=w*k+gap})});
 const[fish,corridor,last]=[set.find(l=>l.ch=='F'),set.find(l=>l.ch=='T'),set[set.length-1]];
 // O: angry eye, back-fin eyebrow, little fangs
 const brow=piece([[-.56,-.3,1],[-.5,-.63],[-.34,-.7,1],[-.27,-.6,1],[-.13,-.82],[.02,-.85,1],[.07,-.7,1],[.25,-.92],[.46,-.93,1],[.55,-.66,1],[.28,-.5],[-.1,-.42]],'o');
 fish.draw=(c,b,look)=>{eye(c,0,-.07,.33,{look,brow:-.5,lid:.26,iris:PAL.red,skin:PAL.yellow,pr:.46});
  maw(c,[[-.27,.34],[-.08,.37],[.1,.36],[.27,.31],[.17,.5],[0,.55],[-.17,.51]],[[[-.2,.33],[-.14,.45],[-.08,.34]],[[.07,.34],[.13,.45],[.19,.32]]])};
 // D: the corridor goes on for ever in there
 const room=SHAPE.T[2],R=trace(room),vp=[.04,.01],to=(q,k)=>[vp[0]+(q[0]-vp[0])*k,vp[1]+(q[1]-vp[1])*k,q[2]],frames=[.62,.28].map(k=>trace(room.map(q=>to(q,k))));
 corridor.draw=c=>{c.save();c.clip(R);c.fillStyle=PAL.cream;c.fill(R);
  [PAL.orange,PAL.ink].forEach((col,i)=>{c.fillStyle=col;c.fill(frames[i]);line(frames[i],c,.032)});
  c.beginPath();for(const q of[[-.34,-.45],[-.34,.45],[.25,-.28],[.25,.28]]){c.moveTo(q[0],q[1]);const e=to(q,.28);c.lineTo(e[0],e[1])}c.strokeStyle=PAL.ink;c.lineWidth=.032;c.stroke();
  c.fillStyle=PAL.white;for(const x of[-.01,.08]){c.beginPath();c.arc(x,.0,.031,0,6.2832);c.fill()}
  c.restore();line(R,c,W1*.8)};
 // L: somebody has sat down on it
 const seat=set.find(l=>l.ch=='L'),pal=piece([[-.17,.16,1],[-.19,-.02],[-.12,-.17],[.01,-.22],[.14,-.16],[.19,0],[.18,.16,1],[.09,.11],[0,.17],[-.08,.11]],'w',{w:.055,sh:[-.04,-.05]});
 // last R: still being coloured in, by a very keen pencil
 const holeR=trace(SHAPE.R[2]),outR=last.p.B;
 last.draw=(c,b,look,now)=>{const to=.16+wave(now,750)*.07;c.save();c.clip(outR[b]);
  for(const[col,dx]of[[PAL.sky,0]]){c.strokeStyle=col;c.lineWidth=.095;c.beginPath();for(let i=0;i<9;i++){const y=-.7+i*.1+dx*.6;if(y>to)break;c.lineTo(i%2?.56:-.56,y+(i%2?-.1:.04))}c.stroke()}
  c.fillStyle=PAL.white;c.fill(holeR);c.restore();line(holeR,c,W1*.75);line(outR[b],c,W1)};
 const tool=[piece(cut([[.2,-.14],[.92,-.14],[.92,.14],[.2,.14]]),'y',{w:.06,marks:[{pts:[[.24,.05],[.9,.05]],w:.026,col:PAL.yellowD}]}),
  part(cut([[0,0],[.23,-.14],[.23,.14]]),{fill:PAL.cream,dark:PAL.gold,w:.055,marks:[{pts:[[0,0],[.085,-.05],[.085,.05]],fill:PAL.ink}]}),
  piece([[.9,-.14,1],[1.1,-.14],[1.2,-.07],[1.2,.07],[1.1,.14],[.9,.14,1]],'p',{w:.06,marks:[{pts:[[.9,-.15],[1.01,-.15],[1.01,.15],[.9,.15]],fill:PAL.grey}]})];
 return{set,fish,brow,seat,pal,last,tool}}

function scene(c,now,shadow){
 const{set,fish,brow,seat,pal,last,tool}=LOGO,calm=settings.calm,
  look=calm?[-.5,.3]:[Math.round(wave(now,1500))*.6-.1,.3],
  posed=[],at=(L,dx,dy)=>{const cs=Math.cos(L.r),sn=Math.sin(L.r);return[L.x+(dx*cs-dy*sn)*L.k,L.y+L.bob+(dx*sn+dy*cs)*L.k]};
 set.forEach((L,i)=>{L.bob=wave(now,1500,-i*.75)*.028;
  if(L==fish)posed.push({p:brow,x:L.x,y:L.y+L.bob-Math.max(0,wave(now,750))*.05,r:L.r});
  posed.push({p:L.p,x:L.x,y:L.y+L.bob,r:L.r,sx:L.k,draw:L.draw&&((x,b)=>L.draw(x,b,look,now))})});
 const[px,py]=at(seat,.2,.06);
 posed.push({p:pal,sx:1.35,x:px,y:py,r:seat.r+wave(now,750,1)*.07,draw:x=>{eye(x,-.065,-.05,.062,{look,pr:.55});eye(x,.075,-.06,.07,{look,pr:.55})}});
 const scrub=wave(now,500)*.1,[tx,ty]=at(last,.12+scrub,.2-scrub*.3),r=.7+wave(now,500,1)*.06;
 for(const p of tool)posed.push({p,x:tx,y:ty,r,sx:1.22,draw:p==tool[0]?x=>{eye(x,.47,-.04,.1,{look:[-.7,.4],pr:.55});eye(x,.69,-.04,.1,{look:[-.7,.4],pr:.55})}:null});
 c.lineJoin=c.lineCap='round';c.fillStyle=c.strokeStyle=shadow;          // a deep solid shadow under the whole thing
 for(const q of posed){c.save();c.translate(q.x+.1,q.y+.15);c.rotate(q.r||0);c.scale(q.sx??1,q.sx??1);c.lineWidth=q.p.w+.1;c.fill(q.p.B[0]);c.stroke(q.p.B[0]);c.restore()}
 render(c,posed,now,{shadow})}

// centred on 0,0, w wide and .43 w tall
export function drawLogo(ctx,w,now=0,theme){
 if(!doc||!(w>=1))return;LOGO??=build();
 const m=ctx.getTransform(),px=Math.ceil(w*(Math.hypot(m.a,m.b)||1)/16)*16,fr=settings.calm?0:Math.floor(now/FRAME)%LOOP,shadow=theme?.shadow||PAL.shadow,tag=px+shadow+settings.calm;
 if(tag!=shotTag){shots.clear();shotTag=tag}
 let c=shots.get(fr);
 if(!c){c=doc.createElement('canvas');c.width=px;c.height=Math.ceil(px*UH/UW);const x=c.getContext('2d'),u=px/UW;
  x.translate(c.width/2,c.height/2-CY*u);x.scale(u,u);scene(x,fr*FRAME,shadow);shots.set(fr,c)}
 ctx.drawImage(c,-w/2,-w*UH/UW/2,w,w*UH/UW)}
