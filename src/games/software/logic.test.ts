import { describe, expect, it } from 'vitest'
import { GOAL, RUN_TIME, safeApp, send, start, step, won } from './logic'

const withApps = () => {
  let c = start()
  for (let i = 0; i < 6; i++) c = step(c, 1.7)
  return c
}
describe('Traffic Cop', () => {
  it('apps arrive over time, capped', () => {
    const c = withApps()
    expect(c.waiting.length).toBeGreaterThan(0)
    expect(c.waiting.length).toBeLessThanOrEqual(4)
  })
  it('a free resource runs the app, a busy one clashes', () => {
    let c = {
      ...start(),
      waiting: [
        { id: 1, res: 0 },
        { id: 2, res: 0 },
      ],
      nextId: 3,
    }
    c = send(c, 1)
    expect(c.ran).toBe(1)
    expect(c.busy[0]).toBe(RUN_TIME)
    c = send(c, 2)
    expect(c.clashes).toBe(1)
    expect(c.ran).toBe(1)
  })
  it('resource frees up after RUN_TIME; safeApp skips busy ones', () => {
    let c = {
      ...start(),
      waiting: [
        { id: 1, res: 0 },
        { id: 2, res: 0 },
        { id: 3, res: 1 },
      ],
      nextId: 4,
    }
    c = send(c, 1)
    expect(safeApp(c)?.id).toBe(3)
    c = step({ ...c, spawnAcc: -99 }, RUN_TIME)
    expect(safeApp(c)?.id).toBe(2)
  })
  it('win after GOAL apps', () => {
    expect(won({ ...start(), ran: GOAL })).toBe(true)
  })
})
