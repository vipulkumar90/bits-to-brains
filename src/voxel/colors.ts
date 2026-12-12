/** Voxel palette (hex, because vertex colours cannot use CSS variables). Matches --c-* in tokens.css. */
export const VOXEL_COLORS: Record<string, string> = {
  k: '#14161c',
  w: '#f4f1e6',
  g: '#a9b0ac',
  d: '#4b5550',
  s: '#7c8a96',
  r: '#e0483c',
  y: '#e8b830',
  o: '#e8802c',
  b: '#3c70e0',
  c: '#38c8d8',
  B: '#1f7a4f',
  v: '#155a3a',
  C: '#c8783c',
  p: '#e868a0',
  m: '#3a4742',
  q: '#9fb0a6', // silkscreen ink: softer than white so it never blooms
  // Glowing colours (caught by the bloom effect): LEDs, die, screens.
  G: '#5df2a6',
  Y: '#ffd84a',
  R: '#ff5a4a',
  L: '#60f0ff',
}
/** Letters drawn with the unlit-but-bright material so bloom picks them up. */
export const GLOW = new Set(['G', 'Y', 'R', 'L'])
