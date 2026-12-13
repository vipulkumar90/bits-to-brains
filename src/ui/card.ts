/** Draws the shareable result card (1200 x 630) onto a canvas: stars earned, Bitsy in their hat, board colour. */
import { bitsy } from '../pixel/sprites'
import { VOXEL_COLORS } from '../voxel/colors'
import { PART_IDS } from '../state/store'
import { PCB_TINT, type HatId, type PcbId } from '../game/rewards'
import { ICONS } from './parts'

export const CARD_W = 1200
export const CARD_H = 630

export interface CardInfo {
  stars: string[]
  hat: HatId
  pcb: PcbId
  title: string
  line: string
  sub: string
  /** Translated nick per part id (labels under the tiles). */
  names: Record<string, string>
  url: string
}

/** Fixed dark card colours, independent of the page theme, so a shared card always looks the same. */
const INK = '#e8efe9'
const ACCENT = '#5df2a6'
const BG = '#0b0f0e'

function sprite(
  ctx: CanvasRenderingContext2D,
  art: readonly string[],
  x: number,
  y: number,
  px: number,
  tint?: Record<string, string>,
) {
  art.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const c = row[i]
      const col = tint?.[c] ?? VOXEL_COLORS[c]
      if (c === '.' || !col) continue
      ctx.fillStyle = col
      ctx.fillRect(x + i * px, y + j * px, px, px)
    }
  })
}

export async function drawCard(canvas: HTMLCanvasElement, info: CardInfo) {
  const body = getComputedStyle(document.body).fontFamily
  // Wait for the pixel fonts so the canvas does not fall back to a default face.
  await Promise.all([document.fonts.load('40px "Press Start 2P"'), document.fonts.load('30px "Pixelify Sans"')]).catch(
    () => undefined,
  )
  canvas.width = CARD_W
  canvas.height = CARD_H
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const tint = PCB_TINT[info.pcb]
  const frame = tint?.B ?? VOXEL_COLORS.B

  ctx.fillStyle = BG
  ctx.fillRect(0, 0, CARD_W, CARD_H)
  ctx.fillStyle = 'rgba(93,242,166,0.07)' // faint dot grid
  for (let x = 20; x < CARD_W; x += 40) for (let y = 20; y < CARD_H; y += 40) ctx.fillRect(x, y, 4, 4)
  ctx.fillStyle = frame // circuit-board coloured frame
  ctx.fillRect(0, 0, CARD_W, 14)
  ctx.fillRect(0, CARD_H - 14, CARD_W, 14)
  ctx.fillRect(0, 0, 14, CARD_H)
  ctx.fillRect(CARD_W - 14, 0, 14, CARD_H)

  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = ACCENT
  ctx.font = '40px "Press Start 2P", monospace'
  ctx.fillText(info.title, 60, 110)
  ctx.fillStyle = INK
  ctx.font = `700 38px ${body}`
  ctx.fillText(info.line, 60, 175)
  ctx.fillStyle = 'rgba(232,239,233,0.7)'
  ctx.font = `28px ${body}`
  ctx.fillText(info.sub, 60, 218)

  ctx.fillStyle = ACCENT
  ctx.font = '60px "Press Start 2P", monospace'
  ctx.fillText(`★ ${info.stars.length}/${PART_IDS.length}`, 60, 305)

  // Bitsy, wearing the equipped hat, in the top-right corner
  const art = bitsy(false, info.hat)
  const px = 14
  sprite(ctx, art, CARD_W - 60 - art[0].length * px, 120 - art.length * px + 130, px, tint)

  // One tile per part: lit if its star is earned
  const tile = 124
  const gap = 14
  PART_IDS.forEach((id, i) => {
    const x = 60 + i * (tile + gap)
    const y = 350
    const got = info.stars.includes(id)
    ctx.fillStyle = '#16201d'
    ctx.fillRect(x, y, tile, tile)
    ctx.strokeStyle = got ? ACCENT : 'rgba(232,239,233,0.25)'
    ctx.lineWidth = 4
    ctx.strokeRect(x + 2, y + 2, tile - 4, tile - 4)
    const icon = ICONS[id].art
    const scale = Math.max(1, Math.floor(88 / Math.max(icon[0].length, icon.length)))
    ctx.globalAlpha = got ? 1 : 0.3
    sprite(ctx, icon, x + (tile - icon[0].length * scale) / 2, y + (tile - icon.length * scale) / 2, scale)
    ctx.globalAlpha = 1
    ctx.fillStyle = got ? INK : 'rgba(232,239,233,0.45)'
    ctx.font = `22px ${body}`
    ctx.textAlign = 'center'
    ctx.fillText(info.names[id] ?? id, x + tile / 2, y + tile + 32, tile)
    ctx.textAlign = 'left'
  })

  ctx.fillStyle = 'rgba(232,239,233,0.6)'
  ctx.font = `24px ${body}`
  ctx.fillText(info.url, 60, CARD_H - 40)
}
