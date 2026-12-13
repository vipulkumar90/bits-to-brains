import { useEffect, useMemo } from 'react'
import {
  BufferGeometry,
  Color,
  DataTexture,
  Float32BufferAttribute,
  MeshStandardMaterial,
  NearestFilter,
  RedFormat,
} from 'three'
import type { ThreeElements } from '@react-three/fiber'
import type { VoxelGrid } from './grid'
import { meshVoxels, type MeshData } from './mesh'
import { useStore } from '../state/store'
import { useEquip } from '../game/progress'
import { PCB_TINT } from '../game/rewards'

// 3-step toon ramp, nearest-filtered: lighting becomes 3 flat bands, like old console shading.
const ramp = new DataTexture(new Uint8Array([110, 190, 255]), 3, 1, RedFormat)
// Anime: just two bands, a soft shadow and a bright lit side, like cel animation.
const ramp2 = new DataTexture(new Uint8Array([170, 255]), 2, 1, RedFormat)
for (const r of [ramp, ramp2]) {
  r.minFilter = r.magFilter = NearestFilter
  r.needsUpdate = true
}
// Colours above 1 are "HDR": with tone mapping off, the bloom pass makes them glow.
const GLOW_TINT = new Color(2.6, 2.6, 2.6)

/** PBR material whose metalness/roughness come from the per-vertex `surf` attribute (gold pins, brushed lids, glossy plastic). */
const realMaterial = new MeshStandardMaterial({ vertexColors: true, envMapIntensity: 1.1 })
realMaterial.onBeforeCompile = (sh) => {
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec2 surf;\nvarying vec2 vSurf;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurf = surf;')
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec2 vSurf;')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vSurf.y;')
    .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurf.x;')
}

function toGeometry(m: MeshData) {
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(m.positions, 3))
  g.setAttribute('normal', new Float32BufferAttribute(m.normals, 3))
  g.setAttribute('color', new Float32BufferAttribute(m.colors, 3))
  g.setAttribute('surf', new Float32BufferAttribute(m.surf, 2))
  g.setIndex(m.indices)
  return g
}

/** Renders a VoxelGrid as two merged meshes (lit solid + glowing). Unit = 1 voxel; scale the parent. */
export function VoxelMesh({
  grid,
  shadows = true,
  ...rest
}: { grid: VoxelGrid; shadows?: boolean } & ThreeElements['group']) {
  const look = useStore((s) => s.look)
  const { pcb } = useEquip()
  const geo = useMemo(() => {
    const m = meshVoxels(grid, look, PCB_TINT[pcb])
    return { solid: toGeometry(m.solid), glow: m.glow.indices.length ? toGeometry(m.glow) : null }
  }, [grid, look, pcb])
  // Free GPU memory when the model goes away (geometry is ours, not R3F's).
  useEffect(() => () => (geo.solid.dispose(), geo.glow?.dispose()), [geo])
  return (
    <group {...rest}>
      <mesh geometry={geo.solid} castShadow={shadows} receiveShadow={shadows}>
        {look === 'real' ? (
          <primitive object={realMaterial} attach="material" />
        ) : (
          <meshToonMaterial vertexColors gradientMap={look === 'anime' ? ramp2 : ramp} />
        )}
      </mesh>
      {geo.glow && (
        <mesh geometry={geo.glow}>
          <meshBasicMaterial vertexColors color={GLOW_TINT} toneMapped={false} />
        </mesh>
      )}
    </group>
  )
}
