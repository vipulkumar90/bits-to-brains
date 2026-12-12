import { describe, expect, it } from 'vitest'
import { HALF_W, clampX, isInside } from './logic'

describe('Crate Stack', () => {
  it('inside means in the cabinet and settled', () => {
    expect(isInside(0, 0.5, 0)).toBe(true)
    expect(isInside(HALF_W + 0.2, 0.5, 0)).toBe(false) // beside the cabinet
    expect(isInside(0, 0.5, 2)).toBe(false) // still falling
    expect(isInside(0, -3, 0)).toBe(false) // fell through the floor
  })
  it('dropper stays on the table', () => {
    expect(clampX(99)).toBe(4)
    expect(clampX(-99)).toBe(-4)
  })
})
