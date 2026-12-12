# Bits to Brains

Zoom from a whole computer down to a single 0 or 1. Ten levels played by clicking animated 8-bit pixel components (CPU, GPU, RAM, adders, gates, transistors), with a star challenge per level. English and Japanese, light and dark.

![Bits to Brains demo](docs/demo.gif)

**Live:** https://vipulkumar90.github.io/bits-to-brains/

## Levels
OS, CPU, GPU, memory and bus, mux and decoder, adder, multiplier, logic gates, transistor, bit.

## Run locally
```
npm install
npm run dev
npm test
```

## Tech
Vite, React 19, TypeScript (strict), react-router, i18next, Vitest, oxlint, Playwright smoke test. All art is code: sprites are letter grids rendered as crisp SVG (`src/pixel`), animated with CSS `steps()`; opt-in square-wave sound via WebAudio. The maths (gates, adders, CPU) is plain TypeScript in `src/logic`, tested separately from the UI.
