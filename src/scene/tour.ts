import { Vector3 } from 'three'
import type { PartId } from '../state/store'

/** Where the tour's glowing packet is right now (world space); the camera rig follows it. */
export const packetWorld = new Vector3()

/** Where the data packet stops on the "Follow the data" tour. Board voxel coordinates: x, height, z. */
export const STOPS: { id: PartId; p: [number, number, number]; cam: [number, number, number] }[] = [
  { id: 'network', p: [51.5, 7, 34.5], cam: [1.2, 3.6, 3.4] },
  { id: 'storage', p: [8, 6, 12.5], cam: [2.2, 4.2, -0.2] },
  { id: 'ram', p: [45.5, 15, 16], cam: [-1.8, 3.6, 3.2] },
  { id: 'cpu', p: [28, 9, 18], cam: [0.8, 3.8, 3.4] },
  { id: 'gpu', p: [26, 14, 34], cam: [0.6, 3.4, 3.8] },
]
/** Seconds per stop, of which the first TRAVEL are spent moving there. */
export const STEP_S = 4.6
export const TRAVEL_S = 1.7
export const TOTAL_S = STOPS.length * STEP_S

const ease = (t: number) => t * t * (3 - 2 * t)

/** Packet position (board voxels) and stop index `elapsed` seconds into the tour. */
export function tourAt(elapsed: number): { step: number; p: [number, number, number]; moving: boolean } {
  const step = Math.min(STOPS.length - 1, Math.max(0, Math.floor(elapsed / STEP_S)))
  const local = elapsed - step * STEP_S
  if (step === 0 || local >= TRAVEL_S) return { step, p: STOPS[step].p, moving: false }
  const a = STOPS[step - 1].p
  const b = STOPS[step].p
  const t = ease(local / TRAVEL_S)
  return {
    step,
    p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * 4, a[2] + (b[2] - a[2]) * t],
    moving: true,
  }
}
