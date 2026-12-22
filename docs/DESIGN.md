# Endless Corridor: sketchbook overhaul

A sketchbook full of doodles has come alive. Pages come down a corridor at you, and **anything you draw is a spell**. Cute, bright, funny. The monsters are the owner's own pen drawings, traced.

Plain ES modules, Canvas 2D, no build step, no dependencies, no network requests, no downloads. Phone first (390x844), desktop too.

## Look (art bible)
Reference images (local only, never commit): `.claude/ref/doodles.jpg` (the drawings), `.claude/ref/look-box.jpg` and `.claude/ref/look-ingame.jpg` (Scribblenauts, for *style* only; never copy its characters, logo or UI pieces).

- **Paper cut-out stickers.** Every object, bottom to top: one solid offset shadow (`theme.shadow`, no blur, offset right .03 and down .05 of its size), a thick white border round the *whole* silhouette (about .05), flat colour fill, one darker shade shape on the lower right, thick brown ink outline (`PAL.ink`, about .035), then the face.
- **Pen lines come from `js/art/doodles.js`.** Keep the wonky proportions. Do not tidy the drawings up or swap them for perfect circles and rectangles; that charm is the point.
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
- **Grammar** (`GRAMMAR` in config): lines slice, corners throw sparks, loops trap (an empty loop is a shield), crossings explode, twin parallel lines beam across the page. One drawing can do all of it. Secret **masterpieces** (`MASTERS`) add a bonus.
- **Monsters need different drawings** (`KINDS`). Bosses every 5th wave, a new paper every 5 waves.
- **Stickers:** pick 1 of 3 every 2 waves and after bosses, six slots, levels. Builds come from combining them.
- **Stamps:** two slots. Tap an empty one to keep your last drawing; tap a full one to stamp it on the monster closest to attacking.
- Runs are seeded. The Daily Page uses the date as the seed.

## State (`js/state.js`)
`G`: `state` ('menu','play','pause','turn','pick','over'), `seed`, `daily`, `wave`, `hp`, `maxHp`, `sh` (shields), `ink` (ink **left**), `strokes` ([[ [x,y],.. ],..]), `cur` (stroke being drawn), `aid` (active pointer id), `idle` (ms to auto-cast or null), `last` (last cast drawing), `look` ([x,y] pointer), `page`, `next`, `turn` (0..1 page-turn progress), `stickers` ({id:level}), `offer` ([ids] when state is 'pick'), `stamps` ([{strokes,ink,cd}|null, ..]), `shk` (shake 0..1), `hurt` (0..1), `kills`, `casts`, `score`, `found` (masterpieces found this run), `t` (ms played).

Page: `{n, w, boss, theme, es:[monster]}`.

Monster: `{id, kind, c, r, w, h` (cells)`, x, y` (centre 0..1, may glide)`, hp, max, t` (ms to attack)`, T` (full timer ms)`, wind` (0..1, above 0 while winding up)`, trap, wet, burn` (ms left)`, bubble` (ghost shield up)`, guard` (claw up)`, open` (boss_eyes: 0 or 1, the eye that is open)`, fists` (boss_chomp: [hp,hp])`, angry, pair` (id)`, face` (-1/1)`, fl` (hit flash 0..1)`, atk` (lunge 0..1)`, dead, dt` (ms since death)`}`.

## Contracts
Exports below are fixed: same names, same arguments. Add more if you need them.

| File | Exports |
|---|---|
| `js/bus.js` | `on(name,fn)`, `emit(name,...)`. Rules emit: `toast(str)`, `wave(page)`, `hurt(e,blocked)`, `hit(e,amount,src,crit)`, `kill(e)`, `crit(e)`, `cast(info)`, `found(master)`, `pick(ids)`, `over()`, `stamp(i)` |
| `js/art/monsters.js` | `drawMonster(ctx,e,s,now,o)`: origin already at the monster's centre, `s` = px per cell. `o.theme`, `o.look` ([dx,dy] unit vector to the pen), `o.flat` (static, for the bestiary). Draws the dead pop too (`e.dead`, `e.dt` 0..600) |
| `js/grammar.js` | `analyze(strokes)` returns `{len, lines:[stroke], loops:[{c:[x,y], r, poly}], corners:[[x,y]], cross:[[x,y]], beams:[{a,b}], master:(MASTERS item or null), name}`. Pure, runs in node |
| `js/spells.js` | `castDrawing(strokes,{mul=1,echo=false})` applies it through combat's `damage`/`trap`/`shield`, spawns fx, returns the analysis. `preview(strokes)` short live label. `updateSpells(dt)` burning zones, delayed echoes |
| `js/combat.js` | `newGame({seed,daily})`, `update(dt)`, `cast()`, `stamp(i)`, `keepStamp(i)`, `pickSticker(id)`, `alive()`, `damage(e,amount,src,at)` (src: line, spark, burst, beam, burn, sun, clip), `trap(e,ms)`, `shield()`. Must not import ui, render or audio |
| `js/waves.js` | `genWave(w,seed)` |
| `js/art/fx.js` | `fx(kind,o)`, `burst(x,y,n,col)`, `float(x,y,str,col,size)`, `updateFx(dt)`, `clearFx()`, `drawFxUnder(ctx,V)`, `drawFx(ctx,V)`. Kinds: `slash{pts}`, `spark{a,b}`, `boom{x,y,r}`, `beam{a,b}`, `trap{poly}`, `shield{}`, `star{x,y}`, `sun{x,y}`, `spiral{x,y,r}`, `scrap{x,y,col}`, `ink{x,y}` |
| `js/art/letters.js` | `penText(ctx,str,x,y,size,{fill,ink,border,align,now})` (y = middle), `penWidth(str,size)`, `penSVG(str,size,{fill,ink,border})` returns an inline SVG string, `drawLogo(ctx,w,now)` centred on 0,0 |
| `js/art/icons.js` | `icon(name,size)` returns an inline SVG string, `drawIcon(ctx,name,x,y,size)`. Names: heart, heartEmpty, shield, ink, pause, play, eraser, cast, book, gear, trophy, daily, share, sound, music, back, lock, stamp, every key of `STICKERS`, and `g_`+key for `GRAMMAR` and `m_`+key for `MASTERS` |
| `js/art/nib.js` | `drawNib(ctx,mood,s,now)`: Nib the pencil mascot, moods idle, happy, ouch, cheer, think, sleep |
| `js/audio.js` | `sfx.anyName()` is always safe to call; unknown names play a placeholder blip |

## Builders
Everyone works in the same folder, so:
- **Edit only the files you own.** Need a change elsewhere? Say so in your report.
- Do not commit, switch branches, stash, delete or reformat other files. Never touch `.claude/`.
- `js/config.js`, `js/state.js`, `js/bus.js`, `js/art/palette.js`, `js/art/doodles.js` and `js/audio.js` belong to the lead (rules may tune numbers in `config.js`).
- Other files may be half-finished while you work. Test on your own page in `dev/`, not through `index.html`.
- Look at your work: start your named server with `preview_start`, take screenshots at 390 px wide, fix what looks wrong, repeat. Stop the server when done.
- House style: compact code like the existing files, short comments that say why. No frameworks.

| Builder | Owns |
|---|---|
| monsters | `js/art/monsters.js`, `dev/monsters.html` |
| spells | `js/grammar.js`, `js/spells.js`, `js/art/fx.js`, `js/util.js`, `dev/spells.html`, `dev/grammar.test.mjs` |
| rules | `js/combat.js`, `js/waves.js`, numbers in `js/config.js`, `dev/sim.mjs` |
| lettering | `js/art/letters.js`, `js/art/icons.js`, `js/art/nib.js`, `dev/lettering.html` |
| world (second round) | `js/render.js`, `js/art/paper.js`, `js/main.js`, `dev/world.html` |
| ui (second round) | `index.html`, `css/style.css`, `js/ui.js`, `js/input.js`, `dev/ui.html` |
