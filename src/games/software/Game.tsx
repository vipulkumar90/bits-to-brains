import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { useTranslation } from 'react-i18next'
import { blip } from '../../game/progress'
import { Block } from '../../scene/prim'
import { useStore } from '../../state/store'
import { finish } from '../shell'
import { GOAL, MAX_WAIT, RES, safeApp, send, start, step, won, type Cop } from './logic'
import { PropMat, type PropMaterial } from '../../scene/PropMat'

const COL = ['#6ea8ff', '#f2e27a', '#c77dff'] // screen, speaker, disk
const RES_Z = (r: number) => -1.7 + r * 1.7
const SLOT_X = (i: number) => -3.6 + i * 1.3

/** Traffic Cop: send each app to the thing it wants. Two apps on one thing at once = a clash. Wait for the light to go green. */
export default function Game() {
  const { t } = useTranslation()
  const c = useRef<Cop>(start())
  const slots = useRef<(Group | null)[]>([])
  const slotMats = useRef<(PropMaterial | null)[]>([])
  const resMats = useRef<(PropMaterial | null)[]>([])
  const shown = useRef('')
  const done = useRef(false)

  const report = () => {
    const k = `${c.current.ran}|${c.current.clashes}`
    if (k === shown.current) return
    shown.current = k
    useStore
      .getState()
      .setStatus(
        t('game.software.status', { ran: c.current.ran, goal: GOAL, clashes: c.current.clashes }),
        c.current.ran / GOAL,
      )
  }
  const go = (id: number) => {
    if (done.current) return
    const before = c.current.clashes
    c.current = send(c.current, id)
    blip(c.current.clashes > before ? 130 : 600, 0.1)
    report()
  }
  useEffect(() => {
    report()
    return useStore.subscribe((s, p) => {
      if (s.assist === p.assist) return
      const a = safeApp(c.current)
      if (a) go(a.id)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useFrame((_, dt) => {
    if (done.current) return
    c.current = step(c.current, Math.min(dt, 0.1))
    for (let i = 0; i < MAX_WAIT; i++) {
      const a = c.current.waiting[i]
      const g = slots.current[i]
      if (!g) continue
      g.visible = !!a
      if (a) slotMats.current[i]?.color.set(COL[a.res])
      if (a) g.userData.id = a.id
    }
    for (let r = 0; r < RES; r++) resMats.current[r]?.color.set(c.current.busy[r] > 0 ? '#ff6b8a' : COL[r]) // red = busy
    if (won(c.current)) {
      done.current = true
      finish()
    }
  })

  return (
    <group>
      <Block c="d" size={[10, 0.3, 5.5]} position={[0, -0.15, 0]} />
      {/* waiting apps, coloured by what they want */}
      {Array.from({ length: MAX_WAIT }, (_, i) => (
        <group key={i} ref={(g) => void (slots.current[i] = g)} position={[SLOT_X(i), 0.5, 0.2]} visible={false}>
          <mesh
            onClick={(e) => go((e.object.parent?.userData.id as number) ?? -1)}
            onPointerOver={() => (document.body.style.cursor = 'pointer')}
            onPointerOut={() => (document.body.style.cursor = '')}
            castShadow
          >
            <boxGeometry args={[1, 1, 1]} />
            <PropMat ref={(m) => void (slotMats.current[i] = m)} />
          </mesh>
        </group>
      ))}
      {/* screen / speaker / disk: red while an app is using it */}
      {Array.from({ length: RES }, (_, r) => (
        <group key={r} position={[3.1, 0.5, RES_Z(r)]}>
          <mesh castShadow>
            <boxGeometry args={[1.8, 1, 1.2]} />
            <PropMat ref={(m) => void (resMats.current[r] = m)} color={COL[r]} />
          </mesh>
          <Block
            c="k"
            size={r === 0 ? [1.2, 0.1, 0.8] : r === 1 ? [0.5, 0.1, 0.5] : [1.0, 0.1, 0.3]}
            position={[0, 0.55, 0]}
          />
        </group>
      ))}
    </group>
  )
}
