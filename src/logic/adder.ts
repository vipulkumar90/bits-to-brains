/** Adders: how a computer does 1 + 1 with nothing but gates. */
import { AND, OR, XOR, fromBits, toBits, type Bit } from './gates'

/** Adds two bits. sum = XOR (1 only if inputs differ), carry = AND (both 1 -> spills left). */
export const halfAdder = (a: Bit, b: Bit) => ({ sum: XOR(a, b), carry: AND(a, b) })

/** Adds two bits plus a carry from the column on the right: two half adders + an OR. */
export const fullAdder = (a: Bit, b: Bit, cin: Bit) => {
  const h1 = halfAdder(a, b)
  const h2 = halfAdder(h1.sum, cin)
  return { sum: h2.sum, carry: OR(h1.carry, h2.carry) }
}

/** One column of a ripple add, kept so the UI can animate the carry travelling left. */
export interface AddStep {
  a: Bit
  b: Bit
  cin: Bit
  sum: Bit
  cout: Bit
}

/** Ripple-carry add of two equal-width bit arrays (LSB first). */
export function rippleAdd(a: readonly Bit[], b: readonly Bit[]) {
  const steps: AddStep[] = []
  let carry: Bit = 0
  for (let i = 0; i < a.length; i++) {
    const { sum, carry: cout } = fullAdder(a[i], b[i], carry)
    steps.push({ a: a[i], b: b[i], cin: carry, sum, cout })
    carry = cout
  }
  return { steps, sum: steps.map((s) => s.sum), carryOut: carry }
}

/** Convenience for numbers: returns the wrapped result and whether it overflowed the width. */
export function addNumbers(x: number, y: number, width: number) {
  const r = rippleAdd(toBits(x, width), toBits(y, width))
  return { value: fromBits(r.sum), overflow: r.carryOut === 1, steps: r.steps }
}
