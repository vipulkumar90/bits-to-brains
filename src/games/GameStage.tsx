import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react'
import { useStore, type PartId } from '../state/store'
import { Block } from '../scene/prim'
import { Confetti } from './Confetti'

const GAMES: Partial<Record<PartId, LazyExoticComponent<ComponentType>>> = {
  cpu: lazy(() => import('./cpu/Game')),
  ram: lazy(() => import('./ram/Game')),
  network: lazy(() => import('./network/Game')),
  storage: lazy(() => import('./storage/Game')),
  gpu: lazy(() => import('./gpu/Game')),
  power: lazy(() => import('./power/Game')),
  fan: lazy(() => import('./fan/Game')),
  software: lazy(() => import('./software/Game')),
}

/** Lives inside the Canvas while a game is on: the lazy game scene + confetti on win. Remounts on restart. */
export function GameStage() {
  const view = useStore((s) => s.view)
  const phase = useStore((s) => s.phase)
  const round = useStore((s) => s.round)
  if (view === 'board') return null
  const Game = GAMES[view]
  return (
    <group>
      <Suspense fallback={<Block c="d" size={[1, 1, 1]} />}>
        {Game && phase !== 'learn' && <Game key={round} />}
      </Suspense>
      {phase === 'win' && <Confetti />}
    </group>
  )
}
