// Tiny event bus: rules emit, UI/audio/world listen. Keeps combat runnable in node.
const L={};
export const on=(k,f)=>{(L[k]??=[]).push(f)};
export const emit=(k,...a)=>{for(const f of L[k]||[])f(...a)};
