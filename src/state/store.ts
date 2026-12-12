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
  /** Bumped by the "I'm stuck" button; each game reacts by helping (or solving a step). */
  assist: number
  /** Bumped to restart the running game from scratch. */
  round: number
  /** One line + 0..1 progress the running game reports for the HUD (and screen readers). */
  status: { text: string; progress: number }
  select: (v: View) => void
  bumpAssist: () => void
  restart: () => void
  setStatus: (text: string, progress: number) => void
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
  assist: 0,
  round: 0,
  status: { text: '', progress: 0 },
  select: (view) => set({ view, phase: 'learn', hovered: null }),
  bumpAssist: () => set((s) => ({ assist: s.assist + 1 })),
  restart: () => set((s) => ({ round: s.round + 1, phase: 'play', assist: 0, status: { text: '', progress: 0 } })),
  setStatus: (text, progress) => set({ status: { text, progress } }),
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
