# Handover

**Status (2026-12-23):** round 1 judge fixes are all in and checked in the real game, on local branch `sketchbook-overhaul` (not pushed; `main` and the live game are unchanged). Spec and file contracts: `docs/DESIGN.md`.

## Done
- 16 characters, drawing-is-a-spell grammar, 18 stickers, 4 bosses, 4 chapters with corridors, page turn, UI, tutorial, Doodlebook, own font, icons, logo, mascot. Sounds are placeholders.
- `node dev/grammar.test.mjs` and `node dev/sim.mjs` passed (average bot page 10, good bot page 23).
- Art judges, round 1 (pass = 20/25): menus 18, monsters 17, lettering 17, corridors 16, idle 18, attack 14, death 15. Reports are local only: `.claude/judge/round1-*.md`.

## Checked this session
- A scripted pen played the real game from page 1 to 6, boss included, with no errors. A real death, game over and Play again work.
- Looked at phone (390x844), short phone, sideways phone and desktop, the four papers with ink, and the page turn frame by frame.
- Fixed on the way: the page 5 boss was off-centre and cut off at the screen edge (`js/waves.js`), the page badge and boss name touched their borders.
- Both checks pass; run them side by side (about 9 s): `node dev/grammar.test.mjs & node dev/sim.mjs & wait`
- `README.md` describes the new game.
- Small leftovers: the crab's right claw scrap is slim, and shadows turn with the torn scraps.

## Next
1. Round 2 art judge (menus and world in one pass): result pending.
2. Play a full run on a real phone. Nobody has yet; only emulated sizes were tested.
3. Merge to `main`, which publishes the game (`.github/workflows/pages.yml` deploys on every push to `main`).

## Open decisions
- Commits already on the public repo carry a non-noreply email; removing it means rewriting history and a force push. This repo now commits with the noreply address.
- Real sounds: later.
