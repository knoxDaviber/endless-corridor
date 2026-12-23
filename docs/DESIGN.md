# Endless Corridor: sketchbook overhaul

A sketchbook full of doodles has come alive. Pages come down a corridor at you, and **anything you draw is a spell**. Cute, bright, funny. The monsters grew out of the owner's sketchbook ideas, redesigned as finished paper-cutout characters, with new ones added in the same family.

Plain ES modules, Canvas 2D, no build step, no dependencies, nothing loaded from other sites. Phone first (390x844), desktop too.

## Look (art bible)
Reference images (local only, never commit): `.claude/ref/doodles.jpg` (the drawings), `.claude/ref/look-box.jpg` and `.claude/ref/look-ingame.jpg` (Scribblenauts, for *style* only; never copy its characters, logo or UI pieces).

- **Paper cut-out stickers.** Every object, bottom to top: one solid offset shadow (`theme.shadow`, no blur, offset right .03 and down .05 of its size), a thick white border round the *whole* silhouette (about .05), flat colour fill, one darker shade shape on the lower right, thick brown ink outline (`PAL.ink`, about .035), then the face.
- **The quality bar is `js/art/crew-key.js`** (Evil-Eye Fish and Big Claw, made by the lead). Open `dev/monsters.html` and look at them before drawing. Every character needs that level of finish: a strong silhouette, one clear joke, exaggerated proportions, big expressive eyes, details that support the idea.
- **The owner's drawings are concept ideas, not final art.** Keep the idea and the silhouette gag of each sketch, then design it properly: better shapes, colour, face, personality. Never trace a sketch into the game. `js/art/doodles.js` is only there to study.
- **Characters are built with `js/art/puppet.js`** (`part`, `render`, `eye`, `maw`, `ink`, `wave`), which already does the shadow, white border, cel shade, brush outline and line boil.
- **Drawings are cached.** `js/art/monsters.js` draws each pose once and reuses the picture. A character function gets only the fields built in `pose()` there (coarse steps: `wind` is 0, .33, .67 or 1; `hit` = the strike pose, right after the wind-up; `blink` = close the eyes with mood 'closed'; `hurt`, `low`, `trap` are flags), so read nothing else from `e`. All motion inside a drawing must come from `wave(now, ms, offset)`, which loops every 1.5 s at 8 drawings a second. Bobbing, growing, squashing and lunging are already applied from outside. Keep everything within .42 of a cell outside the monster's own `w` x `h` box or it gets cut off.
- One-cell monsters: eye radius .10 cell or more, no inner line thinner than .025, at most two props besides the face. Every attack needs a strike pose that differs clearly from idle and from the wind-up.
- Only things you can tap get the bevel; labels, stats and notes are flat or taped paper.
- No part of a monster reaches more than half its width (plus a hair) from its centre sideways, or it leaves the page in the outer columns.
- Status marks (pips, bars, "!") are drawn after all bodies (`drawMonster` with `o.bare`, then `drawStatus`). Nothing on the board crosses the screen edge or sits on the page outline.
- The page is the brightest, clearest thing on screen; the corridor stays a step quieter.
- Budget: 15 monsters in under 3 ms a frame (`dev/monsters.html?bench=1`).
- **Paper puppets.** Limbs are separate pieces turning on a joint, like a split-pin puppet.
- **Colours only from `js/art/palette.js`.** Banned: gradients, `shadowBlur`, glow, blur filters, emoji, purple-on-black, system-font headings, rounded grey cards.
- **Line boil:** outlines cycle through 3 slightly wobbly versions at 7 fps (jitter at most .006 of the size). Subtle.
- **Motion:** springs and squash-and-stretch that keep volume. Input is answered on the same frame. Things leave by shrinking, tearing or falling, **never by fading**.
- **`settings.calm`** (reduced motion): no boil, no shake, no flashing, a third of the particles. State changes must still be readable.
- Must read at real size: a monster is 60 to 130 px wide on a phone.

## How it plays
- The board is a square page with a grid (3x3 growing to 6x6). Coordinates are 0..1 across it.
- Draw on it. `CFG.idle` ms after the pen lifts the drawing casts itself (or press Cast / Space). A new stroke before that keeps drawing.
- **Ink is the economy.** Drawing spends it, casting does not refund it, it refills over time and popped monsters drip some back. Each stroke costs at least `CFG.ink.min`.
- **Every hit does damage**; there is no "miss". Monsters wind up (`CFG.wind`) before attacking. Hitting one then is a CRIT and pushes its attack back.
- **Every attack reads the same way:** a red ring closes on the target and the hit lands when it touches; it turns yellow for the last `CFG.parry` ms. A strike must show who did it and be heard. At most `CFG.windMax` ordinary monsters wind up at once.
- **Tap on yellow** (`parry` in combat): blocks the attack, costs no ink, wins some back. It is what you do while the pen is dry; optional. One try per attack. Tapping a thrown thing on yellow sends it back.
- **Bosses** (`MOVES`, `ROAM`, `VOICE` in config) take turns: throw things (ink that crosses one breaks it, even before the cast), then a big move with one right answer: hit the ringed spot, or circle him. The right answer dazes the boss (`CFG.daze`). Chomp and the Spill change moves once their fists or arms are gone. At half health they get angry: faster, one more thing thrown. Between attacks they move, each in its own way, and talk. The ringed spot never moves during a warning.
- **Page 20 (`CFG.last`) is the goal, then it is unlimited.** Beating it is saved at once (`ec.best.ends`), gives all hearts back and shows one short screen with the shadows of what comes next (state 'end', `keepGoing()`). The highest page is saved as each page starts.
- **Only past page 20** (`late:1` in config): Sir Ruler (twins go round his shield), Nesting Nell (three dolls in one), Staple Gator (staples a stamp shut), Paper Moth (dodges lines, not sparks). Bosses: page 25 Granny Grind, 30 Foldzilla, 35 The Blank Page, from 40 any of the seven. Their big moves are answered with a shape on the boss: `stop` 'corner', 'beam' or 'cross' (`answer(e)` = the ideal strokes, `solves(a,e)` = did this drawing do it).
- **Pressing Cast** beats waiting for the auto-cast: `CFG.quick` damage.
- **Grammar** (`GRAMMAR` in config): lines slice, corners throw sparks, loops trap (an empty loop is a shield), crossings explode, twin parallel lines beam across the page. One drawing can do all of it. Secret **masterpieces** (`MASTERS`) add a bonus.
- **Monsters need different drawings** (`KINDS`). Bosses every 5th wave, a new paper every 5 waves.
- **Stickers:** pick 1 of 3 every 2 waves and after bosses, six slots, levels. Builds come from combining them.
- **Stamps:** two slots. Tap an empty one to keep your last drawing; tap a full one and it aims itself: at the ringed spot of a boss's big move first, else at the monster closest to attacking. `CFG.stampMul` damage, so a kept circle or cross is your emergency button.
- Runs are seeded. The Daily Page uses the date as the seed.
- **The tutorial stops time** (`js/lessons.js`). A lesson freezes the page, Nib shows one action, and play goes on only once the player has done it. Any other drawing fizzles: no effect, ink back. The tap is taught in two steps: only that monster's ring closes while the pen is off, then time stops on yellow. At most 3 lessons a page, 2.6 s of play between them; boss pages teach only the boss's moves. Finished lessons are kept in `ec.hints`; Settings has "Play the tutorial again".

## State (`js/state.js`)
`G`: `state` ('menu','play','pause','turn','pick','over'), `seed`, `daily`, `wave`, `hp`, `maxHp`, `sh` (shields), `ink` (ink **left**), `strokes` ([[ [x,y],.. ],..]), `cur` (stroke being drawn), `aid` (active pointer id), `idle` (ms to auto-cast or null), `last` (last cast drawing), `look` ([x,y] pointer), `page`, `next`, `turn` (0..1 page-turn progress), `stickers` ({id:level}), `offer` ([ids] when state is 'pick'), `stamps` ([{strokes,ink,cd}|null, ..]), `shk` (shake 0..1), `hurt` (0..1), `kills`, `casts`, `score`, `blots` ([{x,y,r,t}] ink covering the page, `t` ms left), `shots` (things bosses threw: [{k,e,x,y,ox,oy,t,T}], position from `shotAt` in util.js), `found` (masterpieces found this run), `t` (ms played), `lesson` (the running lesson or null; while set, `update` moves no clock), `ended` (page 20 beaten in this run).

Page: `{n, w, boss, theme, es:[monster]}`.

Monster: `{id, kind, c, r, w, h` (cells)`, x, y` (centre 0..1, may glide)`, hp, max, t` (ms to attack)`, T` (full timer ms)`, wind` (0..1, above 0 while winding up)`, trap, wet, burn` (ms left)`, bubble` (ghost shield up)`, guard` (claw up)`, open` (boss_eyes: 0 or 1, the eye that is open)`, fists` (boss_chomp: [hp,hp])`, arms` (boss_spill: [hp x4])`, puff` (puffer: 0..1 size)`, hide` (mug: true when inside)`, heal` (nurse: 1 fading to 0 when she heals)`, layer` (doll: 0 biggest to 2)`, dodged` (moth: ms until she can dodge again)`, angry, pair` (id)`, face` (-1/1)`, fl` (hit flash 0..1)`, atk` (lunge 0..1)`, dead, dt` (ms since death)`}`. Bosses also: `move` (the MOVES entry, set when a warning starts)`, need` (damage left to stop it)`, part` (fist or arm it uses)`, did, aimed` (last strike and its spot)`, nth` (moves made)`, daze, mv, from` (ms left of a step, and where it began).

## Contracts
Exports below are fixed: same names, same arguments. Add more if you need them.

| File | Exports |
|---|---|
| `js/bus.js` | `on(name,fn)`, `emit(name,...)`. Rules emit: `toast(str)`, `wave(page)`, `hurt(e,blocked)`, `hit(e,amount,src,crit)`, `kill(e)`, `crit(e)`, `cast(info)`, `found(master)`, `pick(ids)`, `over()`, `stamp(i)`, `warn(e)`, `strike(e)`, `stop(e)`, `rage(e)`, `hop(e)`, `hopped(e)`, `cut(shot,x,y)`, `land(shot)`, `parry(e,x,y,shot)`, `early(e)`, `lesson(L)` (starts), `learned(L)`, `fizzle()` (wrong drawing in a lesson), `end()` (page 20 beaten), `layer(e)`, `dodge(e)`, `staple(i)` |
| `js/art/monsters.js` (lead) | Dispatcher over `KEY`, `CREW_A`, `CREW_B`, `CREW_C` (the late ones) = `{kind:(e,now,o)=>({sx,parts})}`. `drawMonster(ctx,e,s,now,o)`: origin already at the monster's centre, `s` = px per cell. `o.theme`, `o.look` ([dx,dy] unit vector to the pen), `o.flat` (static, for the bestiary). Draws the dead pop too (`e.dead`, `e.dt` 0..600) |
| `js/art/status.js` | `statusOver(ctx,e,now,o)` and `death(ctx,e,now,draw,o)` in cell units, shared by all monsters: wind-up "!", trapped scribble, wet, burning, hp pips, plaster, tearing into scraps |
| `js/grammar.js` | `analyze(strokes)` returns `{len, lines:[stroke], loops:[{c:[x,y], r, poly}], corners:[[x,y]], cross:[[x,y]], beams:[{a,b}], master:(MASTERS item or null), name}`. Pure, runs in node |
| `js/spells.js` | `castDrawing(strokes,{mul=1,echo=false})` applies it through combat's `damage`/`trap`/`shield`, spawns fx, returns the analysis. `preview(strokes)` short live label. `updateSpells(dt)` burning zones, delayed echoes |
| `js/combat.js` | `newGame({seed,daily})`, `update(dt)`, `cast()`, `stamp(i)`, `keepStamp(i)`, `pickSticker(id)`, `alive()`, `damage(e,amount,src,at)` (src: line, spark, burst, beam, burn, sun, clip), `trap(e,ms)`, `shield()`, `aim(e)`, `parry(x,y)`, `cutShots(test)`. Must not import ui, render or audio |
| `js/waves.js` | `genWave(w,seed)` |
| `js/lessons.js` | `LESSONS` (words, target, guide strokes, what counts as done), `lessonStep(dt)` once a frame from ui, `start`, `skipLesson()`, `focus()` = the board box the bubble and the sheet must leave free. No DOM. New lesson: add a row, `dev/lessons.test.mjs` then checks that its own guide passes and a wrong doodle does not |
| `js/art/fx.js` | `fx(kind,o)`, `burst(x,y,n,col)`, `float(x,y,str,col,size)`, `updateFx(dt)`, `clearFx()`, `drawFxUnder(ctx,V)`, `drawFx(ctx,V)`. Kinds: `slash{pts}`, `spark{a,b}`, `boom{x,y,r}`, `beam{a,b}`, `trap{poly}`, `shield{}`, `star{x,y}`, `sun{x,y}`, `spiral{x,y,r}`, `scrap{x,y,col}`, `ink{x,y}` |
| `assets/pen.ttf` | Our own hand-drawn font, family `Doodle Pen`, built by `node dev/makefont.mjs`. Used for **all** text, in CSS and on canvas |
| `js/art/moves.js` | `drawTells` (danger areas under the monsters), `drawTargets` (rings, HIT!/CIRCLE!/TAP!, thrown things), `drawStrikes` (on top). One `TELL` and one `STRIKE` per big move, one `SHOT` per thrown thing. Strikes reuse the boss's own pieces (`PROPS` in crew-a) |
| `js/art/letters.js` | `penText(ctx,str,x,y,size,{fill,ink,border,align,now})` (y = middle), `penWidth(str,size)`, `drawLogo(ctx,w,now)` centred on 0,0, `fontReady` (promise) |
| `js/art/icons.js` | `icon(name,size)` returns an inline SVG string, `drawIcon(ctx,name,x,y,size)`. Names: heart, heartEmpty, shield, ink, pause, play, eraser, cast, book, gear, trophy, daily, share, sound, music, back, lock, stamp, every key of `STICKERS`, and `g_`+key for `GRAMMAR` and `m_`+key for `MASTERS` |
| `js/art/nib.js` | `drawNib(ctx,mood,s,now)`: Nib the pencil mascot, moods idle, happy, ouch, cheer, think, sleep |
| `js/render.js` | `cv` (the canvas), `resize()`, `draw(now,dt)`, `snapshot(w,shot)` returns the picture for sharing: logo, the page as the best doodle landed (`shot`), page and points, address. `speak(e,str)` puts a speech bubble over a boss. Draws `G.guide` when set: `{strokes}` shown as a dashed pencil line with a moving pen. During a lesson a sheet of tracing paper covers all but a hole round the target (`tracing`) |
| `js/main.js` | The loop, and the glue from bus events to fx, damage numbers and `sfx` |
| `js/ui.js` | `initUI()`, `ui(dt)` once a frame (HUD), listens to `toast`, `wave`, `pick`, `over`, `found`, `hurt` on the bus |
| `js/input.js` | `initInput(cv)`: drawing with ink cost, idle timer, keys |
| `js/audio.js` | `sfx.anyName()` is always safe to call. Each event plays `assets/sfx/<name>.mp3`; a new one needs its file (`dev/sfx.mjs` makes it, `CREDITS.md` lists the source) and its name in `SFX`. `draw` is a looping scribble heard only while the pen moves. Also plays the music: `assets/music/<title, boss or paper key>.mp3`, chosen from `G`, one loaded at a time. New track: cut it with `dev/loop.mjs` and put the length it prints in `LOOPS` |

## Notes from round 1 (read before using these modules)
- Per frame: `update(dt)` (also runs the spells), `updateFx(dt)`, then draw page, `drawFxUnder(ctx,V)`, monsters, blots, the ink being drawn, `drawFx(ctx,V)`. `clearFx()` on a new page or run.
- `fx.js` spawns its own words (SHIELD!, BOOM, masterpiece names). It does not show damage numbers: listen to `hit` and call `float(x,y,str,col,size)`. A `hit` with amount 0 means blocked. `cast` carries the analysis plus `strokes`, `hits`, `combo`.
- `preview(strokes)` returns '' when there is nothing to say and "Secret doodle!" for an undiscovered masterpiece.
- Input: starting a stroke clears `G.idle`; each stroke costs at least `CFG.ink.min`; when the pen lifts set `G.idle=CFG.idle`. Points are only added while there is ink. `G.strokes` may be changed by the Eraser Shark while you draw, and `G.cur` is the array being drawn (same object inside `G.strokes`).
- `newGame()` leaves `state` at 'play'; a menu sets 'menu' afterwards. `G.shCd` > 0 means the shield is still drying.
- `drawMonster` with `o.flat` gives a still picture for books and cards. Bosses are 2x2 cells, shark 2x1, eel 3x1.

## Builders
Everyone works in the same folder, so:
- **Edit only the files you own.** Need a change elsewhere? Say so in your report.
- Do not commit, switch branches, stash, delete or reformat other files. Never touch `.claude/`.
- `js/config.js`, `js/state.js`, `js/bus.js`, `js/art/palette.js`, `js/art/doodles.js`, `js/art/puppet.js`, `js/art/crew-key.js`, `js/art/monsters.js`, `dev/monsters.html` and `js/audio.js` belong to the lead (rules may tune numbers in `config.js`).
- Other files may be half-finished while you work. Test on your own page in `dev/`, not through `index.html`.
- Look at your work: start your named server with `preview_start` (names and ports are in `.claude/launch.json`, all no-cache), take screenshots at 390 px wide, fix what looks wrong, repeat. Stop the server when done.
- House style: compact code like the existing files, short comments that say why. No frameworks.

| Builder | Owns |
|---|---|
| crew-a | `js/art/crew-a.js`, `js/art/status.js` |
| crew-b | `js/art/crew-b.js` |
| spells | `js/grammar.js`, `js/spells.js`, `js/art/fx.js`, `js/util.js`, `dev/spells.html`, `dev/grammar.test.mjs` |
| rules | `js/combat.js`, `js/waves.js`, numbers in `js/config.js`, `dev/sim.mjs` |
| lettering (second round) | `js/art/letters.js`, `js/art/icons.js`, `js/art/nib.js`, `assets/pen.ttf`, `dev/makefont.mjs`, `dev/lettering.html` |
| world (second round) | `js/render.js`, `js/art/paper.js`, `js/main.js`, `dev/world.html` |
| ui (second round) | `index.html`, `css/style.css`, `js/ui.js`, `js/input.js`, `dev/ui.html` |
