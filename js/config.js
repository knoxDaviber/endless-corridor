// All tuning lives here. Lengths are in board units (0..1), times in ms unless noted.
export const CFG={
 hp:5,R:.045,idle:650,turn:1100,
 last:20,                                        // clearing this page finishes the sketchbook; playing on is optional
 ink:{max:4,regen:.45,kill:.2,min:.3},           // regen per second; min = least ink a stroke costs
 wind:1700,crit:2,stagger:2500,                  // hit during wind-up = crit + attack pushed back
 windMax:2,                                      // ordinary monsters winding up at once: more is noise
 throw:900,tell:2700,need:1,daze:2200,dazeDmg:1.5, // bosses: warning before a throw / a big move, damage that stops it, stun after that
 parry:500,parryInk:.8,parryShot:.4,parryHit:1,   // a tap this late (ms before the ring closes) blocks: free, wins ink; a thrown thing goes back
 shot:2700,shotR:.075,                           // a thrown thing lands after this long; ink this close breaks it
 dmg:{line:.2,lineIn:1.1,spark:.6,burst:1.6,beam:1.2},
 cap:{corners:6,cross:4,loops:3,beams:3},        // features counted per cast
 burstR:.17,sparkHop:.34,trap:2600,trapBoss:900,wet:3000,burn:.5,maxShield:1,
 quick:1.25,                                     // pressing Cast yourself, before the drawing goes off alone
 stampCd:12000,stampCost:.6,stampMul:1.5,stickerEvery:2};
export const gridOf=w=>w<6?3:w<11||w%5==0?4:w<21?5:6; // boss pages stay small so bosses look huge
// cost = wave budget, T = seconds between attacks, from = first wave it appears
export const KINDS={
 fish:{n:'Evil-Eye Fish',hp:2,T:8.5,cost:.8,from:1,d:'They swim in pairs so they look like evil eyes. Pop both at once, or the one left behind gets furious.'},
 ghost:{n:'Bubble Ghost',hp:3,T:9.5,cost:2,from:3,d:'Its bubble soaks up one hit, then grows back. Hit it twice in one drawing.'},
 jelly:{n:'Jellyfringe',hp:3,T:9.5,cost:2,from:4,d:'Never sits still. Sparks love it: they jump on to someone else.'},
 crab:{n:'Big Claw',hp:5,T:10,cost:3,from:6,d:'Blocks straight lines with that claw. Circle it and the claw drops.'},
 basher:{n:'Toothy Basher',hp:9,T:15,cost:4,from:8,atk:2,d:'Slow, but it hits twice as hard. Smack it while it winds up!'},
 puffer:{n:'Puffball',hp:3,T:10.5,cost:2,from:7,atk:2,d:'Small, smug and getting bigger. Pop it before it bursts, or the spikes cost you two hearts.'},
 nurse:{n:'Nurse Star',hp:3,T:10.5,cost:2,from:9,d:'Patches up everyone around her. Pop her first.'},
 blot:{n:'Blotto',hp:5,T:9.5,cost:2.5,from:11,d:'Spits blots over the page and drinks your ink. Remember what was under there.'},
 urchin:{n:'Pincushion',hp:3,T:11,cost:2,from:12,d:'Touch it with a line and your ink spills. Circle it, spark it or blow it up.'},
 shark:{n:'Eraser Shark',hp:7,w:2,T:11.5,cost:3.5,from:13,d:'A pink eraser with teeth. Swims along its row and rubs out whatever you are drawing there.'},
 mug:{n:'Mugsy',hp:5,T:11,cost:3,from:14,d:'A hermit crab in a chipped mug. Hit him when he peeks, or crack the mug with an explosion.'},
 eel:{n:'Zigzeel',hp:10,w:3,T:13,cost:4,from:16,d:'Three squares long. Draw along him: the longer the line, the more it hurts.'},
 // late = only past page CFG.last
 ruler:{n:'Sir Ruler',hp:7,T:11,cost:4,from:21,late:1,d:'His set square stops almost everything. Two matching lines go right round it, and he lowers it to attack.'},
 doll:{n:'Nesting Nell',hp:4,T:11,cost:4,from:22,late:1,d:'Pop her and a smaller, angrier one hops out. Then another. Hit her many times in one doodle.'},
 gator:{n:'Staple Gator',hp:9,w:2,T:12,cost:4.5,from:23,late:1,d:'His bite staples one of your stamps shut for a while. Strike first!'},
 moth:{n:'Paper Moth',hp:4,T:10,cost:3.5,from:24,late:1,d:'Flutters away from lines. Sparks always find her, and a circle holds her still.'},
 boss_grind:{n:'Granny Grind',hp:40,T:6.5,boss:1,late:1,d:'A pencil sharpener with an appetite, and you are holding a pen. Jam her blades with a sharp corner.'},
 boss_dragon:{n:'Foldzilla',hp:42,T:6.5,boss:1,late:1,d:'Folded from one sheet of paper, and very proud of it. Two matching lines cut his fire in half.'},
 boss_blank:{n:'The Blank Page',hp:44,T:6.5,boss:1,late:1,d:'What every artist fears most. It rubs out everything. Put a big cross on it.'},
 boss_eyes:{n:'The Evil Eyes',hp:24,T:6.5,boss:1,d:'Two giant fish pretending to be one giant face. Only the open eye can be hurt.'},
 boss_claw:{n:'King Claw',hp:31,T:6.5,boss:1,d:'All claw. Circle him to make him drop his guard.'},
 boss_chomp:{n:'Captain Chomp',hp:37,T:6.5,boss:1,d:'Pop his two fists first, then go for the teeth.'},
 boss_spill:{n:'The Big Spill',hp:44,T:6.5,boss:1,d:'An octopus the size of an accident. Cut off her four arms before she covers the page.'}};
// Boss moves. First the thing it throws (ink breaks those), then by turns a big move. stop: 'hit' the ringed spot or 'loop' round it.
// part: needs a fist or an arm that is still there. say = the call when it starts.
export const MOVES={
 boss_eyes:[{k:'bubble',shots:2,say:'Bubbles! Slash them!'},{k:'glare',stop:'hit',atk:1,say:'Evil glare! Poke that eye!'}],
 boss_claw:[{k:'shell',shots:3,say:'Shell toss! Slash them!'},{k:'slam',stop:'loop',atk:2,say:'Claw slam! Circle him!'}],
 boss_chomp:[{k:'tooth',shots:3,say:'Loose teeth! Slash them!'},{k:'hook',stop:'hit',atk:2,part:1,say:'Big punch! Hit that fist!'},{k:'bite',stop:'hit',atk:2,say:'Big bite! Hit his face!'}],
 boss_spill:[{k:'blob',shots:4,say:'Ink rain! Slash it!'},{k:'slap',stop:'hit',atk:2,part:1,say:'Tentacle slap! Hit that arm!'},{k:'flood',stop:'hit',atk:2,say:'Ink flood! Hit her face!'}],
 boss_grind:[{k:'shaving',shots:4,say:'Sharp shavings! Slash them!'},{k:'grind',stop:'corner',atk:2,say:'Pen grinder! Jam her with a V!'}],
 boss_dragon:[{k:'plane',shots:4,say:'Paper planes! Slash them!'},{k:'fire',stop:'beam',atk:2,say:'Paper fire! Draw two matching lines through him!'}],
 boss_blank:[{k:'crumb',shots:5,say:'Eraser crumbs! Slash them!'},{k:'blank',stop:'cross',atk:2,say:'It wants a blank page! Cross it out!'},{k:'rubout',stop:'loop',atk:2,say:'It rubs you out! Circle it!'}]};
// How they get about between attacks: a step takes ms, with a rest after it. near = one square at a time, row = sideways if possible.
export const ROAM={boss_eyes:{ms:1000,rest:1300,near:1},boss_claw:{ms:480,rest:1000,row:1},boss_chomp:{ms:650,rest:1700},boss_spill:{ms:950,rest:1700},
 boss_grind:{ms:700,rest:1500,near:1},boss_dragon:{ms:1000,rest:1400},boss_blank:{ms:900,rest:1200}};
// Who they are, in their own words. in: arrives, hit: hurt you, stop: you foiled a big move, mad: half beaten, go: on the move
export const VOICE={
 boss_eyes:{in:['Look at us!'],hit:['Saw that coming!','Blink and you miss it!'],stop:['Ow, my eye!','That was MY eye!'],mad:['You woke the other one!'],go:['No, left! LEFT!','Stop copying me!','Who is steering?']},
 boss_claw:{in:['Kneel, doodle!'],hit:['Pinched!','By royal decree!'],stop:['My royal bits!','Unhand the hand!'],mad:['Guards! ...I have guards?'],go:['Sideways is forwards!','Make way!','The King scuttles!']},
 boss_chomp:{in:['All hands on deck! Both!'],hit:['Right on the chin!','Chomp first, ask later!'],stop:['Me good fist!','Shiver me molars!'],mad:['Now I am BITEY!'],go:['Heave... HO!','Mind the floor!','Coming aboard!']},
 boss_spill:{in:['Oh dear. I have spilled.'],hit:['Blotted you, darling!','That never washes out!'],stop:['How rude!','My good arm!'],mad:['You ruined my evening!'],go:['Mind the puddle!','Excuse me, darling.','Splish!']},
 boss_grind:{in:['Come closer, dearie. Bring the pen.'],hit:['Nice and pointy!','Waste not, want not!'],stop:['My good blades!','Ooh, that jams!'],mad:['Now I am turning!'],go:['Where did I put my glasses?','Mind the shavings, dearie.','Round and round we go!']},
 boss_dragon:{in:['Behold! One sheet, no glue!'],hit:['A crease above the rest!','Folded you!'],stop:['You CREASED me!','Not the wings!'],mad:['Refold! REFOLD!'],go:['Make room, I crumple easily.','Fold here. Then here.','Magnificent, am I not?']},
 boss_blank:{in:['...'],hit:['Nothing here now.','Start over.'],stop:['A mark? On ME?','That will not rub out!'],mad:['No more ideas. None.'],go:['You had an idea? Gone.','So white. So empty.','Just one line. I dare you.']}};
export const BOSSES=['boss_eyes','boss_claw','boss_chomp','boss_spill'];
// Grammar: what each part of a drawing does. i = icon strokes in 0..1.
const ring=(r,n=24)=>Array.from({length:n+1},(_,i)=>[.5+r*Math.cos(i/n*6.2832),.5+r*Math.sin(i/n*6.2832)]);
export const GRAMMAR=[
 {k:'line',n:'Line',d:'Slices whatever it crosses.',i:[[[.1,.7],[.9,.3]]]},
 {k:'corner',n:'Corner',d:'A sharp turn throws a spark at the nearest monster.',i:[[[.1,.8],[.5,.2],[.9,.8]]]},
 {k:'loop',n:'Loop',d:'Traps whoever is inside. An empty loop becomes a shield.',i:[ring(.38)]},
 {k:'cross',n:'Crossing',d:'Lines that cross go BOOM.',i:[[[.15,.15],[.85,.85]],[[.85,.15],[.15,.85]]]},
 {k:'beam',n:'Twins',d:'Two matching lines shoot right across the page.',i:[[[.1,.35],[.9,.35]],[[.1,.65],[.9,.65]]]}];
// What the buttons and a well-timed tap are for (Doodlebook)
export const TRICKS=[
 {k:'cast',n:'Cast it yourself',d:`Wait and a drawing goes off alone. Press Cast first and it hits ${Math.round((CFG.quick-1)*100)}% harder.`},
 {k:'stamp',n:'Stamps',d:`Tap an empty stamp to keep your last doodle. Tap it again in a fight: it aims itself, even at a boss's weak spot, and hits ${Math.round((CFG.stampMul-1)*100)}% harder. Hold it to swap.`},
 {k:'shield',n:'Tap on yellow',d:'A ring closes before every attack. Tap the monster when the ring turns yellow: it blocks the hit, costs no ink and wins some back. Good while the pen is dry.'}];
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
