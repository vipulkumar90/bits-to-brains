// node scripts/look-shots.mjs <outDir> [url]: board + one part in both art styles, dark and light, at 1440 and 390.
import { chromium } from 'playwright'
const out = process.argv[2]
const base = process.argv[3] ?? 'http://localhost:4173/bits-to-brains/'
const b = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
for (const [w, h] of [
  [1440, 900],
  [390, 800],
]) {
  for (const look of ['pixel', 'real']) {
    for (const theme of ['dark', 'light']) {
      const ctx = await b.newContext({ viewport: { width: w, height: h } })
      await ctx.addInitScript(
        ([t]) => {
          localStorage.setItem('b2b-theme', t)
          localStorage.setItem('b2b-lang', 'en')
        },
        [theme],
      )
      const p = await ctx.newPage()
      const errs = []
      p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
      p.on('pageerror', (e) => errs.push(String(e)))
      for (const id of ['', '#gpu']) {
        await p.goto(`${base}?look=${look}${id}`)
        await p.waitForTimeout(3500)
        await p.screenshot({ path: `${out}/${look}-${theme}-${w}-${id ? 'gpu' : 'board'}.png` })
      }
      if (errs.length) console.log(look, theme, w, 'ERRORS', errs.slice(0, 3))
      await ctx.close()
    }
  }
}
await b.close()
console.log('done')
