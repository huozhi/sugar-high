import { describe, expect, it } from 'vitest'
import { SugarHigh, tokenize } from '../lib/core.js'
import { configs } from '../lib/presets/configs.js'

const named = (code: string, lang: string) =>
  tokenize(code, configs[lang]).map(([type, value]) => [SugarHigh.TokenTypes[type], value])

// Each literal must stay one string token, and the code after it must not be a string.
const cases: Array<[lang: string, literal: string, after: string]> = [
  ['go', '`a"b // c`', 'x := 1'],
  ['go', '`a\\`', 'x := 1'],
  ['kotlin', '"""a\n"b\n"""', 'val y = 1'],
  ['kotlin', '"""a\\"""', 'val y = 1'],
  ['csharp', '@"a\\"', 'var y = 1;'],
  ['csharp', '@"say ""hi"""', 'var y = 1;'],
  ['csharp', '$@"a\\{x}"', 'var y = 1;'],
  ['csharp', '"""a "" b"""', 'var y = 1;'],
  ['csharp', '""""a """ b""""', 'var y = 1;'],
  ['java', '"""\n  {"name": "it\'s"}\n  """', 'int y = 1;'],
  ['java', '"""\n  a \\""" b"""', 'int y = 1;'],
  ['swift', '"""\n  say "hi" to \\(name)\n  """', 'let y = 1'],
  ['toml', '"""\nsay "hi" # it\'s text\n"""', 'b = 1'],
  ['toml', "'''\nit's text\n'''", 'b = 1'],
  ['graphql', '"""\nThe "main" type\n"""', 'type A { b: Int }'],
]

describe('language string literals', () => {
  it.each(cases)('%s closes %j', (lang, literal, after) => {
    const code = `${literal}\n${after}`
    const tokens = named(code, lang)
    expect(tokens.map(([, value]) => value).join('')).toBe(code)
    expect(tokens).toContainEqual(['string', literal])
    const rest = tokens.slice(tokens.findIndex(([, value]) => value === '\n') + 1)
    expect(rest.filter(([type]) => type === 'string')).toEqual([])
  })

  it.each([
    ['cpp', "10'000"],
    ['cpp', "1'000'000u"],
    ['cpp', "0xFFFF'FFFF"],
    ['cpp', "3.141'592"],
    ['cpp', "1'000.5f"],
    ['c', "0b1010'1010"],
    ['c', '0x1F'],
    ['c', '1.5e3'],
    ['c', '1.f'],
    ['c', '1.e5'],
    ['cpp', '0x1.Fp3'],
  ])('%s keeps %j in one number', (lang, number) => {
    const code = `f(${number}, 'a', x.y);\nint b;`
    const tokens = named(code, lang)
    expect(tokens.map(([, value]) => value).join('')).toBe(code)
    expect(tokens).toContainEqual(['class', number])
    expect(tokens.filter(([type]) => type === 'string')).toEqual([['string', "'a'"]])
  })

  it.each([
    ['kotlin', "`doesn't crash when user is null`"],
    ['kotlin', '`in`'],
    ['swift', '`default`'],
  ])('%s reads %j as a name', (lang, name) => {
    expect(named(`${name}()\n'`, lang).slice(0, 2)).toEqual([['identifier', name], ['sign', '(']])
  })

  it.each([
    ['go', '`open'],
    ['kotlin', '"""open'],
    ['csharp', '@"open'],
    ['java', '"""open'],
  ])('%s keeps an unclosed literal to the end', (lang, code) => {
    expect(named(code, lang)).toEqual([['string', code]])
  })
})
