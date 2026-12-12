import { useEffect, useRef, useState } from 'react'

export const artSize = (art: readonly string[]) => ({ w: art[0]?.length ?? 0, h: art.length })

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
