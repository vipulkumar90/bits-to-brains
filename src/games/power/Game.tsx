import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { Physics, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import type { MeshBasicMaterial } from 'three'
import { useTranslation } from 'react-i18next'
import { blip } from '../../game/progress'
import { Block } from '../../scene/prim'
import { useStore } from '../../state/store'
import { finish } from '../shell'
import { GAPS, GAP_X, GOAL, PLATFORMS, TILT, firstMissing, lineY, toggle } from './logic'
import { PropMat } from '../../scene/PropMat'

const POOL = 6
const ZERO = { x: 0, y: 0, z: 0 }
const SPAWN = 1.5

/** Light the Way (Rapier): tap the gaps to lay bridges so the marbles (electricity) can reach the bulb. A gap breaks the loop. */
export default function Game() {
  const { t } = useTranslation()
  const [planks, setPlanks] = useState<boolean[]>(Array(GAPS).fill(false))
  const planksRef = useRef(planks)
  const balls = useRef<(RapierRigidBody | null)[]>([])
  const live = useRef<boolean[]>(Array(POOL).fill(false))
  const spawnT = useRef(SPAWN)
  const arrived = useRef(0)
  const bulb = useRef<MeshBasicMaterial>(null)
  const done = useRef(false)

  const report = () =>
    useStore.getState().setStatus(
      t('game.power.status', {
        n: arrived.current,
        goal: GOAL,
        b: planksRef.current.filter(Boolean).length,
        gaps: GAPS,
      }),
      arrived.current / GOAL,
    )
  const flip = (i: number) => {
    blip(500, 0.05)
    planksRef.current = toggle(planksRef.current, i)
    setPlanks(planksRef.current)
    report()
  }
  useEffect(() => {
    report()
    return useStore.subscribe((s, p) => {
      if (s.assist === p.assist) return
      const i = firstMissing(planksRef.current)
      if (i >= 0) flip(i)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const park = (i: number) => {
    const b = balls.current[i]
    live.current[i] = false
    b?.setTranslation({ x: 0, y: -30 - i, z: 0 }, true)
    b?.setLinvel(ZERO, true)
    b?.setGravityScale(0, true)
  }
  useFrame((_, dt) => {
    if (done.current) return
    spawnT.current += dt
    if (spawnT.current >= SPAWN) {
      const i = live.current.indexOf(false)
      const b = i >= 0 ? balls.current[i] : null
      if (b) {
        spawnT.current = 0
        live.current[i] = true
        b.setTranslation({ x: -3.9, y: lineY(-3.9) + 0.55, z: 0 }, true)
        b.setLinvel(ZERO, true)
        b.setAngvel(ZERO, true)
        b.setGravityScale(1, true)
      }
    }
    for (let i = 0; i < POOL; i++) {
      const b = balls.current[i]
      if (!live.current[i] || !b) continue
      const p = b.translation()
      if (p.x > 3.8 && p.y > lineY(p.x) - 0.6) {
        arrived.current++
        park(i)
        blip(880, 0.1)
        report()
      } else if (p.y < lineY(p.x) - 1.6) park(i) // fell through a gap
    }
    bulb.current?.color.set(arrived.current >= GOAL ? '#fff3a0' : '#5a5a4a')
    if (arrived.current >= GOAL) {
      done.current = true
      finish()
    }
  })

  const slabs: ReactNode[] = [
    ...PLATFORMS.map(([a, b], i) => ({ key: `p${i}`, x: (a + b) / 2, len: b - a, c: 's' as const })),
    ...GAP_X.flatMap(([a, b], i) =>
      planks[i] ? [{ key: `b${i}`, x: (a + b) / 2, len: b - a + 0.2, c: 'o' as const }] : [],
    ),
  ].map((s) => (
    <RigidBody
      key={s.key}
      type="fixed"
      position={[s.x, lineY(s.x) - 0.08, 0]}
      rotation={[0, 0, -TILT]}
      colliders="cuboid"
      friction={1}
    >
      <Block c={s.c} size={[s.len, 0.16, 1.2]} />
    </RigidBody>
  ))

  return (
    <Physics gravity={[0, -9.81, 0]}>
      {slabs}
      {Array.from({ length: POOL }, (_, i) => (
        <RigidBody
          key={i}
          ref={(b) => void (balls.current[i] = b)}
          position={[0, -30 - i, 0]}
          gravityScale={0}
          colliders="ball"
          friction={1}
          restitution={0.05}
          enabledTranslations={[true, true, false]}
          enabledRotations={[false, false, true]}
        >
          <mesh castShadow>
            <sphereGeometry args={[0.18, 10, 10]} />
            <PropMat color="#6ea8ff" />
          </mesh>
        </RigidBody>
      ))}
      {/* tap a gap to lay or lift its bridge: a thin ghost plank shows where, a larger invisible box is the tap target */}
      {GAP_X.map(([a, b], i) => {
        const x = (a + b) / 2
        return (
          <group key={i} position={[x, lineY(x) - 0.08, 0]} rotation={[0, 0, -TILT]}>
            {!planks[i] && (
              <mesh>
                <boxGeometry args={[b - a, 0.16, 1.2]} />
                <meshBasicMaterial color="#ffb703" transparent opacity={0.55} depthWrite={false} />
              </mesh>
            )}
            <mesh
              onClick={() => flip(i)}
              onPointerOver={() => (document.body.style.cursor = 'pointer')}
              onPointerOut={() => (document.body.style.cursor = '')}
            >
              <boxGeometry args={[b - a + 0.3, 1.4, 1.4]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        )
      })}
      <Block c="g" size={[0.7, 0.7, 0.7]} position={[-4.2, lineY(-4.2) + 0.9, 0]} />
      <mesh position={[4.3, lineY(4.3) + 0.55, 0]}>
        <sphereGeometry args={[0.45, 10, 10]} />
        <meshBasicMaterial ref={bulb} color="#5a5a4a" />
      </mesh>
      <Block c="d" size={[11, 0.3, 3]} position={[0, -2.2, 0]} />
    </Physics>
  )
}
