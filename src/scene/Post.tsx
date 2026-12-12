import {
  Bloom,
  EffectComposer,
  HueSaturation,
  Outline,
  Pixelation,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing'
import { InkEdges } from './InkEdges'
import { ToneMappingMode } from 'postprocessing'
import { useThree } from '@react-three/fiber'
import { useStore } from '../state/store'

/**
 * The 8-bit look is mostly this stage: chunky pixels, glow on LEDs, an outline on the hovered part.
 * (A colour-depth reducer was tried and dropped: it crushed the dark palette colours to black.)
 */
export function Post({ dark }: { dark: boolean }) {
  const quality = useStore((s) => s.quality)
  const look = useStore((s) => s.look)
  const width = useThree((s) => s.size.width)
  const dpr = useThree((s) => s.viewport.dpr)
  // About 4 CSS px per "big pixel" (3 on phones) whatever the device pixel ratio.
  const granularity = Math.max(2, Math.round((width < 520 ? 3 : 4) * dpr))
  if (look === 'anime') {
    // Cel look: pink hover glow, ink line art from the depth buffer, a dreamy wide bloom and a little extra colour.
    return (
      <EffectComposer key="anime" multisampling={quality === 'low' ? 0 : 4} enableNormalPass={false}>
        <Outline blur edgeStrength={quality === 'low' ? 0 : 5} visibleEdgeColor={0xff5fb0} hiddenEdgeColor={0xff5fb0} />
        <InkEdges ink={dark ? '#0d0620' : '#2a1448'} />
        <Bloom
          mipmapBlur
          intensity={quality === 'low' ? 0 : 0.85}
          luminanceThreshold={0.85}
          luminanceSmoothing={0.3}
          radius={0.9}
        />
        <HueSaturation saturation={0.06} />
        <Vignette offset={0.35} darkness={dark ? 0.5 : 0.15} />
      </EffectComposer>
    )
  }
  if (look === 'real') {
    // Sharp, modern look: real MSAA, filmic tone mapping, a gentle bloom on the LEDs, no pixelation.
    return (
      <EffectComposer key="real" multisampling={quality === 'low' ? 0 : 4} enableNormalPass={false}>
        <Outline
          blur
          edgeStrength={quality === 'low' ? 0 : 3.5}
          visibleEdgeColor={0x5df2a6}
          hiddenEdgeColor={0x5df2a6}
        />
        <Bloom
          mipmapBlur
          intensity={quality === 'low' ? 0 : dark ? 0.7 : 0.35}
          luminanceThreshold={1}
          luminanceSmoothing={0.15}
          radius={0.7}
        />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.3} darkness={dark ? 0.55 : 0.2} />
      </EffectComposer>
    )
  }
  return (
    <EffectComposer key="pixel" multisampling={0} enableNormalPass={false}>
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
