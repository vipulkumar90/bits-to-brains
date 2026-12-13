/** Single app state. 3D code reads it with useStore.getState() inside useFrame (never React state in the render loop). */
import { create } from 'zustand'
import i18n from '../i18n'
import type { Reward } from '../game/rewards'

export const PART_IDS = ['cpu', 'ram', 'storage', 'gpu', 'power', 'fan', 'network', 'software'] as const
export type PartId = (typeof PART_IDS)[number]
export type View = 'board' | PartId
/** learn = the part is expanded and explained; play = its game runs; win = result card. */
export type Phase = 'learn' | 'play' | 'win'
export interface Action {
  label: string
  disabled?: boolean
  run: () => void
}
export type Quality = 'high' | 'med' | 'low'
/** pixel = 8-bit toon voxels; real = polished PBR hardware; anime = pastel cel-shading with ink lines. */
export type Look = 'pixel' | 'real' | 'anime'
export const LOOKS: Look[] = ['pixel', 'real', 'anime']
export const LOOK_KEY = 'b2b-look'

const savedLook = (): Look => {
  try {
    const q = new URLSearchParams(location.search).get('look') ?? localStorage.getItem(LOOK_KEY)
    return LOOKS.find((l) => l === q) ?? 'pixel'
  } catch {
    return 'pixel'
  }
}

export const isPartId = (s: string): s is PartId => (PART_IDS as readonly string[]).includes(s)

interface State {
  view: View
  phase: Phase
  hovered: PartId | null
  /** Quality tier chosen by the PerformanceMonitor (drives pixelation, bloom, physics caps). */
  quality: Quality
  /** Art style of the 3D parts (saved in localStorage). */
  look: Look
  setLook: (l: Look) => void
  /** performance.now() of the last drag/zoom, so the turntable can wait before spinning again. */
  lastInteract: number
  /** Bumped by the "I'm stuck" button; each game reacts by helping (or solving a step). */
  assist: number
  /** Bumped to restart the running game from scratch. */
  round: number
  /** One line + 0..1 progress the running game reports for the HUD (and screen readers). */
  status: { text: string; progress: number }
  /** A game's current main button (hire, pull the plug, more painters), shown in the HUD so it works on phones. */
  action: Action | null
  setAction: (a: Action | null) => void
  /** A short line from Bitsy on the home screen (an easter egg or a tour caption); null = show the normal hint. */
  quip: string | null
  /** Say a translated line; it clears itself after ms (0 = stays until replaced). */
  say: (key: string, ms?: number) => void
  /** Bitsy's pop-up explanation for the thing the player just tapped (key into `explain.*`; n re-triggers it). */
  explain: { key: string; n: number } | null
  explainThis: (key: string) => void
  dismissExplain: () => void
  /** Rewards panel open? */
  rewardsOpen: boolean
  setRewardsOpen: (o: boolean) => void
  /** The reward just earned by the star from the game that was just won (shown on the result card). */
  unlock: Reward | null
  /** "Inside the Brain" lab open (only on the CPU view). */
  lab: boolean
  setLab: (o: boolean) => void
  /** Data tour: -1 = off, otherwise the index of the current stop. */
  tour: number
  tourT0: number
  startTour: () => void
  stopTour: () => void
  /** The part last clicked and when (performance.now()); parts and effects react to it for a moment. */
  poke: { id: PartId; at: number } | null
  select: (v: View) => void
  bumpAssist: () => void
  restart: () => void
  setStatus: (text: string, progress: number) => void
  setPhase: (p: Phase) => void
  hover: (p: PartId | null) => void
  setQuality: (q: Quality) => void
  touch: () => void
}

let quipTimer: ReturnType<typeof setTimeout> | undefined
export const useStore = create<State>((set) => ({
  quip: null,
  say: (key, ms = 3500) => {
    clearTimeout(quipTimer)
    set({ quip: i18n.t(key) })
    if (ms) quipTimer = setTimeout(() => set({ quip: null }), ms)
  },
  explain: null,
  explainThis: (key) => set((s) => ({ explain: { key, n: (s.explain?.n ?? 0) + 1 } })),
  dismissExplain: () => set({ explain: null }),
  rewardsOpen: false,
  setRewardsOpen: (rewardsOpen) => set({ rewardsOpen }),
  unlock: null,
  lab: false,
  setLab: (lab) => set({ lab }),
  tour: -1,
  tourT0: 0,
  startTour: () => {
    clearTimeout(quipTimer)
    set({ tour: 0, tourT0: performance.now(), quip: null, lastInteract: performance.now() })
  },
  stopTour: () => {
    clearTimeout(quipTimer)
    set({ tour: -1, quip: null, hovered: null })
  },
  poke: null,
  view: 'board',
  phase: 'learn',
  hovered: null,
  quality: 'high',
  look: savedLook(),
  setLook: (look) => {
    try {
      localStorage.setItem(LOOK_KEY, look)
    } catch {
      /* private mode: applies for this visit only */
    }
    set({ look })
  },
  lastInteract: 0,
  assist: 0,
  round: 0,
  status: { text: '', progress: 0 },
  action: null,
  setAction: (action) => set({ action }),
  select: (view) =>
    set({ view, phase: 'learn', hovered: null, action: null, tour: -1, quip: null, unlock: null, lab: false }),
  bumpAssist: () => set((s) => ({ assist: s.assist + 1 })),
  restart: () =>
    set((s) => ({
      round: s.round + 1,
      phase: 'play',
      assist: 0,
      status: { text: '', progress: 0 },
      action: null,
      unlock: null,
    })),
  setStatus: (text, progress) => set({ status: { text, progress } }),
  setPhase: (phase) => set({ phase, action: null }),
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

/** Seconds since the page loaded: drives the power-up sequence. */
const BOOT_T0 = performance.now()
export const bootTime = () => (performance.now() - BOOT_T0) / 1000
/** Ramps 0 -> 1 between `delay` and `delay + dur` seconds after load (1 straight away under reduced motion). */
export const bootLevel = (delay: number, dur: number, still = false) =>
  still ? 1 : Math.min(1, Math.max(0, (bootTime() - delay) / dur))
