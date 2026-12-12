// node scripts/audio-check.mjs: with Sound saved ON, does audio actually start after the first click? (autoplay policy on)
import { chromium } from 'playwright'
const b = await chromium.launch({
  args: ['--autoplay-policy=user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } })
await ctx.addInitScript(() => {
  localStorage.setItem('b2b-sound', 'true')
  window.__ac = []
  const AC = window.AudioContext
  window.AudioContext = class extends AC {
    constructor(...a) {
      super(...a)
      window.__ac.push(this)
    }
  }
  const start = AudioBufferSourceNode.prototype.start
  window.__starts = 0
  AudioBufferSourceNode.prototype.start = function (...a) {
    window.__starts++
    return start.apply(this, a)
  }
})
const p = await ctx.newPage()
await p.goto('http://localhost:4173/bits-to-brains/')
await p.waitForTimeout(2500)
const st = () => p.evaluate(() => ({ ctxs: window.__ac.map((c) => c.state), starts: window.__starts }))
console.log('after load (no click):', JSON.stringify(await st()))
await p.mouse.click(60, 450)
await p.waitForTimeout(800)
console.log('after 1 click on empty space:', JSON.stringify(await st()))
await p.getByRole('button', { name: /The Brain/ }).click()
await p.waitForTimeout(800)
console.log('after dock click:', JSON.stringify(await st()))
await b.close()
