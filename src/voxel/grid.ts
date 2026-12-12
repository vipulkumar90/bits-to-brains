/** A sparse 3D grid of coloured cubes. One letter = one colour (see colors.ts). y is up. */
import { FONT } from '../pixel/draw'

export class VoxelGrid {
  cells = new Map<string, string>()
  private key = (x: number, y: number, z: number) => `${x},${y},${z}`
  set(x: number, y: number, z: number, c: string) {
    if (c === '.') this.cells.delete(this.key(x, y, z))
    else this.cells.set(this.key(x, y, z), c)
    return this
  }
  get = (x: number, y: number, z: number) => this.cells.get(this.key(x, y, z))
  /** Solid box with its min corner at x,y,z. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, c: string) {
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) this.set(x + i, y + j, z + k, c)
    return this
  }
  /** Flat disc (cylinder) of radius r centred at cx,cz, from y to y+h. */
  disc(cx: number, cz: number, y: number, h: number, r: number, c: string) {
    for (let i = -r; i <= r; i++)
      for (let k = -r; k <= r; k++)
        if (i * i + k * k <= r * r + r * 0.6) for (let j = 0; j < h; j++) this.set(cx + i, y + j, cz + k, c)
    return this
  }
  /** Same font lying flat on the x/z plane at height y (silkscreen: reads left to right from the +z side). */
  flat(x: number, y: number, z: number, s: string, c: string) {
    ;[...s].forEach((ch, n) =>
      (FONT[ch] ?? FONT[' ']).forEach((bits, row) => {
        for (let i = 0; i < 3; i++) if (bits & (4 >> i)) this.set(x + n * 4 + i, y, z + row, c)
      }),
    )
    return this
  }
  /** 3x5 pixel text standing upright on the x/y plane at depth z (reads left to right when seen from +z). */
  text(x: number, y: number, z: number, s: string, c: string) {
    ;[...s].forEach((ch, n) =>
      (FONT[ch] ?? FONT[' ']).forEach((bits, row) => {
        for (let i = 0; i < 3; i++) if (bits & (4 >> i)) this.set(x + n * 4 + i, y + 4 - row, z, c)
      }),
    )
    return this
  }
}
