# GOLDEN BOOT CLASH — 7v7 Floodlit Cup

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/xenopatijaya/best-soccer-game-20261207-v2/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/xenopatijaya/best-soccer-game-20261207-v2/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

Entry for [make.fun — "Make the best soccer game"](https://make.fun/bounty/best-soccer-game-20261207-1600) (`best-soccer-game-20261207-1600`, $100, top 50 paid).

**GOLDEN BOOT CLASH — 7v7 Floodlit Cup** is a complete 7v7 arcade football game that runs offline in a desktop browser from its own files — no build step, no network, no external assets. You lead **Aurora FC** — Bram in goal; Koda and Reza at the back; Luka and Vega running midfield; Santos and Roan up front — through a four-round floodlit cup: Round of 16 against the Street Kings, a sunset quarter-final with the Neon Rovers, a rainy semi-final against Iron Wall, and the final under the lights against the black-and-gold Golden XI. Win the final and the Golden Boot is yours.

## The game

- **Two halves, a real match story.** 120-second matches on a 90-minute broadcast clock (MM:SS score bug), half-time team talk, second-half kickoff to the other side, kickoffs with the defending team outside the centre circle, throw-ins, corners, goal kicks, posts, parries and blocks. Drawn cup games go to a penalty shootout.
- **Tactics board.** Before kickoff, set your shape (2-2-2, 2-3-1 or 3-2-1), mentality (Attack / Balanced / Defend), pressing style (Relentless press trap, Selective, or Sit off) and the weather. Every choice moves the anchors, the press and the shot volume on the pitch — and the board scouts the next opponent's shape and stars.
- **Live xG, ratings and man of the match.** Every shot is priced by distance and angle into expected goals, shown live on the score bug and the commentary stats. Players earn live ratings from goals, assists, tackles, blocks, saves and passing; the carrier wears a rating tag, and the results ceremony names the man of the match with the top five ratings.
- **Goal replays and slow-motion celebrations.** The scorer wheels away as teammates converge, then the broadcast replays the recorded run-up — ball trail and all — with the shot speed in km/h and its xG on screen, before kickoff resumes.
- **Weather that plays.** Clear nights, sunset quarter-finals and a rainy semi-final: rain slicks the ball (shots and passes skid further), keepers spill more catches, and stamina drains faster in the wet.
- **The Golden Shot.** Passes, tackles won and saves fill your Golden Boot meter. At full, your carrier glows gold and the next shot becomes a flaming Golden Shot — faster, harder, and far tougher for the keeper to stop. The meter is always on the score bug, so the threat is readable in every frame.
- **AI that plays football.** Formation anchors breathe with the ball and the mentality, pressing styles send one or two hunters, carriers dribble away from pressure, pass when closed down and shoot only with a clear lane. Keepers track across the mouth, rush loose balls, smother carriers in the box, catch weak shots and parry strong ones wide. Four opponents with rising skill, pace and nerve — the final against the Golden XI is a genuine test.
- **Charged shooting with aim.** Hold shoot to charge the POWER bar, steer the finish toward either corner with your movement, release to fire. Overcharge and the shot sprays. Passes lead the best teammate, tackles lunge and slide, sprinting burns stamina, and the pass lane is drawn live so you always see the option.
- **Three modes.** The Floodlit Cup (four rounds, progress saved between visits), Quick Match against any rival in any weather, and a standalone Penalty Shootout — best of five from the spot, aim marker sweeping, keeper reading your shot, sudden death if needed.
- **Broadcast presentation.** Tiered floodlit stands with a textured crowd and flags, ad boards, a chequered pitch with light pools, a big editorial score bug (badges, giant numerals, clock, xG, momentum bar, Golden meters, possession strip), a live radar, commentary for every goal, save, post and tackle, and a results ceremony with the trophy, an S/A/B/C rank medallion, scorers with minutes and assists, full match stats with share bars, a shot map, a momentum graph and cup progression. Sound is fully synthesised WebAudio — kicks, whistles, crowd swells and the goal horn — with a mute toggle.
- **Touch ready.** Virtual joystick plus PASS / SHOOT / SPRINT / SWITCH buttons appear on touch devices; menus and the tactics board are tappable.

## Controls

| Input | Action |
| --- | --- |
| WASD / Arrows | Move |
| J / Z | Pass (smart, to the best teammate) · Tackle when defending |
| Hold K / X | Charge shot — release to fire, steer aim with movement |
| SHIFT / L | Sprint (stamina) |
| SPACE / U | Switch to nearest defender |
| T | Tactics board (from the menu) |
| F / G / H / V | Cycle formation / mentality / pressing / weather on the tactics board |
| P / ESC | Pause · back to menu |
| M | Mute |
| Touch | Joystick + PASS / SHOOT / SPRINT / SWITCH buttons |

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Hand-in check:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source layout

One job per file, named for what it does: `config.js` (pitch, 7v7 squads, formations, mentalities, pressing styles, weathers, the four opponents), `match.js` (the simulation — two halves, kickoffs, dribbling, charged shots, the Golden Shot, tackles, keepers, set pieces, xG, player ratings, assists, momentum, goal replays, penalties), `ai.js` (formation anchors with mentality shift, pressing styles, carrier decisions, goalkeeping, the staging autopilot), `render.js` (tiered stadium, chequered pitch, chunky players with faces and rating tags, weather, the penalty close-up), `hud.js` (score bug with live xG and momentum, radar, commentary bar, menus, tactics board, results ceremony with shot map), `fx.js` (confetti, dust, flames, rings), `commentary.js` (broadcast lines), `audio.js` (synthesised sound), `input.js` (keyboard + touch), `shots.js` (deterministic screenshot staging from real simulated moments) and `main.js` (screens and the main loop). Verified by an automated Playwright playtest — every mode, the tactics board, both halves, passing, charged and Golden shots, tackles, set pieces, goals with replays, shootouts and the full cup path — with zero console errors.
