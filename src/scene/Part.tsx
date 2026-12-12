import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Select } from '@react-three/postprocessing'
import type { Group } from 'three'
import { VoxelMesh } from '../voxel/Voxels'
import type { PartModel } from '../voxel/models/types'
import { bootLevel, useStore } from '../state/store'
import { sfx } from '../game/sfx'

export const S = 0.1 // world units per voxel

/**
 * One clickable part. When it is the selected view its chunks fly apart ("expanded view"); other parts sink a little
 * so the chosen one stands out. All motion is eased in useFrame from store values (no React state in the loop).
 */
export function Part({ model, still }: { model: PartModel; still: boolean }) {
  const root = useRef<Group>(null)
  const chunks = useRef<(Group | null)[]>([])
  const spinners = useRef<(Group | null)[]>([])
  const ease = useRef({ open: 0, sink: 0 })
  const hover = useStore((s) => s.hovered === model.id)
  const hoverOn = useStore.getState().hover

  const bases = useMemo(
    () =>
      model.subs.map((s) => ({
        cx: s.pos[0] + s.size[0] / 2,
        cy: s.pos[1] + s.size[1] / 2,
        cz: s.pos[2] + s.size[2] / 2,
      })),
    [model],
  )

  useFrame(({ clock }, dt) => {
    const st = useStore.getState()
    const open = st.view === model.id ? 1 : 0
    const sink = st.view !== 'board' && st.view !== model.id ? 1 : 0
    const k = 1 - Math.exp(-(still ? 60 : 5) * dt) // frame-rate independent easing
    ease.current.open += (open - ease.current.open) * k
    ease.current.sink += (sink - ease.current.sink) * k
    const t = clock.elapsedTime
    // A click makes the part boing (a damped squash) and any fans on it spin up for a moment.
    const pk = st.poke?.id === model.id ? st.poke : null
    const age = pk ? (performance.now() - pk.at) / 1000 : 9
    const boing = age < 0.7 && !still ? Math.sin(age * Math.PI * 5) * Math.exp(-age * 5) * 0.12 : 0
    const spinK = bootLevel(0.5, 2.4, still) ** 2 * (1 + (age < 4 && !still ? 5 * Math.exp(-age * 1.4) : 0))
    model.subs.forEach((s, i) => {
      const g = chunks.current[i]
      if (!g) return
      const b = bases[i]
      const e = ease.current.open
      const bob = s.bob && !still ? Math.sin(t * 1.8 + i) * s.bob : 0
      g.position.set(
        (b.cx + s.explode[0] * e) * S,
        (b.cy + s.explode[1] * e + bob - ease.current.sink * 1.5) * S,
        (b.cz + s.explode[2] * e) * S,
      )
      g.scale.setScalar(1 + boing)
      const sp = spinners.current[i]
      if (sp && s.spin && !still) sp.rotation[s.spin.axis] += dt * s.spin.speed * (0.4 + 0.6 * (1 - e * 0.3)) * spinK
    })
  })

  return (
    <Select enabled={hover}>
      <group
        ref={root}
        onPointerOver={(e) => {
          if (useStore.getState().phase === 'play') return
          e.stopPropagation()
          hoverOn(model.id)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          hoverOn(null)
          document.body.style.cursor = ''
        }}
        onClick={(e) => {
          if (useStore.getState().phase === 'play') return
          e.stopPropagation()
          const st = useStore.getState()
          if (st.poke && performance.now() - st.poke.at < 400) return // ignore a double click
          useStore.setState({ poke: { id: model.id, at: performance.now() } })
          sfx.boing()
          // Let the part boing for a beat, then open it.
          if (still) st.select(model.id)
          else setTimeout(() => useStore.getState().select(model.id), 300)
        }}
      >
        {model.subs.map((s, i) => (
          <group key={s.id} ref={(g) => void (chunks.current[i] = g)}>
            <group ref={(g) => void (spinners.current[i] = g)}>
              <VoxelMesh
                grid={s.grid}
                scale={S}
                position={[(-s.size[0] / 2) * S, (-s.size[1] / 2) * S, (-s.size[2] / 2) * S]}
              />
            </group>
          </group>
        ))}
      </group>
    </Select>
  )
}
