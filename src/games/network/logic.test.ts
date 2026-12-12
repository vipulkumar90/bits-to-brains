import { describe, expect, it } from 'vitest'
import { PIECES, ROADS, brokenRoad, goodRoad, send, start, won } from './logic'

describe('Packet Post', () => {
  it('a broken road loses the parcel, a good one delivers', () => {
    const n = start()
    const bad = brokenRoad(0)
    const r1 = send(n, bad)
    expect(r1.ok).toBe(false)
    expect(r1.n.lost).toBe(1)
    const r2 = send(r1.n, goodRoad(r1.n))
    expect(r2.ok).toBe(true)
    expect(r2.n.delivered.filter(Boolean)).toHaveLength(1)
  })
  it('always-good roads win in exactly PIECES sends', () => {
    let n = start()
    for (let i = 0; i < PIECES; i++) n = send(n, goodRoad(n)).n
    expect(won(n)).toBe(true)
    expect(n.sent).toBe(PIECES)
  })
  it('the break moves and always stays on a real road', () => {
    for (let s = 0; s < 20; s++) expect(brokenRoad(s)).toBeLessThan(ROADS)
    expect(new Set([0, 1, 2, 3].map(brokenRoad)).size).toBeGreaterThan(1)
  })
})
