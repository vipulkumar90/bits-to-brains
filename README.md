# Bits to Brains

Zoom from a whole computer down to a single 0 or 1. Ten interactive levels, English and Japanese, light and dark.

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
Vite, React 19, TypeScript (strict), react-router, i18next, Vitest, oxlint. The maths (gates, adders, CPU) is plain TypeScript in `src/logic`, tested separately from the UI.
