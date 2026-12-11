import { describe, expect, it } from 'vitest'
import en from '../locales/en.json'
import ja from '../locales/ja.json'
import { addNumbers } from './adder'
import { multiply } from './multiplier'

/** Flatten nested JSON to dotted keys so a missing translation is easy to spot. */
const keys = (o: object, pre = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, `${pre}${k}.`) : [`${pre}${k}`]))

describe('i18n', () => {
  it('en and ja have identical keys', () => expect(keys(ja).sort()).toEqual(keys(en).sort()))
})
describe('edge cases', () => {
  it('adder overflows 15+1 in 4 bits', () => expect(addNumbers(15, 1, 4)).toMatchObject({ value: 0, overflow: true }))
  it('multiplier max 15x15 = 225', () => expect(multiply(15, 15, 4).value).toBe(225))
})
