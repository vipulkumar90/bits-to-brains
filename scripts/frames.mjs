// Captures demo frames for the README GIF: node scripts/frames.mjs <outDir>. Needs `npm run preview`.
import { chromium } from 'playwright'
const out = process.argv[2]
const B = 'http://localhost:4173/bits-to-brains/#/'
const b = await chromium.launch()
const ctx = await b.newContext({ viewport: { width: 1100, height: 700 } })
await ctx.addInitScript(() => {
  localStorage.setItem('b2b-lang', 'en')
  localStorage.setItem('b2b-theme', 'dark')
  localStorage.removeItem('b2b-stars')
})
const p = await ctx.newPage()
let n = 0
const snap = async () => p.screenshot({ path: `${out}/f${String(n++).padStart(2, '0')}.png` })
const click = (name) => p.getByRole('button', { name: new RegExp(`^${name}`) }).click()
await p.goto(B)
await p.waitForTimeout(500)
await snap()
await p.getByRole('link', { name: 'CPU' }).first().hover()
await p.waitForTimeout(300)
await snap() // hovering lights the traces
await p.getByRole('link', { name: 'GPU' }).first().hover()
await p.waitForTimeout(300)
await snap()
await p.goto(B + 'adder')
await p.waitForTimeout(300)
await snap()
for (const k of ['A0', 'A1', 'A2', 'B1', 'B2']) {
  await click(k)
  await p.waitForTimeout(150)
  await snap()
} // 6 + 7 = 13, star earned
await p.goto(B + 'cpu')
await p.waitForTimeout(300)
for (let i = 0; i < 6; i++) {
  await p.getByRole('button', { name: 'Step' }).click()
  await snap()
}
await p.goto(B + 'bit')
await p.waitForTimeout(300)
for (const k of ['2\\^0', '2\\^3', '2\\^6']) {
  await click(k)
  await snap()
}
await p.getByRole('button', { name: /^(Light|Dark)$/ }).click()
await p.getByRole('button', { name: '日本語' }).click()
await p.waitForTimeout(500)
await snap()
await b.close()
