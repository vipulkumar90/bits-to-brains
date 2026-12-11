/** Logic gates on single bits. Everything else in this folder is built only from these. */
export type Bit = 0 | 1

export const NOT = (a: Bit): Bit => (a ? 0 : 1)
export const AND = (a: Bit, b: Bit): Bit => (a & b) as Bit
export const OR = (a: Bit, b: Bit): Bit => (a | b) as Bit
export const XOR = (a: Bit, b: Bit): Bit => (a ^ b) as Bit
/** NAND alone can build every other gate (this is why chips are made of them). */
export const NAND = (a: Bit, b: Bit): Bit => NOT(AND(a, b))
export const NOR = (a: Bit, b: Bit): Bit => NOT(OR(a, b))

export const GATES = { AND, OR, XOR, NAND, NOR } as const
export type GateName = keyof typeof GATES

/** Number -> bits, least significant bit first (index 0 = the "ones" place), padded to `width`. */
export const toBits = (n: number, width: number): Bit[] =>
  Array.from({ length: width }, (_, i) => ((n >> i) & 1) as Bit)

/** Inverse of toBits. */
export const fromBits = (bits: readonly Bit[]): number => bits.reduce<number>((n, b, i) => n | (b << i), 0)

/**
 * Transistor model: a switch that lets current pass only when its gate input is 1.
 * Two in series = AND, two in parallel = OR; a pull-up resistor flips the result = NAND/NOR.
 */
export const nmosConducts = (gate: Bit): boolean => gate === 1
