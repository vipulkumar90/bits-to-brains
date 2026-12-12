import { describe, expect, it } from 'vitest'
import { GOAL, HOT, heat, nearChip, stepCool } from './logic'

describe('Keep Cool', () => {
  it('cool progress fills while few cubes are near the chip', () => {
    expect(stepCool(0, 2, 1)).toBe(1)
    expect(stepCool(GOAL, 0, 5)).toBe(GOAL)
  })
  it('too hot drains progress, never below zero', () => {
    expect(stepCool(5, HOT + 1, 1)).toBeCloseTo(4.4)
    expect(stepCool(0.1, HOT + 1, 1)).toBe(0)
  })
  it('heat is 0..1 and nearChip is symmetric', () => {
    expect(heat(0)).toBe(0)
    expect(heat(99)).toBe(1)
    expect(nearChip(1)).toBe(nearChip(-1))
    expect(nearChip(3)).toBe(false)
  })
})
