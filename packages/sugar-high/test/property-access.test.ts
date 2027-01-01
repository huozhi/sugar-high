import { describe, expect, it } from 'vitest'
import { SugarHigh, tokenize } from '../lib/core.js'
import { configs } from '../lib/presets/configs.js'

const named = (code: string, lang: string) =>
  tokenize(code, configs[lang]).map(([type, value]) => [SugarHigh.TokenTypes[type], value])

const properties = (code: string, lang: string) =>
  named(code, lang).filter(([type]) => type === 'property').map(([, value]) => value)

describe('property access', () => {
  it.each([
    ['go', 'user.name', ['name']],
    ['go', 'b.\n\tWrite().\r\n\tclose()', ['Write', 'close']],
    ['rust', 'items\n  .map()\n  // all\n  .sum()', ['map', 'sum']],
    ['python', 'a.b.c', ['b', 'c']],
    ['swift', 'model.$query.sink()', ['$query', 'sink']],
    ['kotlin', 'item.$field', ['$field']],
  ])('reads the word after a dot in %s code %j', (lang, code, expected) => {
    expect(properties(code, lang)).toEqual(expected)
  })

  it.each([
    ['shell', 'git add .\ngit commit'],
    ['shell', 'docker build -t app .\r\ndocker run app'],
    ['shell', 'mv a . && ls'],
    ['shell', '. ./env\nls'],
    ['shell', '.\nls'],
    ['php', "echo 'Hi ' . $name . strtoupper($b);"],
  ])('skips a dot that stands alone in %s code %j', (lang, code) => {
    expect(properties(code, lang)).toEqual([])
  })

  it('skips the dot at the end of a sentence', () => {
    expect(properties('note: Done. Next step', 'yaml')).toEqual(['note'])
  })
})
