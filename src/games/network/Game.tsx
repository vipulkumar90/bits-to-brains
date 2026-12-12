import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { useTranslation } from 'react-i18next'
import { blip } from '../../game/progress'
import { Block } from '../../scene/prim'
import { useStore } from '../../state/store'
import { finish } from '../shell'
import { PIECES, ROADS, brokenRoad, goodRoad, send, start, won, type Net } from './logic'
import { PropMat } from '../../scene/PropMat'

const ROAD_Z = (r: number) => -1.6 + r * 1.6
const HOME = -3.6
const SERVER = 3.4
const FLIGHT = 0.9 // seconds a parcel takes to travel

/** Packet Post: tap a road to send the next photo piece. A broken road loses it: pick another one. */
export default function Game() {
  const { t } = useTranslation()
  const n = useRef<Net>(start())
  const shownBroken = useRef(brokenRoad(0))
  const fly = useRef<{ road: number; t: number; ok: boolean; next: Net } | null>(null)
  const parcel = useRef<Group>(null)
  const crosses = useRef<(Group | null)[]>([])
  const tiles = useRef<(Group | null)[]>([])
  const done = useRef(false)

  const report = (msg?: string) =>
    useStore
      .getState()
      .setStatus(
        msg ?? t('game.network.status', { n: n.current.delivered.filter(Boolean).length, total: PIECES }),
        n.current.delivered.filter(Boolean).length / PIECES,
      )
  const go = (road: number) => {
    if (fly.current || done.current) return
    const r = send(n.current, road)
    fly.current = { road, t: 0, ok: r.ok, next: r.n }
    blip(440, 0.06)
  }
  useEffect(() => {
    report()
    return useStore.subscribe((s, p) => s.assist !== p.assist && go(goodRoad(n.current)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useFrame((_, dt) => {
    const f = fly.current
    const p = parcel.current
    if (f && p) {
      f.t += dt
      const k = Math.min(1, f.t / FLIGHT)
      const stop = f.ok ? 1 : 0.5 // a broken road stops the parcel half way
      p.visible = true
      p.position.set(
        HOME + (SERVER - HOME) * Math.min(k, stop),
        0.5 + Math.sin(Math.min(k, stop) * Math.PI) * 0.4,
        ROAD_Z(f.road),
      )
      p.scale.setScalar(!f.ok && k >= 0.5 ? Math.max(0, 1 - (k - 0.5) * 6) : 1)
      if (k >= 1) {
        n.current = f.next
        fly.current = null
        p.visible = false
        shownBroken.current = brokenRoad(n.current.sent)
        if (f.ok) blip(780, 0.1)
        else blip(150, 0.2)
        report(f.ok ? undefined : t('game.network.lost'))
        if (won(n.current)) {
          done.current = true
          finish()
        }
      }
    }
    crosses.current.forEach((g, i) => g && (g.visible = i === shownBroken.current))
    tiles.current.forEach((g, i) => g && (g.visible = n.current.delivered[i]))
  })

  return (
    <group>
      <Block c="d" size={[10, 0.3, 5.5]} position={[0, -0.15, 0]} />
      <Block c="g" size={[1.2, 1, 1.2]} position={[HOME - 0.4, 0.5, 0]} />
      <Block c="b" size={[1.6, 1.4, 1.6]} position={[SERVER + 0.5, 0.7, 0]} />
      {Array.from({ length: ROADS }, (_, r) => (
        <group key={r}>
          <mesh
            position={[(HOME + SERVER) / 2, 0.02, ROAD_Z(r)]}
            onClick={() => go(r)}
            onPointerOver={() => (document.body.style.cursor = 'pointer')}
            onPointerOut={() => (document.body.style.cursor = '')}
          >
            <boxGeometry args={[SERVER - HOME, 0.08, 1]} />
            <PropMat color="#7a8a86" />
          </mesh>
          <group ref={(g) => void (crosses.current[r] = g)} position={[0, 0.1, ROAD_Z(r)]}>
            <Block c="r" size={[0.9, 0.4, 0.2]} rotation={[0, 0.78, 0]} />
            <Block c="r" size={[0.9, 0.4, 0.2]} rotation={[0, -0.78, 0]} />
          </group>
        </group>
      ))}
      {/* the photo, in 4 pieces, assembling on the server */}
      {Array.from({ length: PIECES }, (_, i) => (
        <group key={i} ref={(g) => void (tiles.current[i] = g)}>
          <Block
            c={(['y', 'o', 'r', 'v'] as const)[i]}
            size={[0.6, 0.15, 0.6]}
            position={[SERVER + 0.2 + (i % 2) * 0.62, 1.5, -0.3 + Math.floor(i / 2) * 0.62]}
          />
        </group>
      ))}
      <group ref={parcel} visible={false}>
        <Block c="y" size={[0.5, 0.4, 0.5]} />
      </group>
    </group>
  )
}
