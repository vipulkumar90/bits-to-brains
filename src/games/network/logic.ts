/** Packet Post rules: 4 photo pieces must reach the server. One of 3 roads is broken, and the break moves. */
export const ROADS = 3
export const PIECES = 4
export interface Net {
  delivered: boolean[]
  sent: number
  lost: number
}
export const start = (): Net => ({ delivered: Array(PIECES).fill(false), sent: 0, lost: 0 })
/** Which road is broken after `sent` parcels have gone out (deterministic, visible to the player). */
export const brokenRoad = (sent: number) => (sent * 2 + 1) % ROADS
export const nextPiece = (n: Net) => n.delivered.indexOf(false)
export const won = (n: Net) => n.delivered.every(Boolean)
/** Send the next missing piece down `road`. A broken road loses it. */
export function send(n: Net, road: number): { n: Net; ok: boolean } {
  const piece = nextPiece(n)
  if (piece < 0) return { n, ok: false }
  const ok = road !== brokenRoad(n.sent)
  const delivered = n.delivered.slice()
  if (ok) delivered[piece] = true
  return { n: { delivered, sent: n.sent + 1, lost: n.lost + (ok ? 0 : 1) }, ok }
}
/** A road that works right now (used by the assist button). */
export const goodRoad = (n: Net) => [0, 1, 2].find((r) => r !== brokenRoad(n.sent)) ?? 0
