import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Physics, RigidBody, CuboidCollider, type RapierRigidBody } from '@react-three/rapier'
import type { Group } from 'three'
import { useTranslation } from 'react-i18next'
import { blip } from '../../game/progress'
import { Block } from '../../scene/prim'
import { useStore } from '../../state/store'
import { finish } from '../shell'
import { CELLS, COOLDOWN, MAX_PAINTERS, allPainted, morePainters, pickTarget } from './logic'
import { PropMat, type PropMaterial } from '../../scene/PropMat'

const SZ = 0.62
const CX = (col: number) => (col - 3.5) * SZ
const CZ = (row: number) => (row - 2.5) * SZ + 0.3
const POOL = 20
const ZERO = { x: 0, y: 0, z: 0 }
const PALETTE = ['#ff6b8a', '#ff8fa6', '#ff4d73']

/** Paint Rain (Rapier): painters drop paint blobs onto a heart mural. One painter is slow; sixteen finish in seconds. */
export default function Game() {
  const { t } = useTranslation()
  const painted = useRef<boolean[]>(CELLS.map(() => false))
  const flying = useRef<boolean[]>(CELLS.map(() => false))
  const balls = useRef<(RapierRigidBody | null)[]>([])
  const ballCell = useRef<number[]>(Array(POOL).fill(-1)) // square each blob is heading to (-1 = parked)
  const timers = useRef<number[]>(Array(MAX_PAINTERS).fill(0))
  const n = useRef(1)
  const clock = useRef(0)
  const shown = useRef('')
  const tiles = useRef<(PropMaterial | null)[]>([])
  const people = useRef<(Group | null)[]>([])
  const done = useRef(false)

  const report = () => {
    const c = painted.current.filter(Boolean).length
    const k = `${c}|${n.current}|${Math.floor(clock.current)}`
    if (k === shown.current) return
    shown.current = k
    useStore
      .getState()
      .setStatus(
        t('game.gpu.status', { done: c, total: CELLS.length, n: n.current, s: Math.floor(clock.current) }),
        c / CELLS.length,
      )
    useStore.getState().setAction({ label: t('game.gpu.more'), disabled: n.current >= MAX_PAINTERS, run: more })
  }
  const more = () => {
    n.current = morePainters(n.current)
    blip(700, 0.08)
    report()
  }
  useEffect(() => {
    report()
    return useStore.subscribe((s, p) => s.assist !== p.assist && more())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useFrame((_, dt) => {
    if (done.current) return
    clock.current += dt
    // each painter shoots a blob at a free square when its cooldown ends
    for (let p = 0; p < n.current; p++) {
      timers.current[p] -= dt
      if (timers.current[p] > 0) continue
      const target = pickTarget(painted.current, flying.current)
      const slot = ballCell.current.indexOf(-1)
      const b = slot >= 0 ? balls.current[slot] : null
      if (target < 0 || !b) continue
      timers.current[p] = COOLDOWN
      flying.current[target] = true
      ballCell.current[slot] = target
      b.setTranslation({ x: CX(CELLS[target].col), y: 3.4, z: CZ(CELLS[target].row) }, true)
      b.setLinvel(ZERO, true)
      b.setGravityScale(1, true)
    }
    // a blob that reaches the mural paints its square
    for (let i = 0; i < POOL; i++) {
      const c = ballCell.current[i]
      const b = balls.current[i]
      if (c < 0 || !b || b.translation().y > 0.3) continue
      painted.current[c] = true
      flying.current[c] = false
      ballCell.current[i] = -1
      b.setTranslation({ x: 0, y: -30 - i, z: 0 }, true)
      b.setLinvel(ZERO, true)
      b.setGravityScale(0, true)
      tiles.current[c]?.color.set(PALETTE[c % 3])
      blip(380 + (c % 5) * 60, 0.04)
    }
    people.current.forEach((g, i) => g && (g.visible = i < n.current))
    report()
    if (allPainted(painted.current)) {
      done.current = true
      finish()
    }
  })

  return (
    <Physics gravity={[0, -12, 0]}>
      <RigidBody type="fixed">
        <CuboidCollider args={[6, 0.2, 4]} position={[0, -0.2, 0]} />
      </RigidBody>
      {Array.from({ length: POOL }, (_, i) => (
        <RigidBody
          key={i}
          ref={(b) => void (balls.current[i] = b)}
          position={[0, -30 - i, 0]}
          gravityScale={0}
          colliders="ball"
          restitution={0.2}
        >
          <mesh>
            <sphereGeometry args={[0.16, 8, 8]} />
            <PropMat color="#ff6b8a" />
          </mesh>
        </RigidBody>
      ))}
      <Block c="d" size={[9, 0.3, 5.5]} position={[0, -0.16, 0.2]} />
      {CELLS.map((c, i) => (
        <mesh key={i} position={[CX(c.col), 0.02, CZ(c.row)]}>
          <boxGeometry args={[SZ * 0.92, 0.06, SZ * 0.92]} />
          <PropMat ref={(m) => void (tiles.current[i] = m)} color="#566660" />
        </mesh>
      ))}
      {/* the painters: a row of little blocks above the mural */}
      {Array.from({ length: MAX_PAINTERS }, (_, i) => (
        <group
          key={i}
          ref={(g) => void (people.current[i] = g)}
          position={[-3.9 + i * 0.52, 0.3, -2.4]}
          visible={i === 0}
        >
          <Block c={(['g', 'b', 'o', 'p'] as const)[i % 4]} size={[0.4, 0.6, 0.4]} />
        </group>
      ))}
    </Physics>
  )
}
