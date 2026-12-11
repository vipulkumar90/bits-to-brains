// Screenshot helper: node scripts/shots.mjs <outDir>. Captures 3 widths x (en dark, ja light) for a few levels.
import { chromium } from 'playwright'
const out = process.argv[2]
const b = await chromium.launch()
for (const [w, h] of [
  [375, 800],
  [768, 900],
  [1440, 900],
]) {
  for (const [lang, theme] of [
    ['en', 'dark'],
    ['ja', 'light'],
  ]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } })
    await ctx.addInitScript(
      ([l, t]) => {
        localStorage.setItem('b2b-lang', l)
        localStorage.setItem('b2b-theme', t)
      },
      [lang, theme],
    )
    const p = await ctx.newPage()
    for (const id of (process.argv[3] ?? 'cpu,adder').split(',')) {
      await p.goto(`http://localhost:4173/bits-to-brains/#/${id}`)
      await p.waitForTimeout(400)
      await p.screenshot({ path: `${out}/${id}-${w}-${lang}-${theme}.png` })
    }
    await ctx.close()
  }
}
await b.close()
