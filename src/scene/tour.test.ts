import { describe, expect, it } from 'vitest'
import { STEP_S, STOPS, TRAVEL_S, tourAt } from './tour'

describe('tourAt', () => {
  it('starts on the first stop and rests there', () => {
    expect(tourAt(0).step).toBe(0)
    expect(tourAt(3).p).toEqual(STOPS[0].p)
  })
  it('moves between stops, then rests on the next one', () => {
    const mid = tourAt(STEP_S + TRAVEL_S / 2)
    expect(mid.moving).toBe(true)
    expect(mid.step).toBe(1)
    expect(tourAt(STEP_S + TRAVEL_S + 0.1).p).toEqual(STOPS[1].p)
  })
  it('never runs past the last stop', () => expect(tourAt(1e6).step).toBe(STOPS.length - 1))
})
