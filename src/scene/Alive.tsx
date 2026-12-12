import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, Object3D, type Group, type InstancedMesh } from 'three'
import { useStore } from '../state/store'
import { S } from './Part'

/**
 * Home-screen life: light pulses racing along the copper traces, a busy CPU die, a GPU "rendering" wave, blinking LEDs.
 * All of it is glow-only overlay (HDR colours so the bloom pass lights it) and fades away when a part is opened.
 * Coordinates are board voxels (x 0..55, z 0..39); the board mesh sits at world voxel (-28, 0, -20).
 */
const OX = -28
const OZ = -20
const wx = (x: number) => (x + OX) * S
const wz = (z: number) => (z + OZ) * S

interface Route {
  pts: [number, number][]
  color: string
  speed: number // voxels per second
  size: number // pulse size in voxels
}
const route = (pts: [number, number][], color: string, speed: number, size = 1): Route => ({ pts, color, speed, size })
const CYAN = '#60f0ff'
const GREEN = '#5df2a6'
const PINK = '#ff7ac8'
const GOLD = '#ffd84a'
const BLUE = '#7aa8ff'

const ROUTES: Route[] = []
for (let z = 10; z <= 24; z += 2) {
  // memory lanes: data goes both ways, like reads and writes
  const pts: [number, number][] = [
    [36, z + 0.5],
    [45, z + 0.5],
  ]
  ROUTES.push(route(z % 4 ? pts : [pts[1], pts[0]], CYAN, 16))
}
for (let x = 22; x <= 34; x += 2)
  ROUTES.push(
    route(
      [
        [x + 0.5, 26],
        [x + 0.5, 31],
      ],
      PINK,
      12,
    ),
  ) // graphics lanes
for (let z = 22; z <= 26; z += 2)
  ROUTES.push(
    route(
      [
        [10, z + 0.5],
        [19, z + 0.5],
      ],
      GREEN,
      10,
    ),
  ) // chipset to CPU
for (let x = 24; x <= 32; x += 2)
  ROUTES.push(
    route(
      [
        [x + 0.5, 3],
        [x + 0.5, 10],
      ],
      GOLD,
      9,
    ),
  ) // CPU power feed
ROUTES.push(
  route(
    [
      [-2, 18.5],
      [10, 18.5],
      [27, 18.5],
    ],
    GOLD,
    14,
    1.6,
  ), // PSU cable to the board
  route(
    [
      [8.5, 17],
      [8.5, 6.5],
      [22, 6.5],
    ],
    BLUE,
    12,
  ), // storage
  route(
    [
      [51, 24.5],
      [36.5, 24.5],
      [36.5, 12],
    ],
    CYAN,
    13,
  ),
  route(
    [
      [40.5, 38],
      [40.5, 30.5],
      [50, 30.5],
    ],
    BLUE,
    11,
  ), // network
)

const TAIL = [0, -1.1, -2.2] // pulse head + two fading trail cubes (voxels behind)
const TAIL_SCALE = [1, 0.7, 0.45]
const TAIL_GLOW = [3, 1.8, 0.9]

const dummy = new Object3D()
const tint = new Color()

/** A point `d` voxels along a polyline. */
function along(pts: [number, number][], seg: number[], total: number, d: number) {
  d = ((d % total) + total) % total
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) {
      const t = seg[i] === 0 ? 0 : d / seg[i]
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t] as const
    }
    d -= seg[i]
  }
  return pts[pts.length - 1]
}

export function Alive({ still }: { still: boolean }) {
  const root = useRef<Group>(null)
  const pulses = useRef<InstancedMesh>(null)
  const cores = useRef<InstancedMesh>(null)
  const bars = useRef<InstancedMesh>(null)
  const leds = useRef<InstancedMesh>(null)
  const fade = useRef(0)

  // Precompute route lengths and which pulses ride where (deterministic).
  const plan = useMemo(() => {
    const items: { r: Route; seg: number[]; total: number; phase: number }[] = []
    ROUTES.forEach((r, ri) => {
      const seg = r.pts.slice(1).map((p, i) => Math.hypot(p[0] - r.pts[i][0], p[1] - r.pts[i][1]))
      const total = seg.reduce((a, b) => a + b, 0)
      const n = Math.max(1, Math.round(total / 14))
      for (let i = 0; i < n; i++) items.push({ r, seg, total, phase: (i / n + ((ri * 0.37) % 1)) % 1 })
    })
    return items
  }, [])

  useLayoutEffect(() => {
    // Fixed colours: set once per instance (HDR so bloom picks them up).
    const m = pulses.current
    if (m)
      plan.forEach((p, i) =>
        TAIL.forEach((_, k) => m.setColorAt(i * 3 + k, tint.set(p.r.color).multiplyScalar(TAIL_GLOW[k]))),
      )
    if (m?.instanceColor) m.instanceColor.needsUpdate = true
    const l = leds.current
    if (l) {
      ;['#5df2a6', '#ffd84a', '#ff5a4a', '#5df2a6', '#ffd84a', '#ff5a4a'].forEach((c, i) =>
        l.setColorAt(i, tint.set(c).multiplyScalar(2.5)),
      )
      if (l.instanceColor) l.instanceColor.needsUpdate = true
    }
  }, [plan])

  useFrame(({ clock }, dt) => {
    const g = root.current
    if (!g) return
    const home = useStore.getState().view === 'board'
    fade.current += ((home ? 1 : 0) - fade.current) * (1 - Math.exp(-6 * dt))
    const f = fade.current
    g.visible = f > 0.02
    if (!g.visible) return
    const t = clock.elapsedTime

    // 1. light pulses along the traces
    const m = pulses.current
    if (m) {
      plan.forEach((p, i) => {
        const d = (t * p.r.speed + p.phase * p.total) % p.total
        const edge = Math.min(1, Math.min(d, p.total - d) / 1.5) // shrink at both ends so pulses appear/vanish softly
        TAIL.forEach((back, k) => {
          const [x, z] = along(p.r.pts, p.seg, p.total, d + back)
          dummy.position.set(wx(x), 3.9 * S, wz(z))
          dummy.scale.setScalar(p.r.size * TAIL_SCALE[k] * 1.25 * S * f * edge)
          dummy.updateMatrix()
          m.setMatrixAt(i * 3 + k, dummy.matrix)
        })
      })
      m.instanceMatrix.needsUpdate = true
    }

    // 2. CPU: a 4x4 grid of cores on the lid; a few flare at any moment, a scan line sweeps across
    const c = cores.current
    if (c) {
      for (let i = 0; i < 16; i++) {
        const cx = i % 4
        const cz = i >> 2
        const busy = Math.max(0, Math.sin(t * (2.2 + (i % 5) * 0.7) + i * 1.9)) ** 3
        const scan = Math.max(0, 1 - Math.abs(((t * 0.9) % 5) - 0.5 - cx - cz * 0.4) * 1.3)
        const v = 0.12 + busy * 1.6 + scan * 1.2
        c.setColorAt(i, tint.set(i % 3 ? '#5df2a6' : '#60f0ff').multiplyScalar(v * f))
        dummy.position.set((-4 + cx * 2 + 1) * S, 7.12 * S, (-6 + cz * 2 + 1) * S) // lid top, world voxels
        dummy.scale.set(1.5 * S, 0.3 * S * f, 1.5 * S)
        dummy.updateMatrix()
        c.setMatrixAt(i, dummy.matrix)
      }
      c.instanceMatrix.needsUpdate = true
      if (c.instanceColor) c.instanceColor.needsUpdate = true
    }

    // 3. GPU: a wave of bars rolling across the shroud, "painting" a frame
    const b = bars.current
    if (b) {
      for (let i = 0; i < 12; i++) {
        const bx = i % 3
        const bz = i >> 2
        const h = 0.4 + (0.5 + 0.5 * Math.sin(t * 5 - bz * 1.4 - bx * 0.9)) * 2.4
        dummy.position.set((-3 + bx) * S + S / 2, (11 + h / 2) * S, (10 + bz * 2) * S + S / 2)
        dummy.scale.set(0.8 * S, h * S * f, 0.8 * S)
        dummy.updateMatrix()
        b.setMatrixAt(i, dummy.matrix)
        b.setColorAt(i, tint.set(h > 1.8 ? '#ff7ac8' : '#ffd0ea').multiplyScalar(1.2 + h * 0.5))
      }
      b.instanceMatrix.needsUpdate = true
      if (b.instanceColor) b.instanceColor.needsUpdate = true
    }

    // 4. Status LEDs along the front edge: a chase with a heartbeat flicker
    const l = leds.current
    if (l) {
      for (let i = 0; i < 6; i++) {
        const on = 0.35 + 0.65 * Math.max(0, Math.sin(t * 3 - i * 0.9)) ** 2
        dummy.position.set(wx(30 + i * 3 + 0.5), 3.5 * S, wz(38.5))
        dummy.scale.setScalar(1.05 * S * (0.6 + 0.4 * on) * f)
        dummy.updateMatrix()
        l.setMatrixAt(i, dummy.matrix)
      }
      l.instanceMatrix.needsUpdate = true
    }
  })

  if (still) return null
  return (
    <group ref={root} visible={false}>
      <instancedMesh ref={pulses} args={[undefined, undefined, plan.length * 3]} frustumCulled={false}>
        <boxGeometry />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={cores} args={[undefined, undefined, 16]} frustumCulled={false}>
        <boxGeometry />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={bars} args={[undefined, undefined, 12]} frustumCulled={false}>
        <boxGeometry />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={leds} args={[undefined, undefined, 6]} frustumCulled={false}>
        <boxGeometry />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  )
}
