import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { SpriteG, useIntScale, artSize } from '../../pixel/Sprite'
import { Wire } from '../../pixel/Wire'
import { useStars } from '../../game/progress'
import { LEVELS } from '../registry'
import { GPU_FRAMES, MONITOR_FRAMES, chip, miniChip, ram, ssd } from '../../pixel/sprites'

/** The motherboard is 108 x 76 art pixels. Every part below is clickable and opens its level. */
const W = 108
const H = 76
const CPU = chip(16, 'CPU')
const RAM = ram(26)
const SSD = ssd()
const STRIP = [
  ['mux', 'MUX'],
  ['adder', 'ADD'],
  ['multiplier', 'MUL'],
  ['gates', 'AND'],
  ['transistor', 'TRN'],
  ['bit', 'BIT'],
] as const

interface Part {
  id: string
  x: number
  y: number
  art: readonly string[] | readonly (readonly string[])[]
  dur?: number
  /** Wires that light up (electrons moving) while this part is hovered/focused. */
  wires: string[]
}
const PARTS: Part[] = [
  { id: 'os', x: 5, y: 5, art: MONITOR_FRAMES, dur: 1.2, wires: ['mon'] },
  { id: 'cpu', x: 50, y: 18, art: CPU, wires: ['mon', 'ram', 'gpu', 'ssd', 'strip'] },
  { id: 'gpu', x: 5, y: 32, art: GPU_FRAMES, dur: 0.4, wires: ['gpu'] },
  { id: 'bus', x: 84, y: 5, art: RAM, wires: ['ram'] },
  ...STRIP.map(([id, label], i) => ({ id, x: 3 + i * 17, y: 58, art: miniChip(label), wires: ['strip'] })),
]
const WIRES: Record<string, [number, number][]> = {
  mon: [
    [50, 22],
    [31, 22],
  ],
  ram: [
    [68, 22],
    [84, 22],
  ],
  gpu: [
    [52, 36],
    [52, 40],
    [46, 40],
  ],
  ssd: [
    [62, 36],
    [62, 41],
    [80, 41],
  ],
  strip: [
    [59, 36],
    [59, 56],
    [10, 56],
  ],
}

export function Home() {
  const { t } = useTranslation()
  const go = useNavigate()
  const [hover, setHover] = useState<string | null>(null)
  const stars = useStars()
  const [ref, scale] = useIntScale(W, 8)
  const active = PARTS.find((p) => p.id === hover)
  const lit = (k: string) => (active ? active.wires.includes(k) : k === 'ram') // idle: only the memory bus pulses
  return (
    <div>
      <h1 className="level-title">{t('home.title')}</h1>
      <p className="idea">{t('home.lead')}</p>
      <div ref={ref} className="board-wrap">
        <svg
          className="board"
          width={W * scale}
          height={H * scale}
          viewBox={`0 0 ${W} ${H}`}
          shapeRendering="crispEdges"
          role="group"
          aria-label={t('home.hint')}
        >
          <rect width={W} height={H} fill="var(--c-B)" />
          <rect width={W} height={H} fill="none" stroke="var(--c-k)" strokeWidth={2} />
          {[
            [3, 3],
            [W - 4, 3],
            [3, H - 4],
            [W - 4, H - 4],
          ].map(([x, y]) => (
            <rect key={`${x}${y}`} x={x} y={y} width={2} height={2} fill="var(--c-k)" />
          ))}
          {Object.entries(WIRES).map(([k, pts]) => (
            <Wire key={k} points={pts} on={lit(k)} />
          ))}
          <Wire
            points={[
              [10, 56],
              [98, 56],
            ]}
            on={lit('strip')}
          />
          {STRIP.map((_, i) => (
            <Wire
              key={i}
              points={[
                [10 + i * 17, 56],
                [10 + i * 17, 58],
              ]}
              on={lit('strip')}
            />
          ))}
          <SpriteG art={SSD} x={80} y={36} />
          <SpriteG art={RAM} x={93} y={5} />
          {PARTS.map((p) => {
            const { w, h } = artSize(Array.isArray(p.art[0]) ? (p.art[0] as string[]) : (p.art as string[]))
            const name = t(`lvl.${p.id}.name`)
            return (
              <g
                key={p.id}
                className="part"
                role="link"
                tabIndex={0}
                aria-label={name}
                onClick={() => go(`/${p.id}`)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), go(`/${p.id}`))}
                onMouseEnter={() => setHover(p.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(p.id)}
                onBlur={() => setHover(null)}
              >
                <SpriteG art={p.art} dur={p.dur} x={p.x} y={p.y} />
                <rect
                  className="halo"
                  x={p.x - 1}
                  y={p.y - 1}
                  width={w + 2}
                  height={h + 2}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={1}
                />
              </g>
            )
          })}
        </svg>
      </div>
      <p className="board-caption" aria-live="polite">
        {active ? (
          <>
            <b>{t(`lvl.${active.id}.name`)}</b> {t(`lvl.${active.id}.idea`)}
          </>
        ) : (
          t('home.hint')
        )}
      </p>
      <p className="label">{t('home.strip')}</p>
      <p className="readout">{t('home.stars', { n: stars.length, total: LEVELS.length })}</p>
    </div>
  )
}
