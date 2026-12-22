// STUB (owner: crew-a). Status art shared by every monster. ctx is in cell units, origin at the monster's centre.
export function statusOver(ctx,e,now,o={}){}
export function death(ctx,e,now,draw,o={}){const k=Math.max(0,1-(e.dt||0)/600);ctx.save();ctx.scale(k,k);draw();ctx.restore()}
