import { awardStar, blip, getStars } from '../game/progress'
import { rewardAt } from '../game/rewards'
import { useStore } from '../state/store'

/** Called by a game when the player wins: saves the star, plays the jingle, shows the result card + confetti. */
export function finish() {
  const s = useStore.getState()
  if (s.view === 'board' || s.phase !== 'play') return
  const isNew = awardStar(s.view)
  useStore.setState({ unlock: isNew ? (rewardAt(getStars().length) ?? null) : null }) // first win of a part: tell them what it unlocked
  ;[523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.12), i * 110))
  s.setPhase('win')
  // Screen shake on a win (the CSS is switched off under prefers-reduced-motion).
  const root = document.getElementById('root')
  root?.classList.remove('shake')
  void root?.offsetWidth // restart the animation if it is still running
  root?.classList.add('shake')
  setTimeout(() => root?.classList.remove('shake'), 500)
}
