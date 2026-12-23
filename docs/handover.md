# Handover

**Status (2026-12-23):** art fixes from both judge rounds are in and checked in the browser, on local branch `sketchbook-overhaul` (not pushed; `main` and the live game are unchanged). Spec and file contracts: `docs/DESIGN.md`.

## Done
- 16 characters, drawing-is-a-spell grammar, 18 stickers, 4 bosses, 4 chapters with corridors, page turn, UI, tutorial, Doodlebook, own font, icons, logo, mascot, music. Sound effects are placeholders.
- `node dev/grammar.test.mjs` and `node dev/sim.mjs` passed (average bot page 10, good bot page 23).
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
1. Play a full run on a real phone. Nobody has yet; only emulated sizes were tested. Share is untested too.
2. Merge to `main`, which publishes the game (`.github/workflows/pages.yml` deploys on every push to `main`).

## Open decisions
- Commits already on the public repo carry a non-noreply email; removing it means rewriting history and a force push. This repo now commits with the noreply address.
- Real sound effects: later.
- YuE2 is CC BY-NC: replace the music before selling the game.
