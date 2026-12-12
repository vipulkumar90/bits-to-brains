/** Single app state. 3D code reads it with useStore.getState() inside useFrame (never React state in the render loop). */
import { create } from 'zustand'

export const PART_IDS = ['cpu', 'ram', 'storage', 'gpu', 'power', 'fan', 'network', 'software'] as const
export type PartId = (typeof PART_IDS)[number]
export type View = 'board' | PartId
/** learn = the part is expanded and explained; play = its game runs; win = result card. */
export type Phase = 'learn' | 'play' | 'win'
export type Quality = 'high' | 'med' | 'low'

export const isPartId = (s: string): s is PartId => (PART_IDS as readonly string[]).includes(s)

interface State {
  view: View
  phase: Phase
  hovered: PartId | null
  /** Quality tier chosen by the PerformanceMonitor (drives pixelation, bloom, physics caps). */
  quality: Quality
  /** performance.now() of the last drag/zoom, so the turntable can wait before spinning again. */
  lastInteract: number
  select: (v: View) => void
  setPhase: (p: Phase) => void
  hover: (p: PartId | null) => void
  setQuality: (q: Quality) => void
  touch: () => void
}

export const useStore = create<State>((set) => ({
  view: 'board',
  phase: 'learn',
  hovered: null,
  quality: 'high',
  lastInteract: 0,
  select: (view) => set({ view, phase: 'learn', hovered: null }),
  setPhase: (phase) => set({ phase }),
  hover: (hovered) => set({ hovered }),
  setQuality: (quality) => set({ quality }),
  touch: () => set({ lastInteract: performance.now() }),
}))

/** Keeps the URL hash (#cpu) and the store in step so a part can be shared as a link. */
export function syncHash() {
  const fromHash = () => {
    const h = location.hash.replace(/^#\/?/, '')
    useStore.getState().select(isPartId(h) ? h : 'board')
  }
  fromHash()
  addEventListener('hashchange', fromHash)
  return useStore.subscribe((s, prev) => {
    if (s.view !== prev.view) {
      const want = s.view === 'board' ? '' : s.view
      if (location.hash.replace(/^#\/?/, '') !== want)
        history.replaceState(null, '', want ? `#${want}` : location.pathname + location.search)
    }
  })
}
