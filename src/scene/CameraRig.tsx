import { useEffect, useRef } from 'react'
import { CameraControls } from '@react-three/drei'
import type CameraControlsImpl from 'camera-controls'
import { PARTS } from '../voxel/models/parts'
import { S } from './Part'
import { useStore, type PartId } from '../state/store'
import { gameCamera } from '../games/cams'

const HOME = { pos: [0, 8.4, 7], look: [0, 0.2, 0] } as const

/** Orbit / zoom camera. Picking a part flies in (smooth setLookAt); going back flies home. */
export function CameraRig({ still }: { still: boolean }) {
  const ref = useRef<CameraControlsImpl>(null)
  useEffect(() => {
    const fly = () => {
      const c = ref.current
      if (!c) return
      const { view } = useStore.getState()
      const animate = !still
      const { phase } = useStore.getState()
      const playing = view !== 'board' && phase !== 'learn'
      c.maxDistance = playing ? 50 : 13
      if (playing) {
        const g = gameCamera(view as PartId, innerWidth / innerHeight)
        void c.setLookAt(...g.pos, ...g.look, animate)
        void c.setFocalOffset(0, 0, 0, animate)
        return
      }
      if (view === 'board') {
        void c.setLookAt(...HOME.pos, ...HOME.look, animate)
        void c.setFocalOffset(0, 0, 0, animate)
        return
      }
      const m = PARTS[view]
      const t = m.focus.map((v) => v * S) as [number, number, number]
      const d = m.radius * S * 3.2
      void c.setLookAt(t[0] + d * 0.05, t[1] + d * 0.62, t[2] + d * 1, t[0], t[1], t[2], animate)
      // Leave room for the panel: shift the subject left on wide screens, up on tall ones.
      const wide = innerWidth / innerHeight > 1.1
      void c.setFocalOffset(wide ? d * 0.32 : 0, wide ? 0 : -d * 0.3, 0, animate)
    }
    fly()
    addEventListener('resize', fly)
    const off = useStore.subscribe((s, prev) => (s.view !== prev.view || s.phase !== prev.phase) && fly())
    return () => {
      removeEventListener('resize', fly)
      off()
    }
  }, [still])
  return (
    <CameraControls
      ref={ref}
      makeDefault
      minDistance={1.8}
      maxDistance={13}
      minPolarAngle={0.25}
      maxPolarAngle={1.45}
      smoothTime={0.28}
      draggingSmoothTime={0.12}
      dollySpeed={0.7}
      onStart={() => useStore.getState().touch()}
    />
  )
}
