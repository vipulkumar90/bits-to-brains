import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { addNumbers } from '../logic/adder'
import { GATES, nmosConducts, toBits, type Bit, type GateName } from '../logic/gates'
import { FULL_ADDER_TRANSISTORS, GATE_TRANSISTORS } from '../logic/transistors'
import { sfx } from '../game/sfx'
import { useStore } from '../state/store'

type Tab = 'switch' | 'gate' | 'adder'
const TABS: Tab[] = ['switch', 'gate', 'adder']
const WIDTH = 4

const BitBtn = ({ v, label, onClick }: { v: Bit; label: string; onClick?: () => void }) => (
  <button className="bit" aria-pressed={v === 1} aria-label={label} onClick={onClick} disabled={!onClick}>
    {v}
  </button>
)

/** One transistor as a switch: battery -> switch -> lamp. The gate decides whether current can pass. */
function SwitchTab() {
  const { t } = useTranslation()
  const [g, setG] = useState<Bit>(0)
  const on = nmosConducts(g)
  const wire = on ? 'var(--accent)' : 'var(--off)'
  return (
    <>
      <p>{t('lab.switch.how')}</p>
      <svg viewBox="0 0 300 110" className="labsvg" role="img" aria-label={t(on ? 'lab.switch.on' : 'lab.switch.off')}>
        <rect x="8" y="38" width="28" height="34" fill="var(--text)" />
        <text x="22" y="60" textAnchor="middle" fontSize="16" fill="var(--bg)">
          +
        </text>
        <path d="M36 55 H110 M170 55 H236" stroke={wire} strokeWidth="6" fill="none" />
        <rect x="110" y="45" width="60" height="20" fill="none" stroke="var(--text)" strokeWidth="4" />
        <rect x="112" y="47" width={on ? 56 : 14} height="16" fill={wire} />
        <path d="M140 45 V22" stroke="var(--text)" strokeWidth="4" />
        <text x="148" y="20" fontSize="13" fill="var(--text)">
          {t('lab.switch.gate')} = {g}
        </text>
        <circle cx="252" cy="55" r="18" fill={on ? 'var(--c-y)' : 'var(--off)'} stroke="var(--text)" strokeWidth="4" />
      </svg>
      <div className="row">
        <button className="btn primary" aria-pressed={g === 1} onClick={() => (sfx.tick(), setG(g ? 0 : 1))}>
          {t('lab.switch.flip')}
        </button>
      </div>
      <p className="status" role="status" aria-live="polite">
        {t(on ? 'lab.switch.on' : 'lab.switch.off')}
      </p>
      <p className="kicker">{t('lab.switch.fact')}</p>
    </>
  )
}

/** Two inputs, one gate: shows the output and the whole truth table with the live row highlighted. */
function GateTab() {
  const { t } = useTranslation()
  const [name, setName] = useState<GateName>('NAND')
  const [a, setA] = useState<Bit>(1)
  const [b, setB] = useState<Bit>(1)
  const f = GATES[name]
  const out = f(a, b)
  const rows: [Bit, Bit][] = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ]
  return (
    <>
      <p>{t(`lab.gate.how.${name}`)}</p>
      <div className="row" role="group" aria-label={t('lab.gate.pick')}>
        {(Object.keys(GATES) as GateName[]).map((n) => (
          <button key={n} className="btn small" aria-pressed={name === n} onClick={() => setName(n)}>
            {n}
          </button>
        ))}
      </div>
      <div className="gaterow">
        <BitBtn v={a} label="A" onClick={() => (sfx.tick(), setA(a ? 0 : 1))} />
        <BitBtn v={b} label="B" onClick={() => (sfx.tick(), setB(b ? 0 : 1))} />
        <span aria-hidden>→ {name} →</span>
        <BitBtn v={out} label={t('lab.out')} />
      </div>
      <table className="truth">
        <thead>
          <tr>
            <th>A</th>
            <th>B</th>
            <th>{t('lab.out')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([x, y]) => (
            <tr key={`${x}${y}`} className={x === a && y === b ? 'live' : undefined}>
              <td>{x}</td>
              <td>{y}</td>
              <td>{f(x, y)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="kicker">{t('lab.gate.count', { n: GATE_TRANSISTORS[name], name })}</p>
    </>
  )
}

/** A 4-bit adder built from full adders; toggle the bits and watch the carries ripple left. */
function AdderTab() {
  const { t } = useTranslation()
  const [x, setX] = useState(5)
  const [y, setY] = useState(3)
  const r = addNumbers(x, y, WIDTH)
  const flip = (n: number, i: number) => (sfx.tick(), n ^ (1 << i))
  const xs = toBits(x, WIDTH)
  const ys = toBits(y, WIDTH)
  const cols = [...r.steps.keys()].reverse() // most significant bit on the left, like writing a number
  return (
    <>
      <p>{t('lab.adder.how')}</p>
      <div className="adder" role="group" aria-label={t('lab.adder.title')}>
        {cols.map((i) => (
          <div key={i} className="col">
            <span className="carry" aria-hidden>
              {r.steps[i].cout ? '↰' : ''}
            </span>
            <BitBtn v={xs[i]} label={`A${i}`} onClick={() => setX(flip(x, i))} />
            <BitBtn v={ys[i]} label={`B${i}`} onClick={() => setY(flip(y, i))} />
            <hr />
            <BitBtn v={r.steps[i].sum} label={`S${i}`} />
          </div>
        ))}
      </div>
      <p className="status" role="status" aria-live="polite">
        {x} + {y} = {r.value}
        {r.overflow ? ` · ${t('lab.adder.overflow')}` : ''}
      </p>
      <p className="kicker">{t('lab.adder.count', { n: FULL_ADDER_TRANSISTORS * WIDTH, w: WIDTH })}</p>
    </>
  )
}

/** "Inside the Brain": zoom from the CPU down to a transistor, a gate, then an adder you can play with. */
export function Lab() {
  const { t } = useTranslation()
  const open = useStore((s) => s.lab)
  const setLab = useStore((s) => s.setLab)
  const [tab, setTab] = useState<Tab>('switch')
  const dlg = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={dlg} className="rewards lab" aria-label={t('lab.title')} onClose={() => setLab(false)}>
      <div className="rewards-head">
        <h1>{t('lab.title')}</h1>
        <button className="btn small" onClick={() => setLab(false)}>
          {t('rewards.close')}
        </button>
      </div>
      <div className="row" role="tablist" aria-label={t('lab.title')}>
        {TABS.map((k) => (
          <button
            key={k}
            role="tab"
            className="btn small"
            aria-selected={tab === k}
            aria-pressed={tab === k}
            onClick={() => setTab(k)}
          >
            {t(`lab.tab.${k}`)}
          </button>
        ))}
      </div>
      {open && (tab === 'switch' ? <SwitchTab /> : tab === 'gate' ? <GateTab /> : <AdderTab />)}
    </dialog>
  )
}
