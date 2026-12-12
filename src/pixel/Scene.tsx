import type { ReactNode } from 'react'
import { SpriteG } from './Sprite'
import { useIntScale } from './useIntScale'
import { led, labelArt, toggle } from './sprites'
import type { Bit } from '../logic/gates'
import { blip } from '../game/progress'

/** A pixel scene: an <svg> sized to a whole-number multiple of its art pixels so nothing blurs. */
export function Scene({ w, h, label, children }: { w: number; h: number; label: string; children: ReactNode }) {
  const [ref, scale] = useIntScale(w, 6)
  return (
    <div ref={ref}>
      <svg
        className="scene"
        width={w * scale}
        height={h * scale}
        viewBox={`0 0 ${w} ${h}`}
        shapeRendering="crispEdges"
        role="group"
        aria-label={label}
      >
        {children}
      </svg>
    </div>
  )
}

/** A clickable region inside a scene. Real keyboard + screen-reader semantics (role=button, Enter/Space). */
export function SvgButton({
  x,
  y,
  w,
  h,
  label,
  pressed,
  onActivate,
  children,
  pad = 1,
}: {
  pad?: number
  x: number
  y: number
  w: number
  h: number
  label: string
  pressed?: boolean
  onActivate: () => void
  children: ReactNode
}) {
  return (
    <g
      className="part"
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={pressed}
      onClick={onActivate}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), !e.repeat && onActivate())}
    >
      <rect x={x - pad} y={y - pad} width={w + pad * 2} height={h + pad * 2} fill="transparent" />
      {children}
      <rect
        className="halo"
        x={x - pad}
        y={y - pad}
        width={w + pad * 2}
        height={h + pad * 2}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={1}
      />
    </g>
  )
}

const SW = { on: toggle(true), off: toggle(false) }
/** Pixel toggle switch (10 x 14) that flips a bit. */
export function SwitchG({
  x,
  y,
  value,
  onChange,
  label,
}: {
  x: number
  y: number
  value: Bit
  onChange: (v: Bit) => void
  label: string
}) {
  return (
    <SvgButton
      x={x}
      y={y}
      w={10}
      h={14}
      label={label}
      pressed={value === 1}
      onActivate={() => (blip(value ? 330 : 660, 0.05), onChange(value ? 0 : 1))}
    >
      <SpriteG art={value ? SW.on : SW.off} x={x} y={y} />
    </SvgButton>
  )
}

const LED = { on: led(true), off: led(false), onR: led(true, 'r'), offR: led(false, 'r') }
/** Read-only LED (7 x 7). */
export function LedG({ x, y, on, red = false }: { x: number; y: number; on: boolean; red?: boolean }) {
  return <SpriteG art={red ? (on ? LED.onR : LED.offR) : on ? LED.on : LED.off} x={x} y={y} />
}

/** Text from the 3x5 pixel font at a position inside a scene. */
export function LabelG({ x, y, s, c = 'w' }: { x: number; y: number; s: string; c?: string }) {
  return <SpriteG art={labelArt(s, c)} x={x} y={y} />
}
