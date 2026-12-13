/**
 * Procedural sound effects with ZzFX (a 1 KB-class synth: sounds are numbers, not audio files).
 * The library is imported lazily, on the first sound, so it never creates an AudioContext before a user gesture.
 * Everything is silent unless the player turned Sound on.
 */
import { soundOn } from './progress'

type Zz = typeof import('zzfx')
let lib: Promise<Zz> | undefined
const load = () => (lib ??= import('zzfx'))

/** Params: volume, random, freq, attack, sustain, release, shape, curve, slide, dSlide, jump, jumpT, repeat, noise, mod, crush, delay, susVol, decay, tremolo, filter. */
function play(...p: number[]) {
  if (!soundOn()) return
  void load()
    .then(async (m) => {
      await m.ZZFX.audioContext.resume() // wait until the context is really running, or the first sound can be dropped
      m.zzfx(...p)
    })
    .catch(() => undefined) // no audio support: stay silent
}
const later = (ms: number, f: () => void) => setTimeout(f, ms)

export const sfx = {
  /** Soft click: picking something. */
  pop: () => play(0.8, 0.05, 520, 0, 0.01, 0.06, 0, 1.5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.8, 0.02),
  /** Rubbery boing: a part is poked. */
  boing: () => play(0.9, 0.05, 150, 0.01, 0.05, 0.28, 0, 1.3, 7, -3, 0, 0, 0, 0, 0, 0, 0, 0.7, 0.1),
  /** Tiny tick: an LED changes colour. */
  tick: () => play(0.5, 0, 1400, 0, 0.005, 0.03, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0),
  /** Airy whoosh: the data packet sets off. */
  whoosh: () => play(0.45, 0.1, 240, 0.08, 0.1, 0.3, 4, 2, 8, 0, 0, 0, 0, 0.9, 0, 0, 0, 0.7, 0.1),
  /** Bell: the packet reaches a part. */
  ding: () => play(0.7, 0, 880, 0.002, 0.05, 0.4, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.5, 0.1),
  /** Power-on arpeggio (also the "sound is on" confirmation). */
  chime: () =>
    [523, 659, 784, 1047].forEach((f, i) =>
      later(i * 110, () => play(0.6, 0, f, 0.005, 0.08, 0.35, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.08)),
    ),
  /** End of the tour. */
  tada: () =>
    [659, 784, 1047, 1319].forEach((f, i) =>
      later(i * 90, () => play(0.7, 0, f, 0.005, 0.1, 0.5, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.7, 0.1)),
    ),
}

// --- Fan hum: one looping buffer; its volume and pitch follow how fast the fans spin. ---
let hum: { src: AudioBufferSourceNode & { gainNode: GainNode }; on: boolean } | 'loading' | undefined
function killHum() {
  if (hum && hum !== 'loading') {
    try {
      hum.src.stop()
    } catch {
      /* already stopped */
    }
  }
  if (hum !== 'loading') hum = undefined
}
// A hidden tab stops rendering, so nothing would fade the hum out: stop it right away.
document.addEventListener('visibilitychange', () => document.hidden && killHum())

/** level 0..1 (0 = silent). Cheap to call every frame. */
export function fanHum(level: number) {
  const want = soundOn() && level > 0.02
  if (hum === 'loading') return
  if (!hum) {
    if (!want) return
    hum = 'loading'
    void load()
      .then((m) => {
        const samples = m.ZZFX.buildSamples(1, 0, 120, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0.7, 0, 0, 0, 1, 0, 0.25) // ~120 Hz + noise: audible on laptop speakers (62 Hz was not)
        const src = m.ZZFX.playSamples([samples], 0, 1, 0, true)
        hum = { src, on: true }
      })
      .catch(() => (hum = undefined))
    return
  }
  const h = hum
  const g = want ? 0.7 * Math.min(1, level) : 0
  if (!want && h.src.gainNode.gain.value < 0.01) return killHum() // faded out: really stop the looping source
  h.src.gainNode.gain.value += (g - h.src.gainNode.gain.value) * 0.1 // glide: no clicks
  h.src.playbackRate.value = 0.7 + 0.6 * Math.min(1, level)
}

/**
 * Browsers block audio until the first click, tap or key press. If Sound was saved as ON, the page would otherwise
 * stay silent after a reload, so the first gesture wakes the audio engine and plays the power-up chime.
 */
export function armAudio() {
  const EVENTS = ['pointerdown', 'touchend', 'click', 'keydown'] as const // touchend/click count as gestures on phones
  const off = () => EVENTS.forEach((n) => removeEventListener(n, go, true))
  function go(e: Event) {
    if (!soundOn()) return // keep listening: Sound may be switched on later
    // The Sound button plays its own chime when it turns sound on; do not talk over someone switching it off.
    if (e.target instanceof Element && e.target.closest('[data-sound-toggle]')) return off()
    void load()
      .then(async (m) => {
        await m.ZZFX.audioContext.resume()
        if (m.ZZFX.audioContext.state !== 'running') return // this event was not a gesture: try the next one
        off()
        sfx.chime()
      })
      .catch(() => undefined)
  }
  EVENTS.forEach((n) => addEventListener(n, go, true))
}
