// Screenshots of each game mid-play: node scripts/games-shots.mjs <outDir> [width=1280] [height=800]. Needs `npm run preview`.
import { chromium } from 'playwright'
const out = process.argv[2]
const [w, h] = [Number(process.argv[3] ?? 1280), Number(process.argv[4] ?? 800)]
const b = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const p = await (await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })).newPage()
for (const id of ['cpu', 'ram', 'storage', 'gpu', 'power', 'fan', 'network', 'software']) {
  await p.goto(`http://localhost:4173/bits-to-brains/#${id}`)
  await p.waitForTimeout(600)
  await p.getByRole('button', { name: /^(★ )?(Play|あそぶ)$/ }).click()
  await p.waitForTimeout(id === 'ram' ? 1500 : 3500)
  if (id === 'fan') await p.mouse.move(w / 2, h / 2)
  await p.screenshot({ path: `${out}/game-${id}-${w}.png` })
}
await b.close()
