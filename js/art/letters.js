// STUB (owner: lettering). Hand-drawn pen lettering.
export const penWidth=(str,size)=>str.length*size*.6;
export function penText(ctx,str,x,y,size,o={}){ctx.font=`700 ${size}px sans-serif`;ctx.textAlign=o.align||'center';ctx.fillStyle=o.fill||'#33231a';ctx.fillText(str,x,y)}
export const penSVG=(str,size,o={})=>`<span style="font-size:${size}px">${str}</span>`;
export function drawLogo(ctx,w,now){penText(ctx,'ENDLESS CORRIDOR',0,0,w/10)}
