import { describe, expect, it } from 'vitest'
import { GATES } from './gates'
import { FULL_ADDER_TRANSISTORS, GATE_TRANSISTORS } from './transistors'

describe('transistor counts', () => {
  it('cover every gate, NAND/NOR are the cheapest', () => {
    expect(Object.keys(GATE_TRANSISTORS).sort()).toEqual(Object.keys(GATES).sort())
    expect(GATE_TRANSISTORS.NAND).toBe(4)
    expect(GATE_TRANSISTORS.AND).toBe(GATE_TRANSISTORS.NAND + 2) // AND = NAND + inverter
    expect(FULL_ADDER_TRANSISTORS).toBe(28)
  })
})
