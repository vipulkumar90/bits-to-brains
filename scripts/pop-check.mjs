// node scripts/pop-check.mjs: tap Style / Sound / Bitsy; Bitsy should pop up with an explanation; shots at 1280 and 375
import { chromium } from 'playwright'
const out = 'C:/Users/vipul/AppData/Local/Temp/b2b-shots'
const b = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const errs = []
for (const [w, h] of [
  [1280, 800],
  [375, 740],
]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  await ctx.addInitScript(() => localStorage.setItem('b2b-equip', JSON.stringify({ hat: 'crown', pcb: 'green' })))
  const p = await ctx.newPage()
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  p.on('pageerror', (e) => errs.push(String(e)))
  await p.goto('http://localhost:4173/bits-to-brains/')
  await p.waitForTimeout(3000)
  await p.locator('[data-explain="style"]').click()
  await p.waitForTimeout(1500)
  console.log(w, 'pop text:', JSON.stringify(await p.locator('.pop .bubble').innerText()))
  await p.screenshot({ path: `${out}/pop-${w}.png` })
  await p.locator('.pop .x').click()
  console.log(w, 'closed:', (await p.locator('.pop').count()) === 0)
  await p.locator('.bitsy-btn').click()
  await p.waitForTimeout(800)
  console.log(w, 'tapped Bitsy quip:', JSON.stringify(await p.locator('.hintcard .bubble').innerText()))
  await ctx.close()
}
console.log('errors:', JSON.stringify(errs))
await b.close()
