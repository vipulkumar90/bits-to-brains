// Smoke test: node scripts/smoke.mjs [parts=cpu,...]. Needs `npm run preview` on :4173. Software GL, drives the real UI.
import { chromium } from 'playwright'
const parts = (process.argv[2] ?? 'cpu').split(',')
const b = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage()
const errs = []
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
p.on('pageerror', (e) => errs.push(String(e)))
let fail = 0
const ok = (c, m) => (c || fail++, console.log(c ? 'ok  ' : 'FAIL', m))
await p.goto('http://localhost:4173/bits-to-brains/')
await p.waitForSelector('canvas')
await p.waitForTimeout(1500)
// canvas must not be blank: sample the page screenshot for colour variety
const shot = await p.screenshot()
ok(shot.length > 20000, `canvas renders (png ${shot.length} bytes)`)
for (const id of parts) {
  await p.goto(`http://localhost:4173/bits-to-brains/#${id}`)
  await p.waitForTimeout(800)
  await p.getByRole('button', { name: /^(★ )?(Play|あそぶ)$/ }).click()
  for (let i = 0; i < 70 && !(await p.locator('.wincard').count()); i++) {
    await p
      .getByRole('button', { name: /stuck|わからない/ })
      .click({ timeout: 1500 })
      .catch(() => {})
    await p.waitForTimeout(700)
  }
  ok((await p.locator('.wincard').count()) > 0, `${id}: reaches win via assist`)
  ok((await p.evaluate(() => localStorage.getItem('b2b-stars')))?.includes(id), `${id}: star saved`)
}
ok(errs.length === 0, `no console errors ${errs.slice(0, 2).join(' | ')}`)
await b.close()
process.exit(fail ? 1 : 0)
