/** Turns a VoxelGrid into raw vertex arrays, emitting only faces that touch empty space (hidden faces are culled). */
import { Color } from 'three'
import type { VoxelGrid } from './grid'
import { GLOW, VOXEL_COLORS } from './colors'

export interface MeshData {
  positions: number[]
  normals: number[]
  colors: number[]
  indices: number[]
}
export interface Meshed {
  solid: MeshData
  glow: MeshData
  faces: number
}

// For each face: neighbour offset, 4 corner offsets (counter-clockwise seen from outside), light multiplier (cheap baked shading).
const FACES: { n: [number, number, number]; v: number[][]; shade: number }[] = [
  {
    n: [1, 0, 0],
    v: [
      [1, 0, 1],
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
    ],
    shade: 0.86,
  },
  {
    n: [-1, 0, 0],
    v: [
      [0, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
    shade: 0.78,
  },
  {
    n: [0, 1, 0],
    v: [
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [0, 1, 0],
    ],
    shade: 1,
  },
  {
    n: [0, -1, 0],
    v: [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
    shade: 0.6,
  },
  {
    n: [0, 0, 1],
    v: [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
    shade: 0.92,
  },
  {
    n: [0, 0, -1],
    v: [
      [1, 0, 0],
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
    ],
    shade: 0.7,
  },
]
const empty = (): MeshData => ({ positions: [], normals: [], colors: [], indices: [] })
const colour = new Color() // reused: no allocation per voxel

export function meshVoxels(grid: VoxelGrid): Meshed {
  const solid = empty()
  const glow = empty()
  let faces = 0
  for (const [key, c] of grid.cells) {
    const [x, y, z] = key.split(',').map(Number)
    const out = GLOW.has(c) ? glow : solid
    colour.set(VOXEL_COLORS[c] ?? '#ff00ff') // magenta = unknown letter, easy to spot
    for (const f of FACES) {
      if (grid.get(x + f.n[0], y + f.n[1], z + f.n[2])) continue
      const base = out.positions.length / 3
      for (const v of f.v) {
        out.positions.push(x + v[0], y + v[1], z + v[2])
        out.normals.push(...f.n)
        const s = GLOW.has(c) ? 1 : f.shade
        out.colors.push(colour.r * s, colour.g * s, colour.b * s)
      }
      out.indices.push(base, base + 1, base + 2, base, base + 2, base + 3)
      faces++
    }
  }
  return { solid, glow, faces }
}
