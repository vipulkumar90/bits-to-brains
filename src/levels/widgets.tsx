/** One interactive widget per level. All logic comes from src/logic so the maths is tested separately. */
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BitLamp, BitToggle } from '../components/Bit'
import { addNumbers } from '../logic/adder'
import { DEMO_PROGRAM, initCpu, step, type CpuState } from '../logic/cpu'
import { GATES, fromBits, toBits, type Bit, type GateName } from '../logic/gates'
import { multiply } from '../logic/multiplier'
import { decoder, mux } from '../logic/mux'

/** Local state helper: array of bits with a setter for one index. */
const useBits = (init: Bit[]) => {
  const [bits, set] = useState<Bit[]>(init)
  return [bits, (i: number, v: Bit) => set((b) => b.map((x, j) => (j === i ? v : x)))] as const
}

/** Render bits most-significant first (how people read numbers) from an LSB-first array. */
const msbFirst = <T,>(a: T[]) => [...a].reverse().map((v, k) => [v, a.length - 1 - k] as const)

export function OsWidget() {
  const { t } = useTranslation()
  const [app, setApp] = useState<'browser' | 'game' | 'notes'>('browser')
  return (
    <div>
      <div className="row">
        {(['browser', 'game', 'notes'] as const).map((a) => (
          <button key={a} className="btn" aria-pressed={app === a} onClick={() => setApp(a)}>
            {t(`lvl.os.app.${a}`)}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {t('lvl.os.flow', { app: t(`lvl.os.app.${app}`), ask: t(`lvl.os.ask.${app}`), res: t(`lvl.os.res.${app}`) })}
      </p>
    </div>
  )
}

export function CpuWidget() {
  const { t } = useTranslation()
  const [s, setS] = useState<CpuState>(initCpu)
  const [auto, setAuto] = useState(false)
  // Auto-run: one phase every 600 ms until halted.
  useEffect(() => {
    if (!auto || s.halted) return
    const id = setTimeout(() => setS((c) => step(c, DEMO_PROGRAM)), 600)
    return () => clearTimeout(id)
  }, [auto, s])
  return (
    <div>
      <p className="label">{t('lvl.cpu.prog')}</p>
      <ol className="mono" style={{ paddingLeft: '3ch' }}>
        {DEMO_PROGRAM.map((p, i) => (
          <li key={i} className={i === s.pc && !s.halted ? 'on' : ''}>
            {p.op}{' '}
            {p.op === 'LOAD'
              ? `R${p.a}, ${p.b}`
              : p.op === 'ADD'
                ? `R${p.a}, R${p.b}`
                : p.op === 'STORE'
                  ? `R${p.a} → [${p.b}]`
                  : ''}
          </li>
        ))}
      </ol>
      <p className="readout on">{s.halted ? t('lvl.cpu.done') : t(`lvl.cpu.phase.${s.phase}`)}</p>
      <p className="mono">
        PC={s.pc} · R0={s.regs[0]} · R1={s.regs[1]} · {t('lvl.cpu.mem')}[0]={s.mem[0]}
      </p>
      <div className="row">
        <button className="btn" onClick={() => setS((c) => step(c, DEMO_PROGRAM))} disabled={s.halted}>
          {t('ui.step')}
        </button>
        <button className="btn" aria-pressed={auto && !s.halted} onClick={() => setAuto((a) => !a)}>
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
    </div>
  )
}

export function GpuWidget() {
  const { t } = useTranslation()
  const TOTAL = 256 // 16x16 pixels to paint
  const [ticks, setTicks] = useState(0)
  const [running, setRunning] = useState(false)
  useEffect(() => {
    // Timer only runs until the slower (CPU) grid is full; derived, so no setState in the effect.
    if (!running || ticks * 4 >= TOTAL) return
    const id = setInterval(() => setTicks((n) => n + 1), 120)
    return () => clearInterval(id)
  }, [running, ticks])
  const grid = (workers: number, label: string) => {
    const done = Math.min(TOTAL, ticks * workers)
    return (
      <figure style={{ margin: 0 }}>
        <figcaption className="label">
          {label} · {t('lvl.gpu.ticks', { n: Math.ceil(done / workers) })}
        </figcaption>
        <svg viewBox="0 0 160 160" width="160" role="img" aria-label={`${done}/${TOTAL}`}>
          {Array.from({ length: TOTAL }, (_, i) => (
            <rect
              key={i}
              x={(i % 16) * 10}
              y={Math.floor(i / 16) * 10}
              width="9"
              height="9"
              fill={i < done ? 'var(--accent)' : 'var(--off)'}
            />
          ))}
        </svg>
      </figure>
    )
  }
  return (
    <div>
      <div className="row" style={{ alignItems: 'flex-start', gap: 24 }}>
        {grid(4, t('lvl.gpu.cpu'))}
        {grid(64, t('lvl.gpu.gpu'))}
      </div>
      <div className="row">
        <button className="btn" onClick={() => setRunning(true)}>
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
    </div>
  )
}

export function BusWidget() {
  const { t } = useTranslation()
  const [addr, setAddr] = useBits([0, 0, 0])
  const [mem, setMem] = useState<number[]>([5, 12, 0, 255, 7, 0, 33, 1])
  const a = fromBits(addr)
  const [bus, setBus] = useState<number | null>(null) // value currently travelling on the data wires
  return (
    <div>
      <div className="row">
        <span className="label">{t('lvl.bus.addr')}</span>
        {msbFirst(addr).map(([v, i]) => (
          <BitToggle
            key={i}
            value={v}
            label={`A${i}`}
            onChange={(x) => {
              setAddr(i, x)
              setBus(null)
            }}
          />
        ))}
        <span className="readout">= {a}</span>
      </div>
      <div className="row">
        <span className="label">{t('lvl.bus.data')}</span>
        {msbFirst(toBits(bus ?? 0, 8)).map(([v, i]) => (
          <BitLamp key={i} value={bus === null ? 0 : v} />
        ))}
        <span className="readout">{bus ?? '–'}</span>
      </div>
      <div className="row">
        <button className="btn" onClick={() => setBus(mem[a])}>
          {t('lvl.bus.read')}
        </button>
        <button className="btn" onClick={() => setMem((m) => m.map((x, i) => (i === a ? (x + 1) & 255 : x)))}>
          {t('lvl.bus.write')}
        </button>
      </div>
      <div className="row mono" role="list">
        {mem.map((v, i) => (
          <span
            key={i}
            role="listitem"
            className={i === a ? 'on' : 'label'}
            style={{ border: '1px solid var(--line)', padding: '4px 8px' }}
          >
            {i}:{v}
          </span>
        ))}
      </div>
    </div>
  )
}

export function MuxWidget() {
  const { t } = useTranslation()
  const [inp, setInp] = useBits([1, 0, 0, 1])
  const [sel, setSel] = useBits([0, 0])
  const out = mux(inp, sel)
  const lines = decoder(sel)
  return (
    <div>
      <div className="row">
        <span className="label">{t('lvl.mux.inputs')}</span>
        {inp.map((v, i) => (
          <span key={i} style={{ outline: lines[i] ? '2px solid var(--accent)' : 'none', outlineOffset: 2 }}>
            <BitToggle value={v} label={`I${i}`} onChange={(x) => setInp(i, x)} />
          </span>
        ))}
      </div>
      <div className="row">
        <span className="label">{t('lvl.mux.sel')}</span>
        {msbFirst(sel).map(([v, i]) => (
          <BitToggle key={i} value={v} label={`S${i}`} onChange={(x) => setSel(i, x)} />
        ))}
        <span className="readout">= {fromBits(sel)}</span>
      </div>
      <div className="row">
        <span className="label">{t('lvl.mux.dec')}</span>
        {lines.map((v, i) => (
          <BitLamp key={i} value={v} />
        ))}
      </div>
      <div className="row">
        <span className="label">{t('lvl.mux.out')}</span>
        <BitLamp value={out} />
      </div>
    </div>
  )
}

export function AdderWidget() {
  const { t } = useTranslation()
  const [a, setA] = useBits([1, 0, 0, 0])
  const [b, setB] = useBits([1, 0, 0, 0])
  const r = addNumbers(fromBits(a), fromBits(b), 4)
  return (
    <div>
      <div className="row">
        <span className="label">{t('lvl.adder.a')}</span>
        {msbFirst(a).map(([v, i]) => (
          <BitToggle key={i} value={v} label={`A${i}`} onChange={(x) => setA(i, x)} />
        ))}
        <span className="readout">= {fromBits(a)}</span>
      </div>
      <div className="row">
        <span className="label">{t('lvl.adder.b')}</span>
        {msbFirst(b).map(([v, i]) => (
          <BitToggle key={i} value={v} label={`B${i}`} onChange={(x) => setB(i, x)} />
        ))}
        <span className="readout">= {fromBits(b)}</span>
      </div>
      <div className="row">
        <span className="label">{t('lvl.adder.carry')}</span>
        {msbFirst(r.steps).map(([s, i]) => (
          <BitLamp key={i} value={s.cout} />
        ))}
      </div>
      <div className="row">
        <span className="label">{t('lvl.adder.sum')}</span>
        {msbFirst(r.steps).map(([s, i]) => (
          <BitLamp key={i} value={s.sum} />
        ))}
        <span className="readout on">
          = {r.value}
          {r.overflow ? ' (+16)' : ''}
        </span>
      </div>
      {r.overflow && <p role="status">{t('lvl.adder.overflow')}</p>}
    </div>
  )
}

export function MultiplierWidget() {
  const { t } = useTranslation()
  const [x, setX] = useState(6)
  const [y, setY] = useState(5)
  const m = multiply(x, y, 4)
  return (
    <div>
      <div className="row">
        <label className="label" htmlFor="mx">
          {t('lvl.multiplier.x')}
        </label>
        <input id="mx" type="range" min={0} max={15} value={x} onChange={(e) => setX(+e.target.value)} />
        <span className="readout">
          {x} = {x.toString(2).padStart(4, '0')}
        </span>
      </div>
      <div className="row">
        <label className="label" htmlFor="my">
          {t('lvl.multiplier.y')}
        </label>
        <input id="my" type="range" min={0} max={15} value={y} onChange={(e) => setY(+e.target.value)} />
        <span className="readout">
          {y} = {y.toString(2).padStart(4, '0')}
        </span>
      </div>
      <ul className="mono" style={{ listStyle: 'none', padding: 0 }}>
        {m.steps.map((s) => (
          <li key={s.index} className={s.bit ? 'on' : 'label'}>
            {t('lvl.multiplier.row', { i: s.index, b: s.bit })} {s.row} → {s.total}
          </li>
        ))}
      </ul>
      <p className="readout on">
        {x} × {y} = {m.value}
      </p>
    </div>
  )
}

export function GatesWidget() {
  const { t } = useTranslation()
  const [g, setG] = useState<GateName>('AND')
  const [a, setA] = useState<Bit>(0)
  const [b, setB] = useState<Bit>(0)
  const out = GATES[g](a, b)
  return (
    <div>
      <div className="row">
        <span className="label">{t('lvl.gates.pick')}</span>
        {(Object.keys(GATES) as GateName[]).map((n) => (
          <button key={n} className="btn" aria-pressed={g === n} onClick={() => setG(n)}>
            {n}
          </button>
        ))}
      </div>
      <div className="row">
        <BitToggle value={a} label="A" onChange={setA} />
        <BitToggle value={b} label="B" onChange={setB} />
        <span className="readout">{g} →</span>
        <BitLamp value={out} />
      </div>
      <table className="mono" aria-label={t('lvl.gates.truth')}>
        <thead>
          <tr>
            <th>A</th>
            <th>B</th>
            <th>{t('lvl.gates.out')}</th>
          </tr>
        </thead>
        <tbody>
          {([0, 1] as const).flatMap((x) =>
            ([0, 1] as const).map((y) => (
              <tr key={`${x}${y}`} className={x === a && y === b ? 'on' : ''}>
                <td>{x}</td>
                <td>{y}</td>
                <td>{GATES[g](x, y)}</td>
              </tr>
            )),
          )}
        </tbody>
      </table>
      <p>{t('lvl.gates.nand')}</p>
    </div>
  )
}

export function TransistorWidget() {
  const { t } = useTranslation()
  const [mode, setMode] = useState<'single' | 'series' | 'parallel'>('single')
  const [g1, setG1] = useState<Bit>(0)
  const [g2, setG2] = useState<Bit>(0)
  // Each transistor conducts when its gate is 1; series needs both, parallel needs either.
  const lit = mode === 'single' ? g1 === 1 : mode === 'series' ? g1 === 1 && g2 === 1 : g1 === 1 || g2 === 1
  return (
    <div>
      <div className="row">
        {(['single', 'series', 'parallel'] as const).map((m) => (
          <button key={m} className="btn" aria-pressed={mode === m} onClick={() => setMode(m)}>
            {t(`lvl.transistor.mode.${m}`)}
          </button>
        ))}
      </div>
      <div className="row">
        <BitToggle value={g1} label={t('lvl.transistor.gate', { n: 1 })} onChange={setG1} />
        {mode !== 'single' && <BitToggle value={g2} label={t('lvl.transistor.gate', { n: 2 })} onChange={setG2} />}
      </div>
      <svg
        viewBox="0 0 240 90"
        width="100%"
        style={{ maxWidth: 320 }}
        role="img"
        aria-label={`${t('lvl.transistor.lamp')}: ${lit ? 1 : 0}`}
      >
        <path className={`wire${lit ? ' on' : ''}`} d="M10 45 H70 M170 45 H200" />
        {mode === 'parallel' ? (
          <path className={`wire${lit ? ' on' : ''}`} d="M70 45 V20 H170 V45 M70 45 V70 H170 V45" />
        ) : (
          <path className={`wire${lit ? ' on' : ''}`} d="M70 45 H170" />
        )}
        <rect
          x="70"
          y={mode === 'parallel' ? 14 : 38}
          width="14"
          height="14"
          fill={g1 ? 'var(--accent)' : 'var(--off)'}
        />
        {mode !== 'single' && (
          <rect
            x={mode === 'series' ? 120 : 120}
            y={mode === 'parallel' ? 64 : 38}
            width="14"
            height="14"
            fill={g2 ? 'var(--accent)' : 'var(--off)'}
          />
        )}
        <circle cx="215" cy="45" r="12" fill={lit ? 'var(--accent)' : 'none'} stroke="var(--off)" strokeWidth="2" />
        <text x="195" y="82">
          {t('lvl.transistor.lamp')}
        </text>
      </svg>
      <p>{t('lvl.transistor.fact')}</p>
    </div>
  )
}

export function BitWidget() {
  const { t } = useTranslation()
  const [bits, setBits] = useBits([1, 0, 0, 0, 0, 0, 1, 0]) // starts as 65 = 'A'
  const n = fromBits(bits)
  const printable = n >= 32 && n < 127
  return (
    <div>
      <div className="row">
        {msbFirst(bits).map(([v, i]) => (
          <BitToggle key={i} value={v} label={`2^${i}`} onChange={(x) => setBits(i, x)} />
        ))}
      </div>
      <p className="mono">
        {msbFirst(bits)
          .map(([v, i]) => (v ? 2 ** i : null))
          .filter((x) => x !== null)
          .join(' + ') || '0'}
      </p>
      <p className="readout">
        {t('lvl.bit.value')}: <span className="on">{n}</span>
      </p>
      <p className="readout">
        {t('lvl.bit.char')}: <span className="on">{printable ? String.fromCharCode(n) : '·'}</span>
      </p>
      <p className="label">{t('lvl.bit.volts')}</p>
    </div>
  )
}
