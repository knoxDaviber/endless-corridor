import {G,settings} from './state.js';
const A={ac:null,m:null};
export function audioInit(){if(!A.ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A.ac=new C();A.m=A.ac.createGain();A.m.gain.value=.5;A.m.connect(A.ac.destination);setInterval(music,300);music();
 document.addEventListener('visibilitychange',()=>document.hidden?A.ac.suspend():A.ac.resume())}if(A.ac.resume)A.ac.resume()}
const ok=()=>settings.sound&&A.ac;
function tone(f,d,type,v,sl){if(!ok())return;const a=A.ac,t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(20,sl),t+d);g.gain.setValueAtTime(v||.2,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(A.m);o.start(t);o.stop(t+d)}
function noise(d,v,fr){if(!ok())return;const a=A.ac,n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=fr||1200;g.gain.value=v||.3;s.connect(f);f.connect(g);g.connect(A.m);s.start()}
let dT=0;
const named={cast:()=>{tone(300,.25,'sawtooth',.15,900);noise(.15,.15,3000)},perfect:()=>{tone(880,.12,'triangle',.2);tone(1320,.2,'triangle',.15)},crit:()=>{tone(880,.1,'triangle',.22);tone(1320,.12,'triangle',.2);tone(1760,.25,'triangle',.18)},good:()=>tone(520,.12,'triangle',.15),miss:()=>tone(160,.15,'square',.08,100),
 hurt:()=>{tone(110,.35,'sawtooth',.3,40);noise(.25,.3,500)},pop:()=>{tone(400+Math.random()*200,.12,'triangle',.15,120);noise(.1,.12,2500)},frost:()=>{tone(1400,.5,'sine',.15,500);noise(.3,.12,8000)},quake:()=>{tone(60,.7,'sawtooth',.35,30);noise(.5,.35,300)},block:()=>{tone(700,.15,'square',.12,300)},nova:()=>{tone(200,.5,'sine',.3,800);noise(.4,.2,2000)},storm:()=>{noise(.6,.35,7000);tone(1000,.3,'square',.12,150)},sun:()=>{tone(80,1,'sawtooth',.3,600);noise(.8,.4,3000)},beam:()=>tone(1200,.5,'sawtooth',.15,200),bolt:()=>{noise(.35,.3,6000);tone(900,.2,'square',.1,200)},meteor:()=>{tone(500,.35,'sawtooth',.2,60);setTimeout(()=>{noise(.5,.4,500);tone(70,.5,'sine',.4,30)},350)},
 learn:()=>[523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,.2,'triangle',.18),i*90)),clear:()=>[392,523,659].forEach((f,i)=>setTimeout(()=>tone(f,.15,'square',.1),i*70)),draw:()=>{const n=performance.now();if(n-dT>60){dT=n;tone(700+Math.random()*100,.04,'sine',.04)}}};
// Placeholders for the new events, until real recordings exist
Object.assign(named,{slash:named.cast,boom:()=>{noise(.45,.4,500);tone(70,.4,'sine',.35,30)},trap:named.frost,spark:named.bolt,master:named.sun,turn:()=>{noise(.5,.25,3500);setTimeout(()=>noise(.25,.2,1800),320)},slap:()=>noise(.12,.35,900),found:named.learn,pick:named.learn,stamp:()=>{noise(.08,.35,700);tone(180,.12,'square',.1)},over:()=>[392,330,262].forEach((f,i)=>setTimeout(()=>tone(f,.3,'triangle',.16),i*160))});
// Attacks. A warning climbs and a strike drops, so ears learn them too
Object.assign(named,{warn:()=>{tone(330,.12,'triangle',.16,440);setTimeout(()=>tone(494,.16,'triangle',.18,620),120)},tell:()=>{tone(70,.9,'sawtooth',.16,150);[0,260,480,660,800].forEach((t,i)=>setTimeout(()=>tone(160+i*45,.09,'square',.11),t))},
 throw:()=>{tone(260,.3,'sine',.2,900);noise(.2,.12,2500)},snip:()=>{tone(1200,.07,'triangle',.18,1900);noise(.06,.15,7000)},parry:()=>{tone(740,.08,'square',.14);tone(1480,.3,'triangle',.22);noise(.05,.3,6000)},early:()=>tone(240,.14,'square',.09,150),
 stop:()=>[523,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.16,'triangle',.2),i*65)),rage:()=>{tone(95,.8,'sawtooth',.28,48);tone(140,.7,'square',.12,60);noise(.6,.25,700)},hop:()=>tone(190,.14,'sine',.13,330),thud:()=>{tone(75,.25,'sine',.35,35);noise(.15,.25,350)},
 glare:()=>{tone(1500,.6,'sawtooth',.18,160);noise(.4,.2,4000)},slam:named.quake,hook:()=>{noise(.12,.4,900);tone(90,.35,'sine',.4,35)},bite:()=>{noise(.07,.45,3000);tone(140,.2,'square',.25,60)},slap:()=>{noise(.1,.45,2200);tone(220,.18,'sine',.25,70)},flood:()=>{noise(.9,.35,900);tone(120,.8,'sine',.2,50)}});
for(const k of['bubble','shell','tooth','blob'])named[k]=()=>{tone(420,.12,'sine',.16,760);setTimeout(()=>tone(520,.12,'sine',.14,900),170)};
// Placeholder sounds: any unknown name plays a short blip until real recordings exist.
export const sfx=new Proxy(named,{get:(o,k)=>o[k]||(()=>tone(440+(String(k).length*37)%300,.08,'triangle',.1))});
// Music: one loop per place, on its own gain so the Sound switch leaves it alone. Numbers are loop lengths in seconds.
// Files come from dev/loop.mjs, which repeats PRE seconds of the loop on both sides, so mp3 padding cannot make a gap.
const LOOPS={title:47.8089,notebook:37.1506,graph:39.78546,kraft:49.91583,night:40.43208,boss:37.98213},PRE=.5,LOUD=.25;
let want='',playing=null; // {s: source, g: gain}
async function music(){
 const a=A.ac,t=a.currentTime,k=!settings.music?'':!G.page||G.state=='menu'||G.state=='over'?'title':G.page.boss?'boss':G.page.theme.k;
 playing?.g.gain.setTargetAtTime(G.state=='pause'||G.lesson?LOUD*.4:LOUD,t,.25);
 if(k==want)return;want=k;
 if(playing){playing.g.gain.setTargetAtTime(0,t,.25);playing.s.stop(t+1.5);playing=null}
 if(!k)return;
 try{
  const res=await fetch(new URL(`../assets/music/${k}.mp3`,import.meta.url));if(!res.ok)throw res.status;
  const buffer=await a.decodeAudioData(await res.arrayBuffer());if(want!=k||playing)return; // moved on while it loaded
  const s=a.createBufferSource(),g=a.createGain();Object.assign(s,{buffer,loop:true,loopStart:PRE/2,loopEnd:PRE/2+LOOPS[k]});
  g.gain.value=0;s.connect(g);g.connect(a.destination);s.start(0,PRE/2);playing={s,g}
 }catch(e){console.warn('music',k,e)}} // the game plays on without it
