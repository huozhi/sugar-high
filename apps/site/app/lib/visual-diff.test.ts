import { deflateRawSync } from 'node:zlib'
import type { TokenType } from 'sugar-high'
import { describe, expect, it } from 'vitest'
import { decodeDiff, encodeDiff, MAX_DATA_LENGTH, renderDiff, TOKEN_TYPES, type VisualDiff } from './visual-diff'

const diff: VisualDiff = {
  lang: 'css',
  before: [null, [[0, 'background', 1], [7, ':', 0]]],
  after: [null, [[4, 'background', 1], [7, ':', 0]]],
}
const pack = (value: unknown) => deflateRawSync(JSON.stringify(value)).toString('base64url')

describe('visual diff', () => {
  it('round-trips through the URL and marks changed runs', () => {
    const decoded = decodeDiff(encodeDiff(diff))
    expect(decoded).toEqual(diff)
    const svg = renderDiff(decoded!)
    expect(svg.match(/<rect class="before"/g)).toHaveLength(1)
    expect(svg.match(/<rect class="after"/g)).toHaveLength(1)
  })

  it('keeps token positions stable for existing image URLs', () => {
    const types: readonly TokenType[] = TOKEN_TYPES
    expect(types).toEqual([
      'identifier', 'keyword', 'string', 'class', 'property', 'entity',
      'jsxliterals', 'sign', 'comment', 'break', 'space',
    ])
  })

  it.each([
    ['empty data', ''],
    ['malformed data', 'zzz'],
    ['oversized data', 'A'.repeat(MAX_DATA_LENGTH + 1)],
    ['an inflation bomb', pack(['css', [[[0, 'a'.repeat(1e6), 0]]], []])],
    ['an unknown token type', pack(['css', [[['"><script>', 'a', 0]]], []])],
    ['a missing side', pack(['css', []])],
  ])('rejects %s', (_, data) => {
    expect(decodeDiff(data)).toBeUndefined()
  })

  it('escapes markup and characters that XML cannot hold', () => {
    const svg = renderDiff({ lang: '<b>', before: [[[0, '</text><script>&"\0', 1]]], after: [] })
    expect(svg).not.toContain('<script>')
    expect(svg).not.toContain('<b>')
    expect(svg).not.toContain('\0')
  })
})
