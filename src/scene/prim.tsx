import type { ThreeElements } from '@react-three/fiber'
import { VOXEL_COLORS } from '../voxel/colors'
import { PropMat } from './PropMat'

type Key = keyof typeof VOXEL_COLORS

/** A flat-shaded palette block for game props (position/scale in world units). */
export function Block({
  c = 'g',
  size = [1, 1, 1],
  ...rest
}: { c?: Key; size?: [number, number, number] } & ThreeElements['mesh']) {
  return (
    <mesh castShadow receiveShadow {...rest}>
      <boxGeometry args={size} />
      <PropMat color={VOXEL_COLORS[c]} />
    </mesh>
  )
}
