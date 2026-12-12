import type { PartId } from '../../state/store'
import type { VoxelGrid } from '../grid'

type V3 = [number, number, number]
/** One chunk of a part. Chunks fly apart in the "expanded" view so you can see what is inside. */
export interface Sub {
  id: string
  grid: VoxelGrid
  /** Min corner in board space (voxels; origin = board centre, y = 0 is the platform top). */
  pos: V3
  /** Offset it travels when the part is expanded. */
  explode: V3
  /** Continuous rotation about the chunk's centre (fans, blades). */
  spin?: { axis: 'x' | 'y' | 'z'; speed: number }
  /** Gentle floating (voxels of amplitude). */
  bob?: number
  /** Size in voxels, for centring spin/bob. */
  size: V3
}
export interface PartModel {
  id: PartId
  subs: Sub[]
  /** Centre of the part in board space, voxels. The camera flies here. */
  focus: V3
  /** Rough radius in voxels: how far the camera backs off. */
  radius: number
  /** Height of the floating pixel label above `focus`. */
  labelY: number
}
