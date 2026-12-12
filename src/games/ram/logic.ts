/** Remember Me rules: watch a pattern, repeat it, then pull the plug and watch the memory vanish. */
export const PADS = 4
export const LEN = 4

/** Small deterministic generator so tests are stable (the seed changes each round). */
export const makeSeq = (len: number, seed: number) => {
  let x = seed * 2654435761 + 12345
  return Array.from({ length: len }, () => {
    x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff
    return (x >> 8) % PADS
  })
}

export type Phase = 'watch' | 'repeat' | 'ok' | 'gone'
export interface Mem {
  seq: number[]
  at: number
  phase: Phase
}
export const startMem = (seed = 1): Mem => ({ seq: makeSeq(LEN, seed), at: 0, phase: 'watch' })
export const doneWatching = (m: Mem): Mem => (m.phase === 'watch' ? { ...m, at: 0, phase: 'repeat' } : m)
/** A wrong press is forgiven: input restarts and the pattern plays again. */
export function press(m: Mem, pad: number): { m: Mem; hit: boolean } {
  if (m.phase !== 'repeat') return { m, hit: false }
  if (m.seq[m.at] !== pad) return { m: { ...m, at: 0, phase: 'watch' }, hit: false }
  const at = m.at + 1
  return { m: { ...m, at, phase: at === m.seq.length ? 'ok' : 'repeat' }, hit: true }
}
export const unplug = (m: Mem): Mem => (m.phase === 'ok' ? { ...m, phase: 'gone' } : m)
