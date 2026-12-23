// All tuning lives here. Lengths are in board units (0..1), times in ms unless noted.
export const CFG={
 hp:5,R:.045,idle:650,turn:1100,
 ink:{max:4,regen:.45,kill:.2,min:.3},           // regen per second; min = least ink a stroke costs
 wind:1400,crit:2,stagger:2500,                  // hit during wind-up = crit + attack pushed back
 dmg:{line:.2,lineIn:1.1,spark:.6,burst:1.6,beam:1.2},
 cap:{corners:6,cross:4,loops:3,beams:3},        // features counted per cast
 burstR:.17,sparkHop:.34,trap:2600,trapBoss:900,wet:3000,burn:.5,maxShield:1,
 stampCd:8000,stampCost:.6,stickerEvery:2};
export const gridOf=w=>w<6?3:w<11||w%5==0?4:w<21?5:6; // boss pages stay small so bosses look huge
// cost = wave budget, T = seconds between attacks, from = first wave it appears
export const KINDS={
 fish:{n:'Evil-Eye Fish',hp:2,T:9.5,cost:.8,from:1,d:'They swim in pairs so they look like evil eyes. Pop both at once, or the one left behind gets furious.'},
 ghost:{n:'Bubble Ghost',hp:3,T:11,cost:2,from:3,d:'Its bubble soaks up one hit, then grows back. Hit it twice in one drawing.'},
 jelly:{n:'Jellyfringe',hp:3,T:11,cost:2,from:4,d:'Never sits still. Sparks love it: they jump on to someone else.'},
 crab:{n:'Big Claw',hp:5,T:12,cost:3,from:6,d:'Blocks straight lines with that claw. Circle it and the claw drops.'},
 basher:{n:'Toothy Basher',hp:9,T:15,cost:4,from:8,atk:2,d:'Slow, but it hits twice as hard. Smack it while it winds up!'},
 puffer:{n:'Puffball',hp:3,T:12,cost:2,from:7,atk:2,d:'Small, smug and getting bigger. Pop it before it bursts, or the spikes cost you two hearts.'},
 nurse:{n:'Nurse Star',hp:3,T:13.5,cost:2,from:9,d:'Patches up everyone around her. Pop her first.'},
 blot:{n:'Blotto',hp:5,T:12,cost:2.5,from:11,d:'Spits blots over the page and drinks your ink. Remember what was under there.'},
 urchin:{n:'Pincushion',hp:3,T:13.5,cost:2,from:12,d:'Touch it with a line and your ink spills. Circle it, spark it or blow it up.'},
 shark:{n:'Eraser Shark',hp:7,w:2,T:13.5,cost:3.5,from:13,d:'A pink eraser with teeth. Swims along its row and rubs out whatever you are drawing there.'},
 mug:{n:'Mugsy',hp:5,T:12,cost:3,from:14,d:'A hermit crab in a chipped mug. Hit him when he peeks, or crack the mug with an explosion.'},
 eel:{n:'Zigzeel',hp:10,w:3,T:15,cost:4,from:16,d:'Three squares long. Draw along him: the longer the line, the more it hurts.'},
 boss_eyes:{n:'The Evil Eyes',hp:24,T:12,boss:1,d:'Two giant fish pretending to be one giant face. Only the open eye can be hurt.'},
 boss_claw:{n:'King Claw',hp:31,T:12,boss:1,atk:2,d:'All claw. Circle him to make him drop his guard.'},
 boss_chomp:{n:'Captain Chomp',hp:37,T:13.5,boss:1,atk:2,d:'Pop his two fists first, then go for the teeth.'},
 boss_spill:{n:'The Big Spill',hp:44,T:13.5,boss:1,atk:2,d:'An octopus the size of an accident. Cut off her four arms before she covers the page.'}};
export const BOSSES=['boss_eyes','boss_claw','boss_chomp','boss_spill'];
// Grammar: what each part of a drawing does. i = icon strokes in 0..1.
const ring=(r,n=24)=>Array.from({length:n+1},(_,i)=>[.5+r*Math.cos(i/n*6.2832),.5+r*Math.sin(i/n*6.2832)]);
export const GRAMMAR=[
 {k:'line',n:'Line',d:'Slices whatever it crosses.',i:[[[.1,.7],[.9,.3]]]},
 {k:'corner',n:'Corner',d:'A sharp turn throws a spark at the nearest monster.',i:[[[.1,.8],[.5,.2],[.9,.8]]]},
 {k:'loop',n:'Loop',d:'Traps whoever is inside. An empty loop becomes a shield.',i:[ring(.38)]},
 {k:'cross',n:'Crossing',d:'Lines that cross go BOOM.',i:[[[.15,.15],[.85,.85]],[[.85,.15],[.15,.85]]]},
 {k:'beam',n:'Twins',d:'Two matching lines shoot right across the page.',i:[[[.1,.35],[.9,.35]],[[.1,.65],[.9,.65]]]}];
// Masterpieces: secret doodles with a bonus on top of the grammar.
const star=[0,2,4,1,3,0].map(i=>[.5+.44*Math.sin(i*1.2566),.52-.44*Math.cos(i*1.2566)]);
export const MASTERS=[
 {k:'zigzag',n:'Thunder Scribble',d:'A long zigzag. Every spark jumps twice.',i:[[[.05,.3],[.28,.75],[.45,.25],[.65,.75],[.82,.25],[.95,.65]]]},
 {k:'star',n:'Starfall',d:'A five-point star without lifting. Stars rain on everyone.',i:[star]},
 {k:'hash',n:'Doodle Jail',d:'A # traps every monster it touches.',i:[[[.35,.1],[.35,.9]],[[.65,.1],[.65,.9]],[[.1,.35],[.9,.35]],[[.1,.65],[.9,.65]]]},
 {k:'infinity',n:'Encore',d:'A figure eight. The whole spell plays again.',i:[Array.from({length:41},(_,i)=>{const a=i/40*6.2832;return[.5+.42*Math.sin(a),.5+.42*Math.sin(a)*Math.cos(a)]})]},
 {k:'spiral',n:'Plughole',d:'A spiral drags monsters together and keeps scratching.',i:[Array.from({length:50},(_,i)=>{const a=i/49*16,r=.06+.36*i/49;return[.5+r*Math.cos(a),.5+r*Math.sin(a)]})]},
 {k:'sun',n:'Good Morning',d:'A circle with rays. Burns the whole page a little.',i:[ring(.2),...[0,1,2,3].map(j=>{const a=j*1.5708+.785;return[[.5+.28*Math.cos(a),.5+.28*Math.sin(a)],[.5+.46*Math.cos(a),.5+.46*Math.sin(a)]]})]}];
// Stickers: pick 1 of 3 every CFG.stickerEvery waves. max = levels. Six slots, so builds matter.
export const SLOTS=6;
export const STICKERS={
 nib:{n:'Sharp Nib',max:3,t:'line',d:'Lines cut 40% deeper.'},
 socks:{n:'Static Socks',max:2,t:'corner',d:'Sparks jump to one more monster.'},
 bang:{n:'Big Bang',max:3,t:'cross',d:'Explosions are 25% bigger.'},
 wrap:{n:'Bubble Wrap',max:2,t:'loop',d:'Trapped monsters stay 1 s longer and take 50% more damage.'},
 crayon:{n:'Fire Crayon',max:2,t:'cross',d:'Explosions leave the paper burning.'},
 wet:{n:'Wet Ink',max:2,t:'line',d:'Lines leave monsters wet. Sparks do double to wet monsters.'},
 mirror:{n:'Mirror Page',max:2,t:'any',d:'Your drawing is copied on the other side at 40% strength.'},
 carbon:{n:'Carbon Copy',max:2,t:'any',d:'Every drawing repeats a moment later at 30% strength.'},
 well:{n:'Ink Well',max:3,t:'ink',d:'+1 ink in the pen.'},
 refill:{n:'Fast Refill',max:3,t:'ink',d:'Ink comes back 25% faster.'},
 tape:{n:'Sticky Tape',max:2,t:'loop',d:'Hold one more shield.'},
 snack:{n:'Snack Break',max:0,t:'heal',d:'Get 2 hearts back. Takes no slot.'},
 drip:{n:'Ink Drip',max:2,t:'ink',d:'Popped monsters drip twice as much ink.'},
 popcorn:{n:'Popcorn',max:2,t:'cross',d:'Popped monsters burst and hurt their neighbours.'},
 glitter:{n:'Glitter Pen',max:2,t:'crit',d:'Crits hit 50% harder. Fabulous.'},
 marker:{n:'Highlighter',max:2,t:'beam',d:'Twin beams are twice as wide.'},
 clip:{n:'Paperclip',max:2,t:'any',d:'30% of any hit also hurts the closest neighbour.'},
 nap:{n:'Nap Time',max:2,t:'time',d:'Monsters attack 15% slower.'}};
