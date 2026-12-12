import { describe, expect, it } from 'vitest'
import { CELLS, MAX_PAINTERS, allPainted, morePainters, pickTarget } from './logic'

describe('Paint Rain', () => {
  it('the heart has 32 squares', () => expect(CELLS).toHaveLength(32))
  it('pickTarget skips painted and in-flight squares', () => {
    const painted = CELLS.map(() => false)
    const flying = CELLS.map(() => false)
    painted[0] = true
    flying[1] = true
    expect(pickTarget(painted, flying)).toBe(2)
    expect(
      pickTarget(
        CELLS.map(() => true),
        flying,
      ),
    ).toBe(-1)
  })
  it('painters double up to the cap', () => {
    expect(morePainters(1)).toBe(2)
    expect(morePainters(MAX_PAINTERS)).toBe(MAX_PAINTERS)
  })
  it('allPainted', () => {
    expect(allPainted([true, true])).toBe(true)
    expect(allPainted([true, false])).toBe(false)
  })
})
