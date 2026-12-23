// Make one game sound from one or more recordings.  node dev/sfx.mjs assets/sfx/name.mp3 in.ogg[@key=value,...] [more layers]
// Layer keys (seconds unless said): ss start, t length, p speed/pitch (1.2 is higher), g dB, d delay in ms, lp/hp cutoff Hz, rev=1 backwards, lim longest it may run after the hit.
// --loop cuts a seamless scribble for `draw` (one layer, t = loop + XF). Needs ffmpeg.
import {execFileSync} from 'node:child_process';
const args=process.argv.slice(2),loop=args.includes('--loop'),[out,...layers]=args.filter(a=>a!='--loop'),SR=44100,XF=.1,PRE=.05;
const ff=(a,input)=>execFileSync('ffmpeg',['-hide_banner','-loglevel','error',...a],{input,maxBuffer:1<<28});
const peak=x=>x.reduce((m,v)=>Math.max(m,Math.abs(v)),0),db=v=>10**(v/20);
function load(spec){
 const[file,opts='']=spec.split('@'),o=Object.fromEntries(opts.split(',').filter(Boolean).map(s=>{const[k,v]=s.split('=');return[k,+v]}));
 const af=['aresample='+SR,o.ss!=null||o.t?`atrim=start=${o.ss||0}${o.t?':duration='+o.t:''}`:'',o.p?`asetrate=${Math.round(SR*o.p)},aresample=${SR}`:'',o.lp?'lowpass=f='+o.lp:'',o.hp?'highpass=f='+o.hp:'',o.rev?'areverse':''].filter(Boolean).join(',');
 const b=ff(['-i',file,'-ac','1','-af',af,'-ar',SR,'-f','f32le','-']),x=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),m=peak(x);
 if(!m)throw Error('silent: '+spec);
 // peak 1 before g, and no quiet run-up (-30 dB), so d places the hit itself
 const from=loop?0:x.findIndex(v=>Math.abs(v)>m*db(-30));
 return{x:x.subarray(from,o.lim?from+Math.round(o.lim*SR):undefined).map(v=>v/m*db(o.g||0)),at:Math.round((o.d||0)*SR/1000)}}
const parts=layers.map(load);let y=new Float32Array(Math.max(...parts.map(p=>p.at+p.x.length)));
for(const{x,at}of parts)x.forEach((v,i)=>y[at+i]+=v);
if(loop){const x=Math.round(XF*SR),n=y.length-x,body=y.slice(0,n);for(let i=0;i<x;i++){const k=i/x*Math.PI/2;body[i]=y[i]*Math.sin(k)+y[n+i]*Math.cos(k)}y=body}
// same loudness for all: the loudest 100 ms sits at -16 dBFS, peaks above -3 are rounded off instead of clipping
const W=SR/10;let sum=0,top=0;for(let i=0;i<y.length;i++){sum+=y[i]**2-(i>=W?y[i-W]**2:0);top=Math.max(top,sum)}
const gain=db(loop?-20:-16)/Math.sqrt(top/W),K=.6,C=.82;
y=y.map(v=>{v*=gain;const a=Math.abs(v);return a<K?v:Math.sign(v)*(K+(C-K)*Math.tanh((a-K)/(C-K)))});
if(loop){const p=Math.round(PRE*SR),n=y.length,z=new Float32Array(n+2*p);z.set(y.subarray(n-p));z.set(y,p);z.set(y.subarray(0,p),p+n);y=z}
else{const th=db(-45);let a=0,b=y.length;while(Math.abs(y[a])<th)a++;while(Math.abs(y[b-1])<th)b--;y=y.slice(a,b);
 const i=Math.round(.005*SR),o=Math.min(Math.round(.03*SR),y.length);for(let k=0;k<i&&k<y.length;k++)y[k]*=k/i;for(let k=0;k<o;k++)y[y.length-1-k]*=k/o}
const encode=()=>{ff(['-f','f32le','-ar',SR,'-ac','1','-i','-','-c:a','libmp3lame','-b:a','96k','-map_metadata','-1','-fflags','+bitexact','-y',out],Buffer.from(y.buffer,y.byteOffset,y.byteLength));
 const d=ff(['-i',out,'-f','f32le','-']);return new Float32Array(d.buffer.slice(d.byteOffset,d.byteOffset+d.length))};
// measured on the finished file, encoder silence included; mp3 overshoot gets turned down
let z=encode();if(peak(z)>.98){const k=.95/peak(z);y=y.map(v=>v*k);z=encode()}
const m=peak(z),first=t=>Math.round(z.findIndex(v=>Math.abs(v)>t)/SR*1000);
const win=[];for(let i=0;i<z.length;i+=W/2){const s=z.subarray(i,i+W/2);win.push(Math.sqrt(s.reduce((a,v)=>a+v*v,0)/s.length))}
const hi=Math.max(...win);let gap=0,run=0;for(const v of win){run=v<hi*.02?run+50:0;gap=Math.max(gap,run)}
console.log(JSON.stringify({sec:+(z.length/SR).toFixed(2),start:first(db(-45)),attack:first(m*db(-20)),peak:+m.toFixed(2),loudestAt:+(win.indexOf(hi)/win.length).toFixed(2),gap}));
