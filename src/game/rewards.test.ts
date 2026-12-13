import { describe, expect, it } from 'vitest'
import { HATS, PCBS, PCB_TINT, REWARDS, isUnlocked, rewardAt, starsFor } from './rewards'

describe('rewards', () => {
  it('has one reward per star, 1..8, and every hat/board colour is covered', () => {
    expect(REWARDS.map((r) => r.stars)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    for (const h of HATS.filter((h) => h !== 'none')) expect(starsFor('hat', h)).toBeGreaterThan(0)
    for (const p of PCBS.filter((p) => p !== 'green')) expect(starsFor('pcb', p)).toBeGreaterThan(0)
  })
  it('defaults are always free; others need their star', () => {
    expect(isUnlocked('hat', 'none', 0)).toBe(true)
    expect(isUnlocked('pcb', 'green', 0)).toBe(true)
    expect(isUnlocked('hat', 'party', 0)).toBe(false)
    expect(isUnlocked('hat', 'party', 1)).toBe(true)
    expect(isUnlocked('pcb', 'gold', 7)).toBe(false)
    expect(isUnlocked('pcb', 'gold', 8)).toBe(true)
  })
  it('rewardAt gives the reward for the star just earned', () => {
    expect(rewardAt(5)).toEqual({ stars: 5, kind: 'hat', value: 'wizard' })
    expect(rewardAt(9)).toBeUndefined()
  })
  it('every non-default board colour has a tint for both letters', () => {
    for (const p of PCBS.filter((p) => p !== 'green')) expect(Object.keys(PCB_TINT[p] ?? {})).toEqual(['B', 'v'])
  })
})
