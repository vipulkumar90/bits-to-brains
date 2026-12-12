import type { PartId } from '../state/store'

/** Where each game's camera looks. el = elevation above the floor (rad), y = look-at height, w/h = half width/height to fit. */
interface Cam {
  el: number
  y: number
  w: number
  h: number
}
const TOP: Cam = { el: 0.85, y: 0.2, w: 5.6, h: 3.6 } // table games seen from above
const SIDE = (y: number, w: number, h: number): Cam => ({ el: 0.22, y, w, h }) // tall side-view games
export const GAME_CAM: Record<PartId, Cam> = {
  cpu: TOP,
  ram: TOP,
  gpu: TOP,
  network: TOP,
  software: TOP,
  storage: SIDE(2.2, 5.2, 3.6),
  power: SIDE(0.7, 5.6, 3.4),
  fan: SIDE(1.2, 5.2, 2.2),
}
const TAN = Math.tan((38 / 2) * (Math.PI / 180)) // matches the canvas fov

/** Camera position + look-at that fits the stage in the current window (wide or tall). */
export function gameCamera(id: PartId, aspect: number) {
  const c = GAME_CAM[id]
  const d = Math.min(45, Math.max(c.w / (TAN * aspect), c.h / TAN))
  return { pos: [0, c.y + d * Math.sin(c.el), d * Math.cos(c.el)] as const, look: [0, c.y, 0] as const }
}

/** Home view of the whole board: far enough that the turntable fits a narrow (phone) window too. */
export function homeCamera(aspect: number) {
  const d = Math.min(26, Math.max(10.5, 4.1 / (TAN * aspect)))
  return { pos: [0, d * 0.77, d * 0.64] as const, look: [0, 0.2, 0] as const, max: Math.max(13, d * 1.25) }
}
