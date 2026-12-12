/** Tiny persisted stores (stars earned, sound on/off). Keys are b2b- prefixed: github.io sites share localStorage. */
import { useSyncExternalStore } from 'react'

const STARS_KEY = 'b2b-stars'
const SOUND_KEY = 'b2b-sound'

const load = <T>(key: string, fallback: T): T => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback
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
const makeStore = <T>(key: string, init: T) => {
  let value = load<T>(key, init)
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

const stars = makeStore<string[]>(STARS_KEY, [])
export const useStars = stars.use
/** Returns true the first time a level's star is earned. */
export function awardStar(id: string) {
  if (stars.get().includes(id)) return false
  stars.set([...stars.get(), id])
  return true
}

const sound = makeStore<boolean>(SOUND_KEY, false) // off by default
export const useSound = () => [sound.use(), () => sound.set(!sound.get())] as const

let ctx: AudioContext | undefined
/** 8-bit blip (square wave). Silent unless the player turned sound on; created lazily after a user gesture. */
export function blip(freq = 660, seconds = 0.07) {
  if (!sound.get()) return
  try {
    ctx ??= new AudioContext()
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
