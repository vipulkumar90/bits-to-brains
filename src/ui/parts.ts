/** Dock icons (2D pixel sprites reused from the earlier version) and the order parts are listed in. */
import { chip, fan, gpuCard, plate, ram, ssd } from '../pixel/sprites'
import type { PartId } from '../state/store'

export const ICONS: Record<PartId, { art: readonly string[]; scale: number }> = {
  cpu: { art: chip(12, 'CPU'), scale: 2 },
  ram: { art: ram(16), scale: 2 },
  storage: { art: ssd(), scale: 2 },
  gpu: { art: gpuCard(0), scale: 1 },
  power: { art: plate(16, 12, 'PWR', 'y', 'k', 'k'), scale: 2 },
  fan: { art: fan(1), scale: 3 },
  network: { art: plate(16, 12, 'NET', 'b'), scale: 2 },
  software: { art: plate(16, 12, 'OS', 'p', 'k', 'k'), scale: 2 },
}
