# Handover

**Status (2026-12-23):** live on GitHub Pages: the overhaul, the bosses round, the tutorial that stops time, real sound effects. Published too: unlimited mode after page 20 with four new monsters and three new bosses. Spec and file contracts: `docs/DESIGN.md`.

## Newest: page 20, then unlimited (2026-12-23)
- Owner's choice: no big ending. Beating page 20 shows one short screen ("You did it!", the shadows of what waits), gives all hearts back and goes on without end. Highest page is saved page by page and shown on the title, with "New highest page!" in play.
- New past page 20: Sir Ruler 21, Nesting Nell 22, Staple Gator 23, Paper Moth 24, Granny Grind 25, Foldzilla 30, The Blank Page 35. Art in `js/art/crew-c.js`; each has rules, a lesson and a Doodlebook entry. Their sounds borrow existing files (`ALIAS` in `js/audio.js`).
- Bots: average 9 and good 21 as before; the good bot finishes 50% of runs and then lasts 7 more pages (median).
- Checked at phone size: the win screen, Granny Grind, Foldzilla and The Blank Page with their warnings, the stapled stamp, pages 23 and 24; no console errors. **Not checked:** a real thumb, the late lessons for the four monsters on screen (rules only), the late boss strikes in a live fight.
- Open: over 100 seeds the good bot's median page is 19, just under the check's 20 (the check uses 30 seeds).

## Tutorial that stops time (2026-12-23)
- 17 lessons (`js/lessons.js`): the page freezes under a sheet of tracing paper, Nib asks for one action, only that action counts. Players who saw the old tips skip the lessons with the same names; Settings has "Play the tutorial again".
- Tap window 380 to 500 ms (`CFG.parry`), "TAP!" on ordinary monsters too, a short buzz on blocks, crits and foiled bosses.
- Checked: `node dev/lessons.test.mjs`, grammar, sim (average 9, good 21, stamper 27, as before), and played on the real page at phone size through page 5, pausing inside a lesson, King Claw's circle with reduced motion. **Not checked:** a real thumb; the crab, urchin, puffer and mug lessons on screen (rules only).
- Proposal for the game and the Play Store: `docs/proposal.md`.

## Real sound effects (2026-12-23)
- 43 sounds in `assets/sfx` (260 KB) replace the synth: 31 from CC0 recordings, 12 generated with Stable Audio 3 small SFX. Player in `js/audio.js`; make or redo one with `dev/sfx.mjs`.
- The owner accepted the default picks on 2026-12-23. Other candidates are on the dev server's page `/.claude/sfx/` (local only): to swap one, copy `.claude/sfx/<name>-<letter>.mp3` over `assets/sfx/<name>.mp3` and fix its line in `CREDITS.md`. If `draw` becomes C, `loopEnd` in `js/audio.js` must be .49.
- Checked: all load, start at once and play; the pencil goes silent when the pen stops. **Not checked:** effects against music on a phone speaker.

## Attacks you can read, real boss fights (2026-12-23)
Owner's review: creatures did not fight back, attacks were unreadable, bosses just sat there, Cast and stamps had no point, waiting for ink was dull, Share sent the wrong picture.
- Attacks come sooner, with a red burst, a closing ring, trembling, a sound, then claw marks and OUCH!.
- Each boss has a thrown attack and one or two big moves with their own warning, strike and answer; they move about, talk, get dazed when stopped and angry at half health.
- Tap as the ring turns yellow: blocks for free and wins ink back, for when the pen is dry.
- Pressing Cast yourself +25%. Stamps aim themselves, +50%. Buttons say "Keep it!" and "Use it!", Nib has tips, the Doodlebook explains all three.
- Share sends the best doodle on its page, with logo, page, points and link.
- Balance (`node dev/sim.mjs`, now one thread per bot, 7 s): average bot page 9, good bot 21, good bot with stamps 27. It also checks every boss answer.
- Checked with a scripted pen at phone and desktop size, all bosses, normal and reduced motion. **Not checked:** a real thumb (is the 380 ms tap window fair?), the new sounds by ear (still synth placeholders).

## Done
- 16 characters, drawing-is-a-spell grammar, 18 stickers, 4 bosses, 4 chapters with corridors, page turn, UI, tutorial, Doodlebook, own font, icons, logo, mascot, music. Sound effects are placeholders.
- `node dev/grammar.test.mjs` and `node dev/sim.mjs` passed (old numbers: average bot page 10, good bot page 23).
- Art judges, round 1 (pass = 20/25): menus 18, monsters 17, lettering 17, corridors 16, idle 18, attack 14, death 15. Reports are local only: `.claude/judge/round1-*.md`.

## Checked this session
- A scripted pen played the real game from page 1 to 6, boss included, with no errors. A real death, game over and Play again work.
- Looked at phone (390x844), short phone, sideways phone and desktop, the four papers with ink, and the page turn frame by frame.
- Fixed on the way: the page 5 boss was off-centre and cut off at the screen edge (`js/waves.js`), the page badge and boss name touched their borders.
- Both checks pass; run them side by side (about 9 s): `node dev/grammar.test.mjs & node dev/sim.mjs & wait`
- `README.md` describes the new game.
- Small leftovers: the crab's right claw scrap is slim, and shadows turn with the torn scraps.

## Round 2 art judge (pass = 20/25)
- Menus 20, pass. Corridor and page turn 19; its five fixes are now in, not scored again: fish stay inside the page, spell tag moved to the coils, fish pairs joined by a real string, boss name on a paper label, bigger sticker cards.
- Monsters, lettering, idle, attack and death were fixed after round 1 but not judged again.

## Music (2026-12-23)
- Six loops in `assets/music` (title, four papers, boss; 3 MB, one loaded at a time), written by ACE Music V1 Flash and performed by YuE2 on the main PC. Joins sit on whole bars. Owner approved all six on 2026-12-23.
- Remake one: render about 64 s with `ace-yue2.py` on the PC, cut it with `node dev/loop.mjs in.flac assets/music/<name>.mp3 [min] [max]`, put the printed length in `LOOPS` (`js/audio.js`). Music volume is `LOUD` in the same file.
- The Music switch now works with Sound off; music dips on pause and stops when the tab is hidden.

## Next
1. Play a full run on a real phone. Nobody has yet; only emulated sizes were tested. Watch: the tap timing (`CFG.parry`), boss warnings (`CFG.tell`), drawing with a thumb, music against effects on the phone speaker, the Share button.
2. Pick from `docs/proposal.md`.

## Open decisions
- YuE2 is CC BY-NC: replace the music before selling the game.

## Web fixes (2026-12-25)
- The game starts when the browser blocks site data (`js/state.js`: even reading `localStorage` throws there). Before, the page stayed almost blank.
- Paused, it draws one picture and rests (`rested` in `js/main.js`); a new size, coming back to the tab and `contextrestored` draw it once more. Anything new that changes the picture while paused must reset `rested`.
- `share.jpg` + tags: a shared link shows a picture. Checked in headless Firefox, not on a real phone.
