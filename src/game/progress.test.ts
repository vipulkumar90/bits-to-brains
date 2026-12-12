import { afterEach, describe, expect, it, vi } from 'vitest'

/** Fresh module per test so the store re-reads (stubbed) localStorage. */
const load = async (stars: string | null) => {
  vi.resetModules()
  const data: Record<string, string> = stars === null ? {} : { 'b2b-stars': stars }
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => void (data[k] = v),
  })
  return import('./progress')
}
afterEach(() => vi.unstubAllGlobals())

describe('progress store', () => {
  it.each(['{}', '"x"', 'null', '[1,2]', 'not json'])('ignores corrupt stored stars: %s', async (raw) => {
    const m = await load(raw)
    expect(m.awardStar('cpu')).toBe(true) // would throw if the corrupt value had been kept
  })
  it('awards each star only once', async () => {
    const m = await load('["adder"]')
    expect(m.awardStar('adder')).toBe(false)
    expect(m.awardStar('bit')).toBe(true)
  })
})
