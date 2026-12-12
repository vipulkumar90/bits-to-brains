/** Crate Stack rules: crates dropped into the cabinet count once they are inside and have stopped moving. */
export const GOAL = 6
export const HALF_W = 1.3 // half width of the cabinet opening
export const HEIGHT = 3.4
export const isInside = (x: number, y: number, speed: number) =>
  Math.abs(x) < HALF_W && y > 0.2 && y < HEIGHT && speed < 0.4
export const clampX = (x: number) => Math.max(-4, Math.min(4, x))
