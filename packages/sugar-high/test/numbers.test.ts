import { describe, expect, it } from 'vitest'
import { SugarHigh, tokenize } from '../lib/core.js'
import { configs } from '../lib/presets/configs.js'

const named = (code: string, lang: string) =>
  tokenize(code, configs[lang]).map(([type, value]) => [SugarHigh.TokenTypes[type], value])

describe('numbers', () => {
  it.each([
    ['css', 'a { margin: 0 .5rem; }', '.5rem'],
    ['glsl', 'vec3(.5)', '.5'],
    ['c', 'float a = -.5f;', '.5f'],
    ['python', '.25', '.25'],
    ['lua', 'a[.5]', '.5'],
    ['c', '1.5', '1.5'],
  ])('reads the decimal in %s code %j', (lang, code, number) => {
    expect(named(code, lang)).toContainEqual(['class', number])
  })

  it.each([
    ['rust', 'pair.0', [['identifier', 'pair'], ['sign', '.'], ['property', '0']]],
    ['rust', 'f().0', [['sign', ')'], ['sign', '.'], ['property', '0']]],
    ['rust', 'f()?.0', [['sign', '?'], ['sign', '.'], ['property', '0']]],
    ['rust', 'P { a }.0', [['sign', '}'], ['sign', '.'], ['property', '0']]],
    ['rust', '0..5', [['class', '0'], ['sign', '..'], ['class', '5']]],
  ])('keeps the dot in %s code %j', (lang, code, expected) => {
    expect(named(code, lang).slice(-3)).toEqual(expected)
  })
})
