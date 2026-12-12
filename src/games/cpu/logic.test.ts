import { describe, expect, it } from 'vitest'
import { GOAL, MAX_QUEUE, canHire, hire, start, step, tap, won } from './logic'

describe('Chef Rush', () => {
  it('one chef cannot keep up, so the counter overflows', () => {
    let s = start()
    for (let i = 0; i < 400; i++) s = step(s, 0.1)
    expect(s.spilled).toBeGreaterThan(0)
  })
  it('four chefs keep up without tapping', () => {
    let s = start()
    s.chefs = 4
    for (let i = 0; i < 400; i++) s = step(s, 0.1)
    expect(s.spilled).toBe(0)
    expect(s.served).toBeGreaterThan(20)
  })
  it('tap cooks one order, never below zero', () => {
    expect(tap({ ...start(), queue: 2 }).queue).toBe(1)
    expect(tap(start()).served).toBe(0)
  })
  it('hiring needs served dishes and caps at 4', () => {
    expect(canHire(start())).toBe(false)
    let s = { ...start(), served: 99 }
    for (let i = 0; i < 6; i++) s = hire(s)
    expect(s.chefs).toBe(4)
  })
  it('win condition and queue cap', () => {
    expect(won({ ...start(), served: GOAL })).toBe(true)
    expect(MAX_QUEUE).toBeGreaterThan(3)
  })
})
