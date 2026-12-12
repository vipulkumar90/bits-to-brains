/** Light the Way rules: marbles roll down a slope; every gap needs a bridge. The bulb lights after enough marbles arrive. */
export const GAPS = 4
export const GOAL = 3
export const TILT = 0.2 // radians
export const lineY = (x: number) => 1.5 - Math.tan(TILT) * x
export const PLATFORMS: [number, number][] = [
  [-4.0, -3.2],
  [-2.4, -1.2],
  [-0.4, 0.8],
  [1.6, 2.8],
  [3.6, 4.6],
]
export const GAP_X: [number, number][] = [
  [-3.2, -2.4],
  [-1.2, -0.4],
  [0.8, 1.6],
  [2.8, 3.6],
]
export const complete = (planks: boolean[]) => planks.length === GAPS && planks.every(Boolean)
export const toggle = (planks: boolean[], i: number) => planks.map((p, k) => (k === i ? !p : p))
/** First gap without a bridge (assist); -1 when the path is complete. */
export const firstMissing = (planks: boolean[]) => planks.indexOf(false)
