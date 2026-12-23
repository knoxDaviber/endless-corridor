# Handover

**Status (2026-12-23):** the sketchbook overhaul is live (merged to `main`, GitHub Pages). The readable-attacks and bosses round is done on branch `readable-bosses`, **not merged or pushed yet**. Spec and file contracts: `docs/DESIGN.md`.

## Newest: attacks you can read, real boss fights (2026-12-23)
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
2. Real sound effects.

## Open decisions
- YuE2 is CC BY-NC: replace the music before selling the game.
