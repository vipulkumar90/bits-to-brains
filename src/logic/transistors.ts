/** Typical CMOS transistor counts (classic textbook designs), for the "Inside the Brain" lab. */
import type { GateName } from './gates'

export const GATE_TRANSISTORS: Record<GateName, number> = { AND: 6, OR: 6, XOR: 8, NAND: 4, NOR: 4 }
/** A classic "mirror" full adder uses 28 transistors; a 4-bit ripple adder chains four of them. */
export const FULL_ADDER_TRANSISTORS = 28
