// Captures demo frames for the README GIF: node scripts/frames.mjs <outDir>. Needs `npm run preview`.
import { chromium } from 'playwright'
const out = process.argv[2]
const B = 'http://localhost:4173/bits-to-brains/#/'
const b = await chromium.launch()
const ctx = await b.newContext({ viewport: { width: 1100, height: 640 } })
await ctx.addInitScript(() => { localStorage.setItem('b2b-lang', 'en'); localStorage.setItem('b2b-theme', 'dark') })
const p = await ctx.newPage()
let n = 0
const snap = async () => p.screenshot({ path: `${out}/f${String(n++).padStart(2, '0')}.png` })
await p.goto(B + 'bit'); await p.waitForTimeout(400); await snap()
for (const k of [0, 3, 5]) { await p.locator('.widget .bit').nth(k).click(); await snap() } // flip bits, watch value/letter change
await p.goto(B + 'adder'); await p.waitForTimeout(300); await snap()
await p.locator('.widget .bit').nth(2).click(); await snap() // carry travels
await p.locator('.widget .bit').nth(7).click(); await snap()
await p.goto(B + 'cpu'); await p.waitForTimeout(300)
for (let i = 0; i < 6; i++) { await p.getByRole('button', { name: 'Step' }).click(); await snap() }
await p.getByRole('button', { name: /^(Light|Dark)$/ }).click(); await p.getByRole('button', { name: '日本語' }).click(); await p.waitForTimeout(500); await snap()
await b.close()
