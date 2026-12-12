/** All eight clickable parts, built from voxel boxes. Dimensions are in voxels (1 voxel = 0.1 world units). */
import { VoxelGrid } from '../grid'
import type { PartModel, Sub } from './types'
import { detailBoard } from './board-detail'

const sub = (
  id: string,
  grid: VoxelGrid,
  pos: [number, number, number],
  size: [number, number, number],
  explode: [number, number, number] = [0, 0, 0],
  extra: Partial<Sub> = {},
): Sub => ({ id, grid, pos, size, explode, ...extra })

/** Fan wheel on the x/y plane (thickness d): a hub plus swirled blades, so it reads as a fan while it spins. */
function wheel(r: number, d: number, blade = 'g', hub = 'k') {
  const g = new VoxelGrid()
  for (let x = -r; x <= r; x++)
    for (let y = -r; y <= r; y++) {
      const d2 = x * x + y * y
      if (d2 > r * r + 1) continue
      let c: string | null = null
      if (d2 <= 2) c = hub
      else {
        // 4 blades: angle plus a twist that grows with radius, folded into one quarter turn
        const a = Math.atan2(y, x) + Math.sqrt(d2) * 0.35
        const q = Math.PI / 2
        if (((a % q) + q) % q < q * 0.55) c = blade
      }
      if (c) for (let z = 0; z < d; z++) g.set(r + x, r + y, z, c)
    }
  return g
}

// ---------------- CPU: socket, chip, metal lid, glowing die ----------------
function cpu(): PartModel {
  const socket = new VoxelGrid().box(0, 0, 0, 16, 1, 16, 'd')
  for (let i = 1; i < 15; i += 2) {
    socket.set(i, 1, 0, 'g')
    socket.set(i, 1, 15, 'g')
    socket.set(0, 1, i, 'g')
    socket.set(15, 1, i, 'g')
  }
  // contact-pin field inside the socket, a retention frame on the rim and a lever arm
  for (let x = 2; x < 14; x += 2) for (let z = 2; z < 14; z += 2) socket.set(x, 1, z, 'y')
  for (let i = 0; i < 16; i += 2) socket.set(i, 1, 1, 's').set(i, 1, 14, 's')
  socket.box(15, 1, 2, 1, 2, 1, 'g').box(15, 3, 2, 1, 1, 12, 'g').set(15, 2, 13, 'r')
  const pcb = new VoxelGrid().box(0, 0, 0, 12, 1, 12, 'B')
  for (let i = 1; i < 11; i += 2) {
    pcb.set(i, 0, 0, 'y')
    pcb.set(i, 0, 11, 'y')
    pcb.set(0, 0, i, 'y')
    pcb.set(11, 0, i, 'y')
  }
  // little decoupling parts in the free rim of the chip carrier
  for (let i = 2; i < 10; i += 2) {
    pcb.set(i, 1, 0, 'C').set(i, 1, 11, 'k')
    pcb.set(0, 1, i, 'k').set(11, 1, i, 'C')
  }
  pcb.set(0, 0, 0, 'w') // pin-1 triangle mark
  // the die is four cores: two light, two glowing in a different colour
  const die = new VoxelGrid().box(0, 0, 0, 4, 1, 4, 'L')
  die.box(0, 0, 0, 2, 1, 2, 'G').box(2, 0, 2, 2, 1, 2, 'G')
  const lid = new VoxelGrid().box(0, 0, 0, 10, 2, 10, 's')
  lid.box(1, 1, 1, 8, 1, 8, 'g').box(0, 1, 0, 10, 1, 1, 's').box(0, 1, 9, 10, 1, 1, 's') // raised rim, brushed top
  lid.set(0, 1, 0, 'k') // pin-1 corner mark
  for (let i = 2; i < 8; i += 2) lid.set(i, 1, 4, 'd').set(i + 1, 1, 5, 'd') // laser-etched marks
  lid.box(7, 1, 7, 2, 1, 2, 'k')
  return {
    id: 'cpu',
    focus: [0, 5, -2],
    radius: 14,
    labelY: 14,
    subs: [
      sub('socket', socket, [-8, 3, -10], [16, 1, 16]),
      sub('chip', pcb, [-6, 4, -8], [12, 1, 12], [0, 4, 0]),
      sub('die', die, [-2, 5, -4], [4, 1, 4], [0, 9, 0]),
      sub('lid', lid, [-5, 5, -7], [10, 2, 10], [0, 15, 0]),
    ],
  }
}

// ---------------- RAM: two upright sticks ----------------
function stick() {
  const g = new VoxelGrid().box(1, 0, 0, 1, 12, 16, 'B')
  // memory chips on both faces, with a white pin-1 dot and a printed label stripe
  for (const z of [1, 5, 9, 13]) {
    const zz = z - 1 > 0 ? z - 1 : 0
    g.box(2, 3, zz, 1, 7, 3, 'k').box(0, 3, zz, 1, 7, 3, 'k')
    g.set(2, 9, zz, 'w')
      .set(0, 9, zz, 'w')
      .set(2, 6, zz + 1, 'g')
  }
  for (let z = 0; z < 16; z += 2) g.set(1, 0, z, 'y').set(0, 0, z, 'y').set(2, 0, z, 'y') // gold fingers
  g.box(1, 0, 8, 1, 2, 1, '.') // key notch: stops the stick going in backwards
  for (const z of [3, 11]) g.set(2, 2, z, 'C').set(0, 2, z, 'C') // tiny capacitors between the chips
  g.box(1, 11, 0, 1, 1, 2, 'w').box(1, 11, 14, 1, 1, 2, 'w') // ejector ears
  g.set(1, 11, 7, 'G') // activity LED
  return g
}
const ram = (): PartModel => ({
  id: 'ram',
  focus: [19, 8, -4],
  radius: 12,
  labelY: 12,
  subs: [
    sub('stick1', stick(), [16, 3, -12], [3, 12, 16], [-3, 6, 0]),
    sub('stick2', stick(), [20, 3, -12], [3, 12, 16], [3, 14, 0]),
  ],
})

// ---------------- Storage: a small flash drive card with chips ----------------
function storage(): PartModel {
  const pcb = new VoxelGrid().box(0, 0, 0, 12, 1, 4, 'B')
  for (let z = 0; z < 4; z++) pcb.set(0, 0, z, 'y')
  pcb.set(0, 0, 1, 'B') // the connector key gap
  pcb.box(6, 1, 0, 1, 1, 1, 'C').box(6, 1, 3, 1, 1, 1, 'k').box(10, 1, 0, 1, 1, 1, 'k').box(10, 1, 3, 1, 1, 1, 'C')
  pcb.set(11, 0, 1, '.').set(11, 0, 2, '.') // screw notch at the far end
  pcb.set(11, 0, 0, 'g').set(11, 0, 3, 'g')
  const chipA = new VoxelGrid().box(0, 0, 0, 3, 1, 3, 'k').set(0, 0, 0, 'w')
  chipA.set(1, 0, 1, 'd') // controller
  const chipB = new VoxelGrid().box(0, 0, 0, 3, 1, 3, 'k').set(1, 0, 1, 'g').set(0, 0, 0, 'w')
  const label = new VoxelGrid().box(0, 0, 0, 3, 1, 3, 'b').box(0, 0, 1, 3, 1, 1, 'w').set(2, 0, 2, 'k')
  return {
    id: 'storage',
    focus: [-20, 5, -8],
    radius: 10,
    labelY: 11,
    subs: [
      sub('card', pcb, [-26, 3, -10], [12, 1, 4]),
      sub('chipA', chipA, [-23, 4, -9.5 as number], [3, 1, 3], [0, 6, 0]),
      sub('chipB', chipB, [-19, 4, -9.5 as number], [3, 1, 3], [0, 10, 0]),
      sub('label', label, [-15, 4, -9.5 as number], [3, 1, 3], [0, 14, 0]),
    ],
  }
}

// ---------------- GPU: card lying over the board, shroud, two spinning fans ----------------
function gpu(): PartModel {
  const pcb = new VoxelGrid().box(0, 0, 0, 32, 1, 9, 'B')
  for (let x = 4; x < 28; x += 2) pcb.set(x, -1, 4, 'y')
  // graphics chip with memory chips around it, power-stage chokes and traces (visible when the shroud lifts off)
  pcb.box(12, 1, 2, 8, 1, 5, 'd').box(13, 2, 3, 6, 1, 3, 'k').box(14, 2, 4, 4, 1, 1, 'L').set(12, 1, 2, 'w')
  for (let i = 0; i < 4; i++) pcb.box(4, 1, 1 + i * 2, 3, 1, 1, 'k').box(23, 1, 1 + i * 2, 3, 1, 1, 'k') // memory
  for (let x = 28; x < 31; x++)
    pcb.box(x, 1, 1, 1, 2, 2, 'd').box(x, 1, 6, 1, 2, 2, 'd').set(x, 3, 1, 'g').set(x, 3, 6, 'g')
  for (let x = 2; x < 31; x += 2) pcb.set(x, 0, 8, 'y').set(x, 0, 0, 'C') // pads and a copper rail
  pcb.box(2, 1, 4, 1, 1, 3, 'C').box(8, 1, 7, 3, 1, 1, 'C').box(20, 1, 7, 3, 1, 1, 'k')
  const shroud = new VoxelGrid().box(0, 0, 0, 32, 2, 9, 'd')
  for (const cx of [9, 22]) shroud.disc(cx, 4, 0, 2, 4, '.') // fan holes (hole punched in x/z)
  shroud.box(0, 1, 0, 32, 1, 1, 'k').box(0, 1, 8, 32, 1, 1, 'k').box(14, 1, 8, 5, 1, 1, 'G') // trim and a glowing logo bar
  for (let x = 2; x < 30; x += 4) shroud.set(x, 1, 1, 'g').set(x + 1, 1, 7, 'g') // screws
  const bracket = new VoxelGrid().box(0, 0, 0, 1, 6, 9, 'g')
  for (const z of [1, 4]) bracket.box(0, 3, z, 1, 2, 2, 'k') // video-out openings
  bracket.box(0, 0, 7, 1, 2, 1, 'k').set(0, 5, 4, 'k')
  const fan = wheel(3, 1, 'g', 'w')
  return {
    id: 'gpu',
    focus: [-2, 9, 13],
    radius: 16,
    labelY: 15,
    subs: [
      sub('pcb', pcb, [-18, 7, 9], [32, 1, 9]),
      sub('shroud', shroud, [-18, 9, 9], [32, 2, 9], [0, 10, 0]),
      sub('fanA', fan, [-12, 11, 11], [7, 7, 1], [0, 14, 0], { spin: { axis: 'y', speed: 4 } }),
      sub('fanB', fan, [1, 11, 11], [7, 7, 1], [0, 18, 0], { spin: { axis: 'y', speed: 4 } }),
      sub('bracket', bracket, [-19, 5, 9], [1, 6, 9], [-6, 0, 0]),
    ],
  }
}

// ---------------- Power: PSU box + cable + connector ----------------
function power(): PartModel {
  const body = new VoxelGrid().box(0, 0, 0, 14, 10, 12, 'd')
  for (let x = 2; x < 12; x += 2) for (let y = 2; y < 8; y += 2) body.set(x, y, 12 - 1, 'd') // vents
  body.box(10, 7, 11, 2, 2, 1, 'y').set(2, 8, 11, 'R')
  body.box(1, 9, 1, 12, 1, 10, 'm').box(2, 9, 2, 6, 1, 3, 'y').box(2, 9, 6, 8, 1, 3, 'k') // top label with a warning plate
  for (const [x, y] of [
    [2, 1],
    [11, 1],
    [2, 8],
    [11, 8],
  ])
    body.set(x, y, 11, 'g') // front screws
  for (let x = 3; x < 11; x += 2) body.box(x, 3, 12, 1, 4, 1, 'k') // fan grille slots
  body.box(8, 2, 0, 4, 3, 1, 'g').box(9, 3, 0, 2, 1, 1, 'k').box(1, 4, 0, 2, 2, 1, 'R') // mains socket + red rocker switch
  const cable = new VoxelGrid().box(0, 0, 0, 12, 1, 1, 'y').box(0, 0, 1, 12, 1, 1, 'r').box(0, 0, 2, 12, 1, 1, 'k')
  const conn = new VoxelGrid().box(0, 0, 0, 2, 3, 8, 'w')
  for (let z = 0; z < 8; z++) conn.set(z % 2, 3 - 1, z, 'k').set((z + 1) % 2, 3 - 1, z, 'y') // 24 pin holes, checker pattern
  conn.box(0, 0, 3, 1, 1, 2, 'g')
  return {
    id: 'power',
    focus: [-36, 5, -6],
    radius: 12,
    labelY: 14,
    subs: [
      sub('box', body, [-44, 0, -12], [14, 10, 12], [0, 8, 0]),
      sub('cable', cable, [-30, 1, -3], [12, 1, 1], [0, 3, 0]),
      sub('connector', conn, [-27, 3, -6], [2, 3, 8], [-2, 8, 0]),
    ],
  }
}

// ---------------- Fan: standing case fan with spinning blades ----------------
function fan(): PartModel {
  const frame = new VoxelGrid().box(0, 0, 0, 16, 16, 2, 'k')
  for (let x = 1; x < 15; x++)
    for (let y = 1; y < 15; y++)
      if ((x - 7.5) ** 2 + (y - 7.5) ** 2 <= 49) for (let z = 0; z < 2; z++) frame.set(x, y, z, '.')
  // mounting screws, 3 spokes holding the motor, and a glowing ring light round the opening
  for (const [x, y] of [
    [0, 0],
    [15, 0],
    [0, 15],
    [15, 15],
  ])
    frame.set(x, y, 0, 'g').set(x, y, 1, 'g')
  for (let x = 0; x < 16; x++)
    for (let y = 0; y < 16; y++) {
      const d2 = (x - 7.5) ** 2 + (y - 7.5) ** 2
      if (d2 > 49 && d2 <= 58) frame.set(x, y, 1, 'L')
    }
  frame.box(1, 7, 0, 6, 1, 1, 'd').box(9, 8, 0, 6, 1, 1, 'd').box(8, 9, 0, 1, 6, 1, 'd') // spokes
  frame.box(7, 7, 0, 2, 2, 1, 'd')
  const blades = wheel(6, 1, 'g', 'w')
  const stand = new VoxelGrid()
    .box(0, 0, 0, 6, 2, 4, 'd')
    .box(0, 0, 0, 6, 1, 1, 'k')
    .box(0, 0, 3, 6, 1, 1, 'k')
    .box(2, 1, 1, 2, 1, 2, 'g')
  return {
    id: 'fan',
    focus: [14, 9, -26],
    radius: 14,
    labelY: 15,
    subs: [
      sub('stand', stand, [9, 0, -27], [6, 2, 4]),
      sub('frame', frame, [6, 2, -26], [16, 16, 2], [0, 0, -5]),
      sub('blades', blades, [8, 4, -25], [13, 13, 1], [0, 0, 6], { spin: { axis: 'z', speed: 9 } }),
    ],
  }
}

// ---------------- Network: Wi-Fi card with two antennas ----------------
function network(): PartModel {
  const card = new VoxelGrid().box(0, 0, 0, 8, 8, 1, 'B')
  for (let x = 0; x < 8; x += 2) card.set(x, 0, 0, 'y')
  card.box(2, 2, 0, 4, 4, 1, 'k').set(3, 3, 0, 'L').set(2, 2, 0, 'w')
  card.set(1, 1, 0, 'C').set(6, 1, 0, 'k').set(1, 6, 0, 'k').set(6, 6, 0, 'C') // small parts round the chip
  card.set(0, 7, 0, 'y').set(7, 7, 0, 'y').set(7, 4, 0, 'g').set(0, 4, 0, 'g') // antenna sockets
  card.box(3, 6, 0, 2, 1, 1, 'C') // trace to the antenna sockets
  const antenna = new VoxelGrid().box(0, 0, 0, 1, 12, 1, 'k').box(0, 12, 0, 1, 1, 1, 'R')
  antenna.box(-1, 0, -1, 3, 1, 3, 'g').box(0, 1, 0, 1, 2, 1, 'g') // hinge base
  for (const y of [4, 7, 10]) antenna.set(0, y, 0, 'd')
  return {
    id: 'network',
    focus: [24, 8, 14],
    radius: 12,
    labelY: 17,
    subs: [
      sub('card', card, [20, 3, 14], [8, 8, 1], [0, 0, 6]),
      sub('antennaL', antenna, [19, 8, 14], [1, 13, 1], [-6, 6, 0], { bob: 0.6 }),
      sub('antennaR', antenna, [28, 8, 14], [1, 13, 1], [6, 6, 0], { bob: 0.6 }),
    ],
  }
}

// ---------------- Software (OS): floating game-cartridge ----------------
function software(): PartModel {
  const body = new VoxelGrid().box(0, 0, 0, 12, 14, 3, 'p')
  body.box(1, 1, 3, 10, 4, 1, 'k').box(2, 7, 3, 8, 6, 1, 'w')
  for (let x = 2; x < 10; x += 2) body.set(x, 0, 0, 'y').set(x, 0, 1, 'y').set(x, 0, 2, 'y') // edge contacts
  body.box(0, 13, 0, 2, 1, 3, '.') // notch
  for (let y = 3; y < 12; y += 2) body.set(0, y, 1, 'v').set(11, y, 1, 'v') // grip ridges
  body.set(10, 12, 3, 'G') // power light
  body.box(2, 2, 3, 3, 1, 1, 'g').box(7, 2, 3, 3, 1, 1, 'g')
  const glow = new VoxelGrid().box(0, 0, 0, 8, 1, 1, 'G')
  const label = new VoxelGrid().text(0, 0, 0, 'OS', 'k')
  return {
    id: 'software',
    focus: [-18, 22, 2],
    radius: 12,
    labelY: 14,
    subs: [
      sub('cart', body, [-24, 17, 0], [12, 14, 3], [0, 0, 0], { bob: 1.2 }),
      sub('glow', glow, [-22, 18, 3.5 as number], [8, 1, 1], [0, 0, 5], { bob: 1.2 }),
      sub('label', label, [-21, 23, 3.5 as number], [7, 5, 1], [0, 0, 10], { bob: 1.2 }),
    ],
  }
}

export const PARTS: Record<string, PartModel> = {
  cpu: cpu(),
  ram: ram(),
  storage: storage(),
  gpu: gpu(),
  power: power(),
  fan: fan(),
  network: network(),
  software: software(),
}

// ---------------- Board + turntable ----------------
export function boardSubs(): Sub[] {
  const b = new VoxelGrid().box(0, 0, 0, 56, 3, 40, 'v')
  b.box(0, 2, 0, 56, 1, 40, 'B')
  // copper traces: straight runs between the parts
  const trace = (x: number, z: number, w: number, d: number) => b.box(x, 2, z, w, 1, d, 'C')
  trace(28, 14, 6, 1)
  trace(28, 14, 1, 12)
  trace(10, 18, 18, 1)
  trace(36, 24, 16, 1)
  trace(36, 12, 1, 12)
  trace(8, 6, 1, 12)
  trace(8, 6, 14, 1)
  trace(40, 30, 1, 8)
  trace(40, 30, 10, 1)
  trace(20, 30, 20, 1)
  trace(20, 24, 1, 6)
  // slots + mounting holes + capacitors
  b.box(10, 3, 30, 34, 1, 2, 'k') // GPU slot
  // RAM slots sit exactly under the two sticks (x 44..46 and 48..50), with a latch at each end
  for (const x of [44, 48]) {
    b.box(x, 3, 8, 3, 1, 17, 'k').box(x + 1, 4, 9, 1, 1, 15, 'd')
    b.box(x, 3, 7, 3, 3, 1, 'w').box(x, 3, 25, 3, 3, 1, 'w')
  }
  for (const [x, z] of [
    [2, 2],
    [53, 2],
    [2, 37],
    [53, 37],
  ])
    b.box(x, 2, z, 2, 1, 2, 'k').set(x, 2, z, 'g')
  for (const [x, z] of [
    [8, 4],
    [12, 4],
    [16, 4],
    [46, 26],
    [50, 26],
    [46, 32],
  ])
    b.box(x, 3, z, 2, 3, 2, 'k').box(x, 5, z, 2, 1, 2, 'g')
  // 8 tiny glowing status LEDs along the front edge
  for (let i = 0; i < 6; i++) b.set(30 + i * 3, 3, 38, i % 3 === 0 ? 'G' : i % 3 === 1 ? 'Y' : 'R')
  detailBoard(b)
  const disc = new VoxelGrid().disc(0, 0, -3, 3, 46, 'd')
  disc.disc(0, 0, -1, 1, 46, 'k') // dark rim on top
  disc.disc(0, 0, -1, 1, 44, 's')
  // dotted grid on the turntable so you can feel it rotate
  for (let a = 0; a < 24; a++) {
    const r = 40
    disc.set(Math.round(Math.cos((a / 24) * 6.2832) * r), -1, Math.round(Math.sin((a / 24) * 6.2832) * r), 'k')
  }
  return [
    { id: 'disc', grid: disc, pos: [0, 0, 0], size: [93, 3, 93], explode: [0, 0, 0] },
    { id: 'board', grid: b, pos: [-28, 0, -20], size: [56, 3, 40], explode: [0, 0, 0] },
  ]
}
