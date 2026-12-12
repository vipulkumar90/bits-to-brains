import { useEffect, useMemo } from 'react'
import { BufferGeometry, Color, DataTexture, Float32BufferAttribute, NearestFilter, RedFormat } from 'three'
import type { ThreeElements } from '@react-three/fiber'
import type { VoxelGrid } from './grid'
import { meshVoxels, type MeshData } from './mesh'

// 3-step toon ramp, nearest-filtered: lighting becomes 3 flat bands, like old console shading.
const ramp = new DataTexture(new Uint8Array([110, 190, 255]), 3, 1, RedFormat)
ramp.minFilter = ramp.magFilter = NearestFilter
ramp.needsUpdate = true
// Colours above 1 are "HDR": with tone mapping off, the bloom pass makes them glow.
const GLOW_TINT = new Color(2.6, 2.6, 2.6)

function toGeometry(m: MeshData) {
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(m.positions, 3))
  g.setAttribute('normal', new Float32BufferAttribute(m.normals, 3))
  g.setAttribute('color', new Float32BufferAttribute(m.colors, 3))
  g.setIndex(m.indices)
  return g
}

/** Renders a VoxelGrid as two merged meshes (lit solid + glowing). Unit = 1 voxel; scale the parent. */
export function VoxelMesh({
  grid,
  shadows = true,
  ...rest
}: { grid: VoxelGrid; shadows?: boolean } & ThreeElements['group']) {
  const geo = useMemo(() => {
    const m = meshVoxels(grid)
    return { solid: toGeometry(m.solid), glow: m.glow.indices.length ? toGeometry(m.glow) : null }
  }, [grid])
  // Free GPU memory when the model goes away (geometry is ours, not R3F's).
  useEffect(() => () => (geo.solid.dispose(), geo.glow?.dispose()), [geo])
  return (
    <group {...rest}>
      <mesh geometry={geo.solid} castShadow={shadows} receiveShadow={shadows}>
        <meshToonMaterial vertexColors gradientMap={ramp} />
      </mesh>
      {geo.glow && (
        <mesh geometry={geo.glow}>
          <meshBasicMaterial vertexColors color={GLOW_TINT} toneMapped={false} />
        </mesh>
      )}
    </group>
  )
}
