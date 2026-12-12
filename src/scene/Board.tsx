import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { VoxelMesh } from '../voxel/Voxels'
import { PARTS, boardSubs } from '../voxel/models/parts'
import { Part, S } from './Part'
import { Alive } from './Alive'
import { useStore } from '../state/store'

const TAU = Math.PI * 2

/** The turntable: platform, green board and the eight parts. Spins slowly until you touch it or pick a part. */
export function Board({ still }: { still: boolean }) {
  const turn = useRef<Group>(null)
  const subs = useMemo(() => boardSubs(), [])
  const look = useStore((s) => s.look)
  const real = look === 'real'
  const smooth = look !== 'pixel'
  useFrame((_, dt) => {
    const g = turn.current
    if (!g) return
    const st = useStore.getState()
    const idle = performance.now() - st.lastInteract > 4000
    const touring = st.tour >= 0
    if (st.view === 'board' && !touring && !still && idle) g.rotation.y += dt * 0.18
    else if (st.view !== 'board' || touring) {
      // Ease back to the front so the camera presets always see the part from the same side (shortest way round).
      const diff = ((((0 - g.rotation.y) % TAU) + TAU * 1.5) % TAU) - Math.PI
      g.rotation.y += diff * (1 - Math.exp(-4 * dt))
    }
  })
  return (
    <group ref={turn}>
      {smooth && (
        // Real and anime looks: the turntable is a smooth machined disc instead of stair-stepped voxels.
        <group position={[0, -0.3, 0]}>
          <mesh castShadow receiveShadow position={[0, 0.15, 0]}>
            <cylinderGeometry args={[4.65, 4.65, 0.3, 96]} />
            {real ? (
              <meshStandardMaterial color="#252c29" metalness={0.9} roughness={0.32} />
            ) : (
              <meshToonMaterial color="#c9b6ff" />
            )}
          </mesh>
          <mesh position={[0, 0.305, 0]} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[4.0, 4.04, 128]} />
            <meshBasicMaterial color={real ? '#5df2a6' : '#ff7ac8'} toneMapped={false} />
          </mesh>
        </group>
      )}
      {subs.map((s) =>
        smooth && s.id === 'disc' ? null : (
          <VoxelMesh key={s.id} grid={s.grid} scale={S} position={[s.pos[0] * S, s.pos[1] * S, s.pos[2] * S]} />
        ),
      )}
      <Alive still={still} />
      {Object.values(PARTS).map((m) => (
        <Part key={m.id} model={m} still={still} />
      ))}
    </group>
  )
}
