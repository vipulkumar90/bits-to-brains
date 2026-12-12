import { awardStar, blip } from '../game/progress'
import { useStore } from '../state/store'

/** Called by a game when the player wins: saves the star, plays the jingle, shows the result card + confetti. */
export function finish() {
  const s = useStore.getState()
  if (s.view === 'board' || s.phase !== 'play') return
  awardStar(s.view)
  ;[523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.12), i * 110))
  s.setPhase('win')
}
