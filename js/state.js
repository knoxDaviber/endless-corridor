import {CFG} from './config.js';
export const G={};                                   // current run, see docs/DESIGN.md "State"
export const V={W:0,H:0,S:0,bx:0,by:0,dpr:1};        // canvas metrics: board is the square bx,by,S
let store;try{store=globalThis.localStorage}catch{}  // absent in node (dev/sim.mjs); a browser that blocks site data throws here
export const load=(k,d)=>{try{return JSON.parse(store.getItem('ec.'+k))??d}catch{return d}};
export const save=(k,v)=>{try{store.setItem('ec.'+k,JSON.stringify(v))}catch{}};
export const settings=Object.assign({sound:true,music:true,shake:true,vibe:true,auto:true,calm:!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches},load('settings',{}));
export const saveSettings=()=>save('settings',settings);
export const sticker=k=>G.stickers?.[k]||0;          // level of an owned sticker, 0 if none
export const maxInk=()=>CFG.ink.max+sticker('well');
