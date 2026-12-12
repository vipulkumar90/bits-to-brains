// node scripts/fun-check.mjs <outDir>: boot-up, LED poke, and the Follow-the-data tour (screenshots + console check).
import { chromium } from 'playwright'
const out = process.argv[2]
const b = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } })
await ctx.addInitScript(() => {
  localStorage.setItem('b2b-theme', 'dark')
  localStorage.setItem('b2b-sound', 'true') // exercise the sound path too
})
const p = await ctx.newPage()
const errs = []
p.on('pageerror', (e) => errs.push(String(e)))
p.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 300)))
await p.goto('http://localhost:4173/bits-to-brains/?look=real')
await p.waitForTimeout(900)
await p.screenshot({ path: `${out}/boot-early.png` })
await p.mouse.click(60, 450) // empty spot: counts as a touch, which pauses the turntable
await p.waitForTimeout(2500)
await p.screenshot({ path: `${out}/still.png` })
const bubble = () => p.locator('.bubble').first().innerText()
console.log('bubble home:', await bubble())
await p.mouse.click(Number(process.env.LX ?? 800), Number(process.env.LY ?? 638)) // an LED
await p.waitForTimeout(500)
console.log('bubble after LED poke:', await bubble())
await p.screenshot({ path: `${out}/poke.png` })
await p.getByRole('button', { name: /Follow the data/ }).click()
for (const [i, ms] of [
  [1, 2500],
  [2, 5500],
  [3, 5000],
  [4, 5000],
  [5, 6000],
]) {
  await p.waitForTimeout(ms)
  console.log('tour', i, '|', (await bubble()).slice(0, 60))
  await p.screenshot({ path: `${out}/tour-${i}.png` })
}
await p.waitForTimeout(6000)
console.log('after tour:', (await bubble()).slice(0, 60))
console.log('errors:', errs.length ? errs : 'none')
await b.close()
