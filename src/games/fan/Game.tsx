import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Physics, RigidBody, CuboidCollider, type RapierRigidBody } from '@react-three/rapier'
import type { Group } from 'three'
import { useTranslation } from 'react-i18next'
import { blip } from '../../game/progress'
import { Block } from '../../scene/prim'
import { useStore } from '../../state/store'
import { finish } from '../shell'
import { GOAL, heat, nearChip, stepCool } from './logic'
import { PropMat, type PropMaterial } from '../../scene/PropMat'

const POOL = 22
const ZERO = { x: 0, y: 0, z: 0 }
const SPAWN = 0.42
const FAN_X = 3.3

/** Keep Cool (Rapier): hold to spin the fan and blow the heat cubes out of the case before the chip overheats. */
export default function Game() {
  const { t } = useTranslation()
  const cubes = useRef<(RapierRigidBody | null)[]>([])
  const live = useRef<boolean[]>(Array(POOL).fill(false))
  const next = useRef(0)
  const spawnT = useRef(0)
  const blow = useRef(false)
  const assistUntil = useRef(0)
  const progress = useRef(0)
  const blades = useRef<Group>(null)
  const chipMat = useRef<PropMaterial>(null)
  const shown = useRef('')
  const done = useRef(false)
  const spin = useRef(0)

  const report = (near: number) => {
    const k = `${Math.floor(progress.current)}|${Math.round(heat(near) * 10)}`
    if (k === shown.current) return
    shown.current = k
    useStore
      .getState()
      .setStatus(
        t('game.fan.status', { p: Math.floor(progress.current), goal: GOAL, h: Math.round(heat(near) * 100) }),
        progress.current / GOAL,
      )
  }
  useEffect(() => {
    // hold Space (or press and hold anywhere on the stage) to blow
    const dn = (e: KeyboardEvent) => {
      if (e.key !== ' ') return
      blow.current = true
      e.preventDefault()
    }
    const up = (e: KeyboardEvent) => e.key === ' ' && (blow.current = false)
    const stop = () => (blow.current = false)
    addEventListener('keydown', dn)
    addEventListener('keyup', up)
    addEventListener('pointerup', stop)
    const off = useStore.subscribe((s, p) => s.assist !== p.assist && (assistUntil.current = performance.now() + 3000))
    return () => {
      removeEventListener('keydown', dn)
      removeEventListener('keyup', up)
      removeEventListener('pointerup', stop)
      off()
    }
  }, [])

  useFrame((_, dt) => {
    if (done.current) return
    const blowing = blow.current || performance.now() < assistUntil.current
    spawnT.current += dt
    if (spawnT.current >= SPAWN) {
      spawnT.current = 0
      const i = next.current++ % POOL // recycles the oldest cube when the pool is full
      const b = cubes.current[i]
      live.current[i] = true
      b?.setTranslation({ x: (Math.random() - 0.5) * 0.8, y: 0.6, z: 0 }, true)
      b?.setLinvel({ x: 0, y: 0.5, z: 0 }, true)
      b?.setGravityScale(-0.25, true) // heat rises
    }
    let near = 0
    for (let i = 0; i < POOL; i++) {
      const b = cubes.current[i]
      if (!live.current[i] || !b) continue
      const p = b.translation()
      if (p.x < -4.4) {
        // out through the vent
        live.current[i] = false
        b.setTranslation({ x: 0, y: -30 - i, z: 0 }, true)
        b.setLinvel(ZERO, true)
        b.setGravityScale(0, true)
        continue
      }
      if (nearChip(p.x)) near++
      if (blowing) {
        const v = b.linvel()
        b.setLinvel({ x: v.x + (-3.2 - v.x) * Math.min(1, 6 * dt), y: v.y, z: 0 }, true)
      }
    }
    spin.current += dt * (blowing ? 14 : 1.5)
    if (blades.current) blades.current.rotation.x = spin.current
    progress.current = stepCool(progress.current, near, dt)
    chipMat.current?.color.setHSL(0.02 - heat(near) * 0.02, 0.9, 0.62 - heat(near) * 0.18)
    report(near)
    if (progress.current >= GOAL) {
      done.current = true
      blip(900, 0.2)
      finish()
    }
  })

  return (
    <Physics gravity={[0, -9.81, 0]}>
      <RigidBody type="fixed">
        <CuboidCollider args={[6, 0.2, 1]} position={[0, -0.2, 0]} />
        <CuboidCollider args={[6, 0.2, 1]} position={[0, 2.5, 0]} />
        <CuboidCollider args={[0.2, 2, 1]} position={[FAN_X + 0.9, 1.2, 0]} />
        <CuboidCollider args={[5, 2, 0.2]} position={[0, 1.2, -0.95]} />
        <CuboidCollider args={[5, 2, 0.2]} position={[0, 1.2, 0.95]} />
      </RigidBody>
      {Array.from({ length: POOL }, (_, i) => (
        <RigidBody
          key={i}
          ref={(b) => void (cubes.current[i] = b)}
          position={[0, -30 - i, 0]}
          gravityScale={0}
          colliders="cuboid"
          enabledTranslations={[true, true, false]}
          linearDamping={0.6}
          restitution={0.2}
        >
          <Block c="o" size={[0.3, 0.3, 0.3]} />
        </RigidBody>
      ))}
      <Block c="d" size={[10, 0.3, 3]} position={[0, -0.15, 0]} />
      <Block c="k" size={[1.6, 0.25, 1.6]} position={[0, 0.12, 0]} />
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[1.2, 0.35, 1.2]} />
        <PropMat ref={chipMat} color="#ff8a5a" />
      </mesh>
      {/* the fan, facing the chip; blades spin about the x axis */}
      <Block c="s" size={[0.3, 2.2, 0.3]} position={[FAN_X + 0.4, 1.1, 0]} />
      <group ref={blades} position={[FAN_X, 1.3, 0]}>
        {[0, 1, 2, 3].map((k) => (
          <group key={k} rotation={[(k * Math.PI) / 2, 0, 0]}>
            <Block c="c" size={[0.1, 0.9, 0.35]} position={[0, 0.55, 0]} />
          </group>
        ))}
      </group>
      <Block c="k" size={[0.3, 0.3, 0.3]} position={[FAN_X, 1.3, 0]} />
      <mesh position={[0, 1.2, 0.9]} onPointerDown={() => (blow.current = true)}>
        <planeGeometry args={[11, 3]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </Physics>
  )
}
