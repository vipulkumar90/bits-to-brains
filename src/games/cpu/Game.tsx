import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import type { Group } from 'three'
import { useTranslation } from 'react-i18next'
import { blip } from '../../game/progress'
import { Block } from '../../scene/prim'
import { useStore } from '../../state/store'
import { finish } from '../shell'
import { GOAL, MAX_CHEFS, MAX_QUEUE, canHire, hire, start, step, tap, won, type Chef } from './logic'

const TICKET_X = (i: number) => -3.3 + i * 0.85
const CHEF_X = (i: number) => -2.4 + i * 1.6

/** Chef Rush: tap orders (tickets) to cook them; hire more chefs (= CPU cores) when you cannot keep up. */
export default function Game() {
  const { t } = useTranslation()
  const s = useRef<Chef>(start())
  const tickets = useRef<(Group | null)[]>([])
  const chefs = useRef<(Group | null)[]>([])
  const shown = useRef('')
  const hireBtn = useRef<HTMLButtonElement>(null)
  const done = useRef(false)

  const report = () => {
    const c = s.current
    const key = `${c.served}|${c.chefs}|${c.spilled}`
    if (key !== shown.current) {
      shown.current = key
      useStore
        .getState()
        .setStatus(t('game.cpu.status', { served: c.served, goal: GOAL, chefs: c.chefs }), c.served / GOAL)
      if (hireBtn.current) hireBtn.current.disabled = !canHire(c)
    }
  }
  const act = (f: (c: Chef) => Chef) => {
    if (done.current) return
    s.current = f(s.current)
    blip(520, 0.05)
    report()
  }
  useEffect(() => {
    report()
    // "I'm stuck": a free chef while you can still hire, otherwise cook two orders for you.
    return useStore.subscribe((st, prev) => {
      if (st.assist === prev.assist || done.current) return
      s.current = s.current.chefs < MAX_CHEFS ? { ...s.current, chefs: s.current.chefs + 1 } : tap(tap(s.current))
      report()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useFrame((_, dt) => {
    if (done.current) return
    s.current = step(s.current, Math.min(dt, 0.1))
    const c = s.current
    tickets.current.forEach((g, i) => g && (g.visible = i < c.queue))
    chefs.current.forEach((g, i) => g && (g.scale.y = i < c.chefs ? 1 : 0.35))
    report()
    if (won(c)) {
      done.current = true
      finish()
    }
  })

  return (
    <group>
      <Block c="d" size={[9, 0.3, 5]} position={[0, -0.15, 0]} />
      {/* the order counter */}
      <Block c="s" size={[7.4, 0.3, 1.1]} position={[-0.4, 0.15, 1.7]} />
      {Array.from({ length: MAX_QUEUE }, (_, i) => (
        <group key={i} ref={(g) => void (tickets.current[i] = g)} position={[TICKET_X(i), 0.55, 1.7]} visible={false}>
          <mesh
            onClick={() => act(tap)}
            onPointerOver={() => (document.body.style.cursor = 'pointer')}
            onPointerOut={() => (document.body.style.cursor = '')}
          >
            <boxGeometry args={[0.7, 0.55, 0.15]} />
            <meshToonMaterial color="#f2e27a" />
          </mesh>
        </group>
      ))}
      {/* chefs: one block each; unhired ones are squashed and grey until hired */}
      {Array.from({ length: MAX_CHEFS }, (_, i) => (
        <group key={i} ref={(g) => void (chefs.current[i] = g)} position={[CHEF_X(i), 0.5, -0.8]} scale={[1, 0.35, 1]}>
          <Block c={i === 0 ? 'g' : i === 1 ? 'b' : i === 2 ? 'o' : 'p'} size={[0.9, 1, 0.9]} position={[0, 0.5, 0]} />
          <Block c="w" size={[0.9, 0.3, 0.9]} position={[0, 1.15, 0]} />
        </group>
      ))}
      <Html position={[3.6, 1.1, -0.6]} center>
        <button ref={hireBtn} className="btn primary scene-btn" onClick={() => act(hire)} disabled>
          {t('game.cpu.hire')}
        </button>
      </Html>
    </group>
  )
}
