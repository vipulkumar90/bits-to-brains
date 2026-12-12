import { describe, expect, it } from 'vitest'
import { PALETTE } from './palette'
import * as S from './sprites'

/** Every sprite must be a clean rectangle of known palette letters, or it renders skewed/blank. */
const all: [string, string[]][] = [
  ['chip', S.chip(16, 'CPU')],
  ['chip17', S.chip(17, 'NAND')],
  ['fan', S.fan(2)],
  ['gpu', S.gpuCard(1)],
  ['ram', S.ram()],
  ['ssd', S.ssd()],
  ['monitor', S.monitor(true)],
  ['toggle', S.toggle(true)],
  ['led', S.led(true)],
  ['bulb', S.bulb(true)],
  ['battery', S.battery()],
  ['transistor', S.transistor(false, true)],
  ['mux', S.muxBody(76, 'MUX')],
  ['plate', S.plate(20, 13, 'GAME')],
  ['label', S.labelArt('128')],
]
describe('sprites', () => {
  it.each(all)('%s is rectangular and uses palette letters', (_n, art) => {
    expect(new Set(art.map((r) => r.length)).size).toBe(1)
    for (const row of art) for (const c of row) expect(c === '.' || c in PALETTE).toBe(true)
  })
  it('fan frames differ', () => expect(S.FAN_FRAMES[0]).not.toEqual(S.FAN_FRAMES[1]))
})
