// STUB (owner: rules). Just enough for other builders to hit things.
import {G} from './state.js';
import {emit} from './bus.js';
export const alive=()=>(G.page?.es||[]).filter(e=>!e.dead);
export function damage(e,amount,src,at){if(e.dead)return;e.hp-=amount;e.fl=1;emit('hit',e,amount,src,false);if(e.hp<=0){e.dead=1;e.dt=0;emit('kill',e)}}
export function trap(e,ms){e.trap=Math.max(e.trap||0,ms)}
export function shield(){G.sh=1}
export function newGame(o){}
export function update(dt){}
export function cast(){}
export function stamp(i){}
export function keepStamp(i){}
export function pickSticker(id){}
