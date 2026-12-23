// Cut a rendered track into a seamless loop.  node dev/loop.mjs in.flac assets/music/name.mp3 [min seconds] [max seconds]
// Needs ffmpeg. Finds two moments that sound alike, joins them with a short crossfade and prints the length for LOOPS in js/audio.js.
import {execFileSync} from 'node:child_process';
const[,,src,out,min=32,max=56]=process.argv,SR=48000,LO=12000,HOP=300,N=1024,PRE=.5,X=.12;
const run=(args,input)=>execFileSync('ffmpeg',['-hide_banner','-loglevel','error',...args],{input,maxBuffer:1<<29});
const pcm=(rate,ch)=>{const b=run(['-i',src,'-ac',ch,'-ar',rate,'-f','f32le','-']);return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))};
const lo=pcm(LO,1),hi=pcm(SR,2),dur=lo.length/LO;

function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
 for(let l=2;l<=n;l<<=1)for(let i=0,a=-2*Math.PI/l;i<n;i+=l)for(let k=0;k<l/2;k++){const c=Math.cos(a*k),s=Math.sin(a*k),p=i+k,q=p+l/2,x=re[q]*c-im[q]*s,y=re[q]*s+im[q]*c;re[q]=re[p]-x;im[q]=im[p]-y;re[p]+=x;im[p]+=y}}
// what a moment sounds like: loudness per semitone (which notes) in 60 bands, every 25 ms
const D=60,F=[],E=[];
for(let o=0;o+N<=lo.length;o+=HOP){const re=new Float64Array(N),im=new Float64Array(N),v=new Float32Array(D);let e=0;
 for(let i=0;i<N;i++){re[i]=lo[o+i]*(.5-.5*Math.cos(2*Math.PI*i/N));e+=lo[o+i]**2}
 fft(re,im);for(let b=5;b<N/2;b++){const m=Math.round(12*Math.log2(b*LO/N/65));if(m>=0&&m<D)v[m]+=Math.hypot(re[b],im[b])}
 let n=0;for(let i=0;i<D;i++){v[i]=Math.log1p(v[i]*4);n+=v[i]**2}n=Math.sqrt(n)||1;for(let i=0;i<D;i++)v[i]/=n;F.push(v);E.push(Math.sqrt(e/N))}
const at=s=>Math.round(s*LO/HOP),mean=E.reduce((a,b)=>a+b)/E.length;
let end=E.length-1;while(end>0&&E[end]<mean*.5)end--;end-=at(1);                  // leave out a fade or silence at the end
const like=(a,b,step)=>{let s=0,n=0;for(let i=-at(1);i<at(2);i+=step){const p=F[a+i],q=F[b+i];if(!p||!q)return 0;let d=0;for(let j=0;j<D;j++)d+=p[j]*q[j];s+=d;n++}return s/n};
let best={v:0};
for(let a=at(1.2);a<at(16);a+=2)for(let b=a+at(+min);b<=Math.min(a+at(+max),end-at(2));b+=2){const v=like(a,b,6);if(v>best.v)best={v,a,b}}
if(!best.v)throw Error(`no loop of ${min} s or more fits in ${dur.toFixed(1)} s`);
for(let a=best.a-3,A=best.a,B=best.b;a<=A+3;a++)for(let b=B-3;b<=B+3;b++){const v=like(a,b,1);if(v>best.v||!best.fine)best={v,a,b,fine:1}}
// line up the beat first (note starts, 2 ms steps, within 50 ms), then the waves within 3 ms, so the join never stumbles
const starts=o=>{const e=[];for(let i=0;i<2000;i++){const p=o+i*24;let v=0;for(let j=1;j<120;j++)v+=((lo[p+j]||0)-.9*(lo[p+j-1]||0))**2;e.push(Math.log(1e-6+v))}
 const d=e.map((v,i)=>Math.max(0,v-(e[i-3]??v))),m=d.reduce((x,y)=>x+y)/d.length;return d.map(v=>v-m)};
const sa=starts(best.a*HOP-14400),sb=starts(best.b*HOP-14400);let beat=0,top=-1;
for(let l=-25;l<=25;l++){let v=0;for(let i=25;i<1975;i++)v+=sa[i]*sb[i+l];if(v>top){top=v;beat=l}}
const A0=best.a*HOP*SR/LO,B0=best.b*HOP*SR/LO+beat*SR/500,W=SR*.4,score=d=>{let xy=0,xx=0,yy=0;for(let i=-W/2;i<W/2;i+=3){const p=hi[2*(A0+i)],q=hi[2*(B0+d+i)];xy+=p*q;xx+=p*p;yy+=q*q}return xy/Math.sqrt(xx*yy||1)};
let shift=0,sc=-1;for(let d=-144;d<=144;d++){const v=score(d);if(v>sc){sc=v;shift=d}}
const a=A0,b=B0+shift,len=b-a,x=Math.round(X*SR),pre=PRE*SR,body=new Float32Array(len*2);
for(let i=0;i<len;i++){const k=Math.max(0,(i-(len-x))/x),p=Math.cos(k*Math.PI/2),q=Math.sin(k*Math.PI/2);for(let c=0;c<2;c++)body[2*i+c]=hi[2*(a+i)+c]*p+(k?hi[2*(a-len+i)+c]*q:0)}
const all=new Float32Array((len+2*pre)*2);all.set(body.subarray((len-pre)*2),0);all.set(body,pre*2);all.set(body.subarray(0,pre*2),(pre+len)*2);
const raw=['-f','f32le','-ar',SR,'-ac',2,'-i','-'],bytes=Buffer.from(all.buffer);
// one fixed gain to -20 LUFS: a moving one would break the join
const info=execFileSync('sh',['-c','ffmpeg -hide_banner -nostats -f f32le -ar 48000 -ac 2 -i - -af ebur128 -f null - 2>&1'],{input:bytes,maxBuffer:1<<26}).toString(),lufs=+info.match(/I:\s+(-?[\d.]+) LUFS/g).at(-1).match(/-?[\d.]+/)[0];
run([...raw,'-af',`volume=${(-20-lufs).toFixed(2)}dB`,'-c:a','libmp3lame','-b:a','96k','-map_metadata','-1','-y',out],bytes);
console.log(`${out}: loop ${(len/SR).toFixed(5)} s, from ${(a/SR).toFixed(2)} s, likeness ${best.v.toFixed(3)}, wave match ${sc.toFixed(2)}, was ${lufs} LUFS, source ${dur.toFixed(1)} s`);
