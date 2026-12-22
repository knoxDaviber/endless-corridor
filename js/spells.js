// STUB (owner: spells). Turns an analysed drawing into hits.
import {analyze} from './grammar.js';
export const preview=st=>analyze(st).name;
export function castDrawing(st,o={}){return analyze(st)}
export function updateSpells(dt){}
