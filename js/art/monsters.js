// STUB (owner: monsters). Paper puppets built from the traced doodles.
import {PAL} from './palette.js';
export function drawMonster(ctx,e,s,now,o={}){ctx.fillStyle=PAL.red;ctx.beginPath();ctx.arc(0,0,s*.35*(e.w||1),0,7);ctx.fill()}
