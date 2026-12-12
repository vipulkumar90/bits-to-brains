import { useMemo } from 'react'
import { Sparkles } from '@react-three/drei'
import { Color, ShaderMaterial, BackSide } from 'three'

/** Anime backdrop: a soft three-stop sky gradient on a huge inside-out sphere, plus drifting sparkles. */
export function AnimeSky({ dark, still }: { dark: boolean; still: boolean }) {
  const mat = useMemo(() => {
    const [top, mid, low] = dark ? ['#1b1245', '#5a2a86', '#c8509a'] : ['#7cc4ff', '#c9b6ff', '#ffd1e8']
    return new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      fog: false,
      toneMapped: false,
      uniforms: { top: { value: new Color(top) }, mid: { value: new Color(mid) }, low: { value: new Color(low) } },
      vertexShader:
        'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader:
        'uniform vec3 top; uniform vec3 mid; uniform vec3 low; varying float h; void main(){ vec3 c = mix(low, mid, smoothstep(-0.15, 0.25, h)); c = mix(c, top, smoothstep(0.2, 0.85, h)); gl_FragColor = vec4(c, 1.0); }',
    })
  }, [dark])
  return (
    <>
      <mesh material={mat} renderOrder={-10}>
        <sphereGeometry args={[90, 24, 16]} />
      </mesh>
      <Sparkles
        count={70}
        scale={[16, 7, 16]}
        position={[0, 3, 0]}
        size={6}
        speed={still ? 0 : 0.35}
        color={dark ? '#ffd6f2' : '#ffffff'}
        opacity={0.9}
      />
    </>
  )
}
