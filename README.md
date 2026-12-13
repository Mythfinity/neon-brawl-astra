# Neon Brawl

An original, single-stage 3-on-3 arcade fighter for the browser. Six fighters share a waterfront arena. Play the CPU on Easy, Normal or Hard, or play another person locally.

## Play

Open `output/Neon-Brawl.html` in a browser. That file can be copied on its own. In a source checkout, `index.html` also works offline alongside `game.css`, `game.js` and `assets/`.

**Start Fight** launches the default match. **Team Select** lets you change the opponent mode, difficulty and order. Pick two portraits to swap them, including across teams. The fighter numbered 1 goes first. Choose **2 Players** to share a keyboard or use two standard gamepads. The on-screen touch controls drive Player 1.

Each bout lasts up to 60 game seconds. A knockout sends in the next reserve. The winner stays, recovers up to 16 health and keeps their power. At timeout the fighter with more health wins. A tie eliminates both active fighters. Defeat the entire opposing team to win the match.

## Controls

| Action | Player 1 | Player 2 | Standard gamepad |
| --- | --- | --- | --- |
| Move | A / D | Left / Right | D-pad or left stick |
| Jump / crouch | W / S | Up / Down | Up / Down |
| Punch | J | Comma or Numpad 1 | A |
| Kick | K | Period or Numpad 2 | B |
| Special | L | Slash or Numpad 3 | X |
| Guard | Space | Right Shift or Numpad 0 | Shoulder or Y |
| Pause | Esc or P | Esc or P | Start |

In solo play, the arrow keys also move Player 1. M toggles audio and F requests full screen when available. In menus, navigate with arrows and Enter, or the D-pad and A. Esc or B goes back. If audio is blocked, click the sound control or use a keyboard key to activate the browser's audio context.

- **First combo** — Close the gap. Land a punch, tap punch again, then kick. Press the next attack as the hit spark appears.
- **Movement** — Double-tap a direction to dash. Jump forward, then attack on the way down for a flying kick. Crouch and kick for a low sweep.
- **Defense** — Hold away from an attack or press guard. Blocking a projectile still costs a little health.
- **Specials** — The lightning icon dims during recharge. Land or receive hits to fill the power meter. At MAX, the next special spends the meter on a super.

On a touchscreen, use the arrows, P, K, lightning bolt and shield. Landscape gives a wider view. Losing window focus pauses a match automatically.

## Development

There is no backend or online matchmaking. Only the sound preference is stored locally. Install Node.js and npm for development. The game itself has no runtime package dependencies.

```sh
npm ci
npm run build
npm start
```

The build produces `game.js` and the self-contained HTML. The local server rebuilds on start and serves the project at http://127.0.0.1:4188. After source edits, rebuild and reload.

- `src/match.js` advances the simulation at 60 ticks per second. It controls AI, attack windows, collision, hit stop and round transitions.
- `src/roster.js` and `src/frames.js` define fighter stats, sprite bounds and ground anchors.
- `src/scene.js` draws the stage, fighters, impacts, energy attacks and reflections.
- `src/input.js`, `src/gamepads.js`, `src/main.js` and `src/sound.js` handle controls, menus, HUD and synthesized audio.
- [Art prompts](ART.md) document the built-in ImageGen artwork in `assets/`. The fonts are Russo One, Chakra Petch and Press Start 2P. The OFL licenses are included in `assets/fonts/` and embedded in the portable file.

## Verification

Run the build first. The browser suite opens both local HTML entry points offline. It exercises local multiplayer rounds using actual button and key events and checks navigation, touch, virtual controllers, KOs and rematches.

```sh
npm test
node tools/balance.js
npm run check:browser
npx playwright install webkit
BROWSER=webkit npm run check:browser
```

The default browser suite uses installed Google Chrome. The WebKit suite uses Playwright's WebKit browser. Device sizes, touch inputs and gamepads are emulated. Scripts save screenshots under `output/playwright/`.
