# The Venomous Abyss, Mythic: narrated 3D boss guides

Narrated, animated 3D walkthroughs of Mythic bosses in The Venomous Abyss (Nek'zali the Soulcoiler and Ula'tek), with our raiders and assignments.

**Live:** https://thekevinjones.github.io/venomous-abyss-guides/

A static site with no build step: open `index.html` through any web server.

- `index.html`, `style.css`: the page
- `engine.js`, `guide.js`, `timings.js`, `ui.js`: the 3D scene, the script, and the player
- `narration.mp3`: the narration (a synthetic voice)
- `vendor/three.min.js`: three.js (MIT, see `vendor/three-LICENSE.txt`)

A fan-made guide. World of Warcraft is a trademark of Blizzard Entertainment, Inc.; this project is not affiliated with or endorsed by Blizzard.

## The roster

The raid's names, roles and assignments live at the top of `guide.js`: `ROSTER` (name, role and class), `WELL1` / `WELL2` (the two Soulcoil Well groups) and `SOAKERS` (who stands in the Hungering Pyre circle). Edit those lists and every token, position, label and the side panel follow.

## Ula'tek

A second guide on the same engine lives in `ulatek/` (served at `/ulatek/`). It has its own
`guide.js` (room, roster, the raid note's assignments, choreography) and `timings.js` (the script,
with step lengths computed from the length of each spoken sentence; `narration.mp3` is generated from that script with edge-tts). It reuses
`engine.js`, `ui.js`, `style.css` and `vendor/` from the root.

## Regenerating the Ula'tek narration

The voice track is built from the script in `ulatek/timings.js` with the free `edge-tts` voices.
Needs Python with `edge-tts` and `imageio-ffmpeg` (`pip install edge-tts imageio-ffmpeg`) and Node.

    python tools/narration/tts.py tools/narration ulatek/timings.js ulatek/narration.mp3

It keeps one clip per sentence in `tools/narration/` (ignored by git) and only re-voices a sentence
whose clip is missing, so delete `SS_NN.mp3` (step, sentence, both from zero) for any line you change.
It then rewrites the `AUD` table in `timings.js` and rebuilds `narration.mp3`. Bump the `?v=` tags in
both `index.html` files afterwards so browsers fetch the new files.

## Layout: one app, one folder per boss

- `index.html`: home page with a card per boss.
- `nekzali/`, `ulatek/`: each boss has its own `index.html`, `guide.js`, `timings.js` and `narration.mp3`.
- `engine.js`, `ui.js`, `style.css`, `vendor/`: shared by every boss.
- Each boss page has a switcher in its header (`<nav class="bosses">`). To add a boss: copy a boss folder,
  write its `guide.js` and `timings.js`, then add a link to the switcher in every boss page and a card on the home page.
