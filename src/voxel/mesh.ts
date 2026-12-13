/** Turns a VoxelGrid into raw vertex arrays, emitting only faces that touch empty space (hidden faces are culled). */
import { Color, SRGBColorSpace } from 'three'
import type { VoxelGrid } from './grid'
import { GLOW, VOXEL_COLORS } from './colors'

export interface MeshData {
  positions: number[]
  normals: number[]
  colors: number[]
  indices: number[]
  /** [metalness, roughness] per vertex (used by the realistic material only). */
  surf: number[]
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
const empty = (): MeshData => ({ positions: [], normals: [], colors: [], indices: [], surf: [] })
const colour = new Color() // reused: no allocation per voxel

/** [metalness, roughness] per palette letter for the realistic look; anything else is glossy plastic. */
const SURF: Record<string, [number, number]> = {
  g: [0.85, 0.32], // brushed aluminium lids and heatsinks
  s: [0.9, 0.28], // steel
  y: [1, 0.22], // gold contacts
  C: [0.9, 0.3], // copper
  d: [0.55, 0.45],
  k: [0.1, 0.35], // black plastic
  B: [0, 0.42], // circuit-board solder mask
  v: [0, 0.42],
  w: [0, 0.55],
}
const PLASTIC: [number, number] = [0.05, 0.5]
/** Anime palette: lift and saturate every colour; blacks become dusty violet so nothing is a dead void. */
const hsl = { h: 0, s: 0, l: 0 }
function pastel(c: Color) {
  c.getHSL(hsl, SRGBColorSpace) // sRGB, so lightness matches what the eye sees
  if (hsl.l < 0.2) c.setHSL(0.72, 0.35, 0.3 + hsl.l, SRGBColorSpace)
  else c.setHSL(hsl.h, Math.min(1, hsl.s * 0.8 + 0.04), 0.34 + hsl.l * 0.5, SRGBColorSpace)
}
const AO_MIN = 0.3 // darkest corner in the realistic look

/** Classic voxel ambient occlusion for one face corner: 0 (tight crease) .. 3 (open). */
function cornerAo(grid: VoxelGrid, p: number[], n: number[], v: number[]) {
  const [u, w] = [0, 1, 2].filter((a) => n[a] === 0)
  const su = v[u] ? 1 : -1
  const sw = v[w] ? 1 : -1
  const at = (du: number, dw: number) => {
    const q = [p[0] + n[0], p[1] + n[1], p[2] + n[2]]
    q[u] += du
    q[w] += dw
    return grid.get(q[0], q[1], q[2]) ? 1 : 0
  }
  const a = at(su, 0)
  const b = at(0, sw)
  return a && b ? 0 : 3 - (a + b + at(su, sw))
}

/**
 * look 'pixel': flat baked shade per face (the toon material does the rest).
 * look 'real': neutral colours + per-corner ambient occlusion + a metal/rough pair per vertex for PBR.
 */
export function meshVoxels(
  grid: VoxelGrid,
  look: 'pixel' | 'real' | 'anime' = 'pixel',
  tint?: Record<string, string>, // optional per-letter colour overrides (board colour rewards)
): Meshed {
  const solid = empty()
  const glow = empty()
  let faces = 0
  const real = look === 'real'
  for (const [key, c] of grid.cells) {
    const [x, y, z] = key.split(',').map(Number)
    const isGlow = GLOW.has(c)
    const out = isGlow ? glow : solid
    colour.set(tint?.[c] ?? VOXEL_COLORS[c] ?? '#ff00ff') // magenta = unknown letter, easy to spot
    if (look === 'anime' && !isGlow) pastel(colour)
    const [metal, rough] = SURF[c] ?? PLASTIC
    for (const f of FACES) {
      if (grid.get(x + f.n[0], y + f.n[1], z + f.n[2])) continue
      const base = out.positions.length / 3
      const ao: number[] = []
      for (const v of f.v) {
        out.positions.push(x + v[0], y + v[1], z + v[2])
        out.normals.push(...f.n)
        const a = real && !isGlow ? cornerAo(grid, [x, y, z], f.n, v) : 3
        ao.push(a)
        const s = isGlow
          ? 1
          : real
            ? AO_MIN + (1 - AO_MIN) * (a / 3)
            : look === 'anime'
              ? 0.55 + 0.45 * f.shade
              : f.shade
        out.colors.push(colour.r * s, colour.g * s, colour.b * s)
        out.surf.push(metal, rough)
      }
      // Split the quad along the lighter diagonal so AO gradients do not show a seam.
      if (ao[0] + ao[2] < ao[1] + ao[3]) out.indices.push(base + 1, base + 2, base + 3, base + 1, base + 3, base)
      else out.indices.push(base, base + 1, base + 2, base, base + 2, base + 3)
      faces++
    }
  }
  return { solid, glow, faces }
}
