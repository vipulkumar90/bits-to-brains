import type { ComponentType } from 'react'
import {
  AdderWidget,
  BitWidget,
  BusWidget,
  CpuWidget,
  GatesWidget,
  GpuWidget,
  MultiplierWidget,
  MuxWidget,
  OsWidget,
  TransistorWidget,
} from './widgets'

export interface LevelDef {
  id: string
  /** Rough physical size, shown on the depth gauge so "zooming in" feels real. */
  size: string
  Widget: ComponentType
}

/** Big -> small. Order here is the order of the depth gauge and the zoom in/out links. */
export const LEVELS: LevelDef[] = [
  { id: 'os', size: '30 cm', Widget: OsWidget },
  { id: 'cpu', size: '3 cm', Widget: CpuWidget },
  { id: 'gpu', size: '3 cm', Widget: GpuWidget },
  { id: 'bus', size: '1 mm', Widget: BusWidget },
  { id: 'mux', size: '100 µm', Widget: MuxWidget },
  { id: 'adder', size: '20 µm', Widget: AdderWidget },
  { id: 'multiplier', size: '50 µm', Widget: MultiplierWidget },
  { id: 'gates', size: '1 µm', Widget: GatesWidget },
  { id: 'transistor', size: '20 nm', Widget: TransistorWidget },
  { id: 'bit', size: '0 · 1', Widget: BitWidget },
]
