import { describe, expect, it } from 'vitest'
import { GAPS, GAP_X, PLATFORMS, complete, firstMissing, toggle } from './logic'

describe('Light the Way', () => {
  it('path is complete only with every bridge', () => {
    const none = Array(GAPS).fill(false)
    const all = none.map(() => true)
    expect(complete(none)).toBe(false)
    expect(complete(all)).toBe(true)
    expect(complete(toggle(all, 2))).toBe(false)
  })
  it('firstMissing finds the next gap', () => {
    expect(firstMissing([true, true, false, false])).toBe(2)
    expect(firstMissing([true, true, true, true])).toBe(-1)
  })
  it('gaps sit between platforms', () => {
    GAP_X.forEach(([a, b], i) => {
      expect(PLATFORMS[i][1]).toBeCloseTo(a)
      expect(PLATFORMS[i + 1][0]).toBeCloseTo(b)
    })
  })
})
