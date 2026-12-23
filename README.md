# Endless Corridor
A sketchbook full of doodles has come alive, and **anything you draw is a spell**. Lines slice, corners throw sparks, loops trap, crossings go boom. Phone first, works on desktop too.

Plain ES modules and Canvas 2D: no build step, no dependencies.

Run locally: `python3 dev/serve.py 8000`, then open http://localhost:8000
Deploy: `.github/workflows/pages.yml` publishes to GitHub Pages.

- `js/`: rules, input, menus and the renderer. All tuning (monsters, stickers, ink, bosses) is in `js/config.js`.
- `js/art/`: everything you see, drawn in code.
- `dev/`: test pages (`ui.html`, `world.html`, `monsters.html`, `spells.html`, `lettering.html`) and checks.
- `docs/DESIGN.md`: look, rules, state and what each file exports.

Music: written with [ACE Music](https://acemusic.ai) V1 Flash and performed by [YuE2](https://huggingface.co/m-a-p/YuE2-3B), both AI models run locally. YuE2 is licensed CC BY-NC 4.0, so treat the music as non-commercial.

Sound effects: CC0 recordings and Stable Audio 3, listed in `assets/sfx/CREDITS.md`.

Checks: `node dev/grammar.test.mjs`, `node dev/lessons.test.mjs` (the tutorial) and `node dev/sim.mjs` (bots play full runs).
