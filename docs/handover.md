# Handover

**Status (2026-12-23):** overhaul paused by the owner partway through judge fixes, on local branch `sketchbook-overhaul` (not pushed; `main` and the live game are unchanged). Spec and file contracts: `docs/DESIGN.md`.

## Done
- 16 characters, drawing-is-a-spell grammar, 18 stickers, 4 bosses, 4 chapters with corridors, page turn, UI, tutorial, Doodlebook, own font, icons, logo, mascot. Sounds are placeholders.
- `node dev/grammar.test.mjs` and `node dev/sim.mjs` passed (average bot page 10, good bot page 23).
- Art judges, round 1 (pass = 20/25): menus 18, monsters 17, lettering 17, corridors 16, idle 18, attack 14, death 15. Reports are local only: `.claude/judge/round1-*.md`.

## State of the round 1 fixes
- Finished: crew-a (sketch monsters, three bosses, `status.js`), crew-b (new monsters), lettering, shared attack/blink engine. Checked on test pages, not in the real game. Small leftovers: the crab's right claw scrap is slim, and shadows turn with the torn scraps.
- Interrupted, so part done and NOT checked in a browser: world (`render.js`, `paper.js`), UI (`ui.js`, `style.css`). Last commit seen running: `337f583`.

## Next, cheapest order
1. `python3 dev/serve.py 8000`, open the game, fix anything the interruption broke.
2. Go through the ui and world reports and finish what is missing. Biggest items: page crumple as a real ball, quieter corridor, Doodlebook layout.
3. One combined judge pass on a few sheets (`dev/strip.html`, `dev/ui.html`, `dev/world.html`), not one judge per area.
4. Play a full run on a phone. Nobody has yet.
5. Update `README.md` (still describes the old game), then merge.

## Open decisions
- Commits already on the public repo carry a non-noreply email; removing it means rewriting history and a force push. This repo now commits with the noreply address.
- Real sounds: later.
