# Mythic Nek'zali the Soulcoiler: narrated 3D boss guide

A narrated, animated 3D walkthrough of Mythic Nek'zali the Soulcoiler, the first boss of The Venomous Abyss raid.

**Live:** https://thekevinjones.github.io/nekzali-soulcoiler-guide/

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
