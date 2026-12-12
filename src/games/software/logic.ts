/** Traffic Cop rules: apps want the screen, speaker or disk. Two apps cannot use one at once, so the cop sends them in turn. */
export const RES = 3
export const GOAL = 9 // apps to run
export const SPAWN_EVERY = 1.6
export const RUN_TIME = 3
export const MAX_WAIT = 4
export interface App {
  id: number
  res: number
}
export interface Cop {
  waiting: App[]
  busy: number[] // seconds left on each resource
  ran: number
  clashes: number
  spawnAcc: number
  nextId: number
}
export const start = (): Cop => ({ waiting: [], busy: [0, 0, 0], ran: 0, clashes: 0, spawnAcc: SPAWN_EVERY, nextId: 0 })
export const won = (c: Cop) => c.ran >= GOAL
export function step(c: Cop, dt: number): Cop {
  const n: Cop = { ...c, busy: c.busy.map((b) => Math.max(0, b - dt)), waiting: c.waiting, spawnAcc: c.spawnAcc + dt }
  if (n.spawnAcc >= SPAWN_EVERY && n.waiting.length < MAX_WAIT) {
    n.spawnAcc = 0
    n.waiting = [...n.waiting, { id: n.nextId, res: (n.nextId * 2 + (n.nextId >> 1)) % RES }]
    n.nextId++
  }
  return n
}
/** Send an app to its resource. If the resource is busy the apps clash: the new one crashes. */
export function send(c: Cop, id: number): Cop {
  const app = c.waiting.find((a) => a.id === id)
  if (!app) return c
  const waiting = c.waiting.filter((a) => a.id !== id)
  if (c.busy[app.res] > 0) return { ...c, waiting, clashes: c.clashes + 1 }
  const busy = c.busy.slice()
  busy[app.res] = RUN_TIME
  return { ...c, waiting, busy, ran: c.ran + 1 }
}
/** First waiting app whose resource is free (assist). */
export const safeApp = (c: Cop) => c.waiting.find((a) => c.busy[a.res] <= 0)
