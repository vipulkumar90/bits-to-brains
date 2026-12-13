# Bits to Brains

A 3D, 8-bit voxel motherboard you can spin and poke. Click a part to open it up, learn what it does in plain words, then play a tiny game that makes the idea click. No computer knowledge needed. English and Japanese, light and dark.

![The voxel motherboard](docs/screenshot.png)
![Keep Cool, a physics game about fans and heat](docs/game.png)

**Live:** https://vipulkumar90.github.io/bits-to-brains/

## Little surprises

The board powers up on load, the LEDs, battery and ports answer when you poke them, and **Follow the data** sends a glowing packet from the Wi-Fi card through the SSD, RAM and CPU to the GPU. Sound effects are synthesised with ZzFX (no audio files) and stay off until you press Sound; if you leave Sound on, the first click wakes the audio, because browsers block sound before that.

## Rewards, Inside the Brain, share card, Bitsy

- **Stars unlock things:** every star (one per game) unlocks a Bitsy hat or a board colour, alternating. The star counter in the top bar opens the collection.
- **Inside the Brain:** on the CPU page, zoom into the chip: flip a transistor switch, play with AND/OR/XOR/NAND/NOR and a truth table, then add two 4-bit numbers with a ripple-carry adder.
- **Share card:** the collection also draws a 1200x630 picture of your stars and Bitsy's hat to save, share or post.
- **Bitsy explains things:** Bitsy is the little chip mascot. Tap a button in the top bar (or in a game) and he pops up to explain it. Tap Bitsy himself for a surprise.

## Three art styles

The **Style** button in the top bar cycles the same models through the 8-bit pixel look, a sharp realistic look (PBR metal/plastic, ambient occlusion, soft shadows, anti-aliasing) and a just-for-fun anime look (pastel cel shading, ink edges, dreamy sky and sparkles).

![Real style](docs/real.png)
![Anime style](docs/anime.png)

## What you can do

Drag to rotate the board, scroll or pinch to zoom, click any part (or use the bar at the bottom) to fly in. Each of the 8 parts has a short explanation, three "did you know" facts and one game:

| Part     | Says               | Game          | The idea                                                           |
| -------- | ------------------ | ------------- | ------------------------------------------------------------------ |
| CPU      | The Brain          | Chef Rush     | does tiny jobs one at a time, very fast; more cores = more at once |
| RAM      | Short-term memory  | Remember Me   | fast, but forgets when the power goes off                          |
| Storage  | The filing cabinet | Crate Stack   | keeps everything, even without power                               |
| GPU      | The painter        | Paint Rain    | many simple workers beat one clever one                            |
| Power    | The heart          | Light the Way | electricity needs a complete loop                                  |
| Fan      | Keep cool          | Keep Cool     | working makes heat; fans move it away                              |
| Network  | The postman        | Packet Post   | the internet sends small parcels around broken roads               |
| Software | The boss (OS)      | Traffic Cop   | one boss takes turns so apps do not clash                          |

Every game has an "I'm stuck" button, so nobody gets blocked.

## Run locally

```
npm install
npm run dev
npm test        # rules of every game + voxel mesher + rewards + logic + data checks
npm run build
```

Browser smoke test (needs `npx playwright install chromium` and `npx vite preview --port 4173`): `node scripts/smoke.mjs cpu,ram,storage,gpu,power,fan,network,software`

## Tech

- **three.js** with **@react-three/fiber** and **drei** for the scene and camera (CameraControls fly-ins).
- **@react-three/postprocessing**: pixelation, bloom on the LEDs, hover outline, vignette give the 8-bit look.
- **@react-three/rapier** (Rapier physics, loaded only when a physics game opens): Crate Stack, Paint Rain, Light the Way, Keep Cool.
- Models are code: letter grids turned into one merged voxel mesh with hidden faces removed (`src/voxel`). No model files.
- React 19, TypeScript (strict), zustand, motion, i18next, Vitest, oxlint. Game rules live in pure `logic.ts` files next to each game and are unit tested.
- **zzfx** for procedural sound effects and the fan hum (lazy-loaded, no audio files). Three art styles (pixel, real, anime) share one set of voxel models.
- Respects `prefers-reduced-motion`, keyboard accessible, falls back to plain text if WebGL is missing.
- Needs a real device to judge: audio levels, share sheet and phone feel were only tested in a desktop test browser.
