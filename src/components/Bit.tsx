import type { Bit as BitT } from '../logic/gates'

/** A toggle button showing 0 or 1. Used by every widget so the "bit" looks the same everywhere. */
export function BitToggle({ value, onChange, label }: { value: BitT; onChange: (v: BitT) => void; label: string }) {
  return (
    <button
      className="bit"
      aria-pressed={value === 1}
      aria-label={`${label}: ${value}`}
      onClick={() => onChange(value ? 0 : 1)}
    >
      {value}
    </button>
  )
}

/** Read-only bit lamp. */
export function BitLamp({ value }: { value: BitT }) {
  return (
    <span
      className={`bit${value ? ' on' : ''}`}
      role="img"
      aria-label={String(value)}
      style={{ display: 'inline-grid', placeItems: 'center', pointerEvents: 'none' }}
    >
      {value}
    </span>
  )
}
