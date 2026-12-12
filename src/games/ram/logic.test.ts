import { describe, expect, it } from 'vitest'
import { LEN, PADS, doneWatching, makeSeq, press, startMem, unplug } from './logic'

describe('Remember Me', () => {
  it('sequence is stable per seed, differs between seeds, stays in range', () => {
    expect(makeSeq(LEN, 3)).toEqual(makeSeq(LEN, 3))
    expect(makeSeq(8, 3)).not.toEqual(makeSeq(8, 4))
    expect(makeSeq(50, 9).every((p) => p >= 0 && p < PADS)).toBe(true)
  })
  it('repeating the pattern reaches ok, then unplug forgets', () => {
    let m = doneWatching(startMem(2))
    for (const p of m.seq) m = press(m, p).m
    expect(m.phase).toBe('ok')
    expect(unplug(m).phase).toBe('gone')
  })
  it('wrong press replays the pattern; unplug is ignored early', () => {
    let m = doneWatching(startMem(2))
    const wrong = (m.seq[0] + 1) % PADS
    m = press(m, wrong).m
    expect(m.phase).toBe('watch')
    expect(unplug(m).phase).toBe('watch')
  })
})
