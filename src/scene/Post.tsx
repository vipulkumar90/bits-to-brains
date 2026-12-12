import { Bloom, EffectComposer, Outline, Pixelation, Vignette } from '@react-three/postprocessing'
import { useThree } from '@react-three/fiber'
import { useStore } from '../state/store'

/**
 * The 8-bit look is mostly this stage: chunky pixels, glow on LEDs, an outline on the hovered part.
 * (A colour-depth reducer was tried and dropped: it crushed the dark palette colours to black.)
 */
export function Post({ dark }: { dark: boolean }) {
  const quality = useStore((s) => s.quality)
  const width = useThree((s) => s.size.width)
  const dpr = useThree((s) => s.viewport.dpr)
  // About 4 CSS px per "big pixel" (3 on phones) whatever the device pixel ratio.
  const granularity = Math.max(2, Math.round((width < 520 ? 3 : 4) * dpr))
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Outline
        blur={false}
        edgeStrength={quality === 'low' ? 0 : 6}
        visibleEdgeColor={0x5df2a6}
        hiddenEdgeColor={0x5df2a6}
      />
      <Bloom
        mipmapBlur
        intensity={quality === 'low' ? 0 : dark ? 0.9 : 0.5}
        luminanceThreshold={1}
        luminanceSmoothing={0.2}
      />
      <Pixelation granularity={granularity} />
      <Vignette offset={0.3} darkness={dark ? 0.6 : 0.25} />
    </EffectComposer>
  )
}
