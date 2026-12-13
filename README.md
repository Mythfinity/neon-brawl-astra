# Neon Brawl

[Play on Smashi Arcade](https://smashi.app/arcade/neon-brawl-astra/) · [Build details](https://smashi.app/games/the-king-of-fighters/neon-brawl-astra/)

[![Neon Brawl — two fighters facing off on the waterfront](assets/cover.webp)](https://smashi.app/arcade/neon-brawl-astra/)

An original 3-on-3 arcade fighter for the browser. Pick a team from six fighters and face the CPU on Easy, Normal or Hard, or play another person locally.

## Play

To play offline, download and extract the [source ZIP](https://github.com/Mythfinity/neon-brawl-astra/archive/refs/heads/main.zip) and open `index.html` in your browser. The game runs directly from the folder without installing anything.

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

Install Node.js and npm for development. The game has no backend or runtime dependencies. It saves only the sound preference in browser storage.

```sh
npm ci
npm run build
npm start
```

The build produces `game.js` and a portable, single-file copy at `output/Neon-Brawl.html`. The local server rebuilds on start and serves the project at [localhost](http://127.0.0.1:4188). After source edits, rebuild and reload.

- `src/match.js` advances the simulation at 60 ticks per second. It controls AI, attack windows, collision, hit stop and round transitions.
- `src/roster.js` and `src/frames.js` define fighter stats, sprite bounds and ground anchors.
- `src/scene.js` draws the stage, fighters, impacts, energy attacks and reflections.
- `src/input.js`, `src/gamepads.js`, `src/main.js` and `src/sound.js` handle controls, menus, HUD and synthesized audio.
- [Art prompts](ART.md) document the ImageGen artwork in `assets/`. The fonts are Russo One, Chakra Petch and Press Start 2P. Their [OFL licenses](assets/licenses/) are also embedded in the portable file.

## Smashi release

The published build consists of `index.html`, `game.css`, `game.js` and `assets/`. The [catalog entry](smashi.json) records the original prompt, model, timing and links. Smashi groups projects by the title requested in the prompt. Neon Brawl has its own characters, art and music.

### December 13, 2026

- [54cac2e](https://github.com/Mythfinity/neon-brawl-astra/commit/54cac2e) preserves the initial offline game.
- [078397c](https://github.com/Mythfinity/neon-brawl-astra/commit/078397c) reproduces the hosted release. It includes the compressed artwork, keyboard and touch hints, reduced-motion changes and a game-specific sound preference.
- Both **Source code** buttons on Smashi open this public repository. Adding the link left the playable files unchanged.

To verify a clean checkout, run `npm ci`, `npm run build` and `shasum -a 256 -c smashi.sha256`. All 20 files should report `OK`. The portable HTML is a separate build output and is excluded from the manifest.

The release passed 21 combat tests and complete Chrome matches with keyboard and emulated touch input. Firefox and WebKit passed launch, attack and pause checks. Physical phones and controllers remain untested.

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
