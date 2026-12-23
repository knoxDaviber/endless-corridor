// The tutorial: time stops, Nib shows one action, and play goes on once the player has done it.
// Rules side only (no DOM, runs in node): combat.js freezes while G.lesson is set, ui.js shows it.
import {G,load,save} from './state.js';
import {CFG} from './config.js';
import {on,emit} from './bus.js';
import {alive,aim,stop,answer,solves} from './combat.js';
import {resample,dist,inside,clamp,shotAt,crosses} from './util.js';

const BOSS=['shot','big','bigloop','bigcorner','bigbeam','bigcross'],GAP=2600,SETTLE=500,PER_PAGE=3,HOLD=700,YELLOW=CFG.parry*.6;

/* ---------- guide strokes: what Nib draws ---------- */
const cell=()=>1/G.page.n,find=(k,f)=>alive().find(e=>e.kind==k&&(!f||f(e))),clip=v=>Math.min(.97,Math.max(.03,v));
const line=(x0,y0,x1,y1)=>[[clip(x0),clip(y0)],[clip(x1),clip(y1)]];
const across=(e,tilt=.28)=>{const c=cell(),w=(e.w/2+.15)*c;return line(e.x-w,e.y+c*tilt,e.x+w,e.y-c*tilt)};
// near an edge the ring slides inward rather than flattening, so it still reads as a circle
const ring=(x,y,r)=>{const fit=v=>Math.min(.98-r,Math.max(.02+r,v)),cx=fit(x),cy=fit(y);return Array.from({length:25},(_,i)=>[cx+r*Math.sin(i/24*6.2832),cy-r*Math.cos(i/24*6.2832)])};
const around=e=>[ring(e.x,e.y,cell()*Math.max(e.w,e.h)*.62)];
const slash=e=>[across(e)];
// long ones: twins shorter than the grammar likes would not count at the page's edge
const twins=e=>[-.3,.3].map(d=>line(e.x-.95*cell(),e.y+cell()*(d+.14),e.x+.95*cell(),e.y+cell()*(d-.14)));
const cross=e=>[across(e,.42),across(e,-.42)];
const vee=e=>{const c=cell(),y=e.y+c*(e.y+c*1.1<1?.8:-.8);
 return[[[clip(e.x-c*.45),clip(y-c*.25)],[clip(e.x),clip(y+c*.25)],[clip(e.x+c*.45),clip(y-c*.25)]]]};
const emptySpot=()=>{const n=G.page.n,r0=Math.max(.075,.34/n);for(let r=n-1;r>=0;r--)for(let c=0;c<n;c++)if(!alive().some(e=>c+1>e.c&&c<e.c+e.w&&r>=e.r&&r<e.r+e.h))return[ring((c+.5)/n,(r+.5)/n,r0)];return[ring(.5,.85,.1)]};
const partner=a=>alive().find(e=>e.id==a.pair)||a;
const pairLine=a=>{const b=partner(a),[l,r]=a.x<b.x?[a,b]:[b,a],c=cell();return[line(l.x-c*.55,l.y+c*.12,r.x+c*.55,r.y-c*.12)]};

/* ---------- did they do it? ---------- */
// how far a point is from a monster's hitbox, as spells.js sees it
const far=(e,[x,y])=>{const w=e.w*.44*cell(),h=e.h*.44*cell();return Math.hypot(x-clamp(x,e.x-w,e.x+w),y-clamp(y,e.y-h,e.y+h))};
const near=(p,e)=>{const w=e.w*.44*cell(),h=e.h*.44*cell();return dist(p,[clamp(p[0],e.x-w,e.x+w),clamp(p[1],e.y-h,e.y+h)])};
const touches=(strokes,e)=>strokes.some(s=>resample(s,.01).some(p=>far(e,p)<=CFG.R*.8));
const circles=(a,e)=>a.loops.some(l=>inside([e.x,e.y],l.poly));
const hitIt=(a,s,q,e)=>touches(s,e),loopIt=(a,s,q,e)=>circles(a,e);
const flying=()=>G.shots.filter(s=>s.t>0);

/* ---------- who it is about ---------- */
const winding=()=>alive().find(e=>e.wind>0&&!e.move&&!(e.trap>0)&&e.kind!='urchin'&&!(e.kind=='mug'&&e.hide));
export const ready=()=>G.stamps.some(s=>s&&!(s.cd>0)&&G.ink>=s.ink*CFG.stampCost);
export let good=0;                   // ms left in which the last doodle is worth keeping
const boss=(how)=>()=>alive().find(e=>e.wind>.15&&e.move?.stop==how);
// a big move that wants a shape on the boss: the guide is the ideal answer
const shape=(how,say)=>({k:'big'+how,p:21,say,no:'Right on the boss!',praise:'STOPPED!',end:'stop',
 find:boss(how),g:answer,ok:(a,st,q,e)=>solves(a,e),gone:e=>e.dead||!(e.wind>0)});

// k, p = first page, say, no = after a wrong doodle, find = the target (true: none, falsy: not now),
// g = guide strokes, ok = is this drawing the asked-for action, end = what finishes it (an event, or a test)
export const LESSONS=[
 {k:'slash',p:1,say:'Evil fish! Draw a line through both.',no:'Right through the fish!',praise:'Nice!',find:()=>find('fish'),g:pairLine,ok:(a,s,q,e)=>touches(s,e)||touches(s,partner(e))},
 {k:'loop',p:2,say:'Draw a circle round a monster to trap it!',no:'Go all the way round it!',praise:'Trapped!',find:()=>alive()[0],g:around,ok:a=>alive().some(e=>circles(a,e))},
 {k:'wind',p:1,say:'It is about to bite! Hit it now: double damage!',no:'Hit the one with the red ring!',praise:'CRIT!',
  find:()=>{const e=winding();return e?.wind>.15&&e},rush:()=>G.wave>1,g:slash,ok:hitIt},
 {k:'cast',p:2,say:`Don't wait for it: press Cast! Hits ${Math.round((CFG.quick-1)*100)}% harder.`,praise:'Faster!',ui:'#cast',hold:true,
  find:()=>G.casts>=2&&G.strokes.some(s=>s.length>1),ok:(a,s,quick)=>quick},
 {k:'cross',p:3,say:e=>e.bubble?'Its bubble eats one hit. Cross two lines: BOOM!':'Cross two lines right on it: BOOM!',no:'Two lines, right across each other!',praise:'BOOM!',
  find:()=>find('ghost')||(G.wave>3&&alive()[0]),g:cross,ok:(a,s,q,e)=>a.cross.some(p=>near(p,e)<=CFG.burstR)},
 {k:'parry',p:3,say:'Pen up! Watch the ring close...',no:`Don't draw. Just tap it!`,praise:'Blocked! Free, and it wins ink.',end:'parry',watch:true,
  find:()=>{const e=winding();return e?.t>CFG.parry&&e},rush:()=>true,ok:()=>false},
 {k:'keep',p:3,say:'Great doodle! Tap a stamp to keep it.',no:'Tap the stamp down here!',praise:'Kept!',ui:'.stamp',
  find:()=>good>0&&G.stamps.every(s=>!s),ok:()=>false,end:()=>G.stamps.some(Boolean)},
 {k:'corner',p:4,say:'Sharp corners throw sparks. Draw a V!',no:'Make it pointy, like a V!',praise:'Sparks!',find:()=>alive()[0],g:vee,
  ok:a=>a.corners.some(c=>alive().some(e=>near(c,e)<=.25))},
 {k:'stamp',p:4,say:'Trouble? Tap your stamp: it aims by itself!',no:'Tap the stamp down here!',praise:'Wham!',ui:'.stamp.full',
  find:()=>ready()&&alive().some(e=>e.wind>0),rush:ready,ok:()=>false,end:'stamp'},
 {k:'shield',p:2,say:'Circle an empty spot: that is your shield!',no:'An empty spot, all the way round!',praise:'Shielded!',
  find:()=>(G.wave>3||G.hp<G.maxHp)&&!G.sh&&!(G.shCd>0),g:emptySpot,ok:a=>a.loops.some(l=>l.r>=.06&&!alive().some(e=>inside([e.x,e.y],l.poly))),end:()=>G.sh>0},
 {k:'shot',p:5,say:'Incoming! Slash it before it lands!',no:'Draw right across it!',praise:'Snip!',end:'cut',
  find:()=>G.shots.length>0&&G.shots.every(s=>s.t>s.T*.4),g:()=>{const s=flying()[0];if(!s)return null;const[x,y]=shotAt(s);return[line(x-.12,y+.05,x+.12,y-.05)]},
  ok:(a,st)=>flying().some(s=>crosses(st,CFG.shotR)(...shotAt(s))),gone:()=>!flying().length},
 {k:'big',p:5,say:'Big attack! Only one thing stops it: hit that spot!',no:'Hit the ringed spot!',praise:'STOPPED!',end:'stop',
  find:boss('hit'),g:e=>{const[x,y]=aim(e),c=cell();return[line(x-c*.35,y+c*.12,x+c*.35,y-c*.12)]},
  ok:(a,st,q,e)=>st.some(s=>resample(s,.01).some(p=>dist(p,aim(e))<=cell()*.4)),gone:e=>e.dead||!(e.wind>0)},
 {k:'bigloop',p:10,say:'Big attack! Circle the whole boss to stop it!',no:'All the way round him!',praise:'STOPPED!',end:'stop',
  find:boss('loop'),g:e=>[ring(e.x,e.y,cell()*1.04)],ok:loopIt,gone:e=>e.dead||!(e.wind>0)},
 {k:'crab',p:1,say:'That claw blocks lines. Circle the crab!',no:'Go all the way round the crab!',praise:'Claw down!',find:()=>find('crab',e=>e.guard),g:around,ok:loopIt},
 {k:'urchin',p:1,say:'Spiky! Never slash it. Circle it!',no:'Circle it, without touching!',praise:'Trapped!',find:()=>find('urchin',e=>!(e.trap>0)),g:around,ok:loopIt},
 {k:'puffer',p:1,say:'It is about to burst! Hit it first!',no:'Hit the puffball!',praise:'Pop!',find:()=>find('puffer',e=>e.puff>.3),g:slash,ok:hitIt},
 {k:'mug',p:1,say:'He hides in his mug. Hit him while he peeks!',no:'Hit him, right on the mug!',praise:'Got him!',find:()=>find('mug',e=>!e.hide),g:slash,ok:hitIt},
 shape('corner','Jam the blades: draw a big V on her!'),shape('beam','Two matching lines cut the fire!'),shape('cross','Cross it out, quick!'),
 // only past page CFG.last
 {k:'ruler',p:21,say:'His shield stops lines. Draw two matching lines!',no:'Two the same, right through him!',praise:'Round the shield!',find:()=>find('ruler',e=>e.guard),g:twins,
  ok:(a,s,q,e)=>a.beams.length>0&&touches(s,e)},
 {k:'doll',p:21,say:'There is a smaller one inside. Cross her out!',no:'Two lines, right across her!',praise:'Smaller!',find:()=>find('doll'),g:cross,ok:(a,s,q,e)=>a.cross.some(p=>near(p,e)<=CFG.burstR)},
 {k:'gator',p:21,say:'His bite staples your stamps. Hit him first!',no:'Hit the gator!',praise:'Got him!',find:()=>find('gator',e=>e.wind>.15),g:slash,ok:hitIt},
 {k:'moth',p:21,say:'She dodges lines. A sharp V sends a spark!',no:'A sharp V, close to her!',praise:'Zap!',find:()=>find('moth',e=>!(e.trap>0)),g:vee,
  ok:(a,s,q,e)=>a.corners.some(c=>near(c,e)<=.2)}];

/* ---------- running one ---------- */
let gap=0,settle=SETTLE,count=0;
const seen=()=>load('hints',{});

export function start(def,target){
 const e=typeof target=='object'?target:null;
 count++;
 if(e){e.tapped=false;if(def.k=='big')e.need=.01} // one good drawing is enough
 G.lesson={k:def.k,def,e,say:def.say.call?def.say(e):def.say,no:def.no,praise:def.praise,ui:def.ui||'',hold:!!def.hold,watch:!!def.watch,done:false,age:0,left:HOLD,
  first:!Object.keys(seen()).length,g:()=>def.g?.(e)||null,ok:(a,s,quick)=>def.ok(a,s,quick,e)};
 emit('lesson',G.lesson);
}
function finish(){
 const L=G.lesson;L.done=true;
 save('hints',{...seen(),[L.k]:1});emit('learned',L);
}
export function endLesson(){
 if(!G.lesson)return;G.lesson=null;gap=GAP;G.grace=Math.max(G.grace,1000);
}
export function skipLesson(){if(G.lesson){save('hints',{...seen(),[G.lesson.k]:1});endLesson()}}

// the first lesson in the list that applies now; a `rush` one may make a monster wind up so that it does
function next(){
 const s=seen();if(s.off)return;
 const busy=G.strokes.length>0;
 for(const d of LESSONS){
  if(s[d.k]||G.wave<d.p||(busy&&d.k!='cast')||(G.page.boss&&!BOSS.includes(d.k)))continue; // a boss page has its own three
  const t=d.find();if(t)return start(d,t);
  if(d.rush?.()&&!alive().some(e=>e.wind>0)){
   const e=alive().find(e=>!e.move&&!(e.trap>0)&&!['puffer','blot','urchin','mug'].includes(e.kind)&&!e.kind.startsWith('boss'));
   if(e){e.t=CFG.wind;return}}}
}
// once a frame while playing
export function lessonStep(dt){
 good=Math.max(0,good-dt);
 const L=G.lesson;
 if(G.noTips||G.state!='play')return;
 if(!L){
  settle-=dt;gap-=dt;
  if(settle<=0&&gap<=0&&count<PER_PAGE&&G.aid==null)next();
  return}
 L.age+=dt;
 if(L.done){if((L.left-=dt)<=0)endLesson();return}
 const{def,e}=L;
 if(typeof def.end=='function'&&def.end())return finish();
 if(def.gone?def.gone(e):e&&(e.dead&&(def.k!='slash'||partner(e)===e)))return endLesson(); // not stored: it comes back
 if(L.watch){ // only this one ring moves, and it stops on yellow
  e.t=Math.max(YELLOW,e.t-dt);e.wind=1-e.t/CFG.wind;
  if(e.t<=YELLOW){L.watch=false;L.say='YELLOW! Tap the monster now!'}}
}

// board box [x0,y0,x1,y1] that must stay in sight: the target and what Nib draws. null for button lessons.
export function focus(L=G.lesson){
 if(!L||L.ui)return null;
 const c=cell(),pts=(L.g()||[]).flat(),box=(x,y,w,h=w)=>pts.push([x-w,y-h],[x+w,y+h]),pad=L.k=='parry'?.22:.1,mon=e=>box(e.x,e.y,(e.w/2+pad)*c,(e.h/2+pad)*c); // room for the whole closing ring
 if(L.k=='shot')for(const s of flying())box(...shotAt(s).slice(0,2),.08);
 else if(L.k=='big')box(...aim(L.e),c*.45);
 else if(L.e){mon(L.e);if(L.k=='slash')mon(partner(L.e))}
 if(!pts.length)return null;
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 return[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
}

const ends=name=>{const L=G.lesson;if(L&&!L.done&&L.def.end===name)finish()};
on('cast',a=>{
 if(!a.stamp&&a.hits>1)good=3500;
 const L=G.lesson;if(!L||L.done)return;
 if(a.stamp)return ends('stamp');
 // the spot was touched: the move stops, even if the blow itself landed to one side of it
 if(L.k=='big'&&L.e.wind>0)stop(L.e);
 else if(!L.def.end)finish();
});
for(const n of['cut','parry','stop'])on(n,()=>ends(n));
on('wave',p=>{settle=SETTLE;count=0;if(p.w==1){gap=0;good=0}});
