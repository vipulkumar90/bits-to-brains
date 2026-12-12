// Smoke test: needs `npm run preview` running. Every level loads without console errors; theme + language persist.
import { chromium } from 'playwright'
const BASE = process.env.BASE ?? 'http://localhost:4173/bits-to-brains/'
const IDS = ['os', 'cpu', 'gpu', 'bus', 'mux', 'adder', 'multiplier', 'gates', 'transistor', 'bit']
const b = await chromium.launch()
const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage()
const errors = []
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
p.on('pageerror', (e) => errors.push(String(e)))
const fail = (msg) => {
  console.error('FAIL', msg)
  process.exitCode = 1
}
for (const id of IDS) {
  await p.goto(`${BASE}#/${id}`)
  await p.waitForSelector('h1')
  if (!(await p.locator('.widget button, .widget [role=button], .widget input').count())) fail(`${id}: no interactive control`)
}
// Language toggle persists across reload and sets <html lang>.
await p.getByRole('button', { name: '日本語' }).click()
await p.reload()
if ((await p.evaluate(() => document.documentElement.lang)) !== 'ja') fail('lang did not persist')
// Theme toggle persists.
const before = await p.evaluate(() => document.documentElement.dataset.theme)
await p.getByRole('button', { name: /^(Light|Dark|ライト|ダーク)$/ }).click()
await p.reload()
if ((await p.evaluate(() => document.documentElement.dataset.theme)) === before) fail('theme did not persist')
// Widget behaves: adder 1+1 = 2.
await p.goto(`${BASE}#/adder`)
if (!(await p.locator('.readout', { hasText: '= 2' }).count())) fail('adder default 1+1 should read 2')
if (errors.length) fail(`console errors: ${errors.join(' | ')}`)
await b.close()
console.log(process.exitCode ? 'smoke FAILED' : 'smoke ok')
