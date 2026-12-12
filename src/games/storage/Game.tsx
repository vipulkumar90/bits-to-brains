import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Physics, RigidBody, CuboidCollider, type RapierRigidBody } from '@react-three/rapier'
import type { Group, MeshBasicMaterial } from 'three'
import { useTranslation } from 'react-i18next'
import { blip } from '../../game/progress'
import { Block } from '../../scene/prim'
import { useStore } from '../../state/store'
import { finish } from '../shell'
import { GOAL, HALF_W, HEIGHT, clampX, isInside } from './logic'

const POOL = 12
const ZERO = { x: 0, y: 0, z: 0 }
const Q0 = { x: 0, y: 0, z: 0, w: 1 }

/** Crate Stack (Rapier): drop file crates into the cabinet. Then pull the plug: storage keeps everything. */
export default function Game() {
  const { t } = useTranslation()
  const bodies = useRef<(RapierRigidBody | null)[]>([])
  const next = useRef(0)
  const dropX = useRef(0)
  const cool = useRef(0)
  const dropper = useRef<Group>(null)
  const led = useRef<MeshBasicMaterial>(null)
  const phase = useRef<'drop' | 'plug' | 'off'>('drop')
  const inside = useRef(0)
  const tick = useRef(0)
  const offT = useRef(0)
  const done = useRef(false)

  const report = (msg?: string) =>
    useStore
      .getState()
      .setStatus(
        msg ?? t('game.storage.status', { n: inside.current, goal: GOAL }),
        phase.current === 'off' ? 1 : Math.min(0.85, (inside.current / GOAL) * 0.85),
      )
  const drop = (x = dropX.current) => {
    if (phase.current !== 'drop' || cool.current > 0) return
    const b = bodies.current[next.current++ % POOL] // recycles the oldest crate when all are used
    if (!b) return
    cool.current = 0.35
    b.setTranslation({ x, y: 5, z: 0 }, true)
    b.setRotation(Q0, true)
    b.setLinvel(ZERO, true)
    b.setAngvel(ZERO, true)
    b.setGravityScale(1, true)
    blip(300, 0.05)
  }
  const pull = () => {
    phase.current = 'off'
    offT.current = 0
    blip(110, 0.3)
    useStore.getState().setAction(null)
    report(t('game.storage.off'))
  }
  useEffect(() => {
    report()
    // keyboard path: arrows aim, Space/Enter drops
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') dropX.current = clampX(dropX.current - 0.4)
      else if (e.key === 'ArrowRight') dropX.current = clampX(dropX.current + 0.4)
      else if (e.key === ' ' || e.key === 'Enter') drop()
    }
    addEventListener('keydown', key)
    const off = useStore.subscribe((s, p) => {
      if (s.assist === p.assist) return
      if (phase.current === 'plug') pull()
      else drop(0)
    })
    return () => {
      removeEventListener('keydown', key)
      off()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useFrame((_, dt) => {
    cool.current -= dt
    if (dropper.current)
      dropper.current.position.x += (dropX.current - dropper.current.position.x) * Math.min(1, 14 * dt)
    tick.current += dt
    if (tick.current > 0.3 && phase.current === 'drop') {
      tick.current = 0
      let n = 0
      for (const b of bodies.current) {
        if (!b) continue
        const p = b.translation()
        const v = b.linvel()
        if (isInside(p.x, p.y, Math.hypot(v.x, v.y))) n++
      }
      if (n !== inside.current) {
        inside.current = n
        report()
      }
      if (n >= GOAL) {
        phase.current = 'plug'
        useStore.getState().setAction({ label: t('game.storage.plug'), run: pull })
        report(t('game.storage.full'))
      }
    }
    if (phase.current === 'off') {
      offT.current += dt
      led.current?.color.set('#33403b')
      if (offT.current > 1.6 && !done.current) {
        done.current = true
        finish()
      }
    }
  })

  return (
    <Physics gravity={[0, -9.81, 0]}>
      <RigidBody type="fixed">
        <CuboidCollider args={[8, 0.3, 1.2]} position={[0, -0.3, 0]} />
        <CuboidCollider args={[0.15, 1.8, 1.2]} position={[-HALF_W - 0.15, 1.8, 0]} />
        <CuboidCollider args={[0.15, 1.8, 1.2]} position={[HALF_W + 0.15, 1.8, 0]} />
        <CuboidCollider args={[0.1, 3, 1.2]} position={[-7.5, 3, 0]} />
        <CuboidCollider args={[0.1, 3, 1.2]} position={[7.5, 3, 0]} />
      </RigidBody>
      {Array.from({ length: POOL }, (_, i) => (
        <RigidBody
          key={i}
          ref={(b) => void (bodies.current[i] = b)}
          position={[0, -30 - i, 0]}
          gravityScale={0}
          enabledTranslations={[true, true, false]}
          enabledRotations={[false, false, true]}
          friction={0.9}
          colliders="cuboid"
        >
          <Block c={(['y', 'o', 'b', 'v'] as const)[i % 4]} size={[0.95, 0.95, 0.95]} />
        </RigidBody>
      ))}
      {/* cabinet (visual only: the colliders above do the work) */}
      <Block c="d" size={[9, 0.3, 3.4]} position={[0, -0.15, 0]} />
      <Block c="s" size={[0.3, HEIGHT, 2.2]} position={[-HALF_W - 0.15, HEIGHT / 2, 0]} />
      <Block c="s" size={[0.3, HEIGHT, 2.2]} position={[HALF_W + 0.15, HEIGHT / 2, 0]} />
      <Block c="g" size={[HALF_W * 2 + 0.6, HEIGHT, 0.2]} position={[0, HEIGHT / 2, -1.0]} />
      <Block c="s" size={[HALF_W * 2 + 0.6, 0.15, 2.2]} position={[0, 0.07, 0]} />
      <mesh position={[HALF_W + 0.15, HEIGHT + 0.25, 0]}>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
        <meshBasicMaterial ref={led} color="#5df2a6" />
      </mesh>
      {/* the dropper follows the pointer */}
      <group ref={dropper} position={[0, 4.6, 0]}>
        <Block c="w" size={[1.1, 0.2, 1.1]} />
      </group>
      <mesh
        position={[0, 3, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerMove={(e) => (dropX.current = clampX(e.point.x))}
        onPointerDown={(e) => {
          dropX.current = clampX(e.point.x)
          drop()
        }}
      >
        <planeGeometry args={[14, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </Physics>
  )
}
