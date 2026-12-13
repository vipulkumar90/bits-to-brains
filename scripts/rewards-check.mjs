// node scripts/rewards-check.mjs: 5 stars -> rewards sheet, wizard hat + sunset board, share card canvas; screenshots
import { chromium } from 'playwright'
const out = 'C:/Users/vipul/AppData/Local/Temp/b2b-shots'
const b = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } })
await ctx.addInitScript(() => {
  localStorage.setItem('b2b-stars', JSON.stringify(['cpu', 'ram', 'storage', 'gpu', 'fan']))
  localStorage.setItem('b2b-equip', JSON.stringify({ hat: 'wizard', pcb: 'sunset' }))
})
const p = await ctx.newPage()
const errs = []
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
p.on('pageerror', (e) => errs.push(String(e)))
await p.goto('http://localhost:4173/bits-to-brains/')
await p.waitForTimeout(3500)
await p.screenshot({ path: `${out}/rw-home.png` })
await p.getByRole('button', { name: /★ 5\/8/ }).click()
await p.waitForTimeout(1200)
await p.screenshot({ path: `${out}/rw-sheet.png` })
console.log('locked swatches:', await p.locator('.swatch:disabled').count(), 'errors:', JSON.stringify(errs))
await b.close()
