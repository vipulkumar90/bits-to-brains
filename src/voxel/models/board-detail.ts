/**
 * Circuit detail for the motherboard: trace buses, vias, silkscreen, connectors, chips, heatsinks and
 * scattered SMD parts. Board coordinates (x 0..55, z 0..39). The board surface layer is y = 2; parts sit from y = 3.
 * Anything placed through `place()` avoids the eight clickable parts and earlier components.
 */
import type { VoxelGrid } from '../grid'

type Rect = [x: number, z: number, w: number, d: number]
const TOP = 2

// Footprints that already belong to the clickable parts or to the base board (so details never collide with them).
const BASE: Rect[] = [
  [20, 10, 16, 16], // CPU socket
  [44, 8, 3, 17], // RAM slot 1
  [48, 8, 3, 17], // RAM slot 2
  [2, 10, 13, 5], // storage card
  [0, 13, 4, 10], // power connector
  [10, 29, 33, 10], // GPU card floats here
  [47, 33, 9, 3], // network card
  [8, 4, 2, 2],
  [12, 4, 2, 2],
  [16, 4, 2, 2],
  [46, 26, 2, 2],
  [50, 26, 2, 2],
  [46, 32, 2, 2],
  [2, 2, 2, 2],
  [53, 2, 2, 2],
  [2, 37, 2, 2],
  [53, 37, 2, 2],
  [29, 37, 17, 2], // status LEDs
]
const hit = (a: Rect, b: Rect) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]

export function detailBoard(b: VoxelGrid) {
  const taken: Rect[] = [...BASE]
  const free = (r: Rect, m = 0) => {
    const g: Rect = [r[0] - m, r[1] - m, r[2] + 2 * m, r[3] + 2 * m]
    return r[0] >= 1 && r[1] >= 0 && r[0] + r[2] <= 55 && r[1] + r[3] <= 39 && !taken.some((t) => hit(g, t))
  }
  /** Draw only if the spot is free, then reserve it. */
  const place = (r: Rect, draw: () => void, m = 0) => {
    if (!free(r, m)) return false
    taken.push(r)
    draw()
    return true
  }
  const trace = (x: number, z: number, w: number, d: number, c = 'C') => b.box(x, TOP, z, w, 1, d, c)
  const via = (x: number, z: number) => b.set(x, TOP, z, 'y')

  // --- Copper buses: parallel runs, each ending in a gold pad / via ---
  const busX = (x: number, z: number, len: number, n: number) => {
    for (let i = 0; i < n; i++) {
      trace(x, z + i * 2, len, 1)
      via(x, z + i * 2)
      via(x + len - 1, z + i * 2)
    }
  }
  const busZ = (x: number, z: number, len: number, n: number) => {
    for (let i = 0; i < n; i++) {
      trace(x + i * 2, z, 1, len)
      via(x + i * 2, z)
      via(x + i * 2, z + len - 1)
    }
  }
  busX(36, 10, 9, 8) // CPU to memory lanes
  busZ(22, 26, 4, 7) // CPU to graphics lanes
  busX(10, 22, 9, 3) // chipset to CPU
  busZ(24, 3, 7, 5) // CPU power feed from the back header
  // 45-degree style jogs: a stair of single voxels between two buses
  for (let i = 0; i < 6; i++) {
    trace(30 + i, 30 + (i >> 1), 1, 1)
    trace(4 + i, 24 + i, 1, 1)
  }

  // --- Silkscreen (white ink): outlines and labels printed on the board ---
  const ring = (x: number, z: number, w: number, d: number) => {
    for (let i = 0; i < w; i++) {
      if (i % 4 !== 3) b.set(x + i, TOP, z, 'q').set(x + i, TOP, z + d - 1, 'q')
    }
    for (let j = 0; j < d; j++) {
      if (j % 4 !== 3) b.set(x, TOP, z + j, 'q').set(x + w - 1, TOP, z + j, 'q')
    }
  }
  ring(18, 8, 20, 20) // CPU keep-out
  ring(43, 7, 9, 19) // memory slots
  b.flat(20, TOP, 28, 'CPU', 'q')
  b.flat(2, TOP, 19, 'PWR', 'q')
  b.flat(14, TOP, 6, 'USB', 'q')

  // --- Back-edge I/O panel: ports carved into metal housings ---
  const port = (x: number, w: number, h: number, hood: string, tongue: string, d = 4) =>
    place([x, 0, w, d], () => {
      b.box(x, 3, 0, w, h, d, hood)
      b.box(x + 1, 4, 0, w - 2, h - 2, 2, 'k') // dark opening
      b.box(x + 1, 4, 1, w - 2, 1, 1, tongue) // contact tongue
    })
  port(4, 6, 4, 'g', 'b') // USB 3
  port(10, 6, 4, 'g', 'b')
  port(17, 8, 5, 's', 'y') // Ethernet
  place([27, 0, 3, 3], () => b.box(27, 3, 0, 3, 3, 3, 'c').box(28, 4, 0, 1, 1, 1, 'k')) // audio jacks
  place([31, 0, 3, 3], () => b.box(31, 3, 0, 3, 3, 3, 'p').box(32, 4, 0, 1, 1, 1, 'k'))
  place([35, 0, 3, 3], () => b.box(35, 3, 0, 3, 3, 3, 'o').box(36, 4, 0, 1, 1, 1, 'k'))
  port(40, 7, 3, 'k', 's') // video out

  // --- Headers and sockets ---
  place([22, 6, 8, 3], () => {
    b.box(22, 3, 6, 8, 2, 3, 'w')
    for (let i = 0; i < 4; i++) b.box(23 + i * 2, 5, 7, 1, 1, 1, 'k') // 8-pin CPU power
  })
  place([50, 4, 4, 17], () => {
    for (let z = 4; z < 21; z += 5) {
      b.box(52, 3, z, 3, 2, 4, 'k') // SATA ports
      b.box(52, 3, z + 3, 3, 1, 1, 'k').box(53, 4, z + 1, 1, 1, 2, 'y')
    }
  })
  place([5, 31, 6, 6], () => {
    b.box(4, 3, 30, 7, 1, 7, 'k') // coin-cell holder
    b.box(5, 4, 31, 5, 1, 5, 'g').box(6, 5, 32, 3, 1, 3, 's').set(7, 5, 33, 'k')
  })
  place([30, 3, 4, 2], () => b.box(30, 3, 3, 4, 2, 2, 'w').box(31, 5, 3, 1, 1, 1, 'k').box(33, 5, 3, 1, 1, 1, 'k')) // fan header

  // --- Chips with legs ---
  const chip = (x: number, z: number, w: number, d: number, body = 'k', dot = true) =>
    place([x - 1, z - 1, w + 2, d + 2], () => {
      b.box(x - 1, 3, z, 1, 1, d, 'g').box(x + w, 3, z, 1, 1, d, 'g') // legs
      b.box(x, 3, z - 1, w, 1, 1, 'g').box(x, 3, z + d, w, 1, 1, 'g')
      b.box(x, 3, z, w, 2, d, body)
      if (dot) b.set(x, 4, z, 'w')
    })
  chip(12, 21, 6, 5, 'd') // chipset
  b.box(12, 5, 21, 6, 1, 5, 'g') // its heatsink plate (replaces the dark top)
  for (let i = 0; i < 6; i += 2) b.box(12 + i, 6, 21, 1, 1, 5, 's')
  chip(4, 26, 5, 3) // BIOS chip
  chip(36, 29, 5, 4, 'd') // network controller

  // --- Power stage: chokes, caps and heatsinks next to the CPU ---
  const heatsink = (x: number, z: number, w: number, d: number) =>
    place([x, z, w, d], () => {
      b.box(x, 3, z, w, 1, d, 'g')
      for (let i = 0; i < w; i += 2) b.box(x + i, 4, z, 1, 3, d, i % 4 ? 'g' : 's') // fins
    })
  heatsink(15, 8, 4, 12) // left VRM block
  heatsink(38, 6, 5, 3) // upper VRM block
  for (let z = 10; z < 25; z += 3)
    place([37, z, 2, 2], () => {
      b.box(37, 3, z, 2, 2, 2, 'd').set(37, 4, z, 'g')
      b.box(40, 3, z, 2, 3, 2, z % 6 ? 'o' : 'b').set(40, 5, z, 'g') // polymer caps
    })

  // --- Round electrolytics in two colours, and little pad arrays ---
  const can = (x: number, z: number, c: string) =>
    place([x, z, 2, 2], () => b.box(x, 3, z, 2, 3, 2, c).box(x, 6, z, 2, 1, 2, 'g').set(x, 6, z, 'k'), 1)
  can(24, 34, 'b')
  can(6, 8, 'b')
  can(6, 14, 'b')
  can(44, 30, 'k')
  can(52, 30, 'k')
  for (const [x, z] of [
    [4, 20],
    [52, 24],
  ])
    place([x, z, 2, 3], () => b.box(x, 3, z, 2, 1, 3, 'y'))

  // --- SMD resistors and capacitors scattered between (deterministic, fills only what is free) ---
  let seed = 1234567
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < 260; i++) {
    const wide = rnd() < 0.5
    const [w, d] = wide ? [3, 1] : [1, 3]
    const x = 2 + Math.floor(rnd() * 50)
    const z = 2 + Math.floor(rnd() * 35)
    const body = rnd() < 0.4 ? 'C' : 'k' // brown = capacitor, black = resistor
    place(
      [x, z, w, d],
      () => {
        for (let k = 0; k < 3; k++) b.set(x + (wide ? k : 0), 3, z + (wide ? 0 : k), k === 1 ? body : 'g') // end caps + body
      },
      1,
    )
  }
}
