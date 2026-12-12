/** Tiny drawing helpers so sprites are composed in code instead of hand-typing big grids. */
export type Grid = string[][]

export const canvas = (w: number, h: number): Grid => Array.from({ length: h }, () => Array<string>(w).fill('.'))

export const put = (g: Grid, x: number, y: number, c: string) => {
  if (g[y] && x >= 0 && x < g[y].length) g[y][x] = c
}
export const rect = (g: Grid, x: number, y: number, w: number, h: number, c: string) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(g, x + i, y + j, c)
}
export const outline = (g: Grid, x: number, y: number, w: number, h: number, c: string) => {
  for (let i = 0; i < w; i++) {
    put(g, x + i, y, c)
    put(g, x + i, y + h - 1, c)
  }
  for (let j = 0; j < h; j++) {
    put(g, x, y + j, c)
    put(g, x + w - 1, y + j, c)
  }
}
/** Overlay another art block; '.' stays transparent. */
export const stamp = (g: Grid, x: number, y: number, rows: string[]) =>
  rows.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && put(g, x + i, y + j, c)))

export const toArt = (g: Grid): string[] => g.map((r) => r.join(''))

/** 3x5 pixel font: each glyph is 5 rows of 3 bits (bit 2 = left column). Enough for chip labels. */
export const FONT: Record<string, number[]> = {
  A: [2, 5, 7, 5, 5],
  B: [6, 5, 6, 5, 6],
  C: [3, 4, 4, 4, 3],
  D: [6, 5, 5, 5, 6],
  E: [7, 4, 6, 4, 7],
  F: [7, 4, 6, 4, 4],
  G: [3, 4, 5, 5, 3],
  H: [5, 5, 7, 5, 5],
  I: [7, 2, 2, 2, 7],
  J: [1, 1, 1, 5, 2],
  K: [5, 5, 6, 5, 5],
  L: [4, 4, 4, 4, 7],
  M: [5, 7, 7, 5, 5],
  N: [6, 5, 5, 5, 5],
  O: [2, 5, 5, 5, 2],
  P: [6, 5, 6, 4, 4],
  Q: [2, 5, 5, 3, 1],
  R: [6, 5, 6, 5, 5],
  S: [3, 4, 2, 1, 6],
  T: [7, 2, 2, 2, 2],
  U: [5, 5, 5, 5, 7],
  V: [5, 5, 5, 5, 2],
  W: [5, 5, 7, 7, 5],
  X: [5, 5, 2, 5, 5],
  Y: [5, 5, 2, 2, 2],
  Z: [7, 1, 2, 4, 7],
  '0': [7, 5, 5, 5, 7],
  '1': [2, 6, 2, 2, 7],
  '2': [6, 1, 2, 4, 7],
  '3': [6, 1, 2, 1, 6],
  '4': [5, 5, 7, 1, 1],
  '5': [7, 4, 6, 1, 6],
  '6': [3, 4, 7, 5, 7],
  '7': [7, 1, 2, 2, 2],
  '8': [7, 5, 7, 5, 7],
  '9': [7, 5, 7, 1, 6],
  '+': [0, 2, 7, 2, 0],
  '=': [0, 7, 0, 7, 0],
  x: [0, 5, 2, 5, 0],
  '-': [0, 0, 7, 0, 0],
  ' ': [0, 0, 0, 0, 0],
}

/** Width in pixels of a string in the 3x5 font (4px advance, no trailing gap). */
export const textWidth = (s: string) => Math.max(0, s.length * 4 - 1)

export const text = (g: Grid, x: number, y: number, s: string, c: string) =>
  [...s].forEach((ch, n) =>
    (FONT[ch] ?? FONT[' ']).forEach((bits, j) => {
      for (let i = 0; i < 3; i++) if (bits & (4 >> i)) put(g, x + n * 4 + i, y + j, c)
    }),
  )
