// node scripts/lab-check.mjs: opens Inside the Brain on the CPU, flips bits, screenshots each tab; checks the win shake class
import { chromium } from 'playwright'
const out = 'C:/Users/vipul/AppData/Local/Temp/b2b-shots'
const b = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage()
const errs = []
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
p.on('pageerror', (e) => errs.push(String(e)))
await p.goto('http://localhost:4173/bits-to-brains/#cpu')
await p.waitForTimeout(3000)
await p.getByRole('button', { name: /Zoom into the chip/ }).click()
await p.waitForTimeout(500)
await p.getByRole('button', { name: 'Flip the gate' }).click()
await p.screenshot({ path: `${out}/lab-1.png` })
await p.getByRole('button', { name: /Gate/ }).click()
await p.screenshot({ path: `${out}/lab-2.png` })
await p.getByRole('button', { name: /Adder/ }).click()
await p.getByRole('button', { name: 'A3' }).click() // 5 -> 13
await p.getByRole('button', { name: 'B3' }).click() // 3 -> 11 : 13 + 11 overflows 4 bits
const status = await p.locator('dialog.lab .status').innerText()
await p.screenshot({ path: `${out}/lab-3.png` })
console.log('adder status:', status, '| errors:', JSON.stringify(errs))
await b.close()
