// Pure geometry shared by the grammar and the spells. No DOM, runs in node. Points are [x,y].
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
export const plen=p=>{let l=0;for(let i=1;i<p.length;i++)l+=dist(p[i-1],p[i]);return l};
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const wrapA=a=>a-6.283185*Math.round(a/6.283185);
export const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
// evenly spaced points, about `step` apart, both ends kept
export function resample(p,step){const L=plen(p),n=Math.max(2,Math.round(L/step)+1),I=L/(n-1),o=[p[0]];let prev=p[0],acc=0,i=1;
 while(o.length<n-1&&i<p.length){const d=dist(prev,p[i]);
  if(acc+d>=I&&d>0){prev=lerp(prev,p[i],(I-acc)/d);o.push(prev);acc=0}else{acc+=d;prev=p[i++]}}
 o.push(p[p.length-1]);return o}
export function segDist(q,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,t=L?clamp(((q[0]-a[0])*dx+(q[1]-a[1])*dy)/L,0,1):0;
 return Math.hypot(q[0]-a[0]-t*dx,q[1]-a[1]-t*dy)}
// Ramer-Douglas-Peucker, returns the indices of the points that survive
export function rdp(p,e){const keep=[0,p.length-1],todo=[[0,p.length-1]];
 while(todo.length){const[i,j]=todo.pop();let m=e,k=0;for(let q=i+1;q<j;q++){const d=segDist(p[q],p[i],p[j]);if(d>m){m=d;k=q}}
  if(k){keep.push(k);todo.push([i,k],[k,j])}}
 return keep.sort((a,b)=>a-b)}
// where segments ab and cd cross, as fractions [t,u] along each; null when they do not
export function segHit(a,b,c,d){const rx=b[0]-a[0],ry=b[1]-a[1],sx=d[0]-c[0],sy=d[1]-c[1],D=rx*sy-ry*sx;if(!D)return null;
 const t=((c[0]-a[0])*sy-(c[1]-a[1])*sx)/D,u=((c[0]-a[0])*ry-(c[1]-a[1])*rx)/D;return t>=0&&t<=1&&u>=0&&u<=1?[t,u]:null}
export function area(p){let s=0;for(let i=0,j=p.length-1;i<p.length;j=i++)s+=p[j][0]*p[i][1]-p[i][0]*p[j][1];return s/2}
export function centroid(p){const A=area(p);if(Math.abs(A)<1e-6)return mean(p);let x=0,y=0;
 for(let i=0,j=p.length-1;i<p.length;j=i++){const k=p[j][0]*p[i][1]-p[i][0]*p[j][1];x+=(p[j][0]+p[i][0])*k;y+=(p[j][1]+p[i][1])*k}
 return[x/(6*A),y/(6*A)]}
export const mean=p=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length];
// where a thrown thing is: a quick lob to its landing spot, then it hangs there and swells. [x,y,size 0..1]
export const shotAt=s=>{const k=clamp(s.t/(s.T*.35),0,1),q=1-(1-k)**2;return[s.ox+(s.x-s.ox)*q,s.oy+(s.y-s.oy)*q-Math.sin(3.1416*q)*.1,.35+.3*q+.35*clamp(s.t/s.T,0,1)]};
export const crosses=(strokes,r)=>(x,y)=>strokes.some(s=>s.some((p,i)=>i&&segDist([x,y],s[i-1],p)<r));
export function inside([x,y],p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)
 if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
