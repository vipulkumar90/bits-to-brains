/** Tiny persisted stores (stars earned, sound on/off). Keys are b2b- prefixed: github.io sites share localStorage. */
import { useSyncExternalStore } from 'react'
import { HATS, PCBS, type HatId, type PcbId } from './rewards'

const STARS_KEY = 'b2b-stars'
const SOUND_KEY = 'b2b-sound'

/** Reads a stored value; `ok` rejects the wrong shape (a hand-edited or corrupt entry must not crash the app). */
const load = <T>(key: string, fallback: T, ok: (v: unknown) => boolean): T => {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    return ok(v) ? (v as T) : fallback
  } catch {
    return fallback // storage blocked or corrupt: start fresh
  }
}
const save = (key: string, v: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(v))
  } catch {
    /* private mode: progress lasts for this visit only */
  }
}
const makeStore = <T>(key: string, init: T, ok: (v: unknown) => boolean) => {
  let value = load<T>(key, init, ok)
  const subs = new Set<() => void>()
  return {
    get: () => value,
    set: (v: T) => {
      value = v
      save(key, v)
      subs.forEach((f) => f())
    },
    use: () =>
      useSyncExternalStore(
        (cb) => (subs.add(cb), () => subs.delete(cb)),
        () => value,
      ),
  }
}

const stars = makeStore<string[]>(STARS_KEY, [], (v) => Array.isArray(v) && v.every((x) => typeof x === 'string'))
export const useStars = stars.use
export const getStars = stars.get
/** Returns true the first time a level's star is earned. */
export function awardStar(id: string) {
  if (stars.get().includes(id)) return false
  stars.set([...stars.get(), id])
  return true
}

export interface Equip {
  hat: HatId
  pcb: PcbId
}
const equip = makeStore<Equip>(
  'b2b-equip',
  { hat: 'none', pcb: 'green' },
  (v) =>
    typeof v === 'object' &&
    v !== null &&
    (HATS as readonly unknown[]).includes((v as Equip).hat) &&
    (PCBS as readonly unknown[]).includes((v as Equip).pcb),
)
export const useEquip = equip.use
export const setEquip = (p: Partial<Equip>) => equip.set({ ...equip.get(), ...p })

const sound = makeStore<boolean>(SOUND_KEY, false, (v) => typeof v === 'boolean') // off by default
export const soundOn = () => sound.get()
export const useSound = () => [sound.use(), () => sound.set(!sound.get())] as const

/** True when the OS asks for less motion: animated timers should jump to their end state instead. */
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

let ctx: AudioContext | undefined
/** 8-bit blip (square wave). Silent unless the player turned sound on; created lazily after a user gesture. */
export function blip(freq = 660, seconds = 0.07) {
  if (!sound.get()) return
  try {
    ctx ??= new AudioContext()
    void ctx.resume() // iOS/Safari start suspended
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'square'
    o.frequency.value = freq
    g.gain.value = 0.04
    o.connect(g).connect(ctx.destination)
    o.start()
    o.stop(ctx.currentTime + seconds)
  } catch {
    /* no audio support: ignore */
  }
}
