/** Paint Rain rules: a pixel-heart mural; each painter paints one free square per cooldown. More painters = faster. */
export const HEART = ['.##..##.', '########', '########', '.######.', '..####..', '...##...']
export interface Cell {
  col: number
  row: number
}
export const CELLS: Cell[] = HEART.flatMap((line, row) =>
  [...line].flatMap((ch, col) => (ch === '#' ? [{ col, row }] : [])),
)
export const MAX_PAINTERS = 16
export const COOLDOWN = 1.4
export const morePainters = (n: number) => Math.min(MAX_PAINTERS, n * 2)
/** The next square nobody has painted or is already painting; -1 when none. */
export const pickTarget = (painted: boolean[], inflight: boolean[]) => painted.findIndex((p, i) => !p && !inflight[i])
export const allPainted = (painted: boolean[]) => painted.length > 0 && painted.every(Boolean)
