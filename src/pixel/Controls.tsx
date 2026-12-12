import type { Bit } from '../logic/gates'
import { Sprite } from './Sprite'
import { led, toggle } from './sprites'

// Built once: art is static, only which one we show changes.
const SW = { on: toggle(true), off: toggle(false) }

/** A pixel toggle switch you click (or press Space/Enter on). Still a real <button> for keyboards + screen readers. */
export function PixelSwitch({ value, onChange, label }: { value: Bit; onChange: (v: Bit) => void; label: string }) {
  return (
    <button
      className="pxsw"
      aria-pressed={value === 1}
      aria-label={`${label}: ${value}`}
      onClick={() => onChange(value ? 0 : 1)}
    >
      <Sprite art={value ? SW.on : SW.off} scale={3} />
      <span className="pxsw-n" aria-hidden>
        {value}
      </span>
    </button>
  )
}

const LED = { on: led(true), off: led(false), onR: led(true, 'r'), offR: led(false, 'r') }

/** A read-only pixel LED. */
export function Led({ on, label, red = false }: { on: boolean; label?: string; red?: boolean }) {
  const art = red ? (on ? LED.onR : LED.offR) : on ? LED.on : LED.off
  return <Sprite art={art} scale={3} label={label ? `${label}: ${on ? 1 : 0}` : undefined} />
}
