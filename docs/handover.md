# Handover

**Status (2026-12-23):** full review done, no game code changed yet. Next: owner picks the direction (see Open decisions).

## Review findings (tested in the running game)
Broken balance
- Dabs: each tiny stroke counts as a full hit (`js/combat.js:23` strike). 12 dabs through real pointer events took a wave-10 boss from 22 to 10 hp for 0.13 of 2.0 ink. A dumb dab bot reaches wave 13-15 in under 2 minutes.
- Learned Shield recasts free every 8 s (`js/combat.js:94`, `js/spells.js:26`). Three Shield casts, then no input: still alive after a simulated hour.
- Every run is identical: waves are seeded by wave number only (`js/waves.js:5`).

Core loop
- Below 45% of a monster's timer a hit does 0 damage. At a random moment 63% of monsters are in that zone, so board-wide spells and auto-cast skills mostly show MISS.
- The game says "wait for the crit" but auto-casts 0.5 s after the pen lifts; crit windows are 0.25-0.55 s.
- Learned skills fire where the shape was first drawn, not at monsters, and are learned without a choice. "+1 damage" is really x2.
- Monster shape is cosmetic: size and boss type are the only behaviour. Later waves add hp and count.
- One-time buffs only appear every 10 waves; Supernova needs 5 Extra Ink picks (wave 25 at the earliest).

Smaller
- Frozen monsters pulse once a second (`js/util.js:18` prog ignores `fz`).
- Two-stroke spells fail when the hand is shaky (simulated 3% wobble: 84-97% unrecognised) and nothing says why.
- 10x10 boards give 38 px cells on a 390 px phone. Toasts sit on top of the next-page preview.

## Proposed plan
1. Fix the exploits, seed per run, freeze pulse.
2. Prototype "rune grammar": any drawing is a spell and its geometry decides the effect (corners = lightning, closed loops = freeze/contain, crossings = explosions, parallels = pierce). `recog.js` already has most detectors.
3. Prototype casting on the beat (the 1 s tick already exists).
4. Monsters that demand different drawings; 3-choice upgrades with synergies every 2-3 waves; board capped around 6x6.
5. Living-sketchbook art, real paper sounds, pages that fly down the corridor.
6. Daily seed, chapters, shareable page.

## Open decisions
- Rune grammar as the core idea, yes or no?
- Tone: cute doodles or creepy sketchbook?
- Commit history on the public repo carries a non-noreply email; rewriting it needs the owner's OK and a force push.
