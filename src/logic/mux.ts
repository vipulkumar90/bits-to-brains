/** Multiplexer (pick one of N inputs) and decoder (turn a number into one lit wire). */
import { AND, NOT, OR, type Bit } from './gates'

/** Decoder: `sel` bits (LSB first) -> 2^n outputs where exactly one is 1. */
export function decoder(sel: readonly Bit[]): Bit[] {
  return Array.from({ length: 1 << sel.length }, (_, line) =>
    // Output `line` is 1 only when every select bit matches that line's binary pattern.
    sel.reduce<Bit>((acc, s, i) => AND(acc, (line >> i) & 1 ? s : NOT(s)), 1),
  )
}

/** Mux: the decoder opens one AND door per input; OR merges the survivors into one output wire. */
export function mux(inputs: readonly Bit[], sel: readonly Bit[]): Bit {
  const lines = decoder(sel)
  return inputs.reduce<Bit>((out, inp, i) => OR(out, AND(inp, lines[i] ?? 0)), 0)
}
