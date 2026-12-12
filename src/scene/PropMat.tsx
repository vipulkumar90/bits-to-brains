import { forwardRef } from 'react'
import type { Color, Material } from 'three'
import { useStore } from '../state/store'

/** Any prop material a game recolours at runtime (both looks expose .color). */
export type PropMaterial = Material & { color: Color }

/** Game-prop surface: flat toon in the pixel look, glossy PBR in the real look. Drop-in for <meshToonMaterial>. */
export const PropMat = forwardRef<PropMaterial, { color?: string }>(function PropMat({ color }, ref) {
  const real = useStore((s) => s.look === 'real')
  return real ? (
    <meshStandardMaterial ref={ref} color={color} metalness={0.15} roughness={0.38} />
  ) : (
    <meshToonMaterial ref={ref} color={color} />
  )
})
