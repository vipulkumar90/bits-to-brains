// node scripts/alive-shots.mjs <outDir>: home board in both looks, two moments apart (to see the animation move).
import { chromium } from 'playwright'
const out = process.argv[2]
const b = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
for (const look of (process.argv[3] ?? 'real,pixel').split(',')) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } })
  await ctx.addInitScript(() => localStorage.setItem('b2b-theme', 'dark'))
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', (e) => errs.push(String(e)))
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && errs.push(m.text().slice(0, 600)))
  await p.goto(`http://localhost:4173/bits-to-brains/?look=${look}`)
  await p.waitForTimeout(3500)
  await p.screenshot({ path: `${out}/${look}-a.png` })
  await p.waitForTimeout(700)
  await p.screenshot({ path: `${out}/${look}-b.png` })
  if (errs.length) console.log(look, errs.slice(0, 2))
  await ctx.close()
}
await b.close()
