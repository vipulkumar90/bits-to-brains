import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, Object3D, type Group, type InstancedMesh, type Mesh } from 'three'
import { bootLevel, useStore } from '../state/store'
import { fanHum, sfx } from '../game/sfx'
import { STOPS, TOTAL_S, packetWorld, tourAt } from './tour'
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

const LED_COLORS = ['#5df2a6', '#ffd84a', '#ff5a4a', '#60f0ff', '#ff7ac8', '#ffffff']
/** Small things on the board you can click for a Bitsy one-liner (board voxels: centre x, y, z and size). */
const POKES: { key: string; c: [number, number, number]; size: [number, number, number] }[] = [
  { key: 'battery', c: [7, 4.5, 33.5], size: [7, 3, 7] },
  { key: 'audio', c: [32, 4.5, 1.5], size: [11, 3, 3] },
  { key: 'usb', c: [10, 5, 2], size: [12, 4, 4] },
  { key: 'net', c: [21, 5.5, 2], size: [8, 5, 4] },
  { key: 'chipset', c: [15, 4.5, 23.5], size: [8, 3, 7] },
  { key: 'bios', c: [6.5, 4, 27.5], size: [7, 2, 5] },
]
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
  const packet = useRef<Mesh>(null)
  const trail = useRef<InstancedMesh>(null)
  const ledCol = useRef([0, 1, 2, 0, 1, 2])
  const lastStep = useRef(-1)
  const hinted = useRef(false)
  const dinged = useRef(false)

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
      ledCol.current.forEach((c, i) => l.setColorAt(i, tint.set(LED_COLORS[c]).multiplyScalar(2.5)))
      if (l.instanceColor) l.instanceColor.needsUpdate = true
    }
    const tr = trail.current
    if (tr) {
      for (let i = 0; i < 10; i++) tr.setColorAt(i, tint.set('#ffe9a0').multiplyScalar(4 - i * 0.3))
      if (tr.instanceColor) tr.instanceColor.needsUpdate = true
    }
  }, [plan])

  useFrame(({ clock }, dt) => {
    const g = root.current
    if (!g) return
    const st = useStore.getState()
    const home = st.view === 'board'
    const t = clock.elapsedTime
    // Poke / boot state shared by the effects below.
    const pk = st.poke
    const age = pk ? (performance.now() - pk.at) / 1000 : 9
    const spinK = bootLevel(0.5, 2.4, still) ** 2 * (1 + (age < 4 && !still ? 5 * Math.exp(-age * 1.4) : 0))
    fanHum(home && !still ? Math.min(1, spinK * 0.45) : 0) // fan hum follows the spin (silent unless Sound is on)
    if (home && !hinted.current && !still && t > 9 && st.tour < 0 && performance.now() - st.lastInteract > 6000) {
      hinted.current = true
      st.say('ui.hint2', 6000)
    }
    fade.current += ((home ? 1 : 0) - fade.current) * (1 - Math.exp(-6 * dt))
    const f = fade.current
    g.visible = f > 0.02
    if (!g.visible) return
    const bootP = bootLevel(1.0, 1.4, still) // light pulses start flowing
    const bootC = bootLevel(0.6, 1.0, still) // the CPU wakes
    const bootG = bootLevel(1.3, 1.0, still) // the GPU wakes

    // 1. light pulses along the traces
    const m = pulses.current
    if (m) {
      plan.forEach((p, i) => {
        const d = (t * p.r.speed + p.phase * p.total) % p.total
        const edge = Math.min(1, Math.min(d, p.total - d) / 1.5) // shrink at both ends so pulses appear/vanish softly
        TAIL.forEach((back, k) => {
          const [x, z] = along(p.r.pts, p.seg, p.total, d + back)
          dummy.position.set(wx(x), 3.9 * S, wz(z))
          dummy.scale.setScalar(p.r.size * TAIL_SCALE[k] * 1.25 * S * f * edge * bootP)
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
        const flare = pk?.id === 'cpu' ? 2.5 * Math.exp(-age * 2.5) : 0 // poke: every core lights up
        const v = (0.12 + busy * 1.6 + scan * 1.2 + flare) * bootC
        c.setColorAt(i, tint.set(i % 3 ? '#5df2a6' : '#60f0ff').multiplyScalar(v * f))
        dummy.position.set((-4 + cx * 2 + 1) * S, 7.12 * S, (-6 + cz * 2 + 1) * S) // lid top, world voxels
        dummy.scale.set(1.5 * S, 0.3 * S * f * (0.3 + 0.7 * bootC), 1.5 * S)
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
        const spike = pk?.id === 'gpu' ? 1 + 1.2 * Math.exp(-age * 2.5) : 1
        const h = (0.4 + (0.5 + 0.5 * Math.sin(t * 5 - bz * 1.4 - bx * 0.9)) * 2.4) * spike * (0.2 + 0.8 * bootG)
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
        const lit = bootLevel(0.3 + i * 0.22, 0.15, still) // power-up: they switch on one after another
        dummy.position.set(wx(30 + i * 3 + 0.5), 3.5 * S, wz(38.5))
        dummy.scale.setScalar(1.05 * S * (0.6 + 0.4 * on) * f * lit)
        dummy.updateMatrix()
        l.setMatrixAt(i, dummy.matrix)
      }
      l.instanceMatrix.needsUpdate = true
    }

    // 5. "Follow the data": a glowing packet with a comet tail; each stop outlines its part and shows a caption.
    const pk2 = packet.current
    const tr = trail.current
    if (pk2 && tr) {
      const touring = st.tour >= 0
      pk2.visible = touring
      tr.visible = touring
      if (touring) {
        hinted.current = true // no "psst" hint during or right after a tour
        const el = (performance.now() - st.tourT0) / 1000
        const cur = tourAt(el)
        if (el >= TOTAL_S) {
          st.stopTour()
          st.say('tour.done', 7000)
          sfx.tada()
          lastStep.current = -1
        } else {
          if (cur.step !== lastStep.current) {
            lastStep.current = cur.step
            dinged.current = false
            useStore.setState({ tour: cur.step, hovered: STOPS[cur.step].id })
            st.say(`tour.s${cur.step}`, 0)
            if (cur.step > 0) sfx.whoosh()
          }
          if (!cur.moving && !dinged.current) {
            dinged.current = true // arrived: ring the bell once
            sfx.ding()
          }
          const hold = cur.moving ? 1 : 1 + 0.18 * Math.sin(t * 9) // the packet throbs while it waits at a stop
          const [px, py, pz] = cur.p
          pk2.position.set(wx(px), py * S, wz(pz))
          pk2.scale.setScalar(1.9 * S * hold)
          pk2.getWorldPosition(packetWorld)
          for (let i = 0; i < 10; i++) {
            const q = tourAt(Math.max(0, el - i * 0.05)).p
            dummy.position.set(wx(q[0]), q[1] * S, wz(q[2]))
            dummy.scale.setScalar(S * Math.max(0.25, 1.4 - i * 0.12) * (cur.moving ? 1 : 0.4))
            dummy.updateMatrix()
            tr.setMatrixAt(i, dummy.matrix)
          }
          tr.instanceMatrix.needsUpdate = true
        }
      } else lastStep.current = -1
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
      <mesh ref={packet} visible={false}>
        <boxGeometry />
        <meshBasicMaterial color={[5, 4.2, 2]} toneMapped={false} />
      </mesh>
      <instancedMesh ref={trail} args={[undefined, undefined, 10]} frustumCulled={false} visible={false}>
        <boxGeometry />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      {/* Invisible click targets: the six LEDs and a few small parts that answer with a Bitsy line. */}
      {Array.from({ length: 6 }, (_, i) => (
        <Poke
          key={`led${i}`}
          c={[30 + i * 3 + 0.5, 3.5, 38.5]}
          size={[2.6, 2.6, 2.6]}
          onPoke={() => {
            ledCol.current[i] = (ledCol.current[i] + 1) % LED_COLORS.length
            const l = leds.current
            if (l) {
              l.setColorAt(i, tint.set(LED_COLORS[ledCol.current[i]]).multiplyScalar(2.5))
              if (l.instanceColor) l.instanceColor.needsUpdate = true
            }
            sfx.tick()
            useStore.getState().say('pokes.led', 2500)
          }}
        />
      ))}
      {POKES.map((p) => (
        <Poke
          key={p.key}
          c={p.c}
          size={p.size}
          onPoke={() => {
            sfx.pop()
            useStore.getState().say(`pokes.${p.key}`, 4500)
          }}
        />
      ))}
    </group>
  )
}

/** An invisible box that reacts to clicks (and shows a pointer cursor) without opening a part. Board voxel units. */
function Poke({
  c,
  size,
  onPoke,
}: {
  c: [number, number, number]
  size: [number, number, number]
  onPoke: () => void
}) {
  return (
    <mesh
      position={[wx(c[0]), c[1] * S, wz(c[2])]}
      scale={[size[0] * S, size[1] * S, size[2] * S]}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => (document.body.style.cursor = '')}
      onClick={(e) => {
        e.stopPropagation()
        if (useStore.getState().view === 'board') onPoke()
      }}
    >
      <boxGeometry />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}
