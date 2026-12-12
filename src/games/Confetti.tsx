import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, InstancedMesh, Object3D } from 'three'
import { VOXEL_COLORS } from '../voxel/colors'

const N = 90
const tmp = new Object3D()
// Fixed pseudo-random sequence: looks random, keeps render pure.
const rnd = (i: number, k: number) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1

/** Voxel confetti burst: simple ballistic cubes in one InstancedMesh (no allocations per frame). */
export function Confetti() {
  const mesh = useRef<InstancedMesh>(null)
  const parts = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => ({
        v: [(rnd(i, 1) - 0.5) * 5, 5 + rnd(i, 2) * 4, (rnd(i, 3) - 0.5) * 4] as const,
        spin: rnd(i, 4) * 6,
        c: new Color(['#5df2a6', '#f2e27a', '#ff6b8a', '#6ea8ff', '#ff9d4a'][i % 5] ?? VOXEL_COLORS.g),
      })),
    [],
  )
  const t = useRef(0)
  useFrame((_, dt) => {
    const m = mesh.current
    if (!m) return
    t.current += dt
    const k = t.current
    parts.forEach((p, i) => {
      tmp.position.set(p.v[0] * k * 0.5, 1 + p.v[1] * k - 4.9 * k * k, p.v[2] * k * 0.5)
      tmp.rotation.set(k * p.spin, k * p.spin * 0.7, 0)
      tmp.scale.setScalar(k > 2.6 ? 0 : 0.14)
      tmp.updateMatrix()
      m.setMatrixAt(i, tmp.matrix)
      if (k < dt * 2) m.setColorAt(i, p.c)
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  })
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, N]} frustumCulled={false}>
      <boxGeometry />
      <meshBasicMaterial />
    </instancedMesh>
  )
}
