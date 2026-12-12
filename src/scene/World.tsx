import { Suspense, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Selection } from '@react-three/postprocessing'
import { Board } from './Board'
import { CameraRig } from './CameraRig'
import { Post } from './Post'
import { GameStage } from '../games/GameStage'
import { useStore } from '../state/store'

/** The one pinned canvas. Everything 3D lives under here; HTML UI floats above it. */
export function World({ dark, still }: { dark: boolean; still: boolean }) {
  const setQuality = useStore((s) => s.setQuality)
  const real = useStore((s) => s.look === 'real')
  const playing = useStore((s) => s.view !== 'board' && s.phase !== 'learn')
  // Pause rendering while the tab is hidden (r3f-sandbox rule): saves battery.
  useEffect(() => {
    const v = () => document.documentElement.toggleAttribute('data-hidden', document.hidden)
    document.addEventListener('visibilitychange', v)
    return () => document.removeEventListener('visibilitychange', v)
  }, [])
  const bg = dark ? '#0b0f0e' : '#cfd8c0'
  return (
    <Canvas
      className="world"
      dpr={[1, 1.5]}
      shadows
      flat
      camera={{ position: [0, 8.4, 7], fov: 38, near: 0.1, far: 120 }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      aria-label="3D motherboard"
    >
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 30, 80]} />
      <PerformanceMonitor onDecline={() => setQuality('low')} onIncline={() => setQuality('high')} />
      <AdaptiveDpr pixelated />
      <hemisphereLight
        args={[dark ? '#bfd8ff' : '#ffffff', dark ? '#1a2a22' : '#9aa58c', real ? 0.04 : dark ? 0.55 : 0.7]}
      />
      {real && (
        // A tiny studio built from light panels (no HDR download): soft top box, green accent strip, warm rim.
        <Environment resolution={128} environmentIntensity={dark ? 0.45 : 0.6}>
          <Lightformer form="rect" intensity={5} position={[0, 6, 2]} scale={[10, 6, 1]} rotation-x={Math.PI / 2} />
          <Lightformer
            form="rect"
            intensity={2}
            color="#5df2a6"
            position={[-6, 2, 0]}
            scale={[8, 1.5, 1]}
            rotation-y={Math.PI / 2}
          />
          <Lightformer
            form="rect"
            intensity={2.5}
            color="#ffd9a8"
            position={[6, 3, -4]}
            scale={[6, 3, 1]}
            rotation-y={-Math.PI / 2}
          />
          <Lightformer form="ring" intensity={4} color="#ffffff" position={[0, 2, -8]} scale={6} />
        </Environment>
      )}
      <directionalLight
        position={[5, 9, 6]}
        intensity={real ? (dark ? 3 : 3.2) : dark ? 0.8 : 0.95}
        castShadow
        shadow-mapSize={real ? [2048, 2048] : [1024, 1024]}
        shadow-radius={real ? 4 : 1}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <pointLight position={[-4, 3, -3]} intensity={dark ? 8 : 0} color="#5df2a6" distance={9} />
      <Suspense fallback={null}>
        <Selection>
          <group visible={!playing}>
            <Board still={still} />
          </group>
          <GameStage />
          <Post dark={dark} />
        </Selection>
      </Suspense>
      <CameraRig still={still} />
    </Canvas>
  )
}
