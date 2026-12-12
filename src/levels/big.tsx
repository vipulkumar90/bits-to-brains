/** Levels 1-4 as pixel scenes: OS, CPU, GPU, memory + bus. Logic comes from src/logic. */
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Goal } from '../game/Goal'
import { LabelG, LedG, Scene, SvgButton, SwitchG } from '../pixel/Scene'
import { SpriteG } from '../pixel/Sprite'
import { Wire } from '../pixel/Wire'
import { GPU_FRAMES, chip, plate, ssd } from '../pixel/sprites'
import { DEMO_PROGRAM, initCpu, step, type CpuState, type Instr } from '../logic/cpu'
import { fromBits, toBits, type Bit } from '../logic/gates'
import { reducedMotion } from '../game/progress'

/* ---------- Level 4: Memory + bus ---------- */
export function BusWidget() {
  const { t } = useTranslation()
  const [addr, setAddr] = useState<Bit[]>([0, 0, 0])
  const [mem, setMem] = useState<number[]>([5, 12, 0, 255, 7, 0, 33, 1])
  const [bus, setBus] = useState<number | null>(null) // value now travelling on the data wires
  const a = fromBits(addr)
  const pick = (i: number) => {
    setAddr(toBits(i, 3))
    setBus(null)
  }
  return (
    <div>
      <Goal id="bus" solved={bus === 255} />
      <Scene w={108} h={84} label={t('lvl.bus.name')}>
        <LabelG x={26} y={20} s="ADDR" c="g" />
        {addr.map((v, i) => (
          <Wire
            key={i}
            points={[
              [18, 36 + (2 - i) * 4],
              [76, 36 + (2 - i) * 4],
            ]}
            on={v === 1}
          />
        ))}
        <Wire
          points={[
            [76, 62],
            [11, 62],
            [11, 48],
          ]}
          on={bus !== null}
        />
        <LabelG x={26} y={65} s="DATA" c="g" />
        <SpriteG art={chip(12, 'CPU')} x={4} y={34} />
        {[2, 1, 0].map((i, k) => (
          <SwitchG
            key={i}
            x={26 + k * 12}
            y={2}
            value={addr[i]}
            onChange={(v) => setAddr((b) => b.map((x, j) => (j === i ? v : x)))}
            label={`A${i}`}
          />
        ))}
        {/* memory: 8 cells, click one to point the address wires at it */}
        {mem.map((v, i) => (
          <SvgButton
            key={i}
            x={78}
            y={4 + i * 9}
            w={26}
            h={8}
            pad={0}
            label={t('lvl.bus.cell', { n: i })}
            pressed={a === i}
            onActivate={() => pick(i)}
          >
            <rect x={78} y={4 + i * 9} width={26} height={8} fill={a === i ? 'var(--accent)' : 'var(--c-k)'} />
            <LabelG x={72} y={5 + i * 9} s={String(i)} c="g" />
            <LabelG x={81} y={5 + i * 9} s={String(v)} c={a === i ? 'k' : 'w'} />
          </SvgButton>
        ))}
        {/* the data bus: 8 lamps showing the byte currently on the wires */}
        {Array.from({ length: 8 }, (_, j) => (
          <LedG key={j} x={14 + j * 8} y={72} on={bus !== null && ((bus >> (7 - j)) & 1) === 1} />
        ))}
      </Scene>
      <div className="row">
        <button className="btn" onClick={() => setBus(mem[a])}>
          {t('lvl.bus.read')}
        </button>
        <button className="btn" onClick={() => setMem((m) => m.map((x, i) => (i === a ? (x + 1) & 255 : x)))}>
          {t('lvl.bus.write')}
        </button>
      </div>
      <p className="readout" aria-live="polite">
        {a} → {bus ?? '–'}
      </p>
    </div>
  )
}

/* ---------- Level 3: GPU ---------- */
// An original pixel heart (16 x 16). The race paints it: few workers vs many.
const HEART = [
  '................',
  '..rrrr....rrrr..',
  '.rrwrrr..rrrrrr.',
  'rrwrrrrrrrrrrrrr',
  'rrrrrrrrrrrrrrrr',
  'rrrrrrrrrrrrrrrr',
  'rrrrrrrrrrrrrrrr',
  '.rrrrrrrrrrrrrr.',
  '..rrrrrrrrrrrr..',
  '...rrrrrrrrrr...',
  '....rrrrrrrr....',
  '.....rrrrrr.....',
  '......rrrr......',
  '.......rr.......',
  '................',
  '................',
]
const COLOUR: Record<string, string> = { r: 'var(--c-r)', w: 'var(--c-w)', '.': 'var(--c-k)' }
const CELLS = 256

export function GpuWidget() {
  const { t } = useTranslation()
  const [ticks, setTicks] = useState(0)
  const [running, setRunning] = useState(false)
  useEffect(() => {
    // Runs only until the slower (4-worker) grid is full; derived from state, no setState inside the effect body.
    if (!running || ticks * 4 >= CELLS) return
    const id = setInterval(() => setTicks((n) => n + 1), 80)
    return () => clearInterval(id)
  }, [running, ticks])
  const grid = (ox: number, workers: number) => {
    const done = Math.min(CELLS, ticks * workers)
    return Array.from({ length: CELLS }, (_, i) => (
      <rect
        key={i}
        x={ox + (i % 16) * 3}
        y={30 + Math.floor(i / 16) * 3}
        width={3}
        height={3}
        fill={i < done ? COLOUR[HEART[Math.floor(i / 16)][i % 16]] : 'var(--c-d)'}
      />
    ))
  }
  const rounds = (w: number) => Math.min(ticks, Math.ceil(CELLS / w))
  return (
    <div>
      <Goal id="gpu" solved={ticks >= 4} />
      <Scene w={108} h={82} label={t('lvl.gpu.name')}>
        <SpriteG art={GPU_FRAMES} dur={running ? 0.3 : 1.2} x={34} y={2} />
        {/* the workers: 4 big ones (CPU) and 64 tiny ones (GPU) */}
        {Array.from({ length: 4 }, (_, i) => (
          <rect key={i} x={4 + i * 12} y={22} width={8} height={6} fill="var(--c-b)" />
        ))}
        {Array.from({ length: 64 }, (_, i) => (
          <rect key={i} x={56 + (i % 16) * 3} y={21 + Math.floor(i / 16) * 2} width={2} height={1} fill="var(--c-c)" />
        ))}
        {grid(4, 4)}
        {grid(56, 64)}
      </Scene>
      <div className="row">
        <button className="btn" onClick={() => (reducedMotion() ? setTicks(64) : setRunning(true))}>
          {t('ui.run')}
        </button>
        <button
          className="btn"
          onClick={() => {
            setRunning(false)
            setTicks(0)
          }}
        >
          {t('ui.reset')}
        </button>
      </div>
      <p className="readout">
        {t('lvl.gpu.cpu')}: {t('lvl.gpu.ticks', { n: rounds(4) })} · {t('lvl.gpu.gpu')}:{' '}
        {t('lvl.gpu.ticks', { n: rounds(64) })}
      </p>
    </div>
  )
}

/* ---------- Level 2: CPU ---------- */
const label = (i: Instr) =>
  i.op === 'LOAD'
    ? `LD${i.a} ${i.b}`
    : i.op === 'ADD'
      ? `ADD${i.a}${i.b}`
      : i.op === 'STORE'
        ? `ST${i.a} M${i.b}`
        : 'HALT'

/** Reduced-motion path: run the whole demo program at once instead of animating it. */
const runToHalt = (s: CpuState) => {
  for (let i = 0; i < 100 && !s.halted; i++) s = step(s, DEMO_PROGRAM)
  return s
}

export function CpuWidget() {
  const { t } = useTranslation()
  const [s, setS] = useState<CpuState>(initCpu)
  const [auto, setAuto] = useState(false)
  // Auto-run: one phase every 700 ms until the program halts.
  useEffect(() => {
    if (!auto || s.halted) return
    const id = setTimeout(() => setS((c) => step(c, DEMO_PROGRAM)), 700)
    return () => clearTimeout(id)
  }, [auto, s])
  const op = s.ir?.op
  const bitsRow = (v: number, y: number) =>
    Array.from({ length: 8 }, (_, j) => (
      <rect
        key={j}
        x={38 + j * 6}
        y={y}
        width={5}
        height={5}
        fill={((v >> (7 - j)) & 1) === 1 ? 'var(--accent)' : 'var(--off)'}
      />
    ))
  const box = (x: number, y: number, w: number, h: number, hot: boolean) => (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill="var(--c-d)"
      stroke={hot ? 'var(--accent)' : 'var(--c-k)'}
      strokeWidth={hot ? 2 : 1}
    />
  )
  return (
    <div>
      <Goal id="cpu" solved={s.halted && s.mem[0] === 8} />
      <Scene w={108} h={78} label={t('lvl.cpu.name')}>
        {/* program memory: five instruction cards; the one the PC points at is lit */}
        {DEMO_PROGRAM.map((p, i) => (
          <SpriteG
            key={i}
            art={plate(28, 9, label(p), i === s.pc && !s.halted ? 'G' : 'd', 'k', i === s.pc && !s.halted ? 'k' : 'w')}
            x={2}
            y={4 + i * 11}
          />
        ))}
        <Wire
          points={[
            [30, 20],
            [34, 20],
          ]}
          on={s.phase === 'fetch' && !s.halted}
        />
        <Wire
          points={[
            [86, 44],
            [90, 44],
          ]}
          on={op === 'STORE' && s.phase === 'fetch'}
        />
        {/* CPU body */}
        <rect x={34} y={2} width={52} height={72} fill="var(--c-k)" stroke="var(--c-s)" strokeWidth={1} />
        <LabelG x={38} y={6} s={`PC ${s.pc}`} c="y" />
        {box(38, 14, 20, 12, s.phase === 'decode')}
        <LabelG x={42} y={18} s="CU" />
        {box(62, 14, 20, 12, s.phase === 'execute' && op === 'ADD')}
        <LabelG x={66} y={18} s="ALU" />
        <LabelG x={38} y={30} s={s.ir ? label(s.ir) : '-'} c="G" />
        <LabelG x={38} y={39} s="R0" c="g" />
        {bitsRow(s.regs[0], 46)}
        <LabelG x={38} y={54} s="R1" c="g" />
        {bitsRow(s.regs[1], 61)}
        {/* phase lamps: which step of fetch -> decode -> execute is next */}
        {(['fetch', 'decode', 'execute'] as const).map((p, i) => (
          <LedG key={p} x={64 + i * 7} y={30} on={s.phase === p && !s.halted} />
        ))}
        {/* memory cell 0 receives the stored answer */}
        <SpriteG art={plate(16, 16, 'M0', 'd')} x={90} y={37} />
        <LabelG x={94} y={47} s={String(s.mem[0])} c="G" />
      </Scene>
      <div className="row">
        <button className="btn" onClick={() => setS((c) => step(c, DEMO_PROGRAM))} disabled={s.halted}>
          {t('ui.step')}
        </button>
        <button
          className="btn"
          aria-pressed={auto && !s.halted}
          onClick={() => (reducedMotion() ? setS((c) => runToHalt(c)) : setAuto((a) => !a))}
        >
          {t('ui.run')}
        </button>
        <button
          className="btn"
          onClick={() => {
            setS(initCpu())
            setAuto(false)
          }}
        >
          {t('ui.reset')}
        </button>
      </div>
      <p className="readout on" aria-live="polite">
        {s.halted ? t('lvl.cpu.done') : t(`lvl.cpu.phase.${s.phase}`)}
      </p>
    </div>
  )
}

/* ---------- Level 1: OS ---------- */
type App = 'browser' | 'game' | 'notes'
const APPS: { id: App; tag: string; hw: string; fill: string }[] = [
  { id: 'browser', tag: 'WEB', hw: 'NET', fill: 'b' },
  { id: 'game', tag: 'GAME', hw: 'GPU', fill: 'o' },
  { id: 'notes', tag: 'NOTE', hw: 'SSD', fill: 'w' },
]
export function OsWidget() {
  const { t } = useTranslation()
  const [app, setApp] = useState<App>('browser')
  const [seen, setSeen] = useState<App[]>(['browser']) // apps tapped so far (for the goal)
  const idx = APPS.findIndex((a) => a.id === app)
  const cur = APPS[idx]
  return (
    <div>
      <Goal id="os" solved={seen.length === 3} />
      <Scene w={108} h={78} label={t('lvl.os.name')}>
        {APPS.map((a, i) => (
          <Wire
            key={a.id}
            points={[
              [26, 14 + i * 22],
              [32, 14 + i * 22],
              [32, 38],
              [40, 38],
            ]}
            on={a.id === app}
            dim={a.id !== app}
          />
        ))}
        {APPS.map((a, i) => (
          <Wire
            key={a.hw}
            points={[
              [64, 38],
              [70, 38],
              [70, 12 + i * 26],
              [80, 12 + i * 26],
            ]}
            on={a.id === app}
            dim={a.id !== app}
          />
        ))}
        {APPS.map((a, i) => (
          <SvgButton
            key={a.id}
            x={4}
            y={8 + i * 22}
            w={20}
            h={13}
            label={t(`lvl.os.app.${a.id}`)}
            pressed={a.id === app}
            onActivate={() => (setApp(a.id), setSeen((s) => (s.includes(a.id) ? s : [...s, a.id])))}
          >
            <SpriteG art={plate(20, 13, a.tag, a.fill, a.id === app ? 'G' : 'k', 'k')} x={4} y={8 + i * 22} />
          </SvgButton>
        ))}
        <SpriteG art={chip(22, 'OS')} x={40} y={26} />
        <SpriteG art={plate(24, 13, 'NET', 'B')} x={80} y={6} />
        <SpriteG art={plate(24, 13, 'GPU', 'v')} x={80} y={32} />
        <SpriteG art={ssd()} x={80} y={58} />
      </Scene>
      <p aria-live="polite">
        {t('lvl.os.flow', {
          app: t(`lvl.os.app.${cur.id}`),
          ask: t(`lvl.os.ask.${cur.id}`),
          res: t(`lvl.os.res.${cur.id}`),
        })}
      </p>
    </div>
  )
}
