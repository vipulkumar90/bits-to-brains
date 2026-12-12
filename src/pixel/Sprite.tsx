import { useEffect, useRef, useState, type ReactNode } from 'react'
import { PALETTE } from './palette'

/** Turn an art grid into SVG rects (horizontal runs of one colour are merged to keep the DOM small). */
function rects(art: readonly string[]): ReactNode[] {
  const out: ReactNode[] = []
  art.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const c = row[x]
      if (c === '.' || !PALETTE[c]) {
        x++
        continue
      }
      let e = x
      while (e < row.length && row[e] === c) e++
      out.push(<rect key={`${x},${y}`} x={x} y={y} width={e - x} height={1} fill={PALETTE[c]} />)
      x = e
    }
  })
  return out
}

export const artSize = (art: readonly string[]) => ({ w: art[0]?.length ?? 0, h: art.length })

interface SpriteArt {
  /** One frame, or several: frames cycle with CSS steps() (frozen under prefers-reduced-motion). */
  art: readonly string[] | readonly (readonly string[])[]
  /** Seconds per full cycle when there are several frames. */
  dur?: number
}
const isFrames = (a: SpriteArt['art']): a is readonly (readonly string[])[] => typeof a[0] !== 'string'

/** Sprite drawn inside a parent <svg> at pixel position x,y (units, not screen px). */
export function SpriteG({ art, dur = 0.8, x = 0, y = 0 }: SpriteArt & { x?: number; y?: number }) {
  const frames = isFrames(art) ? art : [art]
  return (
    <g transform={`translate(${x} ${y})`}>
      {frames.map((f, i) => (
        <g
          key={i}
          className={frames.length > 1 ? `pxf pxf${frames.length}` : undefined}
          style={
            frames.length > 1
              ? {
                  animationDuration: `${dur}s`,
                  animationDelay: `${(i * dur) / frames.length}s`,
                  visibility: i ? 'hidden' : 'visible',
                }
              : undefined
          }
        >
          {rects(f)}
        </g>
      ))}
    </g>
  )
}

/** Stand-alone sprite with its own <svg>. `scale` = screen pixels per art pixel (keep it an integer). */
export function Sprite({
  art,
  dur,
  scale = 4,
  label,
  className,
}: SpriteArt & { scale?: number; label?: string; className?: string }) {
  const first = isFrames(art) ? art[0] : art
  const { w, h } = artSize(first)
  return (
    <svg
      className={`sprite ${className ?? ''}`}
      width={w * scale}
      height={h * scale}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <SpriteG art={art} dur={dur} />
    </svg>
  )
}

/** Largest whole-number scale that fits `units` art pixels in the container (crisp pixels, no blur). */
export function useIntScale(units: number, max = 8) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(3)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Whole-number scale when there is room for >= 3x; on narrow phones use the exact fractional fit so controls stay big enough to tap.
    const fit = () => {
      const w = el.clientWidth
      const whole = Math.floor(w / units)
      setScale(whole >= 3 ? Math.min(max, whole) : Math.max(2, w / units))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [units, max])
  return [ref, scale] as const
}
