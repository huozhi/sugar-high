import { describe, expect, it } from 'vitest'
import { SugarHigh, tokenize } from '../lib/core.js'
import { configs } from '../lib/presets/configs.js'

const named = (code: string, lang: string) =>
  tokenize(code, configs[lang]).map(([type, value]) => [SugarHigh.TokenTypes[type], value])

describe('combining marks', () => {
  it.each(['yaml', 'css', 'python', 'go'])('stay with their letter in %s', (lang) => {
    for (const word of ['नमस्ते', 'สวัสดีที่นี่', 'مُحَمَّد', 'cafe\u0301']) {
      expect(named(word, lang)).toEqual([['identifier', word]])
    }
  })

  it('stay with a symbol', () => {
    expect(named('\u26a0\ufe0f', 'yaml')).toEqual([['string', '\u26a0\ufe0f']])
    expect(named('\u{1f441}\ufe0f', 'yaml')).toEqual([['string', '\u{1f441}\ufe0f']])
  })

  it('stay in a hyphenated key', () => {
    expect(named('ma-cle\u0301: 1', 'yaml')[0]).toEqual(['property', 'ma-cle\u0301'])
  })
})
