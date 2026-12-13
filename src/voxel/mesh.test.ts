import { describe, expect, it } from 'vitest'
import { VoxelGrid } from './grid'
import { meshVoxels } from './mesh'

describe('meshVoxels', () => {
  it('one cube has 6 faces', () => expect(meshVoxels(new VoxelGrid().set(0, 0, 0, 'k')).faces).toBe(6))
  it('two touching cubes hide the shared faces (10)', () =>
    expect(meshVoxels(new VoxelGrid().box(0, 0, 0, 2, 1, 1, 'k')).faces).toBe(10))
  it('a 2x2x2 block shows only its outer 24 faces', () =>
    expect(meshVoxels(new VoxelGrid().box(0, 0, 0, 2, 2, 2, 'k')).faces).toBe(24))
  it('glow letters go to the glow mesh', () => {
    const m = meshVoxels(new VoxelGrid().set(0, 0, 0, 'G').set(2, 0, 0, 'k'))
    expect(m.glow.indices.length).toBe(36)
    expect(m.solid.indices.length).toBe(36)
  })
  it('index and vertex counts agree', () => {
    const m = meshVoxels(new VoxelGrid().box(0, 0, 0, 3, 3, 3, 'B')).solid
    expect(m.positions.length / 3).toBe((m.indices.length / 6) * 4)
  })
  it('real look darkens creases (AO) and gives every vertex a metal/rough pair', () => {
    const g = new VoxelGrid().box(0, 0, 0, 2, 1, 1, 'B').set(1, 1, 0, 'B') // a step: the inner corner is occluded
    const m = meshVoxels(g, 'real').solid
    const reds = m.colors.filter((_, i) => i % 3 === 0)
    expect(Math.min(...reds)).toBeLessThan(Math.max(...reds))
    expect(m.surf.length / 2).toBe(m.positions.length / 3)
  })
  it('anime look lifts dark colours (no black voxels)', () => {
    const m = meshVoxels(new VoxelGrid().set(0, 0, 0, 'k'), 'anime').solid
    expect(Math.min(...m.colors)).toBeGreaterThan(0.03) // linear values; the unmodified near-black is ~0.008
  })
  it('tint overrides a letter colour', () => {
    const a = meshVoxels(new VoxelGrid().set(0, 0, 0, 'B'), 'pixel').solid.colors
    const b = meshVoxels(new VoxelGrid().set(0, 0, 0, 'B'), 'pixel', { B: '#ff0000' }).solid.colors
    expect(b[0]).toBeGreaterThan(a[0])
    expect(b[1]).toBeLessThan(a[1])
  })
})
