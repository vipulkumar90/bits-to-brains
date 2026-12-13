import type { HatId } from '../game/rewards'
/** All sprite art, composed in code from draw.ts helpers. Letters map to PALETTE colours. */
import { canvas, outline, put, rect, stamp, text, textWidth, toArt } from './draw'

/** Square chip with gold pins on all four sides and a label. Size = (n + 2) square so pins stick out. */
export function chip(n: number, label: string, body = 'k', face = 'd') {
  const s = n + 2
  const g = canvas(s, s)
  for (let i = 3; i < n - 1; i += 3) {
    for (const [x, y] of [
      [i + 1, 0],
      [i + 1, s - 1],
      [0, i + 1],
      [s - 1, i + 1],
    ])
      put(g, x, y, 'y')
  }
  rect(g, 1, 1, n, n, body)
  rect(g, 2, 2, n - 2, n - 2, face)
  put(g, 2, 2, 'g') // pin-1 mark
  text(g, Math.floor((s - textWidth(label)) / 2), Math.floor((s - 5) / 2), label, 'w')
  return toArt(g)
}

/** Rotating fan (4 frames, 22.5 degrees apart: with 4 blades the picture repeats every 90). */
export function fan(frame: number) {
  const g = canvas(11, 11)
  outline(g, 0, 0, 11, 11, 'k')
  rect(g, 1, 1, 9, 9, 'd')
  for (let b = 0; b < 4; b++) {
    const a = (frame * Math.PI) / 8 + (b * Math.PI) / 2
    for (let r = 1; r <= 4; r++) put(g, 5 + Math.round(Math.cos(a) * r), 5 + Math.round(Math.sin(a) * r), 'g')
  }
  put(g, 5, 5, 'w')
  return toArt(g)
}
export const FAN_FRAMES = [0, 1, 2, 3].map(fan)

/** Graphics card: PCB, two spinning fans (frames), gold edge connector, metal bracket. */
export function gpuCard(fanFrame = 0) {
  const g = canvas(40, 16)
  rect(g, 2, 0, 38, 13, 'v')
  outline(g, 2, 0, 38, 13, 'k')
  rect(g, 0, 0, 2, 14, 'g') // bracket
  stamp(g, 5, 1, fan(fanFrame))
  stamp(g, 17, 1, fan(fanFrame))
  text(g, 29, 4, 'GPU', 'w')
  for (let x = 4; x < 38; x += 2) put(g, x, 14, 'y') // edge connector fingers
  for (let x = 4; x < 38; x += 2) put(g, x, 13, 'y')
  return toArt(g)
}
export const GPU_FRAMES = [0, 1, 2, 3].map(gpuCard)

/** RAM stick (vertical): green board, four black chips, gold contacts at the bottom. */
export function ram(h = 26) {
  const g = canvas(7, h)
  rect(g, 0, 0, 7, h - 2, 'B')
  outline(g, 0, 0, 7, h - 2, 'k')
  for (let i = 0; i < 4; i++) rect(g, 1, 2 + i * 5, 5, 4, 'k')
  for (let i = 0; i < 4; i++) put(g, 3, 3 + i * 5, 'g')
  for (let x = 0; x < 7; x += 2) rect(g, x, h - 2, 1, 2, 'y')
  return toArt(g)
}

/** SSD / disk: dark body with a label and gold contacts. */
export function ssd() {
  const g = canvas(18, 10)
  rect(g, 0, 0, 18, 8, 'k')
  rect(g, 1, 1, 16, 6, 'b')
  text(g, 3, 2, 'SSD', 'w')
  for (let x = 2; x < 16; x += 2) rect(g, x, 8, 1, 2, 'y')
  return toArt(g)
}

/** Monitor with a tiny desktop. Two frames: cursor blink. */
export function monitor(blink: boolean) {
  const g = canvas(26, 22)
  rect(g, 0, 0, 26, 18, 'g')
  outline(g, 0, 0, 26, 18, 'k')
  rect(g, 2, 2, 22, 14, 'k')
  rect(g, 2, 2, 22, 3, 'b') // title bar
  rect(g, 4, 7, 4, 4, 'o')
  rect(g, 10, 7, 4, 4, 'c')
  rect(g, 16, 7, 4, 4, 'p')
  if (blink) rect(g, 4, 13, 3, 1, 'G')
  rect(g, 10, 18, 6, 2, 'd')
  rect(g, 6, 20, 14, 2, 'd')
  return toArt(g)
}
export const MONITOR_FRAMES = [monitor(true), monitor(false)]

/** Small labelled chip for the "inside the CPU" strip and level headers. */
export const miniChip = (label: string) => chip(13, label)

/** Toggle switch: lever up = 1 (green), down = 0. 8 wide, 14 tall. */
export function toggle(on: boolean) {
  const g = canvas(10, 14)
  rect(g, 0, 0, 10, 14, 'k')
  rect(g, 1, 1, 8, 12, 'd')
  rect(g, 3, on ? 2 : 7, 4, 5, on ? 'G' : 'g')
  rect(g, 3, on ? 2 : 7, 4, 1, 'w')
  return toArt(g)
}

/** LED lamp (diamond). */
export function led(on: boolean, colour = 'G') {
  const g = canvas(7, 7)
  const c = on ? colour : 'm'
  rect(g, 2, 0, 3, 7, 'k')
  rect(g, 0, 2, 7, 3, 'k')
  rect(g, 2, 1, 3, 5, c)
  rect(g, 1, 2, 5, 3, c)
  if (on) put(g, 2, 2, 'w')
  return toArt(g)
}

/** Light bulb for the transistor level. */
export function bulb(on: boolean) {
  const g = canvas(13, 16)
  const c = on ? 'y' : 'd'
  rect(g, 3, 0, 7, 1, 'k')
  rect(g, 1, 1, 11, 8, 'k')
  rect(g, 2, 1, 9, 8, c)
  rect(g, 3, 9, 7, 2, 'k')
  rect(g, 4, 9, 5, 2, c)
  rect(g, 4, 11, 5, 4, 'g')
  rect(g, 4, 13, 5, 1, 'd')
  if (on) {
    put(g, 4, 3, 'w')
    put(g, 5, 3, 'w')
  }
  return toArt(g)
}

/** Tiny text as sprite art (3x5 font), cached because the same labels render on every update. */
const labelCache = new Map<string, string[]>()
export function labelArt(s: string, c = 'w') {
  const key = s + c
  let a = labelCache.get(key)
  if (!a) {
    const g = canvas(textWidth(s), 5)
    text(g, 0, 0, s, c)
    a = toArt(g)
    labelCache.set(key, a)
  }
  return a
}

/** Battery: + terminal up. 8 wide, 14 tall. */
export function battery() {
  const g = canvas(8, 14)
  rect(g, 0, 2, 8, 12, 'k')
  rect(g, 1, 3, 6, 10, 'o')
  rect(g, 2, 0, 4, 2, 'g')
  text(g, 2, 6, '+', 'w')
  return toArt(g)
}

/**
 * Transistor as a switch: 14x14 box; channel runs left-right, gate pin on top (or bottom when flipped).
 * ON = solid green channel; OFF = a visible gap, so you can SEE the current blocked.
 */
export function transistor(on: boolean, flip = false) {
  const g = canvas(14, 14)
  rect(g, 0, 3, 14, 8, 'k')
  rect(g, 1, 4, 12, 6, 'd')
  if (on) rect(g, 0, 6, 14, 2, 'G')
  else {
    rect(g, 0, 6, 5, 2, 'm')
    rect(g, 9, 6, 5, 2, 'm')
  }
  const pinY = flip ? 11 : 0
  rect(g, 6, pinY, 2, 3, on ? 'G' : 'g')
  return toArt(g)
}

/** Multiplexer body: 20 wide, `h` tall, with a label. */
export function muxBody(h: number, label: string) {
  const w = 20
  const g = canvas(w, h)
  rect(g, 0, 0, w, h, 'k')
  rect(g, 1, 1, w - 2, h - 2, 'd')
  text(g, Math.floor((w - textWidth(label)) / 2), Math.floor((h - 5) / 2), label, 'w')
  return toArt(g)
}

/** Selector marker: small bracket drawn around a chosen row. */
export const pip = () => ['GG', 'GG']

/** Plain labelled plate (apps, cards): outline, fill colour, 3x5 label centred. */
export function plate(w: number, h: number, label: string, fill = 'd', edge = 'k', ink = 'w') {
  const g = canvas(w, h)
  rect(g, 0, 0, w, h, edge)
  rect(g, 1, 1, w - 2, h - 2, fill)
  text(g, Math.floor((w - textWidth(label)) / 2), Math.floor((h - 5) / 2), label, ink)
  return toArt(g)
}

/** Star (9 x 8): gold when earned, dim outline-fill when not. */
export function star(on: boolean) {
  const c = on ? 'y' : 'm'
  return ['....c....', '...ccc...', 'ccccccccc', '.ccccccc.', '..ccccc..', '..ccccc..', '.ccc.ccc.', '.cc...cc.'].map(
    (r) => r.replaceAll('c', c),
  )
}

const HAT_ROWS: Record<HatId, number> = { none: 0, party: 4, cap: 3, wizard: 6, crown: 3 }

/** Draws a reward hat into rows 0..HAT_ROWS-1 of the canvas (the face sits just below it). */
function hatArt(g: ReturnType<typeof canvas>, hat: HatId) {
  if (hat === 'party') {
    rect(g, 6, 0, 2, 1, 'w') // pom-pom
    rect(g, 5, 1, 4, 1, 'p')
    rect(g, 4, 2, 6, 1, 'y')
    rect(g, 3, 3, 8, 1, 'p')
  } else if (hat === 'cap') {
    rect(g, 4, 0, 6, 1, 'b')
    rect(g, 3, 1, 8, 1, 'b')
    rect(g, 2, 2, 11, 1, 'b') // brim sticks out on the right
    put(g, 6, 1, 'w')
  } else if (hat === 'wizard') {
    rect(g, 6, 0, 2, 2, 'b')
    rect(g, 5, 2, 4, 2, 'b')
    rect(g, 4, 4, 6, 1, 'b')
    rect(g, 2, 5, 10, 1, 'b') // wide brim
    put(g, 6, 2, 'y')
    put(g, 7, 4, 'y')
  } else if (hat === 'crown') {
    for (const x of [3, 6, 7, 10]) put(g, x, 0, 'y')
    rect(g, 3, 1, 8, 2, 'y')
    put(g, 5, 2, 'r')
    put(g, 8, 2, 'c')
  }
}

/**
 * Bitsy, the mascot: a little green chip with gold pins, rosy cheeks and big eyes (14 wide).
 * `blink` closes the eyes, `talk` opens the mouth, a hat adds rows on top.
 */
export function bitsy(blink = false, hat: HatId = 'none', talk = false) {
  const o = HAT_ROWS[hat]
  const g = canvas(14, 14 + o)
  hatArt(g, hat)
  rect(g, 1, o, 12, 12, 'k') // outline
  for (const [x, y] of [
    [1, 0],
    [12, 0],
    [1, 11],
    [12, 11],
  ])
    put(g, x, o + y, '.') // rounded corners
  rect(g, 2, o + 1, 10, 10, 'G')
  rect(g, 3, o + 1, 5, 1, 'w') // light edge on top
  put(g, 2, o + 2, 'w')
  for (const y of [3, 6, 9]) {
    put(g, 0, o + y, 'y') // gold pins on both sides, like a real chip
    put(g, 13, o + y, 'y')
  }
  rect(g, 3, o + 12, 2, 2, 'y') // feet
  rect(g, 9, o + 12, 2, 2, 'y')
  if (blink) {
    rect(g, 4, o + 6, 2, 1, 'k')
    rect(g, 8, o + 6, 2, 1, 'k')
  } else {
    rect(g, 4, o + 4, 2, 3, 'k')
    rect(g, 8, o + 4, 2, 3, 'k')
    put(g, 4, o + 4, 'w') // eye sparkle
    put(g, 8, o + 4, 'w')
  }
  put(g, 3, o + 8, 'p') // cheeks
  put(g, 10, o + 8, 'p')
  if (talk) {
    rect(g, 6, o + 8, 2, 2, 'k')
    put(g, 6, o + 9, 'r')
    put(g, 7, o + 9, 'r')
  } else {
    rect(g, 5, o + 9, 4, 1, 'k') // smile
    put(g, 4, o + 8, 'k')
    put(g, 9, o + 8, 'k')
  }
  return toArt(g)
}
