import {G,settings} from './state.js';
const A={ac:null,m:null};
export function audioInit(){if(!A.ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A.ac=new C();A.m=A.ac.createGain();A.m.gain.value=.5;A.m.connect(A.ac.destination);setInterval(music,300);music();load();
 document.addEventListener('visibilitychange',()=>document.hidden?A.ac.suspend():A.ac.resume())}if(A.ac.resume)A.ac.resume()}
const ok=()=>settings.sound&&A.ac;
// Effects: one small mp3 per event in assets/sfx, made by dev/sfx.mjs; where each comes from is in CREDITS.md there.
const SFX='draw erase turn leaf peel tap slash spark trap boom beam master crit pop hurt block stamp snip parry early warn tell throw rage hop thud stop freeze fizzle learn found pick over glare slam hook bite slap flood bubble shell tooth blob'.split(' '),
 GAIN={boom:1.5,slam:1.5,hurt:1.4,tap:.5,hop:.6,draw:.5},TUNES=['warn','learn','found','pick','master','over','stop','tell']; // tunes keep their pitch, the rest varies a little
const buf={},last={};let pen=null,dT=0;
function load(){for(const k of SFX)fetch(new URL(`../assets/sfx/${k}.mp3`,import.meta.url)).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(b=>A.ac.decodeAudioData(b)).then(b=>{
 const i=b.getChannelData(0).findIndex(v=>Math.abs(v)>.006);buf[k]={b,at:Math.max(0,i)/b.sampleRate} // some decoders keep the mp3's leading silence
}).catch(e=>console.warn('sfx',k,e))}
function source(b,v){const s=A.ac.createBufferSource(),g=A.ac.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(A.m);return{s,g}}
// newer events borrow an existing sound
const ALIAS={shaving:'throw',plane:'throw',crumb:'shell',grind:'tell',fire:'beam',blank:'slam',rubout:'erase',layer:'pop',dodge:'peel',staple:'stamp'};
function play(k){
 k=ALIAS[k]||k;
 const n=performance.now();if(!ok()||!buf[k]||n-last[k]<40)return;last[k]=n;
 const{s}=source(buf[k].b,GAIN[k]||1);if(!TUNES.includes(k))s.playbackRate.value=.96+Math.random()*.08;s.start(0,buf[k].at)}
// draw is called for every point of a stroke: one looping scribble, heard only while the calls keep coming
function draw(){
 if(!ok()||!buf.draw)return;
 if(!pen){pen=source(buf.draw.b,0);Object.assign(pen.s,{loop:true,loopStart:.05,loopEnd:.65});pen.s.start(0,.05)} // loop points as dev/sfx.mjs --loop pads them
 const t=A.ac.currentTime,n=performance.now(),f=Math.max(0,Math.min(1,(60-(n-dT))/50)),g=pen.g.gain;dT=n; // f: how quick the pen is
 g.cancelScheduledValues(t);g.setTargetAtTime(GAIN.draw*(.7+.6*f),t,.012);g.setTargetAtTime(0,t+.05,.008);pen.s.playbackRate.setTargetAtTime(.92+.2*f,t,.05)}
export const sfx=new Proxy({},{get:(o,k)=>k=='draw'?draw:()=>play(k)}); // any name is safe to call
// Music: one loop per place, on its own gain so the Sound switch leaves it alone. Numbers are loop lengths in seconds.
// Files come from dev/loop.mjs, which repeats PRE seconds of the loop on both sides, so mp3 padding cannot make a gap.
const LOOPS={title:47.8089,notebook:37.1506,graph:39.78546,kraft:49.91583,night:40.43208,boss:37.98213},PRE=.5,LOUD=.25;
let want='',playing=null; // {s: source, g: gain}
async function music(){
 const a=A.ac,t=a.currentTime,k=!settings.music?'':!G.page||G.state=='menu'||G.state=='over'||G.state=='end'?'title':G.page.boss?'boss':G.page.theme.k;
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
