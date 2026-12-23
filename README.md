# Koi Rush

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/xianrenge666/best-kart-racer-game-20261222-1600/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/xianrenge666/best-kart-racer-game-20261222-1600/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

Eight karts, three laps, two island circuits. You drive the gold #01. Jump the breakwater and you'll light up a chain of speed pads for the pack behind you. Watch your tail.

## Race

Open **`game/index.html`** directly in desktop Chrome, or serve the `game` directory with a static server. All art and sound are drawn or synthesized locally. The game can remember a personal best for each course in browser storage.

| Input | Action |
| --- | --- |
| Left / right on the title screen | Choose Breakwater GP or Lantern Narrows |
| Enter | Start, resume or return from results |
| WASD or arrows | Accelerate, brake and steer across the road |
| Space + turn | Start a drift. Countersteer to open the arc. Release Space for a jet after the meter reaches its first mark, or fill it for a longer jet. |
| E | Use your item |
| P / H · R · M | Pause or help · restart · toggle sound |

Mouse: drag left or right of centre with the left button down to drive, hold the right button to drift, click the item slot to use it. Steering follows the course; braking stops the kart without reversing.

## How to fight for the lead

- **Koi Cut:** line up on the wooden fork. Cross the jump lip at **135 km/h** or more. A slow jump drops you back onto the main road.
- **Wake:** the first clean launch lights three teal pads for five seconds. Each pad boosts you. Be first to chain all three for a free shot at the jumper.
- **Koi:** chase the next kart. From 5th–8th, aim straight for the leader. In first, use it to guard. Release a charged drift in the last half second of an incoming attack to send the fish back.
- **Jet:** get instant speed, with two charges if collected in the back half. **Bell:** spin nearby rivals and shield yourself. A bell above a rival is a warning to get clear.

## Package

With Node.js 22.18 or later, run `node main.ts` with `MAKEFUN_OUTPUT_DIR` pointing to an empty output directory. This copies the game and browser screenshots and writes the Make.fun dossier. The game itself needs no build.

Created for the [Make the best kart racer game bounty](https://make.fun/bounty/best-kart-racer-game-20261222-1600) on [make.fun](https://make.fun/).
