import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { VoxelMesh } from '../voxel/Voxels'
import { PARTS, boardSubs } from '../voxel/models/parts'
import { Part, S } from './Part'
import { useStore } from '../state/store'

const TAU = Math.PI * 2

/** The turntable: platform, green board and the eight parts. Spins slowly until you touch it or pick a part. */
export function Board({ still }: { still: boolean }) {
  const turn = useRef<Group>(null)
  const subs = useMemo(() => boardSubs(), [])
  useFrame((_, dt) => {
    const g = turn.current
    if (!g) return
    const st = useStore.getState()
    const idle = performance.now() - st.lastInteract > 4000
    if (st.view === 'board' && !still && idle) g.rotation.y += dt * 0.18
    else if (st.view !== 'board') {
      // Ease back to the front so the camera presets always see the part from the same side (shortest way round).
      const diff = ((((0 - g.rotation.y) % TAU) + TAU * 1.5) % TAU) - Math.PI
      g.rotation.y += diff * (1 - Math.exp(-4 * dt))
    }
  })
  return (
    <group ref={turn}>
      {subs.map((s) => (
        <VoxelMesh key={s.id} grid={s.grid} scale={S} position={[s.pos[0] * S, s.pos[1] * S, s.pos[2] * S]} />
      ))}
      {Object.values(PARTS).map((m) => (
        <Part key={m.id} model={m} still={still} />
      ))}
    </group>
  )
}
