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
})
