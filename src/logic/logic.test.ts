import { describe, expect, it } from 'vitest'
import { AND, NAND, NOR, NOT, OR, XOR, fromBits, toBits } from './gates'
import { addNumbers, fullAdder, halfAdder } from './adder'
import { multiply } from './multiplier'
import { decoder, mux } from './mux'
import { DEMO_PROGRAM, initCpu, step } from './cpu'

describe('gates', () => {
  it('match truth tables', () => {
    expect([AND(0, 0), AND(0, 1), AND(1, 0), AND(1, 1)]).toEqual([0, 0, 0, 1])
    expect([OR(0, 0), OR(0, 1), OR(1, 0), OR(1, 1)]).toEqual([0, 1, 1, 1])
    expect([XOR(0, 0), XOR(0, 1), XOR(1, 0), XOR(1, 1)]).toEqual([0, 1, 1, 0])
    expect([NAND(0, 0), NAND(0, 1), NAND(1, 0), NAND(1, 1)]).toEqual([1, 1, 1, 0])
    expect([NOR(0, 0), NOR(0, 1), NOR(1, 0), NOR(1, 1)]).toEqual([1, 0, 0, 0])
    expect([NOT(0), NOT(1)]).toEqual([1, 0])
  })
  it('bit conversion round-trips', () => {
    for (let n = 0; n < 256; n++) expect(fromBits(toBits(n, 8))).toBe(n)
  })
})

describe('adders', () => {
  it('half adder: 1+1 = 10', () => expect(halfAdder(1, 1)).toEqual({ sum: 0, carry: 1 }))
  it('full adder matches arithmetic for all 8 inputs', () => {
    for (const a of [0, 1] as const)
      for (const b of [0, 1] as const)
        for (const c of [0, 1] as const) {
          const r = fullAdder(a, b, c)
          expect(r.sum + 2 * r.carry).toBe(a + b + c)
        }
  })
  it('4-bit ripple add: all 256 cases incl. overflow', () => {
    for (let x = 0; x < 16; x++)
      for (let y = 0; y < 16; y++) {
        const r = addNumbers(x, y, 4)
        expect(r.value + (r.overflow ? 16 : 0)).toBe(x + y)
      }
  })
})

describe('multiplier', () => {
  it('4-bit: all 256 products', () => {
    for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) expect(multiply(x, y, 4).value).toBe(x * y)
  })
})

describe('mux/decoder', () => {
  it('decoder lights exactly one line', () => {
    expect(decoder([1, 0])).toEqual([0, 1, 0, 0])
    expect(decoder([1, 1])).toEqual([0, 0, 0, 1])
  })
  it('mux selects input by index', () => {
    const inputs = [1, 0, 0, 1] as const
    for (let i = 0; i < 4; i++) expect(mux(inputs, toBits(i, 2))).toBe(inputs[i])
  })
})

describe('cpu', () => {
  it('demo program stores 5+3=8 in mem[0] and halts', () => {
    let s = initCpu()
    for (let i = 0; i < 100 && !s.halted; i++) s = step(s, DEMO_PROGRAM)
    expect(s.halted).toBe(true)
    expect(s.mem[0]).toBe(8)
  })
  it('registers wrap at 8 bits', () => {
    let s = initCpu()
    const p = [
      { op: 'LOAD', a: 0, b: 200 },
      { op: 'LOAD', a: 1, b: 100 },
      { op: 'ADD', a: 0, b: 1 },
    ] as const
    for (let i = 0; i < 9; i++) s = step(s, p)
    expect(s.regs[0]).toBe(44)
  })
})
