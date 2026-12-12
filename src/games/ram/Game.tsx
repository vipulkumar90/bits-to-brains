import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'

import { useTranslation } from 'react-i18next'
import { Color } from 'three'
import { blip } from '../../game/progress'
import { Block } from '../../scene/prim'
import { useStore } from '../../state/store'
import { finish } from '../shell'
import { PADS, doneWatching, press, startMem, unplug, type Mem } from './logic'
import { PropMat, type PropMaterial } from '../../scene/PropMat'

const LIT = ['#5df2a6', '#f2e27a', '#ff6b8a', '#6ea8ff'].map((c) => new Color(c))
const DIM = LIT.map((c) => c.clone().multiplyScalar(0.28))
const GONE = new Color('#3a3f3c')
const PAD_X = (i: number) => -2.7 + i * 1.8
const STEP = 0.8 // seconds per pattern light

/** Remember Me: copy the light pattern; then pull the plug and every light forgets. RAM = short-term memory. */
export default function Game() {
  const { t } = useTranslation()
  const m = useRef<Mem>(startMem(1 + useStore.getState().round * 3))
  const mats = useRef<(PropMaterial | null)[]>([])
  const clock = useRef(0) // watch-phase time, then the "gone" countdown
  const flash = useRef({ pad: -1, t: 9 })
  const shown = useRef('')
  const done = useRef(false)

  const report = () => {
    const k = `${m.current.phase}${m.current.at}`
    if (k === shown.current) return
    shown.current = k
    const p = m.current.phase
    useStore
      .getState()
      .setStatus(
        t(`game.ram.${p}`, { at: m.current.at, n: m.current.seq.length }),
        p === 'ok' ? 0.8 : p === 'gone' ? 1 : (m.current.at / m.current.seq.length) * 0.7,
      )
    useStore.getState().setAction(p === 'ok' ? { label: t('game.ram.plug'), run: pull } : null)
  }
  const pull = () => {
    m.current = unplug(m.current)
    clock.current = 0
    blip(120, 0.3)
    report()
  }
  const tap = (pad: number) => {
    if (done.current) return
    const r = press(m.current, pad)
    if (m.current.phase !== 'repeat') return
    m.current = r.m
    flash.current = { pad, t: 0 }
    blip(300 + pad * 140, 0.12)
    if (r.m.phase === 'watch') clock.current = 0
    report()
  }
  useEffect(() => {
    report()
    // "I'm stuck": plays the next correct pad for you (or pulls the plug when it is time).
    return useStore.subscribe((s, p) => {
      if (s.assist === p.assist) return
      if (m.current.phase === 'repeat') tap(m.current.seq[m.current.at])
      else if (m.current.phase === 'ok') pull()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useFrame((_, dt) => {
    const c = m.current
    flash.current.t += dt
    clock.current += dt
    if (c.phase === 'watch' && clock.current >= STEP * c.seq.length + 0.3) {
      m.current = doneWatching(c)
      report()
    }
    const lit =
      c.phase === 'watch' && clock.current < STEP * c.seq.length && clock.current % STEP < STEP * 0.6
        ? c.seq[Math.floor(clock.current / STEP)]
        : -1
    for (let i = 0; i < PADS; i++) {
      const mat = mats.current[i]
      if (!mat) continue
      const on = i === lit || (flash.current.pad === i && flash.current.t < 0.25)
      mat.color.copy(c.phase === 'gone' ? GONE : on ? LIT[i] : DIM[i])
    }
    if (c.phase === 'gone' && !done.current && clock.current > 1.6) {
      done.current = true
      finish()
    }
  })

  return (
    <group>
      <Block c="d" size={[9, 0.3, 4]} position={[0, -0.15, 0]} />
      {Array.from({ length: PADS }, (_, i) => (
        <mesh
          key={i}
          position={[PAD_X(i), 0.3, 0.2]}
          onPointerDown={() => tap(i)}
          onPointerOver={() => (document.body.style.cursor = 'pointer')}
          onPointerOut={() => (document.body.style.cursor = '')}
          castShadow
        >
          <boxGeometry args={[1.5, 0.6, 1.5]} />
          <PropMat ref={(x) => void (mats.current[i] = x)} color="#444" />
        </mesh>
      ))}
    </group>
  )
}
