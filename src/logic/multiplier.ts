/** Multiplier: long multiplication in binary is just "shift and add" (each digit is 0 or 1, so no times-table). */
import { fromBits, toBits, type Bit } from './gates'
import { rippleAdd } from './adder'

export interface MulStep {
  /** Which bit of the multiplier we look at (0 = rightmost). */
  index: number
  bit: Bit
  /** The row added this step: the multiplicand shifted left by `index`, or all zeros when bit is 0. */
  row: number
  /** Running total after this step. */
  total: number
}

/** Multiplies two `width`-bit numbers; the result has 2*width bits so it can never overflow. */
export function multiply(x: number, y: number, width: number) {
  const out = width * 2
  const yb = toBits(y, width)
  let acc = toBits(0, out)
  const steps: MulStep[] = []
  for (let i = 0; i < width; i++) {
    const row = yb[i] ? x << i : 0
    acc = rippleAdd(acc, toBits(row, out)).sum // reuse the adder: a multiplier is adders in a row
    steps.push({ index: i, bit: yb[i], row, total: fromBits(acc) })
  }
  return { value: fromBits(acc), steps }
}
