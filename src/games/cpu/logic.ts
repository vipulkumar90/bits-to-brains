/** Chef Rush rules (pure, no rendering). Orders arrive; each chef cooks one at a time; tapping cooks one instantly. */
export interface Chef {
  t: number
  queue: number
  served: number
  chefs: number
  spilled: number
  spawnAcc: number
  cookAcc: number
}
export const GOAL = 15 // dishes to serve
export const MAX_QUEUE = 8 // the counter overflows past this
export const MAX_CHEFS = 4
export const SPAWN_EVERY = 1.0 // seconds between new orders
export const COOK_TIME = 3.2 // seconds one chef needs per dish
export const HIRE_COST = 3 // dishes served that pay for one more chef

export const start = (): Chef => ({ t: 0, queue: 0, served: 0, chefs: 1, spilled: 0, spawnAcc: 0, cookAcc: 0 })
export const won = (s: Chef) => s.served >= GOAL
export const canHire = (s: Chef) => s.chefs < MAX_CHEFS && s.served >= HIRE_COST * s.chefs

/** Advances the kitchen by dt seconds. Returns a new state. */
export function step(s: Chef, dt: number): Chef {
  const n = { ...s, t: s.t + dt }
  n.spawnAcc += dt
  while (n.spawnAcc >= SPAWN_EVERY) {
    n.spawnAcc -= SPAWN_EVERY
    n.queue++
    if (n.queue > MAX_QUEUE) {
      n.queue = 0 // too many orders: the counter is wiped (friendly reset, not game over)
      n.spilled++
    }
  }
  n.cookAcc += dt * n.chefs
  while (n.cookAcc >= COOK_TIME && n.queue > 0) {
    n.cookAcc -= COOK_TIME
    n.queue--
    n.served++
  }
  if (n.queue === 0) n.cookAcc = Math.min(n.cookAcc, COOK_TIME) // idle chefs do not bank work
  return n
}

/** Player taps an order: cooks one instantly. */
export const tap = (s: Chef): Chef => (s.queue > 0 ? { ...s, queue: s.queue - 1, served: s.served + 1 } : s)
export const hire = (s: Chef): Chef => (canHire(s) ? { ...s, chefs: s.chefs + 1 } : s)
