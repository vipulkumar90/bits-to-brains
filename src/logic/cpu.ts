/**
 * A toy CPU for teaching: 2 registers, 8 memory cells, 4 instructions (LOAD, ADD, STORE, HALT).
 * step() advances ONE phase of the fetch -> decode -> execute loop so the UI can show each.
 */
export type Op = 'LOAD' | 'ADD' | 'STORE' | 'HALT'
export interface Instr {
  op: Op
  /** LOAD: reg, value. ADD: dest reg, source reg. STORE: reg, address. HALT: unused. */
  a: number
  b: number
}
export type Phase = 'fetch' | 'decode' | 'execute'

export interface CpuState {
  pc: number
  ir: Instr | null
  regs: [number, number]
  mem: number[]
  /** The phase that will run on the next step(). */
  phase: Phase
  halted: boolean
}

/** Registers are 8-bit like real small CPUs: values wrap at 256. */
const wrap = (n: number) => n & 0xff

export const initCpu = (): CpuState => ({
  pc: 0,
  ir: null,
  regs: [0, 0],
  mem: Array(8).fill(0),
  phase: 'fetch',
  halted: false,
})

export function step(s: CpuState, program: readonly Instr[]): CpuState {
  if (s.halted) return s
  const n: CpuState = { ...s, regs: [...s.regs], mem: [...s.mem] }
  switch (s.phase) {
    case 'fetch': // copy the instruction the program counter points at into the instruction register
      n.ir = program[s.pc] ?? { op: 'HALT', a: 0, b: 0 }
      n.phase = 'decode'
      break
    case 'decode': // the control unit works out which circuits to switch on (modelled as a no-op here)
      n.phase = 'execute'
      break
    case 'execute': {
      const i = s.ir as Instr
      if (i.op === 'LOAD') n.regs[i.a] = wrap(i.b)
      else if (i.op === 'ADD') n.regs[i.a] = wrap(n.regs[i.a] + n.regs[i.b])
      else if (i.op === 'STORE') n.mem[i.b] = n.regs[i.a]
      else n.halted = true
      if (i.op !== 'HALT') n.pc = s.pc + 1
      n.phase = 'fetch'
    }
  }
  return n
}

/** Default demo: compute 5 + 3 and save it to memory cell 0. */
export const DEMO_PROGRAM: Instr[] = [
  { op: 'LOAD', a: 0, b: 5 },
  { op: 'LOAD', a: 1, b: 3 },
  { op: 'ADD', a: 0, b: 1 },
  { op: 'STORE', a: 0, b: 0 },
  { op: 'HALT', a: 0, b: 0 },
]
