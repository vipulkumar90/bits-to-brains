/** Keep Cool rules: the chip makes heat cubes. Too many near it and cooling progress drains; blow them away to fill the bar. */
export const GOAL = 10 // seconds of staying cool
export const HOT = 9 // cubes near the chip that count as too hot
export const nearChip = (x: number) => Math.abs(x) < 1.9
export const heat = (cubesNear: number) => Math.min(1, cubesNear / (HOT + 2))
export const stepCool = (progress: number, cubesNear: number, dt: number) =>
  cubesNear > HOT ? Math.max(0, progress - dt * 0.6) : Math.min(GOAL, progress + dt)
