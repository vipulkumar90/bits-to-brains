/**
 * The 8-bit palette. Sprite art uses one letter per pixel; this maps letters to CSS variables
 * (defined in tokens.css) so art re-tints with the theme only where we want it (G = signal, m = dim).
 */
export const PALETTE: Record<string, string> = {
  k: 'var(--c-k)', // ink black
  w: 'var(--c-w)', // white
  g: 'var(--c-g)', // light grey
  d: 'var(--c-d)', // dark grey
  s: 'var(--c-s)', // silicon blue-grey
  r: 'var(--c-r)', // red
  y: 'var(--c-y)', // gold (pins, contacts)
  o: 'var(--c-o)', // orange
  b: 'var(--c-b)', // blue
  c: 'var(--c-c)', // cyan
  B: 'var(--c-B)', // board green
  v: 'var(--c-v)', // dark board green
  C: 'var(--c-C)', // copper
  p: 'var(--c-p)', // pink
  G: 'var(--accent)', // signal: a bit that is ON
  m: 'var(--off)', // signal off / dim
}
