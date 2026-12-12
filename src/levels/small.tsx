/** Levels 5-10 as pixel scenes. Everything clickable is a sprite inside the scene; logic comes from src/logic. */
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Goal } from '../game/Goal'
import { LabelG, LedG, Scene, SvgButton, SwitchG } from '../pixel/Scene'
import { SpriteG } from '../pixel/Sprite'
import { Wire } from '../pixel/Wire'
import { battery, bulb, chip, muxBody, transistor } from '../pixel/sprites'
import { addNumbers } from '../logic/adder'
import { GATES, fromBits, type Bit, type GateName } from '../logic/gates'
import { multiply } from '../logic/multiplier'
import { decoder, mux } from '../logic/mux'

/** Array of bits (LSB first) with a setter for one index. */
const useBits = (init: Bit[]) => {
  const [bits, set] = useState<Bit[]>(init)
  return [bits, (i: number, v: Bit) => set((b) => b.map((x, j) => (j === i ? v : x)))] as const
}

/* ---------- Level 10: Bit ---------- */
export function BitWidget() {
  const { t } = useTranslation()
  const [bits, setBit] = useBits([1, 0, 0, 0, 0, 0, 1, 0]) // starts as 65 = 'A'
  const n = fromBits(bits)
  const printable = n >= 32 && n < 127
  return (
    <div>
      <Goal id="bit" solved={n === 72} />
      <Scene w={108} h={70} label={t('lvl.bit.name')}>
        {Array.from({ length: 8 }, (_, k) => {
          const i = 7 - k // bit index shown in column k (most significant on the left)
          const x = 4 + k * 13
          return (
            <g key={i}>
              <LabelG x={x + Math.floor((10 - (String(2 ** i).length * 4 - 1)) / 2)} y={2} s={String(2 ** i)} c="g" />
              <SwitchG x={x} y={9} value={bits[i]} onChange={(v) => setBit(i, v)} label={`2^${i}`} />
              <LedG x={x + 2} y={26} on={bits[i] === 1} />
            </g>
          )
        })}
        <rect x={4} y={38} width={100} height={28} fill="var(--c-k)" stroke="var(--c-s)" strokeWidth={1} />
        <text className="big" x={10} y={58} fill="var(--sig)">
          {n}
        </text>
        <text className="big" x={70} y={60} fill="var(--sig)" fontSize={16}>
          {printable ? String.fromCharCode(n) : '·'}
        </text>
      </Scene>
      <p className="readout" aria-live="polite">
        {n}
        {printable ? ` = "${String.fromCharCode(n)}"` : ''}
      </p>
      <p className="label">{t('lvl.bit.volts')}</p>
    </div>
  )
}

/* ---------- Level 9: Transistor ---------- */
type TMode = 'single' | 'series' | 'parallel'
export function TransistorWidget() {
  const { t } = useTranslation()
  const [mode, setMode] = useState<TMode>('single')
  const [g1, setG1] = useState<Bit>(0)
  const [g2, setG2] = useState<Bit>(0)
  // Series needs both gates on, parallel needs either; the loop only carries current when closed.
  const lit = mode === 'single' ? g1 === 1 : mode === 'series' ? g1 === 1 && g2 === 1 : g1 === 1 || g2 === 1
  const ret: [number, number][] = [
    [86, 38],
    [86, 76],
    [5, 76],
    [5, 37],
  ] // return wire to the battery
  return (
    <div>
      <Goal id="transistor" solved={mode === 'series' && lit} />
      <div className="row">
        {(['single', 'series', 'parallel'] as const).map((m) => (
          <button key={m} className="btn" aria-pressed={mode === m} onClick={() => setMode(m)}>
            {t(`lvl.transistor.mode.${m}`)}
          </button>
        ))}
      </div>
      <Scene w={100} h={78} label={t('lvl.transistor.name')}>
        <Wire points={ret} on={lit} />
        <SpriteG art={battery()} x={2} y={23} />
        {mode === 'single' && (
          <>
            <Wire
              points={[
                [10, 30],
                [40, 30],
              ]}
              on={lit}
            />
            <Wire
              points={[
                [54, 30],
                [80, 30],
              ]}
              on={lit}
            />
            <Wire
              points={[
                [47, 14],
                [47, 24],
              ]}
              on={g1 === 1}
            />
            <SpriteG art={transistor(g1 === 1)} x={40} y={24} />
            <SwitchG x={42} y={0} value={g1} onChange={setG1} label={t('lvl.transistor.gate', { n: 1 })} />
          </>
        )}
        {mode === 'series' && (
          <>
            <Wire
              points={[
                [10, 30],
                [24, 30],
              ]}
              on={lit}
            />
            <Wire
              points={[
                [38, 30],
                [50, 30],
              ]}
              on={lit}
            />
            <Wire
              points={[
                [64, 30],
                [80, 30],
              ]}
              on={lit}
            />
            <SpriteG art={transistor(g1 === 1)} x={24} y={24} />
            <SpriteG art={transistor(g2 === 1)} x={50} y={24} />
            <SwitchG x={26} y={0} value={g1} onChange={setG1} label={t('lvl.transistor.gate', { n: 1 })} />
            <SwitchG x={52} y={0} value={g2} onChange={setG2} label={t('lvl.transistor.gate', { n: 2 })} />
          </>
        )}
        {mode === 'parallel' && (
          <>
            <Wire
              points={[
                [10, 30],
                [24, 30],
                [24, 20],
                [36, 20],
              ]}
              on={lit}
            />
            <Wire
              points={[
                [24, 30],
                [24, 52],
                [36, 52],
              ]}
              on={lit}
            />
            <Wire
              points={[
                [50, 20],
                [72, 20],
                [72, 30],
                [80, 30],
              ]}
              on={lit}
            />
            <Wire
              points={[
                [50, 52],
                [72, 52],
                [72, 30],
              ]}
              on={lit}
            />
            <SpriteG art={transistor(g1 === 1)} x={36} y={14} />
            <SpriteG art={transistor(g2 === 1, true)} x={36} y={46} />
            <SwitchG x={38} y={0} value={g1} onChange={setG1} label={t('lvl.transistor.gate', { n: 1 })} />
            <SwitchG x={38} y={60} value={g2} onChange={setG2} label={t('lvl.transistor.gate', { n: 2 })} />
          </>
        )}
        <SpriteG art={bulb(lit)} x={80} y={22} />
      </Scene>
      <p className="label" aria-live="polite">
        {t('lvl.transistor.lamp')}: {lit ? 1 : 0}
      </p>
      <p>{t('lvl.transistor.fact')}</p>
    </div>
  )
}

/* ---------- Level 8: Logic gates ---------- */
const GATE_NAMES = Object.keys(GATES) as GateName[]
export function GatesWidget() {
  const { t } = useTranslation()
  const [g, setG] = useState<GateName>('AND')
  const [a, setA] = useState<Bit>(0)
  const [b, setB] = useState<Bit>(0)
  const q = GATES[g](a, b)
  // x offset of each gate button: running total of the widths before it (no mutation during render)
  const widths = GATE_NAMES.map((n) => n.length * 4 + 5)
  const offsets = widths.map((_, i) => 2 + widths.slice(0, i).reduce((a, w) => a + w + 3, 0))
  return (
    <div>
      <Goal id="gates" solved={g === 'NAND' && q === 0} />
      <Scene w={108} h={88} label={t('lvl.gates.name')}>
        {GATE_NAMES.map((n, k) => {
          const w = widths[k]
          const x = offsets[k]
          return (
            <SvgButton key={n} x={x} y={2} w={w} h={11} label={n} pressed={g === n} onActivate={() => setG(n)}>
              <rect x={x} y={2} width={w} height={11} fill={g === n ? 'var(--accent)' : 'var(--c-k)'} />
              <LabelG x={x + 3} y={5} s={n} c={g === n ? 'k' : 'g'} />
            </SvgButton>
          )
        })}
        <Wire
          points={[
            [14, 27],
            [30, 27],
            [30, 38],
            [44, 38],
          ]}
          on={a === 1}
        />
        <Wire
          points={[
            [14, 59],
            [30, 59],
            [30, 46],
            [44, 46],
          ]}
          on={b === 1}
        />
        <Wire
          points={[
            [63, 41],
            [84, 41],
          ]}
          on={q === 1}
        />
        <SpriteG art={chip(17, g)} x={44} y={32} />
        <SwitchG x={4} y={20} value={a} onChange={setA} label="A" />
        <SwitchG x={4} y={52} value={b} onChange={setB} label="B" />
        <LedG x={84} y={38} on={q === 1} />
        {([0, 1] as const)
          .flatMap((x) => ([0, 1] as const).map((y) => ({ x, y })))
          .map(({ x, y }, k) => {
            const hit = x === a && y === b
            const px = 4 + k * 26
            return (
              <g key={k}>
                <LabelG x={px} y={74} s={`${x}${y}=${GATES[g](x, y)}`} c={hit ? 'G' : 'g'} />
                {hit && <rect x={px} y={81} width={15} height={1} fill="var(--accent)" />}
              </g>
            )
          })}
      </Scene>
      <p className="readout" aria-live="polite">
        {g}({a}, {b}) = {q}
      </p>
      <p>{t('lvl.gates.nand')}</p>
    </div>
  )
}

/* ---------- Level 6: Adder ---------- */
export function AdderWidget() {
  const { t } = useTranslation()
  const [a, setA] = useBits([1, 0, 0, 0])
  const [b, setB] = useBits([1, 0, 0, 0])
  const r = addNumbers(fromBits(a), fromBits(b), 4)
  return (
    <div>
      <Goal id="adder" solved={fromBits(a) === 6 && fromBits(b) === 7} />
      <Scene w={108} h={66} label={t('lvl.adder.name')}>
        {/* column 0 = overflow lamp; columns 1..4 = bits 3..0, so numbers read left to right */}
        {[0, 1, 2, 3, 4].map((c) => {
          const x0 = 2 + c * 21
          if (c === 0) {
            return (
              <g key={c}>
                <Wire
                  points={[
                    [28, 44],
                    [16, 44],
                  ]}
                  on={r.overflow}
                />
                <LedG x={x0 + 7} y={41} on={r.overflow} red />
                <LabelG x={x0 + 4} y={33} s="OV" c="r" />
              </g>
            )
          }
          const i = 4 - c
          const s = r.steps[i]
          return (
            <g key={c}>
              {c > 1 && (
                <Wire
                  points={[
                    [x0 - 5, 44],
                    [x0 + 5, 44],
                  ]}
                  on={r.steps[i + 1].cout === 1}
                />
              )}
              <Wire
                points={[
                  [x0 + 6, 16],
                  [x0 + 6, 38],
                ]}
                on={a[i] === 1}
              />
              <Wire
                points={[
                  [x0 + 15, 34],
                  [x0 + 15, 38],
                ]}
                on={b[i] === 1}
              />
              <Wire
                points={[
                  [x0 + 10, 49],
                  [x0 + 10, 56],
                ]}
                on={s.sum === 1}
              />
              <SpriteG art={chip(9, 'FA')} x={x0 + 5} y={38} />
              <SwitchG x={x0 + 1} y={2} value={a[i]} onChange={(v) => setA(i, v)} label={`A${i}`} />
              <SwitchG x={x0 + 10} y={20} value={b[i]} onChange={(v) => setB(i, v)} label={`B${i}`} />
              <LedG x={x0 + 7} y={56} on={s.sum === 1} />
            </g>
          )
        })}
      </Scene>
      <p className="readout" aria-live="polite">
        {fromBits(a)} + {fromBits(b)} = {r.value}
        {r.overflow ? ' (+16)' : ''}
      </p>
      {r.overflow && <p role="status">{t('lvl.adder.overflow')}</p>}
    </div>
  )
}

/* ---------- Level 7: Multiplier ---------- */
export function MultiplierWidget() {
  const { t } = useTranslation()
  const [x, setX] = useBits([0, 1, 1, 0]) // 6
  const [y, setY] = useBits([1, 0, 1, 0]) // 5
  const m = multiply(fromBits(x), fromBits(y), 4)
  const lamps = (v: number, py: number, on: boolean) =>
    Array.from({ length: 8 }, (_, j) => <LedG key={j} x={12 + j * 8} y={py} on={on && ((v >> (7 - j)) & 1) === 1} />)
  return (
    <div>
      <Goal id="multiplier" solved={fromBits(x) === 12 && fromBits(y) === 12} />
      <Scene w={108} h={76} label={t('lvl.multiplier.name')}>
        {[3, 2, 1, 0].map((i, k) => (
          <SwitchG key={`x${i}`} x={2 + k * 11} y={2} value={x[i]} onChange={(v) => setX(i, v)} label={`X${i}`} />
        ))}
        <LabelG x={49} y={7} s="x" c="g" />
        {[3, 2, 1, 0].map((i, k) => (
          <SwitchG key={`y${i}`} x={58 + k * 11} y={2} value={y[i]} onChange={(v) => setY(i, v)} label={`Y${i}`} />
        ))}
        {m.steps.map((s) => {
          const py = 24 + s.index * 9
          return (
            <g key={s.index}>
              <LedG x={2} y={py} on={s.bit === 1} />
              {lamps(s.row, py, s.bit === 1)}
            </g>
          )
        })}
        <rect x={12} y={61} width={64} height={1} fill="var(--c-g)" />
        {lamps(m.value, 64, true)}
        <text className="big" x={82} y={70} fill="var(--sig)">
          {m.value}
        </text>
      </Scene>
      <p className="readout" aria-live="polite">
        {fromBits(x)} × {fromBits(y)} = {m.value}
      </p>
    </div>
  )
}

/* ---------- Level 5: Mux and decoder ---------- */
export function MuxWidget() {
  const { t } = useTranslation()
  const [inp, setInp] = useBits([1, 0, 0, 1])
  const [sel, setSel] = useBits([0, 0])
  const out = mux(inp, sel)
  const lines = decoder(sel)
  return (
    <div>
      <Goal id="mux" solved={fromBits(sel) === 2 && inp[2] === 1 && out === 1} />
      <Scene w={108} h={96} label={t('lvl.mux.name')}>
        {inp.map((v, i) => (
          <g key={i}>
            <Wire
              points={[
                [14, 9 + i * 20],
                [44, 9 + i * 20],
              ]}
              on={v === 1}
            />
            <SwitchG x={4} y={2 + i * 20} value={v} onChange={(x) => setInp(i, x)} label={`I${i}`} />
            <LedG x={28} y={6 + i * 20} on={lines[i] === 1} />
          </g>
        ))}
        <SpriteG art={muxBody(76, 'MUX')} x={44} y={2} />
        <Wire
          points={[
            [64, 40],
            [90, 40],
          ]}
          on={out === 1}
        />
        <LedG x={92} y={37} on={out === 1} />
        <LabelG x={95} y={48} s="Q" c="g" />
        <SwitchG x={46} y={82} value={sel[1]} onChange={(v) => setSel(1, v)} label="S1" />
        <SwitchG x={58} y={82} value={sel[0]} onChange={(v) => setSel(0, v)} label="S0" />
      </Scene>
      <p className="readout" aria-live="polite">
        S = {fromBits(sel)} → I{fromBits(sel)} = {out}
      </p>
    </div>
  )
}
